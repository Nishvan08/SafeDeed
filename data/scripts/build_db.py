"""Build data/safedeed_real.db (SQLite), CSV exports and website data files from
the raw open data collected by collect_osm.py + the Wikipedia district table.

Sources
  * OpenStreetMap contributors — ODbL 1.0 (https://www.openstreetmap.org/copyright)
  * Wikipedia, "List of districts of Karnataka" — CC BY-SA 4.0
Run:  python data/scripts/build_db.py
"""
import csv
import datetime as dt
import json
import pathlib
import re
import sqlite3

ROOT = pathlib.Path(__file__).resolve().parent.parent          # data/
SITE = ROOT.parent                                              # project root
RAW = ROOT / "raw"
DB = ROOT / "safedeed_real.db"
CSV_DIR = ROOT / "exports"
WEB_DIR = SITE / "assets" / "data" / "real"

PLACE_RE = re.compile(r"^(village|hamlet|town|city|suburb|neighbourhood|locality)$")
OFFICE_RE = re.compile(r"sub[- ]?registrar|tah?s[ie]ldar|tehsildar|taluk office|nada ?kacheri|survey office|land records|revenue (office|department|inspector|bhavan)", re.I)
KANNADA = re.compile(r"[ಀ-೿]")

# OSM district name -> official name (Govt. of Karnataka usage)
CANON = {"Chamarajanagar": "Chamarajanagara", "Mysuru District": "Mysuru", "Shimoga": "Shivamogga"}
FORMER = {"Bengaluru North": "Bengaluru Rural", "Bengaluru South": "Ramanagara"}


def en_name(tags):
    n = tags.get("name:en") or tags.get("name") or ""
    if KANNADA.search(n) and tags.get("name:en"):
        n = tags["name:en"]
    return n.strip()


def kn_name(tags):
    n = tags.get("name:kn") or ""
    if not n and KANNADA.search(tags.get("name", "")):
        n = tags["name"]
    return n.strip()


def clean_taluk(name):
    n = re.sub(r"\s+(taluk|taluku|taluka|tq\.?)$", "", name, flags=re.I).strip()
    return n.replace("Bangalore", "Bengaluru")


def coords(e):
    if "lat" in e:
        return e["lat"], e["lon"]
    c = e.get("center")
    return (c["lat"], c["lon"]) if c else (None, None)


def norm_title(t):
    return t.replace("_", " ").strip().lower()


def parse_wikipedia():
    """Rows of the 'Alphabetical listing of districts' table, keyed by linked article title."""
    w = json.loads((RAW / "wiki_districts.json").read_text(encoding="utf-8"))["parse"]["wikitext"]
    start = w.find("{|", w.find("==Alphabetical listing of districts=="))
    table = w[start: w.find("\n|}", start)]
    table = re.sub(r"<ref[^>]*/>|<ref[^>]*>.*?</ref>", "", table, flags=re.S)
    rows = {}
    for chunk in table.split("\n|-")[1:]:
        links = re.findall(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]", chunk)
        if not links:
            continue
        title, label = links[0][0], (links[0][1] or links[0][0])
        hq = links[1][1] or links[1][0] if len(links) > 1 else ""
        nums = re.findall(r"\|\s*([\d,]{5,})\s*\n", chunk)
        area = re.search(r"\{\{convert\|([\d,.\s]+)\|sqkm", chunk)
        dens = re.search(r"\{\{convert\|([\d,.\s]+)\|/sqkm", chunk)
        est = re.search(r"\n\|\s*(\d{1,2} \w+ \d{4})", chunk)
        code = re.search(r"^\s*\|\s*([A-Z]{2,3})\s*\|?\s*\n?\s*([A-Z]{3})?", chunk)
        tal_block = re.search(r"\{\{colbegin\}\}(.*?)\{\{colend\}\}", chunk, flags=re.S)
        taluks = []
        if tal_block:
            for t, lab in re.findall(r"\*\s*\[\[([^\]|]+)(?:\|([^\]]+))?\]\]", tal_block.group(1)):
                taluks.append((lab or t).strip())
        rows[norm_title(title)] = {
            "label": label.strip(),
            "hq": hq.strip(),
            "established": est.group(1) if est else None,
            "population_2011": int(nums[0].replace(",", "")) if nums else None,
            "area_sqkm": float(area.group(1).replace(",", "").strip()) if area else None,
            "density": float(dens.group(1).replace(",", "").strip()) if dens else None,
            "code": (code.group(2) or code.group(1)) if code else None,
            "official_taluks": taluks,
        }
    return rows


