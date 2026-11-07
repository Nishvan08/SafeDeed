# SafeDeed — Product Specification
### Land Title Verification & Fraud Protection for Rural Landowners
*Spec for building a demo-able prototype / website*

---

## 1. One-Line Pitch

SafeDeed is an independent land verification platform that produces a standardized "Land Health Report" for any plot of land in India — catching title fraud, disputes, and boundary issues before money changes hands — while giving small and rural landowners free tools to protect themselves from exploitation.

---

## 2. The Problem (for context/copy use)

- Nearly **two-thirds of all civil court cases in India** are land and property disputes.
- **86% of Indian farmers** are small/marginal landholders, owning just 1–2 fragmented acres on average.
- Most rural households have **four or more unresolved land-record problems** they don't know about (missing documents, boundary mismatches, title errors).
- In some villages, only **~10% of families** hold complete documentation for the land they live on or farm.
- Because formal records can't be trusted, people only buy land from someone they personally know — leaving those without strong networks (especially rural sellers) exposed to fraud, distress sales, and multi-year litigation that outlives them and burdens their heirs.

---

## 3. Who It's For (Personas)

1. **The Buyer** — an individual or family purchasing land (residential, agricultural, or investment), worried about fraud, fake documents, or disputed titles. Willing to pay for peace of mind before a large purchase.
2. **The Rural Seller** — a small/marginal landowner, often with incomplete documentation, vulnerable to being lowballed by brokers or having land grabbed via forged paperwork. Cannot afford legal help. Needs free/subsidized protection.
3. **The Heir** — inherits land along with an unresolved dispute or messy paperwork trail; needs help organizing evidence and understanding their claim.
4. **The Institutional Customer** (later stage) — banks/NBFCs needing title verification for land-collateralized loans, or real estate marketplaces wanting to license a "verified" badge.

---

## 4. Core Product Components

### 4.1 Land Health Report (core paid product)
A structured report for any plot, covering:
- **Chain of Title** — ownership history reconstructed from available records
- **Encumbrance Check** — loans, mortgages, or claims registered against the plot
- **Litigation Search** — any pending or past court cases tied to the plot
- **Boundary Verification** — GPS-geotagged, photo-documented physical boundary check by a local field agent
- **Legal Eligibility Check** — confirms the seller can legally sell to this buyer (state-specific agricultural land restrictions, etc.)
- **Risk Score** — an overall verdict (e.g., Low / Medium / High Risk) with a plain-language explanation

### 4.2 Seller Protection Toolkit (free/subsidized)
- **Record Health Check** — landowner submits their documents; SafeDeed flags issues before they try to sell
- **Fair Price Benchmark** — shows recent comparable sales in the area so sellers know their land's worth before a broker quotes them
- **Fraud Alerts** — notifies a landowner if their plot's documents appear to be circulating elsewhere (proxy for detecting attempted fraud)

### 4.3 Trust Marketplace (future/phase 2 — can be a stubbed/demo page)
- Verified plot listings, each carrying its Land Health Report badge
- Licensing API concept for existing marketplaces (99acres, MagicBricks, etc.)

---

## 5. Website / Prototype Structure

This is the recommended page-by-page structure for a demo-able prototype (a marketing + interactive-demo site, not a full production transactional system):

### Page 1 — Landing Page
- Hero section: headline + one-line pitch + CTA ("Check a Plot" / "Get a Land Health Report")
- Problem section: the 4 key stats as large callouts (2/3, 86%, 4+, 10%)
- "Who this protects" — 2-column split: Buyers vs. Sellers
- How it works — 3-4 step visual (submit plot details → verification → report delivered)
- Trust/credibility section (placeholder logos, "as seen at KRITI BITS Pilani SVC" or similar, since this is a course project)
- Footer with CTA repeated

### Page 2 — "Check a Plot" / Get a Report (interactive demo flow)
This is the centerpiece interactive feature. Suggested flow:
1. **Input form** — plot location (state/district, survey number or address), seller name, buyer name (optional)
2. **"Processing" animation** — simulate the multi-step check (chain of title → encumbrance → litigation → boundary → legal eligibility), each step lighting up in sequence
3. **Sample Report output** — a rendered mock "Land Health Report" with:
   - Overall Risk Score badge (color-coded: green/yellow/red)
   - Expandable sections for each check performed
   - A sample flagged issue (e.g., "⚠ Pending litigation found — Case #XXXX, filed 2019") to make the demo feel real
   - Downloadable/printable report layout

