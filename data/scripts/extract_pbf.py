"""Extract Karnataka land-context data from a Geofabrik OpenStreetMap extract (.osm.pbf).

Faster and more complete than querying the public Overpass servers. Writes
data/raw/district_<relation-id>.json in the same shape collect_osm.py produces,
so build_db.py works on either.

  1. Download  https://download.geofabrik.de/asia/india/southern-zone-latest.osm.pbf
  2. python data/scripts/extract_pbf.py path/to/southern-zone-latest.osm.pbf
  3. python data/scripts/build_db.py

Needs: pip install osmium shapely
Data (c) OpenStreetMap contributors, ODbL 1.0
"""
import json
import math
import pathlib
import re
import sys
import time

import osmium
import shapely
from shapely import wkb

RAW = pathlib.Path(__file__).resolve().parent.parent / "raw"
PLACE_RE = re.compile(r"^(village|hamlet|town|city|suburb|neighbourhood|locality)$")
OFFICE_RE = re.compile(r"sub[- ]?registrar|tah?s[ie]ldar|tehsildar|taluk office|nada ?kacheri|survey office|land records|revenue (office|department|inspector|bhavan)", re.I)
NH_RE = re.compile(r"(^|[;,\s])NH\s*-?\s*\d", re.I)


def area_ha(geom):
    """Approximate area of a lon/lat polygon in hectares (equirectangular, fine at lake scale)."""
    lat = geom.centroid.y
    k = 111.32 * 111.32 * math.cos(math.radians(lat))  # km² per deg²
    return round(geom.area * k * 100, 2)