def parse_district(path):
    els = json.loads(path.read_text(encoding="utf-8"))["elements"]
    d = els[0]
    taluks, member, cur = [], {}, None
    i = 1
    while i < len(els):
        e = els[i]
        if e["type"] == "relation" and e.get("tags", {}).get("admin_level") == "6":
            cur = e
            taluks.append(e)
        elif e["type"] == "node" and "tags" not in e and "lat" not in e:
            if cur is not None:
                member.setdefault(e["id"], cur["id"])
        else:
            break
        i += 1
    places, water, nh, courts, offices, seen = [], [], {}, [], [], set()
    nh_pts = []
    for e in els[i:]:
        key = (e["type"], e["id"])
        if key in seen:
            continue
        seen.add(key)
        t = e.get("tags", {})
        lat, lon = coords(e)
        if e["type"] == "node" and PLACE_RE.match(t.get("place", "")) and lat is not None:
            places.append((e, lat, lon))
        elif t.get("natural") == "water":
            water.append((e, lat, lon))
        elif "highway" in t:
            for ref in re.split(r"[;,]", t.get("ref", "")):
                m = re.match(r"\s*NH\s*-?\s*(\d+[A-Z]?)", ref, flags=re.I)
                if m:
                    nh[f"NH {m.group(1).upper()}"] = nh.get(f"NH {m.group(1).upper()}", 0) + 1
                    if lat is not None:
                        nh_pts.append([f"NH {m.group(1).upper()}", round(lat, 5), round(lon, 5)])
        elif t.get("amenity") == "courthouse":
            courts.append((e, lat, lon))
        elif OFFICE_RE.search(t.get("name", "") + " " + t.get("name:en", "")) and "place" not in t:
            offices.append((e, lat, lon))
    return d, taluks, member, places, water, nh, courts, offices, nh_pts


def office_kind(name):
    n = name.lower()
    if "registrar" in n:
        return "Sub-Registrar"
    if "tahsil" in n or "tehsil" in n or "taluk office" in n:
        return "Tahsildar / Taluk office"
    if "nada" in n:
        return "Nada Kacheri"
    if "survey" in n or "land records" in n:
        return "Survey / Land records"
    return "Revenue office"


