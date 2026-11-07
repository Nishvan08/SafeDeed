"""Collect real, open Karnataka land-context data from OpenStreetMap (Overpass API).

Per district: taluks, villages/places (with coordinates), named water bodies
(lakes, tanks, reservoirs), national-highway segments, courthouses and revenue /
registration offices. Raw JSON is cached in data/raw/ so the run can resume.

Data (c) OpenStreetMap contributors, ODbL 1.0 — https://www.openstreetmap.org/copyright
Run:  python data/scripts/collect_osm.py
"""
import json
import pathlib
import time
import urllib.parse
import urllib.request

RAW = pathlib.Path(__file__).resolve().parent.parent / "raw"
RAW.mkdir(parents=True, exist_ok=True)
ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]
UA = "SafeDeed-student-prototype/1.0 (open-data research)"


def overpass(query, attempts=8):
    body = urllib.parse.urlencode({"data": query}).encode()
    for i in range(attempts):
        url = ENDPOINTS[i % len(ENDPOINTS)]
        req = urllib.request.Request(url, data=body, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=420) as r:
                data = json.loads(r.read().decode("utf-8"))
            if data.get("remark", "").lower().startswith(("runtime error", "error")):
                raise RuntimeError(data["remark"][:120])
            return data
        except Exception as e:  # 429 / 502 / 504 under load: rotate server, back off, retry
            wait = 20 * (i + 1)
            print(f"   retry {i + 1}/{attempts} ({url.split('/')[2]}): {e} — sleeping {wait}s", flush=True)
            time.sleep(wait)
    raise RuntimeError("Overpass query failed on every server")


DISTRICTS_Q = """[out:json][timeout:120];
area["name"="Karnataka"]["admin_level"="4"]->.ka;
rel(area.ka)["admin_level"="5"]["boundary"="administrative"];
out tags;"""

DISTRICT_Q = """[out:json][timeout:380];
rel({rid})->.d;
.d out tags;
.d map_to_area->.da;
rel(area.da)["admin_level"="6"]["boundary"="administrative"]->.taluks;
foreach.taluks->.t(
  .t out tags;
  .t map_to_area->.ta;
  node(area.ta)["place"~"^(village|hamlet|town|city|suburb|neighbourhood|locality)$"];
  out ids;
);
node(area.da)["place"~"^(village|hamlet|town|city|suburb|neighbourhood|locality)$"]->.places;
.places out qt;
nwr(area.da)["natural"="water"]["name"]->.water;
.water out center qt;
way(area.da)["highway"]["ref"~"NH",i]->.nh;
.nh out tags qt;
nwr(area.da)["amenity"="courthouse"]->.courts;
.courts out center qt;
nwr(area.da)["name"~"sub[- ]?registrar|tahsildar|tehsildar|taluk office|taluk office|nada ?kacheri|revenue|survey office|land records",i]->.offices;
.offices out center qt;"""


def main():
    dpath = RAW / "districts.json"
    if not dpath.exists():
        dpath.write_text(json.dumps(overpass(DISTRICTS_Q), ensure_ascii=False), encoding="utf-8")
    districts = json.loads(dpath.read_text(encoding="utf-8"))["elements"]
    print(f"{len(districts)} districts", flush=True)

    for n, d in enumerate(sorted(districts, key=lambda e: e["tags"].get("name", "")), 1):
        out = RAW / f"district_{d['id']}.json"
        name = d["tags"].get("name")
        if out.exists():
            print(f"[{n}/{len(districts)}] {name}: cached", flush=True)
            continue
        t0 = time.time()
        try:
            data = overpass(DISTRICT_Q.format(rid=d["id"]))
        except RuntimeError as e:
            print(f"[{n}/{len(districts)}] {name}: SKIPPED ({e}) — re-run the script to fill it in", flush=True)
            continue
        out.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        print(f"[{n}/{len(districts)}] {name}: {len(data['elements'])} elements in {time.time() - t0:.0f}s", flush=True)
        time.sleep(8)  # be polite to the public Overpass server


if __name__ == "__main__":
    main()