def main(pbf):
    t0 = time.time()
    districts = json.loads((RAW / "districts.json").read_text(encoding="utf-8"))["elements"]
    dist_ids = {d["id"]: d for d in districts}
    wkbf = osmium.geom.WKBFactory()

    dist_geom, taluk_list = {}, []
    places, water, highways, courts, offices = [], [], [], [], []

    keys = osmium.filter.KeyFilter("place", "natural", "ref", "amenity", "office", "boundary", "landuse", "water")
    fp = (osmium.FileProcessor(pbf)
          .with_locations()
          .with_areas(osmium.filter.KeyFilter("boundary", "natural", "amenity", "office", "landuse", "water"))
          .with_filter(keys))

    n = 0
    for o in fp:
        n += 1
        if n % 500000 == 0:
            print(f"  …{n:,} objects scanned ({time.time() - t0:.0f}s)", flush=True)
        tags = dict(o.tags)

        if o.is_area():
            try:
                g = wkb.loads(wkbf.create_multipolygon(o), hex=True)
            except Exception:
                continue
            oid, from_way = o.orig_id(), o.from_way()
            if tags.get("boundary") == "administrative" and not from_way:
                lvl = tags.get("admin_level")
                if lvl == "5" and oid in dist_ids:
                    dist_geom[oid] = g
                elif lvl == "6":
                    taluk_list.append((oid, tags, g))
                continue
            c = g.representative_point()
            otype = "way" if from_way else "relation"
            is_water = tags.get("natural") == "water" or tags.get("landuse") in ("reservoir", "basin") or (
                "water" in tags and tags.get("natural") in (None, "water", "wetland"))
            if is_water:
                ha = area_ha(g)
                if tags.get("name") or ha >= 1:
                    tags["natural"] = "water"
                    tags.setdefault("water", "reservoir" if tags.get("landuse") == "reservoir" else "water")
                    tags["_area_ha"] = str(ha)
                    water.append({"type": otype, "id": oid, "center": {"lat": c.y, "lon": c.x}, "tags": tags})
            elif tags.get("amenity") == "courthouse":
                courts.append({"type": otype, "id": oid, "center": {"lat": c.y, "lon": c.x}, "tags": tags})
            elif ("office" in tags or "amenity" in tags) and OFFICE_RE.search(tags.get("name", "") + " " + tags.get("name:en", "")):
                offices.append({"type": otype, "id": oid, "center": {"lat": c.y, "lon": c.x}, "tags": tags})

        elif o.is_node():
            if not o.location.valid():
                continue
            lat, lon = o.location.lat, o.location.lon
            el = {"type": "node", "id": o.id, "lat": lat, "lon": lon, "tags": tags}
            if PLACE_RE.match(tags.get("place", "")) and tags.get("name"):
                places.append(el)
            elif tags.get("natural") == "water" and tags.get("name"):
                water.append(el)
            elif tags.get("amenity") == "courthouse":
                courts.append(el)
            elif OFFICE_RE.search(tags.get("name", "") + " " + tags.get("name:en", "")) and "place" not in tags:
                offices.append(el)

        elif o.is_way():
            if "highway" in tags and NH_RE.search(tags.get("ref", "")) and len(o.nodes):
                nd = o.nodes[len(o.nodes) // 2]
                if nd.location.valid():
                    highways.append({"type": "way", "id": o.id, "lat": nd.location.lat, "lon": nd.location.lon,
                                     "tags": {"highway": tags["highway"], "ref": tags["ref"]}})

    print(f"scanned {n:,} objects in {time.time() - t0:.0f}s — {len(dist_geom)}/31 district shapes, "
          f"{len(taluk_list)} level-6 boundaries, {len(places):,} places, {len(water):,} water, "
          f"{len(highways):,} NH segments, {len(courts)} courts, {len(offices)} offices", flush=True)

    # ---- spatial join -------------------------------------------------------
    d_ids = list(dist_geom)
    d_tree = shapely.STRtree([dist_geom[i] for i in d_ids])

    def district_of(lat, lon):
        hits = d_tree.query(shapely.Point(lon, lat), predicate="within")
        return d_ids[hits[0]] if len(hits) else None

    taluks_by_d = {i: [] for i in d_ids}
    for tid, ttags, tg in taluk_list:
        p = tg.representative_point()
        d = district_of(p.y, p.x)
        if d is not None:
            taluks_by_d[d].append((tid, ttags, tg))

    buckets = {i: {"places": [], "water": [], "nh": [], "courts": [], "offices": []} for i in d_ids}
    for kind, items in (("places", places), ("water", water), ("nh", highways), ("courts", courts), ("offices", offices)):
        for el in items:
            lat = el.get("lat", el.get("center", {}).get("lat"))
            lon = el.get("lon", el.get("center", {}).get("lon"))
            d = district_of(lat, lon)
            if d is not None:
                buckets[d][kind].append(el)

    for did in d_ids:
        b = buckets[did]
        tl = taluks_by_d[did]
        t_tree = shapely.STRtree([g for _, _, g in tl]) if tl else None
        members = {tid: [] for tid, _, _ in tl}
        if t_tree is not None:
            for el in b["places"]:
                hits = t_tree.query(shapely.Point(el["lon"], el["lat"]), predicate="within")
                if len(hits):
                    members[tl[hits[0]][0]].append(el["id"])
        elements = [{"type": "relation", "id": did, "tags": dist_ids[did]["tags"]}]
        for tid, ttags, _ in tl:
            elements.append({"type": "relation", "id": tid, "tags": ttags})
            elements.extend({"type": "node", "id": nid} for nid in members[tid])
        elements += b["places"] + b["water"] + b["nh"] + b["courts"] + b["offices"]
        (RAW / f"district_{did}.json").write_text(json.dumps({"elements": elements}, ensure_ascii=False), encoding="utf-8")
        print(f"  {dist_ids[did]['tags'].get('name')}: {len(tl)} taluks, {len(b['places'])} places, "
              f"{len(b['water'])} water, {len(b['nh'])} NH segs, {len(b['courts'])} courts, {len(b['offices'])} offices", flush=True)

    missing = [dist_ids[i]["tags"]["name"] for i in dist_ids if i not in dist_geom]
    if missing:
        print("WARNING — no boundary shape built for:", ", ".join(missing))
    print(f"done in {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main(sys.argv[1])
