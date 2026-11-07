# SafeDeed: real Karnataka land-context database

`safedeed_real.db` is a SQLite database of **real, open data** for all 31 districts of
Karnataka. `exports/` has the same tables as CSV files that open in Excel. The website reads
a compact copy from `assets/data/real/`.

## What's in it

| Table | What | Source |
| --- | --- | --- |
| `districts` | 31 districts (current names, with former names such as Ramanagara → Bengaluru South), HQ, date formed, Census 2011 population, area km², density | Wikipedia + OpenStreetMap |
| `official_taluks` | The official taluk list per district (242 taluks) | Wikipedia |
| `taluks` | Taluks with mapped boundaries (used to place villages in a taluk) | OpenStreetMap |
| `places` | Named villages, hamlets, towns and localities with latitude/longitude, taluk, and Kannada name where mapped | OpenStreetMap |
| `water_bodies` | Lakes, tanks (kere), reservoirs, ponds and rivers with coordinates and area in hectares. Includes unnamed tanks of 1 ha or more, for buffer checks | OpenStreetMap |
| `national_highways` | Which NH routes run through each district | OpenStreetMap |
| `courts` | Court complexes with coordinates | OpenStreetMap |
| `revenue_offices` | Sub-Registrar, Tahsildar / taluk, Nada Kacheri and survey offices | OpenStreetMap |
| `sources` | Where each dataset came from, its licence and the retrieval date | — |

Example query:

```sql
SELECT d.name, COUNT(*) AS lakes
FROM water_bodies w JOIN districts d ON d.id = w.district_id
GROUP BY d.name ORDER BY lakes DESC;
```

## What's deliberately NOT in it

There are no ownership records: no owner names, survey-number holders, charges or court
cases on individuals. Those are personal records. Publishing them, or putting a risk verdict
next to a named person's land, would be a privacy and defamation problem. Bulk-pulling them
from Bhoomi or Kaveri also breaks those portals' terms. The Land Health Reports on the site
use illustrative ownership data on top of this real geography.

## How complete it is

OpenStreetMap coverage is uneven. The Bengaluru region and towns are mapped densely, while
many rural villages are still missing from OSM. Treat counts as "mapped in OSM", not "exists".

## Rebuild / refresh

The quick way, about 20 seconds once the file is downloaded:

```bash
pip install osmium shapely
# download https://download.openstreetmap.fr/extracts/asia/india/karnataka-latest.osm.pbf (~125 MB)
python data/scripts/extract_pbf.py karnataka-latest.osm.pbf
python data/scripts/build_db.py      # builds the .db, the CSVs and the website files
```

The slow alternative, with no big download: `python data/scripts/collect_osm.py` queries the public
Overpass servers one district at a time and caches each one in `data/raw/`. It's resumable, but
it can take hours when those servers are busy.

## Licences / attribution (required)

- Map data © OpenStreetMap contributors, licensed under the
  [Open Database Licence (ODbL 1.0)](https://www.openstreetmap.org/copyright). If you share a
  modified version of this database, it must stay under the ODbL.
- District statistics: Wikipedia, *List of districts of Karnataka*, licensed under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Population figures are
  from Census of India 2011.