def main():
    wiki = parse_wikipedia()
    dist_raw = json.loads((RAW / "districts.json").read_text(encoding="utf-8"))["elements"]
    files = {int(p.stem.split("_")[1]): p for p in RAW.glob("district_*.json")}

    if DB.exists():
        DB.unlink()
    con = sqlite3.connect(DB)
    cur = con.cursor()
    cur.executescript("""
    CREATE TABLE sources (id INTEGER PRIMARY KEY, name TEXT, url TEXT, license TEXT, retrieved_at TEXT);
    CREATE TABLE districts (
      id INTEGER PRIMARY KEY, osm_relation_id INTEGER UNIQUE, name TEXT, name_kn TEXT, former_name TEXT,
      code TEXT, headquarters TEXT, established TEXT, population_2011 INTEGER, area_sqkm REAL,
      density_per_sqkm REAL, wikidata TEXT, wikipedia TEXT);
    CREATE TABLE official_taluks (district_id INTEGER REFERENCES districts(id), name TEXT);
    CREATE TABLE taluks (
      id INTEGER PRIMARY KEY, osm_relation_id INTEGER UNIQUE, district_id INTEGER REFERENCES districts(id),
      name TEXT, osm_name TEXT, name_kn TEXT, wikidata TEXT);
    CREATE TABLE places (
      osm_node_id INTEGER PRIMARY KEY, name TEXT, name_kn TEXT, place_type TEXT, lat REAL, lng REAL,
      district_id INTEGER REFERENCES districts(id), taluk_id INTEGER REFERENCES taluks(id),
      population INTEGER, postcode TEXT, wikidata TEXT);
    CREATE TABLE water_bodies (
      osm_type TEXT, osm_id INTEGER, name TEXT, name_kn TEXT, water_type TEXT, area_ha REAL, lat REAL, lng REAL,
      district_id INTEGER REFERENCES districts(id), wikidata TEXT, PRIMARY KEY (osm_type, osm_id));
    CREATE TABLE national_highways (district_id INTEGER REFERENCES districts(id), ref TEXT, osm_way_segments INTEGER,
      PRIMARY KEY (district_id, ref));
    CREATE TABLE courts (osm_type TEXT, osm_id INTEGER, name TEXT, lat REAL, lng REAL,
      district_id INTEGER REFERENCES districts(id), PRIMARY KEY (osm_type, osm_id));
    CREATE TABLE revenue_offices (osm_type TEXT, osm_id INTEGER, name TEXT, kind TEXT, lat REAL, lng REAL,
      district_id INTEGER REFERENCES districts(id), PRIMARY KEY (osm_type, osm_id));
    """)
    now = dt.date.today().isoformat()
    cur.executemany("INSERT INTO sources (name, url, license, retrieved_at) VALUES (?,?,?,?)", [
        ("OpenStreetMap — Karnataka extract by OpenStreetMap France (karnataka-latest.osm.pbf, 129,183,017 bytes, published 2026-11-03 00:20 GMT)",
         "https://download.openstreetmap.fr/extracts/asia/india/karnataka-latest.osm.pbf", "ODbL 1.0 — © OpenStreetMap contributors", now),
        ("Wikipedia — List of districts of Karnataka", "https://en.wikipedia.org/wiki/List_of_districts_of_Karnataka", "CC BY-SA 4.0", now),
    ])

    web_districts = []
    for did, d in enumerate(sorted(dist_raw, key=lambda e: CANON.get(e["tags"]["name"], e["tags"]["name"])), 1):
        tags = d["tags"]
        name = CANON.get(tags["name"], tags["name"])
        wp = tags.get("wikipedia", "")
        w = wiki.get(norm_title(wp.split(":", 1)[-1])) if wp else None
        if not w:  # fall back to matching the table's display label
            w = next((r for r in wiki.values() if r["label"].lower().startswith(name.lower()[:6])), None) or {}
        cur.execute("INSERT INTO districts VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)", (
            did, d["id"], name, kn_name(tags), FORMER.get(name), w.get("code"), w.get("hq"), w.get("established"),
            w.get("population_2011"), w.get("area_sqkm"), w.get("density"), tags.get("wikidata"), wp or None))
        for t in w.get("official_taluks", []):
            cur.execute("INSERT INTO official_taluks VALUES (?,?)", (did, t))

        entry = {"id": did, "osm": d["id"], "wiki": wp.split(":", 1)[-1] if wp else None, "name": name, "former": FORMER.get(name), "hq": w.get("hq"),
                 "pop": w.get("population_2011"), "area": w.get("area_sqkm"), "density": w.get("density"),
                 "officialTaluks": w.get("official_taluks", []), "taluks": [], "nh": [], "counts": {}}

        path = files.get(d["id"])
        if not path:
            print("  (no OSM detail yet for", name, ")")
            web_districts.append(entry)
            continue
        _, taluks, member, places, water, nh, courts, offices, nh_pts = parse_district(path)

        tid_of, taluk_names = {}, []
        for t in sorted(taluks, key=lambda r: clean_taluk(en_name(r["tags"]))):
            cur.execute("INSERT OR IGNORE INTO taluks (osm_relation_id, district_id, name, osm_name, name_kn, wikidata) VALUES (?,?,?,?,?,?)",
                        (t["id"], did, clean_taluk(en_name(t["tags"])), t["tags"].get("name"), kn_name(t["tags"]), t["tags"].get("wikidata")))
            row = cur.execute("SELECT id FROM taluks WHERE osm_relation_id=?", (t["id"],)).fetchone()
            tid_of[t["id"]] = row[0]
            taluk_names.append(clean_taluk(en_name(t["tags"])))
        idx_of = {rid: k for k, rid in enumerate(sorted(tid_of, key=lambda r: tid_of[r]))}

        web_places = []
        for e, lat, lon in places:
            t = e["tags"]
            nm = en_name(t)
            if not nm:
                continue
            trel = member.get(e["id"])
            pop = t.get("population")
            pop = int(re.sub(r"\D", "", pop)) if pop and re.sub(r"\D", "", pop) else None
            cur.execute("INSERT OR IGNORE INTO places VALUES (?,?,?,?,?,?,?,?,?,?,?)", (
                e["id"], nm, kn_name(t), t["place"], round(lat, 6), round(lon, 6), did,
                tid_of.get(trel), pop, t.get("addr:postcode") or t.get("postal_code"), t.get("wikidata")))
            web_places.append([nm, t["place"][0], round(lat, 5), round(lon, 5), idx_of.get(trel, -1), e["id"]])

        web_water = []
        for e, lat, lon in water:
            t = e["tags"]
            nm = en_name(t) or "Unnamed water body"
            if lat is None:
                continue
            wt = t.get("water") or ("reservoir" if t.get("landuse") == "reservoir" else "water")
            ha = float(t["_area_ha"]) if t.get("_area_ha") else None
            cur.execute("INSERT OR IGNORE INTO water_bodies VALUES (?,?,?,?,?,?,?,?,?,?)", (
                e["type"], e["id"], nm, kn_name(t), wt, ha, round(lat, 6), round(lon, 6), did, t.get("wikidata")))
            web_water.append([nm, wt, round(lat, 5), round(lon, 5), round(ha, 1) if ha else None, e["type"][0] + str(e["id"])])

        for ref, n in sorted(nh.items(), key=lambda kv: int(re.sub(r"\D", "", kv[0]) or 0)):
            cur.execute("INSERT INTO national_highways VALUES (?,?,?)", (did, ref, n))

        web_courts, web_offices = [], []
        for e, lat, lon in courts:
            nm = en_name(e["tags"]) or "Court complex"
            cur.execute("INSERT OR IGNORE INTO courts VALUES (?,?,?,?,?,?)", (e["type"], e["id"], nm, lat, lon, did))
            if lat is not None:
                web_courts.append([nm, round(lat, 5), round(lon, 5), e["type"][0] + str(e["id"])])
        for e, lat, lon in offices:
            nm = en_name(e["tags"])
            k = office_kind(nm)
            cur.execute("INSERT OR IGNORE INTO revenue_offices VALUES (?,?,?,?,?,?,?)", (e["type"], e["id"], nm, k, lat, lon, did))
            if lat is not None:
                web_offices.append([nm, k, round(lat, 5), round(lon, 5), e["type"][0] + str(e["id"])])

        entry["taluks"] = taluk_names
        entry["nh"] = sorted(nh, key=lambda r: int(re.sub(r"\D", "", r) or 0))
        entry["counts"] = {"places": len(web_places), "water": len(web_water), "courts": len(web_courts), "offices": len(web_offices)}
        web_districts.append(entry)

        WEB_DIR.mkdir(parents=True, exist_ok=True)
        payload = {"places": web_places, "water": web_water, "courts": web_courts, "offices": web_offices, "nh": nh_pts}
        (WEB_DIR / f"d{did}.js").write_text(
            "window.SD_REAL_D=window.SD_REAL_D||{};window.SD_REAL_D[%d]=%s;\n" % (did, json.dumps(payload, ensure_ascii=False, separators=(",", ":"))),
            encoding="utf-8")
        print(f"  {name}: {len(taluk_names)} taluks, {len(web_places)} places, {len(web_water)} water bodies, "
              f"{len(entry['nh'])} NHs, {len(web_courts)} courts, {len(web_offices)} offices")

    con.commit()

    CSV_DIR.mkdir(exist_ok=True)
    for table in ["districts", "official_taluks", "taluks", "places", "water_bodies", "national_highways", "courts", "revenue_offices", "sources"]:
        rows = cur.execute(f"SELECT * FROM {table}")
        cols = [c[0] for c in rows.description]
        with open(CSV_DIR / f"{table}.csv", "w", newline="", encoding="utf-8-sig") as f:
            wr = csv.writer(f)
            wr.writerow(cols)
            wr.writerows(rows.fetchall())

    totals = {t: cur.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in
              ["districts", "taluks", "official_taluks", "places", "water_bodies", "national_highways", "courts", "revenue_offices"]}
    con.close()

    WEB_DIR.mkdir(parents=True, exist_ok=True)
    meta = {"generated": now, "totals": totals, "districts": web_districts, "attribution": [
        "Map data © OpenStreetMap contributors (ODbL 1.0)",
        "District statistics: Wikipedia, List of districts of Karnataka (CC BY-SA 4.0); population per Census 2011"]}
    (WEB_DIR / "index.js").write_text("window.SD_REAL=" + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("\nTOTALS", totals)


if __name__ == "__main__":
    main()
