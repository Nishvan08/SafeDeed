# SafeDeed — prototype site

> Land title verification & fraud protection for landowners.
> A demo-able marketing + interactive-demo site running entirely on **illustrative mock data**.

**Scope: Karnataka** (launch state) — the peri-urban Bengaluru belt, where conversion fraud and
PTCL / granted-land disputes concentrate and where Bhoomi + Kaveri make the core records reachable.
The interactive flows reference real Karnataka systems (RTC, Mutation Register, Kaveri EC, Dishaank,
11E sketch, eCourts, PTCL) but touch none of them — all data is fabricated.

Built to the brief in [`SafeDeed_Product_Spec.md`](SafeDeed_Product_Spec.md).

## Run it

No build step, no dependencies, no server required.

- **Double-click `index.html`**, or
- Serve the folder statically:
  ```bash
  npx serve .
  ```
- **Deploy:** drag this folder onto [Netlify Drop](https://app.netlify.com/drop) or run `vercel` — it's all static.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Landing page — pitch, the 4 problem stats, buyers vs. sellers, how it works, closing vision |
| `check-a-plot.html` | **Centerpiece.** Enter a plot → 5-step processing animation → rendered Land Health Report |
| `for-landowners.html` | Seller Protection Toolkit — Record Health Check (the same five-check engine, opened only for the recorded owner), heir guidance |
| `how-it-works.html` | Methodology, the tech-vs-legal division, "risks we're watching" |
| `about.html` | Mission, illustrative impact dashboard, team bios (placeholders) |
| `dashboard.html` | Optional product view — "My Verifications" list, click through to any completed report |

## Interactive demo notes

- **Form validation.** "Check a Plot" and "Check my land records" require their fields (survey no.,
  district, taluk / owner name) and show inline errors — an empty form no longer submits.
- **27-example library** (`assets/js/data.js` → `PLOTS`), all peri-urban Bengaluru, filterable by
  verdict on the Check-a-Plot page. Real Karnataka failure modes: PTCL / granted land, un-mutated
  deeds, GPA-only sellers, missing co-owner consent, B-khata, Akrama-Sakrama, lapsed conversion,
  no 11E sub-division, lake / rajakaluve buffers, KIADB & NHAI acquisition, minor's share sold
  without court sanction, double registration, e-swathu "revenue sites", court attachment,
  fabricated mother deed, and several genuinely clean plots.
- **Any input works.** A typed-in entry (District + Taluk + survey no.) is hashed to one of the
  handful of plots marked `fallback: true` and relabelled with your inputs. The other ~19 are
  browse-only. Deep link any of them: `?example=<slug>` (e.g. `?example=high-risk`, `?example=kiadb-acquired`).
- **Three headline examples** are also wired to quick chips: `clean` (Sadahalli 32/4, low),
  `inherited` (Sarjapura 45/2, medium), `high-risk` (Attibele 88, PTCL — high).
- **No money anywhere.** The site deliberately carries no prices, fees, payments or monetary figures.
- **Print / Save PDF** on any report uses the browser print dialog (print styles included).

## How the five checks work

Clicking **Run the checks** runs a real verification engine ([assets/js/checks.js](assets/js/checks.js)),
not an animation. It reads the plot's records and computes every finding and the final verdict.

| Check | What it actually does | Data it reads |
| --- | --- | --- |
| Chain of Title | Walks every transfer and flags gaps, unregistered links, transfers inside a grant's non-alienation period, deeds missing from the SRO index, competing chains, missing mutations, name mismatches, GPA sellers, co-owner consent and minors' shares | `records.js` (demo RTC, mutation register, Kaveri index) |
| Encumbrance | Classifies each EC entry as an active charge, a cleared-but-unrecorded charge, lis pendens, attachment, acquisition or competing deed | `records.js` (demo EC) |
| Litigation | Searches the court index by survey number and every owner's name in the chain, district by district, including unrelated decoy cases | `records.js` (demo court index) |
| Boundary | Checks the survey record (encroachment, buffers, 11E for part-sales), then locates the village in the real map data and measures distance to lakes (edge estimated from area) and national highways | `records.js` + **real** OpenStreetMap data |
| Legal eligibility | A rules engine covering PTCL grant periods (against today's date), Inam, acquisition notices, court orders, DC conversion status, B-khata, unapproved layouts, building deviations and tenancy endorsements | results of the checks above |

The verdict is derived from the findings: any **blocking** finding gives High risk, any **fix-first**
finding gives Medium, and everything else is Low. A survey number that isn't in the demo record store
gets **Not Verified**. Its title, encumbrance and legal checks report "no record found", while the court
search and the map checks still run.

Ownership records are illustrative because real RTC, EC and court records aren't reachable from a demo.
In production, the same engine would read Bhoomi, Kaveri and eCourts instead of `records.js`.

## Project structure

```
SafeDeed/
├─ index.html  check-a-plot.html  for-landowners.html
├─ how-it-works.html  about.html  dashboard.html
└─ assets/
   ├─ css/styles.css        design system — warm terracotta / earth tones
   └─ js/
      ├─ icons.js           inline SVG icon set
      ├─ records.js         demo record store: 27 plots as structured RTC / deed / EC / survey data + court index
      ├─ checks.js          the verification engine (5 checks + computed verdict)
      ├─ data.js            landowner issue sets, impact, dashboard list
      ├─ charts.js          hand-rolled SVG bar / range / donut charts
      ├─ report.js          plot resolution + Land Health Report renderer
      ├─ ui.js              shared banner / nav / footer, mobile menu, accordions
      ├─ checkaplot.js      "Check a Plot" page controller
      ├─ landowners.js      Record Health Check (runs checks.js from the owner's side)
      ├─ dashboard.js       "My Verifications" + inline report view
      └─ impact.js          About-page impact charts
```

Shared header/footer are injected by `ui.js` into `data-partial` placeholders, so nav stays in
sync across pages without a build step.

## Brand

Terracotta `#B85042` · Sand `#E7E8D1` · Sage `#A7BEAE` · Dark `#3A2E2A`.
Serif display type, circular badge/icon motif for risk scores and checks.

---

*Prototype for KRITI, BITS Pilani SVC. Not connected to any government land-record system; not legal advice.*
