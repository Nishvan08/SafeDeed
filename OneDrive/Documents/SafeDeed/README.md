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
| `for-landowners.html` | Free Seller Protection Toolkit — Record Health Check + Fair Price Benchmark (with charts) |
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
- **Any input works.** A free-form entry (District + Taluk + survey no.) is hashed to one of the
  handful of plots marked `fallback: true` and relabelled with your inputs. The other ~19 are
  browse-only. Deep link any of them: `?example=<slug>` (e.g. `?example=high-risk`, `?example=kiadb-acquired`).
- **Three headline examples** are also wired to quick chips: `clean` (Sadahalli 32/4, low),
  `inherited` (Sarjapura 45/2, medium), `high-risk` (Attibele 88, PTCL — high).
- **Payment is a UI-only stub.** "Order full report" just disables itself.
- **Print / Save PDF** on any report uses the browser print dialog (print styles included).

## Project structure

```
SafeDeed/
├─ index.html  check-a-plot.html  for-landowners.html
├─ how-it-works.html  about.html  dashboard.html
└─ assets/
   ├─ css/styles.css        design system — warm terracotta / earth tones
   └─ js/
      ├─ icons.js           inline SVG icon set
      ├─ data.js            ALL mock data (plots, benchmarks, impact, verifications)
      ├─ charts.js          hand-rolled SVG bar / range / donut charts
      ├─ report.js          plot resolution + Land Health Report renderer
      ├─ ui.js              shared banner / nav / footer, mobile menu, accordions
      ├─ checkaplot.js      "Check a Plot" page controller
      ├─ landowners.js      Record Health Check + Fair Price Benchmark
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
