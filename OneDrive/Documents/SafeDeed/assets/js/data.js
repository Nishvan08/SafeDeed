/* =====================================================================
   SafeDeed — mock data for the interactive demo
   SCOPE: Karnataka (launch state) — peri-urban Bengaluru belt.

   25 example plots covering real Karnataka failure modes. All names,
   survey numbers, cases and figures are FABRICATED. Nothing here is
   connected to Bhoomi, Kaveri, Dishaank, eCourts or any live system.

   `fallback: true` marks the handful of archetypes used to synthesise a
   report for free-form input; the rest are browsable in the library.
   ===================================================================== */
(function (global) {

  const PLOTS = [

    /* ================= LOW RISK ================= */
    {
      id: "SD-BLR-3204", slug: "clean", fallback: true,
      label: "Clean converted plot", risk_score: "low",
      summary: "DC-converted, clean RTC/MR, Kaveri EC clear 30 years, no grant history.",
      survey_number: "32/4", state: "Karnataka", district: "Bengaluru Rural", taluk: "Devanahalli",
      address: "Sadahalli, Devanahalli Taluk, Bengaluru Rural",
      size_acres: 1.2, land_use: "Converted — residential (NA)", seller: "Manjunath H. R.",
      overall_verdict:
        "No issues across all five checks. The RTC and mutation register show a clean, continuous chain; the Kaveri Encumbrance Certificate is clear for 30 years; there are no court or revenue proceedings; the 11E sketch matches the ground; and the land is DC-converted with no grant / PTCL history. Safe to proceed with a standard sale deed.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Byrappa (recorded holder)", from_date: "1962", to_date: "2001", transaction_type: "Ancestral — carried in the RTC" },
        { owner_name: "Byrappa → Manjunath H. R.", from_date: "2001", to_date: "Present", transaction_type: "Registered sale deed; mutation (MR) recorded" }
      ],
      chain_note: "Both transfers are backed by a registered document and a matching MR entry. The DC conversion order (2019) is on record. No gaps.",
      encumbrances: [],
      encumbrance_note: "Kaveri Encumbrance Certificate for 1994–2024 shows no subsisting mortgage, lien or court attachment.",
      litigation: [],
      litigation_note: "No matches in eCourts, the Karnataka High Court, or the Assistant Commissioner's records against the owner or the survey number.",
      boundary_verified: true,
      boundary_notes: "Field agent visit on record. All corners match the Dishaank map and the digitally-signed 11E sketch. No rajakaluve or tank-bed buffer on the parcel. GPS-tagged photos on file.",
      legal_eligibility: { eligible: true, notes: "Since the 2020 repeal of Sections 79A & 79B of the Karnataka Land Reforms Act, any person may buy this land. It is DC-converted and has no Darkhast / grant history. Sale is permitted." }
    },

    {
      id: "SD-KOL-7602", slug: "clean-agri", fallback: false,
      label: "Clean agricultural plot", risk_score: "low",
      summary: "Clean agricultural chain, prompt mutations, no dispute. Conversion only needed if you build.",
      survey_number: "76/2", state: "Karnataka", district: "Kolar", taluk: "Malur",
      address: "Tekal, Malur Taluk, Kolar",
      size_acres: 3.0, land_use: "Agricultural", seller: "Chikkanna G.",
      overall_verdict:
        "A clean agricultural holding. The chain is continuous and mutated on time, the EC is clear, and there are no proceedings. The land is not converted — that is normal for farmland and only matters if the buyer intends to build, in which case DC conversion will be needed.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Govindappa", from_date: "1975", to_date: "2003", transaction_type: "Registered purchase; RTC + MR in his name" },
        { owner_name: "Govindappa → Chikkanna G. (son)", from_date: "2003", to_date: "Present", transaction_type: "Registered gift deed; mutation recorded" }
      ],
      chain_note: "Father-to-son gift, registered and mutated the same year. No unregistered links.",
      encumbrances: [],
      encumbrance_note: "Kaveri EC for the last 30 years is clear.",
      litigation: [],
      litigation_note: "No court or revenue proceedings found.",
      boundary_verified: true,
      boundary_notes: "All four boundaries match the Dishaank map and the akarband. Bunds and a well are where the sketch shows them.",
      legal_eligibility: { eligible: true, notes: "Buyer eligibility is unrestricted (79A/79B repealed, 2020). No grant history. The land is agricultural; DC conversion (fee + roughly 3–6 months) is needed before any non-agricultural use." }
    },

    {
      id: "SD-BLR-0022", slug: "clean-layout-site", fallback: false,
      label: "Sanctioned layout site", risk_score: "low",
      summary: "Sanctioned BMRDA layout, released site, A-khata, approved plan, EC clear.",
      survey_number: "22 (Site 14)", state: "Karnataka", district: "Bengaluru Rural", taluk: "Nelamangala",
      address: "Sompura Layout, Nelamangala Taluk, Bengaluru Rural",
      size_acres: 0.06, land_use: "Residential site (BMRDA-approved layout)", seller: "S. Anitha",
      overall_verdict:
        "A released site in a BMRDA-sanctioned layout with a clean title. The parent land was converted and the layout approved before sub-division, the site has an A-khata, and the EC is clear. This is about as low-risk as a peri-urban plot gets.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Developer (Sompura Layout)", from_date: "2011", to_date: "2016", transaction_type: "Converted parent land; BMRDA layout approval; release of sites" },
        { owner_name: "Developer → S. Anitha", from_date: "2016", to_date: "Present", transaction_type: "Registered sale deed for Site 14; A-khata transferred" }
      ],
      chain_note: "Parent survey number was converted and the layout sanctioned before the site was carved out. Release deed and khata are on record.",
      encumbrances: [],
      encumbrance_note: "EC for the site since formation (2016) is clear. No developer-side mortgage subsists on this site.",
      litigation: [],
      litigation_note: "No proceedings against the site, the layout or the owner.",
      boundary_verified: true,
      boundary_notes: "Site dimensions match the approved layout plan and the sanctioned plan. Corner pegs in place.",
      legal_eligibility: { eligible: true, notes: "Converted residential site in an approved layout with A-khata. No buyer restriction. Sale is permitted." }
    },

    {
      id: "SD-RMN-1453", slug: "clean-partition", fallback: false,
      label: "Cleanly partitioned inheritance", risk_score: "low",
      summary: "Inherited but promptly settled by registered partition; each share separately khata'd.",
      survey_number: "145/3", state: "Karnataka", district: "Ramanagara", taluk: "Kanakapura",
      address: "Harohalli, Kanakapura Taluk, Ramanagara",
      size_acres: 2.2, land_use: "Agricultural", seller: "Devaraju M.",
      overall_verdict:
        "An inherited plot that was handled properly. On the father's death the four siblings executed a registered partition deed, each share was separately mutated and khata'd, and the seller owns his share outright. Clean.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Muniyappa", from_date: "1980", to_date: "2014", transaction_type: "Registered purchase" },
        { owner_name: "Muniyappa → four children", from_date: "2014", to_date: "2015", transaction_type: "Inheritance; registered partition deed within a year" },
        { owner_name: "Partition → Devaraju M. (Sy 145/3)", from_date: "2015", to_date: "Present", transaction_type: "Separate khata for his share; mutation recorded" }
      ],
      chain_note: "The partition is a registered deed and every resulting share has its own khata. No heir retains an unrecorded claim.",
      encumbrances: [],
      encumbrance_note: "EC clear for 30 years.",
      litigation: [],
      litigation_note: "No family or third-party litigation found.",
      boundary_verified: true,
      boundary_notes: "Sub-divided boundaries match the podi sketch prepared at partition and the Dishaank layer.",
      legal_eligibility: { eligible: true, notes: "No buyer restriction. Agricultural land; conversion needed only for non-agricultural use. No grant history." }
    },

    {
      id: "SD-BLR-5801", slug: "clean-recent-purchase", fallback: false,
      label: "Recent clean purchase", risk_score: "low",
      summary: "Bought 2016 with a clear EC, e-khata updated, boundary matches Dishaank.",
      survey_number: "58/1", state: "Karnataka", district: "Bengaluru Rural", taluk: "Doddaballapura",
      address: "Rajanukunte, Doddaballapura Taluk, Bengaluru Rural",
      size_acres: 1.5, land_use: "Converted — residential (NA)", seller: "Farhan Q.",
      overall_verdict:
        "Purchased in 2016 after a proper title check, converted, e-khata updated in the current owner's name, EC clear since. No proceedings and the boundary matches the map. Low risk.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Krishnamurthy", from_date: "1998", to_date: "2016", transaction_type: "Registered purchase; converted 2012" },
        { owner_name: "Krishnamurthy → Farhan Q.", from_date: "2016", to_date: "Present", transaction_type: "Registered sale deed; e-khata transferred" }
      ],
      chain_note: "Two registered transfers, both mutated. Conversion order predates the last sale.",
      encumbrances: [],
      encumbrance_note: "EC clear from 2016 to date. No home-loan charge subsists.",
      litigation: [],
      litigation_note: "No matches in eCourts or the High Court.",
      boundary_verified: true,
      boundary_notes: "Boundaries match Dishaank and the 11E sketch. No buffer overlap.",
      legal_eligibility: { eligible: true, notes: "Converted residential land, no buyer restriction, no grant history. Sale is permitted." }
    },

    /* ================= MEDIUM RISK ================= */
    {
      id: "SD-BLR-4502", slug: "inherited", fallback: true,
      label: "Inherited, documented", risk_score: "medium",
      summary: "Late-but-documented inheritance, an uncancelled PACS charge, a rajakaluve-buffer edge, unconverted.",
      survey_number: "45/2", state: "Karnataka", district: "Bengaluru Urban", taluk: "Anekal",
      address: "Sarjapura, Anekal Taluk, Bengaluru Urban",
      size_acres: 1.8, land_use: "Agricultural (not converted)", seller: "Lakshmamma K.",
      overall_verdict:
        "Fundamentally sound but close three things first. The 2015 inheritance was mutated late (2018) but is backed by a registered release deed. A repaid PACS crop loan is still shown as a charge in the MR. The eastern edge touches a notified rajakaluve buffer. And the land is still agricultural — DC conversion is needed before construction. None of these block a sale.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Kempegowda", from_date: "1978", to_date: "2015", transaction_type: "Registered purchase; RTC + MR in his name" },
        { owner_name: "Kempegowda → three sons (heirs)", from_date: "2015", to_date: "2018", transaction_type: "Inheritance; mutation under Sec. 128 delayed" },
        { owner_name: "Heirs → Lakshmamma K. (sole)", from_date: "2018", to_date: "Present", transaction_type: "Registered release / family settlement deed" }
      ],
      chain_note: "Mutated only in 2018 after a registered release deed in which the other heirs gave up their share. Current title is clean; keep that deed in the file.",
      encumbrances: [
        { type: "Crop loan (PACS)", amount: "₹1,60,000", holder: "Sarjapura PACS / DCC Bank", status: "Repaid 2022 — charge still shown in the MR column" }
      ],
      encumbrance_note: "No-dues letter on file. The charge is still visible because the cancellation entry hasn't been made. Get it removed before registration.",
      litigation: [],
      litigation_note: "No court cases found against the plot or the owner.",
      boundary_verified: true,
      boundary_notes: "Three of four boundaries match the Dishaank map. The eastern edge falls within a notified rajakaluve buffer — about 0.08 acre affected. Re-fix the saleable extent with a fresh 11E / podi sketch.",
      legal_eligibility: { eligible: true, notes: "No buyer restriction (79A/79B repealed, 2020). No grant history. The land is agricultural — DC conversion (fee + roughly 3–6 months) is required before residential use." }
    },

    {
      id: "SD-BLR-1204", slug: "b-khata", fallback: true,
      label: "B-khata property", risk_score: "medium",
      summary: "Only a BBMP B-khata (unauthorised layout); needs A-khata regularisation before a bank will lend.",
      survey_number: "12/4A", state: "Karnataka", district: "Bengaluru Urban", taluk: "Bengaluru East",
      address: "Kadugodi, Bengaluru East Taluk, Bengaluru Urban",
      size_acres: 0.09, land_use: "Residential (B-khata)", seller: "Prakash Rao",
      overall_verdict:
        "The ownership itself is not in dispute, but the property sits in an unapproved layout and holds only a BBMP B-khata. That limits resale, blocks most home loans, and exposes the buyer to betterment charges or demolition risk until it is regularised to an A-khata. Treat the price accordingly.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Revenue-layout developer", from_date: "2006", to_date: "2013", transaction_type: "Sites carved on converted land without BBMP/BMRDA layout approval" },
        { owner_name: "Developer → Prakash Rao", from_date: "2013", to_date: "Present", transaction_type: "Registered sale deed; B-khata issued" }
      ],
      chain_note: "The sale deeds are registered and the chain is traceable. The defect is regulatory — the layout was never sanctioned — not a break in title.",
      encumbrances: [],
      encumbrance_note: "EC is clear. Note that a clear EC does not cure the B-khata status.",
      litigation: [],
      litigation_note: "No litigation on this specific site. Some plots in the same layout have faced BBMP notices.",
      boundary_verified: true,
      boundary_notes: "Dimensions match the (unapproved) layout sketch. No encroachment seen, but road widths do not meet approved-layout norms.",
      legal_eligibility: { eligible: true, notes: "Sale can be registered, but the buyer should treat A-khata regularisation (and its charges) as a condition and price it in. Bank funding is unlikely until then." }
    },

    {
      id: "SD-BLR-8806", slug: "akrama-sakrama", fallback: false,
      label: "Building deviation pending", risk_score: "medium",
      summary: "Title is clean but the building has setback deviations pending under Akrama-Sakrama.",
      survey_number: "88/6", state: "Karnataka", district: "Bengaluru Urban", taluk: "Yelahanka",
      address: "Yelahanka, Bengaluru Urban",
      size_acres: 0.11, land_use: "Residential (with structure)", seller: "R. Sudha",
      overall_verdict:
        "The land title is clean and marketable. The issue is the structure on it: the building exceeds sanctioned setbacks and floor area and relies on the Akrama-Sakrama scheme, whose application is pending and whose validity has been litigated. A buyer takes on the risk that the deviation is never regularised.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "K. Ramaiah", from_date: "1994", to_date: "2009", transaction_type: "Registered purchase of converted site" },
        { owner_name: "K. Ramaiah → R. Sudha", from_date: "2009", to_date: "Present", transaction_type: "Registered sale deed; mutation recorded" }
      ],
      chain_note: "Two clean registered transfers. The site is converted and khata'd.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "No suit on this property. The Akrama-Sakrama scheme generally has been the subject of litigation.",
      boundary_verified: true,
      boundary_notes: "Plot boundary matches the sanctioned plan. The building footprint does not — front and side setbacks are short and there is an unsanctioned floor.",
      legal_eligibility: { eligible: true, notes: "Land sale is permitted. The building deviation is a separate, unresolved regulatory exposure — make it a disclosed condition and discount for it." }
    },

    {
      id: "SD-BLR-0033", slug: "name-mismatch", fallback: false,
      label: "Name mismatch across records", risk_score: "medium",
      summary: "Owner's name is spelt two ways across the deed and the RTC; a rectification deed clears it.",
      survey_number: "33", state: "Karnataka", district: "Bengaluru Rural", taluk: "Nelamangala",
      address: "Nelamangala Town, Bengaluru Rural",
      size_acres: 1.0, land_use: "Agricultural", seller: "Muniraju / Muniraj",
      overall_verdict:
        "A paperwork problem, not an ownership problem. The seller is recorded as 'Muniraju' on the RTC and 'Muniraj' on the 2007 sale deed, and his Aadhaar spells it a third way. Buyers and sub-registrars will stall on this. A registered rectification deed plus a single-and-same-person affidavit fixes it.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Lakshmi Narayana", from_date: "1988", to_date: "2007", transaction_type: "Registered purchase" },
        { owner_name: "Lakshmi Narayana → Muniraj(u)", from_date: "2007", to_date: "Present", transaction_type: "Registered sale deed; MR carries a variant spelling" }
      ],
      chain_note: "The transfer is registered and mutated; only the name spelling is inconsistent across the deed, the RTC and ID.",
      encumbrances: [],
      encumbrance_note: "EC clear (searched under both spellings).",
      litigation: [],
      litigation_note: "No litigation under either spelling.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the Dishaank map.",
      legal_eligibility: { eligible: true, notes: "No buyer restriction. Register a rectification deed and a same-person affidavit before, or at the time of, sale." }
    },

    {
      id: "SD-BLR-6102", slug: "gpa-seller", fallback: false,
      label: "Seller holds only a GPA", risk_score: "medium",
      summary: "The person selling holds only a power of attorney, not title; the recorded owner must execute the sale.",
      survey_number: "61/2", state: "Karnataka", district: "Bengaluru Urban", taluk: "Anekal",
      address: "Attibele, Anekal Taluk, Bengaluru Urban",
      size_acres: 2.0, land_use: "Agricultural", seller: "S. Kumar (GPA holder)",
      overall_verdict:
        "The recorded owner's title is fine, but you are not dealing with the owner — you are dealing with a general power-of-attorney holder based outside the state. A GPA is not title, a GPA 'sale' does not pass ownership, and the GPA may have been revoked or lapsed on the owner's death. Insist the recorded owner executes and registers the sale deed, or that a fresh, registered, specific POA is produced.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Anand Rao (recorded owner, resident abroad)", from_date: "2004", to_date: "Present", transaction_type: "Registered purchase; RTC + MR in his name" },
        { owner_name: "S. Kumar", from_date: "2019", to_date: "Present", transaction_type: "General Power of Attorney — not a transfer of title" }
      ],
      chain_note: "Title rests with Anand Rao. S. Kumar's authority is only as strong as the GPA — verify it is registered, unrevoked, and still valid.",
      encumbrances: [],
      encumbrance_note: "EC against the owner is clear.",
      litigation: [],
      litigation_note: "No litigation found.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map; the GPA holder was present for the field visit.",
      legal_eligibility: { eligible: true, notes: "Sale is legally possible only if executed by the recorded owner or under a valid, registered, specific POA. Confirm the GPA is subsisting before paying any advance." }
    },

    {
      id: "SD-RMN-2701", slug: "coparcener-noc", fallback: false,
      label: "Missing co-owner consent", risk_score: "medium",
      summary: "Joint-family land; one coparcener abroad hasn't consented — every share-holder must sign.",
      survey_number: "27/1", state: "Karnataka", district: "Ramanagara", taluk: "Channapatna",
      address: "Channapatna, Ramanagara",
      size_acres: 2.6, land_use: "Agricultural", seller: "Gopala Gowda (for the family)",
      overall_verdict:
        "Ancestral joint-family land. Four brothers hold it as coparceners and there has been no partition. Three want to sell; the fourth is abroad and has not consented. A sale of the whole without him is open to challenge and re-opening. Either partition first, or get every coparcener (and adult heirs) to join the sale deed.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Chowdaiah (ancestor)", from_date: "1969", to_date: "1997", transaction_type: "Ancestral holding" },
        { owner_name: "Chowdaiah → four sons (coparceners)", from_date: "1997", to_date: "Present", transaction_type: "Succession; no partition, RTC in joint names" }
      ],
      chain_note: "No break in the chain, but ownership is undivided among four coparceners. One has not agreed to sell.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "No suit yet — but an unconsented sale invites one for partition and injunction.",
      boundary_verified: true,
      boundary_notes: "External boundaries match the map. There is no internal partition sketch.",
      legal_eligibility: { eligible: true, notes: "A valid sale needs all coparceners (and any adult Class-I heirs) to execute the deed, or a registered partition allotting a sellable share first." }
    },

    {
      id: "SD-BLR-9003", slug: "no-11e", fallback: false,
      label: "Part-sale, no sub-division", risk_score: "medium",
      summary: "Selling a slice of a bigger survey number with no 11E / podi done — the portion can't be registered yet.",
      survey_number: "90/3 (part)", state: "Karnataka", district: "Bengaluru Rural", taluk: "Nelamangala",
      address: "Sompura, Nelamangala Taluk, Bengaluru Rural",
      size_acres: 0.5, land_use: "Agricultural", seller: "Byrareddy",
      overall_verdict:
        "The owner's title to the whole survey number is clean. The problem is the transaction shape: he is selling half an acre out of two, and no 11E sketch / podi sub-division has been done. Karnataka sub-registrars will not register a part of a survey number without it. Get the sub-division and a separate khata for the portion before you sign.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Byrareddy", from_date: "1993", to_date: "Present", transaction_type: "Registered purchase of the whole Sy 90/3; RTC + MR clean" }
      ],
      chain_note: "Single clean owner of the entire survey number. No dispute over the whole; the portion simply isn't a legal parcel yet.",
      encumbrances: [],
      encumbrance_note: "EC on the whole survey number is clear.",
      litigation: [],
      litigation_note: "No proceedings.",
      boundary_verified: false,
      boundary_notes: "The outer boundary of Sy 90/3 matches the map. The line dividing the half-acre being sold from the rest exists only on the seller's hand sketch — it needs an official 11E / podi.",
      legal_eligibility: { eligible: true, notes: "Sale of the portion is permitted once it is sub-divided (11E sketch, podi, separate khata). Until then the portion cannot be registered." }
    },

    {
      id: "SD-RMN-4001", slug: "lapsed-conversion", fallback: false,
      label: "Lapsed DC conversion", risk_score: "medium",
      summary: "Conversion was granted in 2009 but lapsed unused; it needs revalidation before the land counts as NA.",
      survey_number: "40/1", state: "Karnataka", district: "Ramanagara", taluk: "Ramanagara",
      address: "Bidadi, Ramanagara",
      size_acres: 1.4, land_use: "Marketed as 'converted' — conversion lapsed", seller: "Nataraj Setty",
      overall_verdict:
        "The title is clean and there are no disputes, but the land is being sold as 'converted' when the conversion has lapsed. A DC conversion order that is not acted on within the prescribed period (and with the fee paid) lapses, and the land reverts to agricultural for legal purposes. It must be revalidated before the buyer can rely on NA status.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Ramachandraiah", from_date: "1985", to_date: "2006", transaction_type: "Registered purchase" },
        { owner_name: "Ramachandraiah → Nataraj Setty", from_date: "2006", to_date: "Present", transaction_type: "Registered sale deed; DC conversion order obtained 2009, not utilised" }
      ],
      chain_note: "Chain is clean and mutated. The conversion order exists on paper but has lapsed for non-use.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "No proceedings.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map. No buffer overlap.",
      legal_eligibility: { eligible: true, notes: "Buyer eligibility is unrestricted. The land should be treated as agricultural until the conversion is revalidated / fresh conversion obtained; price and timeline should reflect that." }
    },

    {
      id: "SD-MND-1120", slug: "tenancy-endorsement", fallback: false,
      label: "Old tenancy endorsement", risk_score: "medium",
      summary: "An old tenancy (Form 7) endorsement sits on the RTC; the Land Tribunal disposed it but the clearance isn't posted.",
      survey_number: "112", state: "Karnataka", district: "Mandya", taluk: "Malavalli",
      address: "Malavalli, Mandya",
      size_acres: 3.4, land_use: "Agricultural", seller: "Siddegowda",
      overall_verdict:
        "There is a decades-old tenancy claim (Form No. 7) endorsement on the RTC under the Land Reforms Act. Records indicate the Land Tribunal rejected the tenant's claim, but that order has not been carried into the RTC, so the endorsement still scares buyers and banks. Obtain the certified Tribunal order and get the endorsement removed before sale.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Puttegowda", from_date: "1962", to_date: "1998", transaction_type: "Ancestral; Form 7 tenancy claim filed 1975, rejected by Land Tribunal" },
        { owner_name: "Puttegowda → Siddegowda (son)", from_date: "1998", to_date: "Present", transaction_type: "Inheritance; registered, mutation recorded" }
      ],
      chain_note: "Ownership chain is intact. The live issue is a Section 48A endorsement that should have been cleared after the Tribunal's rejection.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "The tenancy claim was disposed by the Land Tribunal; no pending court case. Confirm no appeal was filed.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the akarband and Dishaank.",
      legal_eligibility: { eligible: true, notes: "Sale is permitted once the tenancy endorsement is removed on the strength of the certified Tribunal order. Do not register with the endorsement live." }
    },

    {
      id: "SD-BLR-5502", slug: "lake-buffer", fallback: false,
      label: "Partly in a lake buffer", risk_score: "medium",
      summary: "Revised survey puts ~0.2 acre inside the lake buffer; the saleable extent shrinks, the rest is fine.",
      survey_number: "55/2", state: "Karnataka", district: "Bengaluru Urban", taluk: "Bengaluru East",
      address: "Varthur, Bengaluru East Taluk, Bengaluru Urban",
      size_acres: 1.1, land_use: "Agricultural", seller: "H. Venkatesh",
      overall_verdict:
        "Ownership is clean, but a revised survey and the buffer notification around Varthur lake place roughly 0.2 acre of this 1.1-acre plot inside the no-construction buffer. That portion cannot be built on and its value is impaired. The remaining ~0.9 acre is usable. Get a fresh sketch showing the buffer line and negotiate on the true developable extent.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Venkataramana", from_date: "1990", to_date: "2008", transaction_type: "Registered purchase" },
        { owner_name: "Venkataramana → H. Venkatesh (son)", from_date: "2008", to_date: "Present", transaction_type: "Registered gift; mutation recorded" }
      ],
      chain_note: "Clean, mutated chain. The issue is physical / regulatory, not title.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "No suit on this plot. There has been broader NGT / buffer-zone litigation around Bengaluru lakes.",
      boundary_verified: false,
      boundary_notes: "Outer boundary matches the map, but the western strip falls inside the notified lake buffer per the revised survey. The buffer line is not on the seller's sketch.",
      legal_eligibility: { eligible: true, notes: "Sale of the plot is permitted; construction within the buffer strip is not. Re-fix the developable extent with a current sketch before agreeing a price." }
    },

    {
      id: "SD-BLR-7104", slug: "khata-not-transferred", fallback: true,
      label: "Sale never mutated", risk_score: "medium",
      summary: "A registered 2013 sale was never mutated; the RTC still shows the seller's late husband.",
      survey_number: "71/4", state: "Karnataka", district: "Bengaluru Rural", taluk: "Hoskote",
      address: "Hoskote, Bengaluru Rural",
      size_acres: 1.6, land_use: "Agricultural", seller: "Ashwathamma",
      overall_verdict:
        "There is a registered sale deed from 2013 in the seller's favour, but the mutation was never done, so the RTC and khata still show the previous owner (now deceased). The registered deed protects the seller, but a buyer and any bank will insist the RTC is corrected first. File the mutation with the death certificate and the 2013 deed before proceeding.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Narayanaswamy (deceased 2019)", from_date: "1996", to_date: "2013", transaction_type: "Registered purchase; RTC + MR in his name" },
        { owner_name: "Narayanaswamy → Ashwathamma", from_date: "2013", to_date: "Present", transaction_type: "Registered sale deed — mutation not filed" }
      ],
      chain_note: "The 2013 deed is registered and traceable in the Kaveri index; the record simply wasn't updated. Not a fabricated or missing link — an un-actioned one.",
      encumbrances: [],
      encumbrance_note: "EC shows the 2013 sale and no subsisting charge.",
      litigation: [],
      litigation_note: "No litigation. Confirm the deceased's other heirs have no competing claim to Sy 71/4.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the Dishaank map.",
      legal_eligibility: { eligible: true, notes: "Sale is permitted once the mutation is completed in the seller's name. Buyer/bank will treat that as a condition precedent." }
    },

    {
      id: "SD-RMN-1902", slug: "minor-share-ratified", fallback: false,
      label: "Minor's share, later ratified", risk_score: "medium",
      summary: "A 2011 sale included a then-minor's share; she is now an adult and has ratified it in writing.",
      survey_number: "19/2", state: "Karnataka", district: "Ramanagara", taluk: "Kanakapura",
      address: "Kanakapura, Ramanagara",
      size_acres: 1.9, land_use: "Agricultural", seller: "Ravi Kumar & Kavya S.",
      overall_verdict:
        "In 2011 the father sold the family land while one daughter was a minor, without court permission — which made her share voidable. She has since turned 18 and executed a registered ratification / release confirming the sale. That closes the risk, but the buyer must keep the ratification deed on file; without it this would be a high-risk plot.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "Somashekar (father) & 2 children", from_date: "2001", to_date: "2011", transaction_type: "Inheritance; one child a minor in 2011" },
        { owner_name: "Family → Ravi Kumar", from_date: "2011", to_date: "2021", transaction_type: "Registered sale deed (minor's share sold without court sanction)" },
        { owner_name: "Kavya S. (now adult)", from_date: "2021", to_date: "Present", transaction_type: "Registered ratification / release deed confirming the 2011 sale" }
      ],
      chain_note: "The defect (a minor's share sold without Section 8 permission) has been cured by a registered ratification after majority. The chain now holds — on condition that ratification deed travels with the title.",
      encumbrances: [],
      encumbrance_note: "EC clear.",
      litigation: [],
      litigation_note: "No suit filed. The three-year window for the ratifying party to challenge has effectively been closed by her own registered confirmation.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map.",
      legal_eligibility: { eligible: true, notes: "Sale is permitted. Insist on the original ratification deed and its inclusion in the recitals of the new sale deed." }
    },

    /* ================= HIGH RISK ================= */
    {
      id: "SD-BLR-0088", slug: "high-risk", fallback: true,
      label: "PTCL flag — high risk", risk_score: "high",
      summary: "PTCL restoration appeal + civil suit, undischarged mortgage, encroachment, unconverted.",
      survey_number: "88", state: "Karnataka", district: "Bengaluru Urban", taluk: "Anekal",
      address: "Attibele, Anekal Taluk, Bengaluru Urban",
      size_acres: 3.2, land_use: "Agricultural — marketed as 'residential sites' (not converted)", seller: "GreenAcres Developers (M. Prasad)",
      overall_verdict:
        "Do not proceed. Survey 88 was granted to a Scheduled Caste family with a non-alienation condition; the 1985 sale appears to breach that and the PTCL Act, 1978, which makes such transfers void. A restoration appeal is pending before the Assistant Commissioner with a related civil suit and an interim order restraining transfer. The land also carries an undischarged mortgage, is not converted despite being sold as sites, and about 0.3 acre is encroached with part in a tank-bed buffer.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Muniyappa (grantee)", from_date: "1974", to_date: "1985", transaction_type: "Darkhast grant to an SC family; 15-year non-alienation condition" },
        { owner_name: "Muniyappa → Yellappa", from_date: "1985", to_date: "2009", transaction_type: "Sale in breach of the grant condition — disputed under the PTCL Act" },
        { owner_name: "Yellappa → GreenAcres Developers", from_date: "2009", to_date: "Present", transaction_type: "Registered sale deed (seller's own title under challenge)" }
      ],
      chain_note: "The 1985 transfer breaks the chain. It was made within the non-alienation period on granted land, which the PTCL Act renders void and restorable. Everything after stands on that footing.",
      encumbrances: [
        { type: "Equitable mortgage", amount: "₹22,00,000", holder: "A regional finance company (NBFC)", status: "Active — not discharged" },
        { type: "Lis pendens", amount: "—", holder: "Senior Civil Judge, Anekal", status: "Active — suit pending, transfer restrained" }
      ],
      encumbrance_note: "A subsisting mortgage and a court-recorded lis pendens. Either alone would stop a clean registration.",
      litigation: [
        { case_number: "PTCL Appeal No. 47/2020", court: "Assistant Commissioner, Bengaluru South Sub-Division", status: "Pending", filed_date: "2020", summary: "Heirs of the original grantee seek restoration of Survey 88 under the PTCL Act, 1978, alleging the 1985 sale violated the non-alienation condition." },
        { case_number: "O.S. No. 512/2021", court: "Senior Civil Judge, Anekal", status: "Pending — interim order restraining alienation", filed_date: "2021", summary: "Related civil suit for declaration of title and a permanent injunction." }
      ],
      litigation_note: "Two live proceedings directly on ownership — a PTCL restoration appeal and a civil suit. No clear title until both are resolved.",
      boundary_verified: false,
      boundary_notes: "Field agent could not reconcile the boundary. A shed and compound wall occupy about 0.3 acre on the north-west; the occupier claims a separate purchase. Part of the southern edge is within a notified tank (kere) buffer. Possession is materially less than 3.2 acres.",
      legal_eligibility: { eligible: false, notes: "Blocked. Granted (PTCL) land under restoration proceedings cannot be sold. The land is also unconverted and cannot be sold as residential sites, and a tank-bed buffer affects part of it." }
    },

    {
      id: "SD-CKB-6201", slug: "ptcl-current-bar", fallback: false,
      label: "Granted land, still barred", risk_score: "high",
      summary: "Granted land still inside its non-alienation period — any sale now is void by statute.",
      survey_number: "62/1", state: "Karnataka", district: "Chikkaballapur", taluk: "Sidlaghatta",
      address: "Sidlaghatta, Chikkaballapur",
      size_acres: 2.0, land_use: "Granted agricultural land", seller: "Yellamma (grantee)",
      overall_verdict:
        "Do not proceed. This is government-granted land held by the original grantee, and the RTC records a non-alienation condition that is still in force. A sale during this period is void under the terms of the grant and the PTCL Act — the buyer would get nothing, and the land is liable to resumption. The grantee would also lose the land. Wait until the condition expires and permission to sell is obtained.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Yellamma (grantee)", from_date: "2016", to_date: "Present", transaction_type: "Darkhast grant; non-alienation condition (currently in force) endorsed on the RTC" }
      ],
      chain_note: "There is only one owner and no prior transfer — but the grant condition on the RTC prohibits sale right now, so there is no transferable title to give.",
      encumbrances: [],
      encumbrance_note: "EC shows no charge — but a clear EC does not lift the grant condition.",
      litigation: [],
      litigation_note: "No litigation yet. A sale in breach would invite resumption proceedings by the Assistant Commissioner.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map; the grantee is in possession.",
      legal_eligibility: { eligible: false, notes: "Barred. The land cannot be sold while the non-alienation condition subsists. After it lapses, prior written permission of the competent authority is still typically required." }
    },

    {
      id: "SD-KOL-1430", slug: "inam-unregularised", fallback: false,
      label: "Un-regularised Inam land", risk_score: "high",
      summary: "Inam land never regularised under the Inams Abolition Act; occupancy right not conferred — nothing clean to sell.",
      survey_number: "143", state: "Karnataka", district: "Kolar", taluk: "Mulbagal",
      address: "Mulbagal, Kolar",
      size_acres: 4.0, land_use: "Inam land (occupancy not conferred)", seller: "K. Srinivas",
      overall_verdict:
        "Do not proceed. This is former Inam land. After the Inams Abolition Acts, such land vests in the State and occupancy rights must be formally conferred (Form 10 / regularisation) before it can be dealt with. That step was never completed here, so the 'owner' holds possession without a conferred title. A registered sale deed on top of that does not create ownership.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Inamdar family (pre-abolition)", from_date: "—", to_date: "1955", transaction_type: "Inam tenure; abolished by statute, land vested in the State" },
        { owner_name: "Cultivating family → K. Srinivas", from_date: "1998", to_date: "Present", transaction_type: "Registered sale deed — but occupancy right was never conferred by the Deputy Commissioner" }
      ],
      chain_note: "The chain has no valid root: occupancy rights over this Inam land were never conferred, so there is no title for the later deeds to pass.",
      encumbrances: [],
      encumbrance_note: "EC is not conclusive here because the underlying title was never perfected.",
      litigation: [],
      litigation_note: "No current suit, but the land is exposed to resumption / regularisation proceedings by the revenue authorities.",
      boundary_verified: false,
      boundary_notes: "Physical extent roughly matches old records, but there is no sanctioned sub-division or current survey.",
      legal_eligibility: { eligible: false, notes: "Blocked until occupancy rights are formally conferred and regularised by the Deputy Commissioner. Only then is there a title capable of sale." }
    },

    {
      id: "SD-RMN-0502", slug: "kiadb-acquired", fallback: false,
      label: "Under KIADB acquisition", risk_score: "high",
      summary: "Inside a KIADB acquisition notification with the award passed — the land is effectively the State's.",
      survey_number: "5/2", state: "Karnataka", district: "Ramanagara", taluk: "Kanakapura",
      address: "Harohalli Industrial Area, Kanakapura Taluk, Ramanagara",
      size_acres: 2.7, land_use: "Agricultural — notified for acquisition", seller: "Manjappa",
      overall_verdict:
        "Do not proceed. Survey 5/2 falls inside a KIADB industrial-area acquisition. The preliminary and final notifications are published and the award has been passed, which means the land vests in KIADB and the owner's right is now to compensation, not to sell. Any sale deed registered now is against a party that no longer has a transferable title.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Manjappa", from_date: "1989", to_date: "Present", transaction_type: "Registered purchase; RTC + MR clean until acquisition" },
        { owner_name: "→ KIADB", from_date: "2023", to_date: "Present", transaction_type: "Acquisition notifications published; award passed — land vests in KIADB" }
      ],
      chain_note: "The owner's chain was clean, but the acquisition supersedes it. Title has moved to KIADB by operation of law.",
      encumbrances: [
        { type: "Acquisition (KIADB)", amount: "Compensation payable to owner", holder: "Karnataka Industrial Areas Development Board", status: "Active — award passed" }
      ],
      encumbrance_note: "The acquisition itself is the encumbrance. The owner's remedy is to claim / contest compensation.",
      litigation: [],
      litigation_note: "No title suit; any dispute would be a compensation reference, not a sale.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the acquisition schedule.",
      legal_eligibility: { eligible: false, notes: "Blocked. Acquired land cannot be sold by the former owner. Do not pay any advance." }
    },

    {
      id: "SD-BLR-2103", slug: "nhai-corridor", fallback: false,
      label: "In a road-widening corridor", risk_score: "high",
      summary: "NHAI 3A/3D notification published for road widening; the frontage strip is acquired.",
      survey_number: "21/3", state: "Karnataka", district: "Bengaluru Rural", taluk: "Nelamangala",
      address: "Nelamangala, Bengaluru Rural (NH corridor)",
      size_acres: 1.3, land_use: "Agricultural — part in NH corridor", seller: "B. Lokesh",
      overall_verdict:
        "High risk. Notifications under Sections 3A and 3D of the National Highways Act have been published for widening the adjoining highway, and they take in the front ~0.35 acre of this plot. That strip is acquired and its compensation is being processed. The seller is marketing the full 1.3 acres and the road-facing frontage — exactly the part that is gone. Verify the surviving extent and access before considering it.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "B. Lokesh", from_date: "2005", to_date: "Present", transaction_type: "Registered purchase; RTC + MR clean" },
        { owner_name: "Frontage strip → NHAI", from_date: "2024", to_date: "Present", transaction_type: "3A / 3D notifications published — strip vests in NHAI" }
      ],
      chain_note: "Owner's title to the remainder is intact; the notified strip is not his to sell and the plot loses its highway frontage.",
      encumbrances: [
        { type: "Acquisition (NHAI)", amount: "Compensation for ~0.35 acre", holder: "National Highways Authority of India", status: "Active — 3D published" }
      ],
      encumbrance_note: "The road acquisition is the encumbrance on the frontage portion.",
      litigation: [],
      litigation_note: "No title suit. Possible compensation reference for the acquired strip.",
      boundary_verified: false,
      boundary_notes: "Rear and side boundaries match the map. The front boundary is now the highway alignment, not the old survey line — about 0.35 acre and the frontage are inside the corridor.",
      legal_eligibility: { eligible: false, notes: "The notified strip cannot be sold. A sale of the remainder is possible only after re-fixing the extent and confirming legal access — treat as high risk until then." }
    },

    {
      id: "SD-RMN-3401", slug: "minor-no-sanction", fallback: false,
      label: "Minor's share sold, no sanction", risk_score: "high",
      summary: "A guardian sold a minor's share in 2022 with no court permission — the sale is voidable by the child.",
      survey_number: "34/1", state: "Karnataka", district: "Ramanagara", taluk: "Ramanagara",
      address: "Ramanagara Town, Ramanagara",
      size_acres: 1.5, land_use: "Agricultural", seller: "Guardian for minor heirs",
      overall_verdict:
        "High risk. After the father's death the mother, as natural guardian, sold the land in 2022 — including the shares of two minor children — without permission of the court under Section 8 of the Hindu Minority and Guardianship Act. Such a sale of a minor's immovable property is voidable at the child's instance, and the challenge window runs from when each child attains majority. A buyer would be holding a title that a teenager can unwind years from now.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Ramesh (deceased 2020) — widow + 2 minors", from_date: "2008", to_date: "2022", transaction_type: "Inheritance; children were minors" },
        { owner_name: "Guardian → present seller", from_date: "2022", to_date: "Present", transaction_type: "Registered sale of the whole, including minors' shares, without Section 8 court permission" }
      ],
      chain_note: "The minors' shares were transferred without the mandatory court sanction. That part of the chain is voidable and can be set aside on a suit by the child.",
      encumbrances: [],
      encumbrance_note: "EC shows the 2022 sale; no other charge.",
      litigation: [],
      litigation_note: "No suit yet — but each minor has a fresh limitation period to sue after turning 18.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map.",
      legal_eligibility: { eligible: false, notes: "Not a safe sale. Either obtain retrospective court validation / ratification by the children on majority, or wait out the risk — a buyer should not proceed as it stands." }
    },

    {
      id: "SD-BLR-0077", slug: "double-registration", fallback: true,
      label: "Sold to two buyers", risk_score: "high",
      summary: "The same survey number carries two registered sale deeds from different sellers; ownership is contested.",
      survey_number: "77", state: "Karnataka", district: "Bengaluru Rural", taluk: "Hoskote",
      address: "Hoskote, Bengaluru Rural",
      size_acres: 2.1, land_use: "Agricultural", seller: "Two competing claimants",
      overall_verdict:
        "Do not proceed. The Kaveri index shows two registered sale deeds for Survey 77 executed within eighteen months of each other by two different 'owners' in favour of two different buyers. Both buyers claim possession. This is an active ownership contest that only a civil court can settle, and a third purchaser now would simply become the third party to the dispute.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Common predecessor — Chikkegowda", from_date: "1979", to_date: "2018", transaction_type: "Recorded holder; then two conflicting lines of transfer" },
        { owner_name: "Line A: → Rajappa → Buyer 1", from_date: "2018", to_date: "Present", transaction_type: "Registered sale deed (2020)" },
        { owner_name: "Line B: → Shivanna → Buyer 2", from_date: "2019", to_date: "Present", transaction_type: "Competing registered sale deed (2021)" }
      ],
      chain_note: "Two registered chains claim the same land. At least one seller had no title to convey — determining which is a matter for the court.",
      encumbrances: [
        { type: "Competing registered deed", amount: "—", holder: "Second purchaser", status: "Active — conflicting claim on record" }
      ],
      encumbrance_note: "The competing deed itself clouds the title; the EC shows both transactions.",
      litigation: [
        { case_number: "O.S. No. 88/2022", court: "Civil Judge, Hoskote", status: "Pending", filed_date: "2022", summary: "Suit for declaration of title and possession between the two rival purchasers of Survey 77." }
      ],
      litigation_note: "An active title suit between the rival buyers. No safe purchase is possible until it is decided.",
      boundary_verified: false,
      boundary_notes: "Both claimants point to overlapping areas; fencing has been put up and taken down twice.",
      legal_eligibility: { eligible: false, notes: "Blocked. Ownership is sub judice. Do not transact." }
    },

    {
      id: "SD-BLR-0008", slug: "e-swathu-revenue-site", fallback: false,
      label: "Revenue site, no clean title", risk_score: "high",
      summary: "'Revenue site' with only an e-swathu Form 9/11, no RTC and no approved layout — not a registrable clean title.",
      survey_number: "Gramthana 'Site 8'", state: "Karnataka", district: "Bengaluru Urban", taluk: "Anekal",
      address: "Sarjapura village gramthana, Anekal Taluk, Bengaluru Urban",
      size_acres: 0.05, land_use: "Gramthana site (e-swathu Form 9/11)", seller: "Narasimhaiah",
      overall_verdict:
        "High risk. This is a village 'revenue site' sold on the strength of a gram panchayat e-swathu Form 9 / 11 and a katha, with no RTC, no DC conversion and no sanctioned layout. Form 9/11 is a tax record, not a title document, and its validity for land outside the recognised village gramthana has been repeatedly questioned and litigated. Banks will not fund it and the buyer's title will always be weak.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "Narasimhaiah", from_date: "2015", to_date: "Present", transaction_type: "Gram panchayat e-swathu Form 9 / 11 and katha issued; no RTC, no conversion, no layout approval" }
      ],
      chain_note: "There is no chain of registered title — only a panchayat tax entry. That is not a marketable title.",
      encumbrances: [],
      encumbrance_note: "No EC is meaningful without an underlying registrable title.",
      litigation: [],
      litigation_note: "No suit on this specific site, but the class of Form 9/11 'revenue sites' has faced High Court scrutiny and demolition drives.",
      boundary_verified: false,
      boundary_notes: "Site is staked out on the ground but there is no sanctioned layout plan to check it against.",
      legal_eligibility: { eligible: false, notes: "Not a clean, registrable title. Avoid unless and until it is properly converted, laid out and khata'd — which for this land is unlikely." }
    },

    {
      id: "SD-BLR-4902", slug: "court-attachment", fallback: false,
      label: "Under court attachment", risk_score: "high",
      summary: "The plot is under attachment before judgment in a money suit against the owner; it can't be transferred.",
      survey_number: "49/2", state: "Karnataka", district: "Bengaluru Urban", taluk: "Anekal",
      address: "Anekal, Bengaluru Urban",
      size_acres: 1.7, land_use: "Agricultural", seller: "A. D'Souza",
      overall_verdict:
        "Do not proceed. The owner's title to Survey 49/2 is otherwise clean, but a creditor has obtained an attachment before judgment in a money recovery suit, and the court's order specifically restrains alienation of this plot. Any sale during the attachment is void against the claim in the suit — the buyer could lose the land to the creditor if the suit succeeds.",
      chain_broken: false,
      chain_of_title: [
        { owner_name: "A. D'Souza", from_date: "2001", to_date: "Present", transaction_type: "Registered purchase; RTC + MR clean" }
      ],
      chain_note: "Title chain is clean. The bar on selling comes from the court order, not from any defect in ownership.",
      encumbrances: [
        { type: "Attachment before judgment", amount: "Claim ~₹35,00,000", holder: "Order of the City Civil Court, Bengaluru", status: "Active — alienation restrained" }
      ],
      encumbrance_note: "The attachment is recorded and restrains transfer. It must be lifted (suit settled / dismissed / security furnished) before a sale.",
      litigation: [
        { case_number: "O.S. No. 401/2023", court: "City Civil Court, Bengaluru", status: "Pending — property attached", filed_date: "2023", summary: "Money recovery suit against the owner; the plaintiff has secured attachment of Survey 49/2 pending the outcome." }
      ],
      litigation_note: "Active suit with this plot attached as security. No clean sale until the attachment is raised.",
      boundary_verified: true,
      boundary_notes: "Boundaries match the map.",
      legal_eligibility: { eligible: false, notes: "Blocked while the attachment subsists. A sale now would be void against the plaintiff's claim." }
    },

    {
      id: "SD-BLR-1201", slug: "fabricated-mother-deed", fallback: false,
      label: "Fabricated root deed", risk_score: "high",
      summary: "The referenced mother deed can't be traced in the sub-registrar index — the chain looks fabricated.",
      survey_number: "12/1", state: "Karnataka", district: "Bengaluru Rural", taluk: "Devanahalli",
      address: "Devanahalli, Bengaluru Rural",
      size_acres: 2.4, land_use: "Agricultural — marketed as converted", seller: "'Sunrise Estates'",
      overall_verdict:
        "Do not proceed. The seller's sale deed recites an earlier 'mother deed' as the source of title, but that document number does not exist in the sub-registrar's index for that year, the stamp vendor series doesn't match, and the RTC entries relied on appear to be interpolated. This has the signature of a manufactured chain of title — a common way forged-document land scams are run in the peri-urban belt.",
      chain_broken: true,
      chain_of_title: [
        { owner_name: "'Original grantee' (per recital)", from_date: "1971", to_date: "2004", transaction_type: "Mother deed cited in the recitals — NOT traceable in the SRO index" },
        { owner_name: "→ intermediate seller → 'Sunrise Estates'", from_date: "2004", to_date: "Present", transaction_type: "Registered deeds that rely on the untraceable mother deed" }
      ],
      chain_note: "The root of the chain cannot be verified and shows signs of fabrication. Registration of later deeds does not cure a forged origin.",
      encumbrances: [],
      encumbrance_note: "EC shows the recent deeds only; it cannot validate a root document that isn't in the index.",
      litigation: [],
      litigation_note: "No suit yet — but the true owner (or the State) can sue to declare the whole chain void, and criminal complaints for forgery are likely.",
      boundary_verified: false,
      boundary_notes: "The people showing the land could not produce consistent boundary records; a neighbour disputed the seller's claim on site.",
      legal_eligibility: { eligible: false, notes: "Blocked. A title built on an untraceable / fabricated mother deed is no title. Walk away and consider reporting it." }
    }
  ];

  /* ---- fair price benchmark (₹ per acre, Karnataka) --------------- */
  const BENCHMARKS = [
    { district: "Bengaluru Urban", size_range: "0.5–3 acres", price_per_acre_low: 25000000, price_per_acre_high: 60000000, sample_size: 29 },
    { district: "Bengaluru Rural", size_range: "0.5–3 acres", price_per_acre_low: 18000000, price_per_acre_high: 55000000, sample_size: 24 },
    { district: "Ramanagara", size_range: "1–5 acres", price_per_acre_low: 5500000, price_per_acre_high: 16000000, sample_size: 21 },
    { district: "Kolar", size_range: "1–5 acres", price_per_acre_low: 2200000, price_per_acre_high: 7500000, sample_size: 26 },
    { district: "Chikkaballapur", size_range: "1–5 acres", price_per_acre_low: 2800000, price_per_acre_high: 9000000, sample_size: 19 },
    { district: "Tumakuru", size_range: "1–5 acres", price_per_acre_low: 2000000, price_per_acre_high: 7000000, sample_size: 22 },
    { district: "Mysuru", size_range: "1–4 acres", price_per_acre_low: 2800000, price_per_acre_high: 9500000, sample_size: 20 },
    { district: "Mandya", size_range: "1–5 acres", price_per_acre_low: 1800000, price_per_acre_high: 6500000, sample_size: 17 },
    { district: "Other Karnataka district", price_per_acre_low: 1500000, price_per_acre_high: 6000000, sample_size: 14 }
  ];

  /* comparable recent sales — ₹ lakh per acre */
  const COMPARABLES = {
    "Bengaluru Urban": [ {label:"Sarjapura",value:420},{label:"Attibele",value:300},{label:"Anekal",value:260},{label:"Chandapura",value:340},{label:"This plot (est.)",value:320} ],
    "Bengaluru Rural": [ {label:"Sadahalli",value:380},{label:"Devanahalli",value:300},{label:"Vijayapura",value:170},{label:"Doddaballapura",value:150},{label:"This plot (est.)",value:300} ],
    "Ramanagara": [ {label:"Bidadi",value:130},{label:"Ramanagara town",value:95},{label:"Channapatna",value:70},{label:"Magadi",value:60},{label:"This plot (est.)",value:98} ],
    "Kolar": [ {label:"Kolar town",value:55},{label:"Malur",value:65},{label:"Bangarpet",value:42},{label:"Srinivaspura",value:30},{label:"This plot (est.)",value:48} ],
    "Chikkaballapur": [ {label:"Chikkaballapur",value:60},{label:"Sidlaghatta",value:70},{label:"Gauribidanur",value:45},{label:"This plot (est.)",value:58} ],
    "Tumakuru": [ {label:"Tumakuru town",value:55},{label:"Sira",value:35},{label:"Tiptur",value:40},{label:"This plot (est.)",value:45} ],
    "Mysuru": [ {label:"Mysuru ring",value:80},{label:"Nanjangud",value:50},{label:"T. Narasipura",value:40},{label:"This plot (est.)",value:60} ],
    "Mandya": [ {label:"Mandya town",value:48},{label:"Malavalli",value:32},{label:"Maddur",value:44},{label:"This plot (est.)",value:38} ],
    "Other Karnataka district": [ {label:"District avg.",value:30},{label:"Peri-urban avg.",value:55},{label:"This plot (est.)",value:38} ]
  };

  /* ---- record health check — canned issue sets (Karnataka) -------- */
  const RECORD_ISSUE_SETS = [
    [
      { severity: "high", title: "Mutation (MR) not done for the 2011 sale", detail: "The sale deed is registered on Kaveri but the RTC still shows the previous owner. Buyers and banks treat the title as unclear until the MR entry is made." },
      { severity: "med", title: "RTC extent doesn't match the 11E sketch", detail: "Your RTC shows about 6 guntas more than the surveyor's sketch. Apply for a podi / re-survey so the two agree before you sell any portion." },
      { severity: "med", title: "Legal heirs not added after 2019", detail: "One co-owner has died and the heirs are not on the RTC. All heirs must be recorded (Sec. 128) before a sale." },
      { severity: "ok", title: "No court or PTCL proceedings found", detail: "eCourts and the Assistant Commissioner's records show nothing against this survey number." }
    ],
    [
      { severity: "high", title: "Old crop loan still shows as a charge", detail: "A PACS loan you have repaid is still in the MR column. Get the society to file the cancellation so it clears from the record." },
      { severity: "med", title: "Name mismatch across the RTC and the sale deed", detail: "Your name is spelt differently on the two documents. A small mismatch, but buyers hesitate — a correction application fixes it." },
      { severity: "ok", title: "Chain of title is complete on Bhoomi", detail: "Every transfer for the last 30 years has a registered deed behind it." },
      { severity: "ok", title: "Boundary matches the Dishaank map", detail: "Your recorded extent and boundaries line up with the cadastral map." }
    ],
    [
      { severity: "high", title: "Land shows a grant (Darkhast) origin", detail: "The RTC shows the land was originally granted. Selling within the non-alienation period, or without permission, can be void under the PTCL Act. Get this checked before doing anything." },
      { severity: "med", title: "Not DC-converted", detail: "The land is still agricultural. A buyer who wants to build will have to convert it — factor that into your price and timeline." },
      { severity: "med", title: "No recent Encumbrance Certificate", detail: "You don't have a Kaveri EC for the last 12 years. Pull a fresh one so you can show a buyer there are no hidden charges." },
      { severity: "ok", title: "You are the recorded holder on the RTC", detail: "The RTC names you and the mutation is complete." }
    ]
  ];

  /* ---- impact metrics (illustrative — Karnataka pilot) ----------- */
  const IMPACT = {
    headline: [
      { value: "1,240", label: "Land Health Reports delivered in Karnataka" },
      { value: "5,600", label: "Landowners using the free toolkit" },
      { value: "87", label: "Fraud attempts flagged before a sale closed" },
      { value: "₹48 cr", label: "Transaction value protected (est.)" }
    ],
    issues_by_type: [
      { label: "Mutation not done", value: 31 },
      { label: "Boundary / 11E mismatch", value: 24 },
      { label: "Granted-land / PTCL flag", value: 19 },
      { label: "Charge not cancelled", value: 15 },
      { label: "Heir not updated", value: 11 }
    ],
    reports_by_month: [
      { label: "Apr", value: 62 }, { label: "May", value: 88 }, { label: "Jun", value: 121 },
      { label: "Jul", value: 158 }, { label: "Aug", value: 214 }, { label: "Sep", value: 268 }
    ],
    risk_split: [
      { label: "Low risk", value: 55 },
      { label: "Medium risk", value: 30 },
      { label: "High risk", value: 15 }
    ]
  };

  /* ---- dashboard: "My Verifications" ----------------------------- */
  const VERIFICATIONS = [
    { report_id: "SD-BLR-3204", plot: "Survey 32/4, Sadahalli, Bengaluru Rural", requested: "24 Aug 2026", status: "complete", verdict: "low" },
    { report_id: "SD-BLR-4502", plot: "Survey 45/2, Sarjapura, Bengaluru Urban", requested: "26 Aug 2026", status: "complete", verdict: "medium" },
    { report_id: "SD-BLR-1204", plot: "Survey 12/4A, Kadugodi, Bengaluru Urban", requested: "28 Aug 2026", status: "complete", verdict: "medium" },
    { report_id: "SD-BLR-0088", plot: "Survey 88, Attibele, Bengaluru Urban", requested: "30 Aug 2026", status: "complete", verdict: "high" },
    { report_id: "SD-KOL-1430", plot: "Survey 143, Mulbagal, Kolar", requested: "01 Sep 2026", status: "complete", verdict: "high" },
    { report_id: "SD-RMN-1453", plot: "Survey 145/3, Harohalli, Ramanagara", requested: "02 Sep 2026", status: "processing", verdict: null }
  ];

  global.SAFEDEED_DATA = { PLOTS, BENCHMARKS, COMPARABLES, RECORD_ISSUE_SETS, IMPACT, VERIFICATIONS };
})(window);