> Since this is a prototype, this flow can run on **mocked/sample data** (2-3 pre-built example plots — one "clean," one "flagged issue," one "high risk") rather than live government record integration.

### Page 3 — For Landowners (Seller Protection)
- Explains the free toolkit
- Simple "Check My Land Records" form (same mocked backend pattern)
- Fair price benchmark demo — enter location + plot size, get a sample price range with a chart

### Page 4 — How It Works / Methodology
- Explains the verification process in more depth
- Explains the tech-vs-legal division (tech coordinates, doesn't replace lawyers)
- Good place for the "risks we're watching / how we mitigate them" content from the pitch deck

### Page 5 — About / Team / Impact
- Mission statement, the closing vision line ("Land trust in India today lives only in personal networks...")
- Team bios
- Impact metrics dashboard (mocked numbers with a note "illustrative example data")

### Optional: Page 6 — Dashboard Demo (if you want to show the buyer/seller-facing product, not just marketing)
- A simple mocked dashboard showing "My Verifications" list, status per plot, and a way to view any completed report

---

## 6. Suggested Data Model (for the interactive demo)

```
Plot {
  id
  survey_number
  state
  district
  address
  size_acres
  risk_score: "low" | "medium" | "high"
  chain_of_title: [{owner_name, from_date, to_date, transaction_type}]
  encumbrances: [{type, amount, holder, status}]
  litigation: [{case_number, court, status, filed_date, summary}]
  boundary_verified: boolean
  boundary_notes: string
  legal_eligibility: {eligible: boolean, notes: string}
}

Report {
  id
  plot_id
  requested_by
  requested_at
  status: "processing" | "complete"
  overall_verdict: string
}

FairPriceBenchmark {
  district
  size_range
  price_per_acre_low
  price_per_acre_high
  sample_size
}
```

Seed the prototype with **3 example plots**:
1. A clean plot (low risk, everything verified)
2. A plot with a resolved-but-notable history (medium risk — e.g., a past ownership transfer via inheritance, fully documented)
3. A high-risk plot (active litigation + boundary mismatch flagged)

---

## 7. Suggested Tech Stack (for Claude Code to build a demo prototype)

Since this is a **showable prototype**, not a production system with real government data integrations, favor speed and polish over backend complexity:

- **Frontend:** React + Tailwind CSS (or plain HTML/CSS/JS if keeping it lightweight) — single-page app or a few routed pages
- **Mock backend:** Simple JSON files or an in-memory/localStorage-free mock API (no real auth needed for a demo) — since this is a pitch/course prototype, hardcoded sample data is appropriate and faster to build than a real database
- **Charts:** for the fair-price benchmark and impact metrics, a lightweight charting library (Chart.js or Recharts)
- **Deployment:** static hosting is enough (Vercel/Netlify) if it's purely a demo

If Nish wants a slightly more "real" feel: a lightweight FastAPI or Node/Express backend serving the mocked JSON data (mirrors his TCS OPS COMMAND CENTER experience — FastAPI + deterministic backend, narrative/UI polish on top) would work well and he's already comfortable with that stack.

---

## 8. Visual/Brand Direction

- **Palette:** Warm terracotta / earth tones (already used in the pitch deck) — Terracotta `#B85042`, Sand `#E7E8D1`, Sage `#A7BEAE`, Dark `#3A2E2A` — for brand consistency with the deck
- **Tone:** Trustworthy, clear, non-corporate-jargon. Avoid generic fintech blue.
- **Motif:** Circular badges/icons for risk scores and verification checks (consistent with deck's icon-in-circle style)

---

## 9. What NOT to Overbuild for a Prototype

To keep this buildable and demo-ready without scope creep:
- No real integration with actual state land record portals (mock it)
- No real payment processing (a "Pay ₹5,000 for full report" button can be a UI-only stub)
- No real user authentication system needed unless specifically wanted — a simple demo login or none at all is fine
- No real document upload/OCR pipeline — a file upload UI that "processes" into a mocked result is enough to convey the concept

---

## 10. Key Messaging to Reuse in Copy

- *"Land trust in India today lives only in personal networks. We're building the institution that lets that trust scale."*
- *"A CIBIL score for land."* (useful shorthand for the Land Health Report concept)
- *"Trust isn't prompted — it's architected."* (Nish's own line from a prior project, fits well as a philosophy statement here too)

---

**End of spec.** This document is meant to be handed directly to Claude Code as a build brief — it covers problem framing, page structure, data shape, and stack recommendations so the prototype can be built in one focused session.
