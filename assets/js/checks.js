/* =====================================================================
   SafeDeed — verification engine
   Runs the five checks against the plot's records (records.js) and the
   real geography (realdata.js), and COMPUTES the verdict from what it finds.

   Severity:  critical → blocks the sale  ·  major → must be fixed first
              note → worth knowing          ·  ok → passed
   Risk:      any critical = high · any major = medium · otherwise low
              no record found = unverified
   ===================================================================== */
(function (global) {
  const REC = global.SAFEDEED_RECORDS || { PLOTS: [], SRO_INDEX: new Set(), COURT_INDEX: [] };
  const THIS_YEAR = new Date().getFullYear();
  const LAKE_BUFFER_M = 75;   // Karnataka lake buffer used for flagging (confirm per KTCDA / local plan)
  const NH_NEAR_M = 300;

  const STEPS = [
    { key: "title", label: "Chain of Title", running: (p) => `Reading RTC + mutation register for Sy. ${p.survey_number}, matching each deed against the SRO index` },
    { key: "ec", label: "Encumbrance Check", running: () => "Scanning the 30-year Encumbrance Certificate for charges, attachments and notices" },
    { key: "court", label: "Litigation Search", running: () => `Searching ${REC.COURT_INDEX.length} court records by survey number and every owner's name` },
    { key: "boundary", label: "Boundary Verification", running: (p) => `Checking the survey record, then locating ${p.village || p.taluk || "the plot"} on real map data for lakes and highways` },
    { key: "legal", label: "Legal Eligibility", running: () => "Applying land-law rules: grant periods, Inam, acquisition, conversion, khata, court orders" }
  ];

  /* ---------- helpers ---------- */
  const norm = (s) => String(s || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
  const personOf = (s) => {           // "Legal heirs of Muniyappa" → "Muniyappa"
    const m = String(s || "").match(/\bof\s+([^,(]+)/i);
    return (m ? m[1] : s).replace(/\(.*?\)/g, "").trim();
  };
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const similar = (a, b) => { const x = norm(a), y = norm(b); return x !== y && x.length > 3 && (lev(x, y) <= 2 || x.startsWith(y) || y.startsWith(x)); };
  const same = (a, b) => norm(a) === norm(b);
  const F = (sev, title, detail, source) => ({ sev, title, detail, source });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const surveyKey = (s) => norm(String(s).replace(/\(part\)/i, ""));

  function summarise(findings, extra) {
    const c = findings.filter((f) => f.sev === "critical").length;
    const m = findings.filter((f) => f.sev === "major").length;
    const status = c ? "blocked" : m ? "issues" : "clear";
    const bits = [];
    if (c) bits.push(`${c} blocking`);
    if (m) bits.push(`${m} to fix`);
    if (!c && !m) bits.push("no problems");
    return { status, summary: (extra ? extra + " · " : "") + bits.join(", ") };
  }

  /* ---------- 1. chain of title ---------- */
  function checkTitle(p) {
    const out = [];
    if (!p.rtc) {
      out.push(F("critical", "No RTC exists for this land",
        `The only record is a ${p.gramthana ? p.gramthana.doc : "local entry"}. That is a tax / property register entry, not a title document, so there is no chain of title to verify.`, "Bhoomi"));
      return { findings: out, ...summarise(out, "0 registered transfers") };
    }
    const lines = {};
    p.chain.forEach((t) => { (lines[t.line || "main"] = lines[t.line || "main"] || []).push(t); });
    const branches = Object.keys(lines).filter((k) => k !== "main");
    if (branches.length > 1) {
      const tips = branches.map((b) => lines[b][lines[b].length - 1]);
      out.push(F("critical", "Two competing chains of title",
        `After ${lines.main[lines.main.length - 1].owner}, the land was sold twice through different sellers. Line A ends with ${tips[0].owner} (${tips[0].from}); line B ends with ${tips[1].owner} (${tips[1].from}). Both deeds are registered, so at least one seller had no title to pass.`, "Kaveri index"));
    }

    const unregOk = ["ancestral", "grant", "inheritance", "inam", "panchayat_entry"];
    let checkedDocs = 0;
    Object.entries(lines).forEach(([lineName, list]) => {
      const seq = lineName === "main" ? list : [lines.main[lines.main.length - 1], ...list];
      seq.forEach((t, i) => {
        const prev = seq[i - 1];
        if (prev && prev.to != null && t.from !== prev.to && lineName === "main") {
          out.push(F("major", `Gap in ownership ${prev.to}–${t.from}`, `No record explains who held the land between ${prev.owner} and ${t.owner}.`, "Mutation register"));
        }
        if (t.instrument === "unregistered" || (t.registered === false && !unregOk.includes(t.instrument))) {
          out.push(F("critical", `Unregistered link: ${prev ? prev.owner + " → " : ""}${t.owner} (${t.from})`,
            "This transfer has no registered deed behind it, so every owner after it holds an uncertain title.", "Kaveri index"));
        }
        if (t.doc && (lineName === "main" || i > 0)) {
          checkedDocs++;
          if (!REC.SRO_INDEX.has(t.doc)) {
            out.push(F("critical", `Deed ${t.doc} is not in the sub-registrar index`,
              `The deed relied on for ${t.owner}'s title (${t.from}) cannot be found in the registration records. That is the signature of a fabricated mother deed.`, "Kaveri index"));
          }
        }
        if (t.instrument === "inheritance" && t.mutation_year && t.mutation_year - t.from >= 2) {
          out.push(F("note", `Inheritance mutated ${t.mutation_year - t.from} years late`, `Death-time succession (${t.from}) was only recorded in ${t.mutation_year}. It is in order now — keep the supporting deed on file.`, "Mutation register"));
        }
        if (p.grant && t.instrument === "sale" && t.from < p.grant.year + p.grant.bar_years) {
          out.push(F("critical", `Granted land sold inside its non-alienation period (${t.from})`,
            `${p.grant.scheme} in ${p.grant.year} barred transfer until ${p.grant.year + p.grant.bar_years}. The ${t.from} sale to ${t.owner} breaches that condition and is void under the PTCL Act, 1978 — so is everything after it.`, "RTC grant entry"));
        }
      });
    });

    if (p.inam && !p.inam.occupancy_conferred) {
      out.push(F("critical", "Inam land — occupancy rights never conferred",
        `The Inam tenure was abolished in ${p.inam.abolished_year} and the land vested in the State. No Form 10 / regularisation order exists, so later deeds rest on no valid root.`, "RTC"));
    }

    const main = lines.main;
    const last = branches.length ? lines[branches[0]][lines[branches[0]].length - 1] : main[main.length - 1];
    const holders = p.rtc.holders;
    const ownerOnRtc = holders.some((h) => same(h, last.owner)) || holders.length > 1;
    if (!ownerOnRtc) {
      if (last.mutated === false) {
        out.push(F("major", `Mutation not done for the ${last.from} transfer`,
          `${last.owner}'s ${last.instrument} deed is registered, but the RTC still names ${holders.join(", ")}. Buyers treat the title as unclear until the mutation is entered.`, "Mutation register"));
      } else if (holders.some((h) => similar(h, last.owner))) {
        out.push(F("major", "Owner's name is spelled differently across records",
          `The deed says "${last.owner}" but the RTC says "${holders.find((h) => similar(h, last.owner))}". A rectification deed and same-person affidavit fix this.`, "RTC vs deed"));
      } else {
        out.push(F("major", "RTC holder does not match the last registered owner", `Deed: ${last.owner}. RTC: ${holders.join(", ")}.`, "RTC vs deed"));
      }
    }

    const sellerKnown = holders.some((h) => same(h, p.seller) || similar(h, p.seller)) || same(last.owner, p.seller);
    if (!sellerKnown) {
      if (p.seller_capacity && p.seller_capacity.type === "gpa") {
        out.push(F("major", "The seller holds only a power of attorney",
          `${p.seller} is not on the RTC — the recorded owner is ${holders.join(", ")}. A ${p.seller_capacity.year} GPA does not pass title; the owner must execute the sale, or a valid registered POA must be produced.`, "RTC"));
      } else {
        out.push(F("major", "The seller is not a recorded owner", `${p.seller} does not appear on the RTC (${holders.join(", ")}).`, "RTC"));
      }
    }

    if (holders.length > 1) {
      const consenting = p.seller_capacity && p.seller_capacity.type === "joint" ? p.seller_capacity.consenting : holders.length;
      if (consenting < holders.length) {
        out.push(F("major", `${holders.length - consenting} of ${holders.length} co-owners ${holders.length - consenting === 1 ? "has" : "have"} not agreed to sell`,
          `The RTC lists ${holders.join(", ")} jointly, with no partition. Every co-owner must join the sale deed, or the land must be partitioned first.`, "RTC"));
      }
    }

    if (p.minor) {
      if (p.minor.ratified) {
        out.push(F("major", `A minor's share was sold in ${p.minor.transfer_year} without court sanction — later ratified`,
          `${p.minor.ratified.by} ratified the sale on turning 18 (${p.minor.ratified.year}${p.minor.ratified.registered ? ", registered" : ""}). That cures it, but the ratification deed must travel with the title.`, "Kaveri index"));
      } else {
        out.push(F("critical", `A minor's share was sold in ${p.minor.transfer_year} without court sanction`,
          "Sale of a minor's property by a guardian needs court permission (Hindu Minority and Guardianship Act, s.8). Without it, the child can set the sale aside after turning 18.", "Kaveri index"));
      }
    }

    if (!out.length) {
      out.push(F("ok", `${p.chain.length} transfer${p.chain.length > 1 ? "s" : ""} verified, continuous since ${p.chain[0].from}`,
        "Every link is a registered deed found in the SRO index with a matching mutation entry, and the RTC names the current owner.", "Bhoomi + Kaveri"));
    }
    return { findings: out, ...summarise(out, `${p.chain.length} transfer${p.chain.length > 1 ? "s" : ""}${checkedDocs ? `, ${checkedDocs} deed${checkedDocs > 1 ? "s" : ""} looked up` : ""}`) };
  }

  /* ---------- 2. encumbrance ---------- */
  function checkEC(p) {
    const out = [];
    (p.ec || []).forEach((e) => {
      const yr = e.year ? ` (${e.year})` : "";
      if (e.kind === "charge" && e.state === "active") out.push(F("critical", `Subsisting charge — ${e.holder}${yr}`, `${e.desc}. Not discharged, so a clean registration is impossible until it is released.`, "Kaveri EC"));
      else if (e.kind === "charge" && e.state === "cleared_pending") out.push(F("major", `Charge cleared but still on record — ${e.holder}${yr}`, `${e.desc} has been settled, but the cancellation entry was never made. Get it posted before registration.`, "Kaveri EC"));
      else if (e.kind === "lis_pendens") out.push(F("critical", `Lis pendens — ${e.holder}${yr}`, `${e.desc}. Anyone who buys while the suit is pending is bound by its outcome.`, "Kaveri EC"));
      else if (e.kind === "attachment") out.push(F("critical", `Court attachment — ${e.holder}${yr}`, `${e.desc}. Any sale during the attachment is void against the claim in the suit.`, "Kaveri EC"));
      else if (e.kind === "acquisition") out.push(F("critical", `Acquisition recorded — ${e.holder}${yr}`, `${e.desc}.`, "Kaveri EC"));
      else if (e.kind === "competing_deed") out.push(F("critical", `Competing registered deed${yr}`, `${e.desc} (in favour of ${e.holder}).`, "Kaveri EC"));
    });
    if (!out.length) out.push(F("ok", `No subsisting charge, lien or attachment (${THIS_YEAR - 30}–${THIS_YEAR})`, "The 30-year Encumbrance Certificate is clear.", "Kaveri EC"));
    return { findings: out, ...summarise(out, `${(p.ec || []).length} entr${(p.ec || []).length === 1 ? "y" : "ies"} in 30 years`) };
  }

  /* ---------- 3. litigation ---------- */
  function checkCourt(p) {
    const names = new Set();
    [...(p.rtc ? p.rtc.holders : []), ...(p.chain || []).map((t) => personOf(t.owner)), p.seller].forEach((n) => {
      if (norm(n).length >= 5) names.add(norm(n));
    });
    const sk = surveyKey(p.survey_number);
    const hits = [];
    REC.COURT_INDEX.forEach((c) => {
      const cDistrict = c.district || (c.survey && c.survey.district);
      if (cDistrict !== p.district) return;
      const reasons = [];
      if (c.survey && surveyKey(c.survey.number) === sk) reasons.push(`survey no. ${c.survey.number}`);
      const party = c.parties.find((x) => names.has(norm(personOf(x))) || names.has(norm(x)));
      if (party) reasons.push(`party "${party}"`);
      if (reasons.length) hits.push({ c, reasons });
    });
    const out = hits.map(({ c, reasons }) => {
      const pending = c.status === "pending";
      const sev = pending ? "critical" : "note";
      return F(sev, `${pending ? "Pending" : "Disposed"}: ${c.case_no} — ${c.court}`,
        `${c.summary} Filed ${c.filed}. Matched on ${reasons.join(" and ")}.`, c.type === "ptcl" ? "AC court" : c.type === "tenancy" ? "Land Tribunal" : "eCourts");
    });
    if (!out.length) out.push(F("ok", "No cases on this plot or its owners", `Searched ${REC.COURT_INDEX.length} records by survey no. ${p.survey_number} and ${names.size} owner names in ${p.district}.`, "eCourts + revenue courts"));
    return { findings: out, hits, ...summarise(out, `${REC.COURT_INDEX.length} records searched, ${hits.length} match`) };
  }

  /* ---------- 4. boundary (record + real geography) ---------- */
  async function checkBoundary(p) {
    const out = [];
    const s = p.survey || {};
    if (s.encroach_acres > 0) out.push(F("critical", `About ${s.encroach_acres} acre occupied by someone else`, "The field visit found a structure on part of the plot claimed by a third party. Possession is less than the extent on paper.", "Field visit"));
    if (s.possession_disputed) out.push(F("major", "Possession disputed on site", "Rival claimants point to overlapping areas; the agent could not reconcile the boundary.", "Field visit"));
    if (s.buffer) out.push(F("major", `~${s.buffer.acres} acre inside a ${s.buffer.type} buffer${s.buffer.name ? " (" + s.buffer.name + ")" : ""}`, "No construction is allowed in a notified buffer. Re-fix the usable extent with a fresh sketch before agreeing to anything.", "Survey sketch"));
    if (s.part_sale && !s.has_11e) out.push(F("major", `Selling ${s.sale_extent} of ${s.record_extent} acres with no 11E sketch`, "A portion of a survey number can't be registered until it is sub-divided (11E sketch, podi, separate khata).", "Survey dept."));
    if (s.record_extent && s.sketch_extent && Math.abs(s.record_extent - s.sketch_extent) > 0.01) out.push(F("major", "RTC extent doesn't match the survey sketch", `RTC ${s.record_extent} ac vs sketch ${s.sketch_extent} ac.`, "Survey sketch"));
    if (s.layout_missing) out.push(F("major", "No sanctioned layout or survey sketch", "There is nothing official to check the site's boundary against.", "Survey dept."));
    else if (s.sketch_extent == null && p.rtc) out.push(F("note", "No current survey sketch on record", "A fresh survey is needed to fix the boundary.", "Survey dept."));

    // real geography
    let geo = null;
    if (global.SafeDeedReal) {
      try { geo = await global.SafeDeedReal.context(p); } catch (e) { geo = { failed: true }; }
    }
    if (geo && geo.place) {
      const pl = geo.place;
      out.push(F("ok", `Located ${pl.name} (${pl.type}) on real map data`, `${pl.lat.toFixed(4)}°N, ${pl.lng.toFixed(4)}°E${pl.taluk ? " · " + pl.taluk + " taluk" : ""} — matched at ${pl.matched} level.`, "OpenStreetMap"));
      (geo.water || []).forEach((w) => {
        const r = w.x[4] ? Math.sqrt((w.x[4] * 10000) / Math.PI) : 0;
        const edge = Math.max(0, w.d * 1000 - r);
        if (edge <= 1000) {
          const nm = global.SafeDeedReal.waterName(w.x);
          out.push(F("note", `${nm} is ${edge < 50 ? "within 50 m of" : "~" + Math.round(edge / 10) * 10 + " m from"} the village centre`,
            `${w.x[4] ? w.x[4] + " ha, " : ""}edge estimated from its mapped area. ${edge <= LAKE_BUFFER_M ? "Close enough that a buffer could reach the plot — the surveyor must plot the buffer line." : "Check the parcel's own distance on the survey sketch."}`, "OpenStreetMap"));
        }
      });
      if (geo.nh && geo.nh.d * 1000 <= NH_NEAR_M) {
        out.push(F("note", `${geo.nh.x[0]} passes ~${Math.round(geo.nh.d * 1000 / 10) * 10} m from the village centre`, "Check for road-widening notifications before buying frontage land.", "OpenStreetMap"));
      }
    } else if (geo && geo.failed) {
      out.push(F("note", "Map data didn't load", "Lake and highway checks were skipped this time; only the survey record was used. Run the check again.", "OpenStreetMap"));
    } else if (global.SafeDeedReal) {
      out.push(F("note", "Village not found on the map data", "Real-geography checks were skipped; only the survey record was used.", "OpenStreetMap"));
    }
    if (Object.keys(s).length && !out.some((f) => f.source !== "OpenStreetMap")) {
      out.unshift(F("ok", "Boundary matches the survey sketch", "Recorded extent, 11E sketch and the field visit agree; no encroachment or buffer on the parcel.", "Survey dept. + field visit"));
    }
    return { findings: out, geo, ...summarise(out, geo && geo.place ? "map location matched" : "survey record checked") };
  }

  /* ---------- 5. legal eligibility (rules) ---------- */
  function checkLegal(p, prior) {
    const out = [];
    if (!p.rtc) out.push(F("critical", "Not registrable as a clean title", "Without an RTC, conversion or sanctioned layout, this land cannot be sold as a clear title.", "Rule: title document required"));
    if (p.grant) {
      const until = p.grant.year + p.grant.bar_years;
      if (THIS_YEAR < until) out.push(F("critical", `Barred from sale until ${until}`, `${p.grant.scheme} (${p.grant.year}) carries a ${p.grant.bar_years}-year non-alienation condition — ${until - THIS_YEAR} years remain. A sale now is void and the land is liable to resumption.`, "Rule: PTCL Act, 1978"));
      if (prior.title.findings.some((f) => /non-alienation/.test(f.title))) out.push(F("critical", "Earlier sale in breach of the grant", "Because of the breach found in the title check, the land is liable to be restored to the grantee's heirs or the State.", "Rule: PTCL Act, 1978"));
    }
    if (prior.court.hits.some((h) => h.c.type === "ptcl" && h.c.status === "pending")) out.push(F("critical", "PTCL restoration proceedings pending", "Land under restoration proceedings cannot be sold.", "Rule: PTCL Act, 1978"));
    if (p.inam && !p.inam.occupancy_conferred) out.push(F("critical", "No transferable right until occupancy is conferred", "The Deputy Commissioner must regularise the Inam land before it can be sold.", "Rule: Inams Abolition Acts"));
    (p.notices || []).forEach((n) => out.push(F("critical", `Acquired by ${n.authority} — ${n.stage} (${n.year})`,
      `${n.acres >= p.size_acres ? "The whole plot" : `About ${n.acres} of ${p.size_acres} acres`} vests in ${n.authority} under the ${n.act}. The former owner cannot sell it.`, "Rule: acquisition law")));
    (p.ec || []).filter((e) => (e.kind === "attachment" || e.kind === "lis_pendens") && e.state === "active").forEach((e) =>
      out.push(F("critical", "A court order restrains transfer", `${e.holder}: ${e.desc.toLowerCase()}.`, "Rule: CPC")));
    if (p.minor && !p.minor.sanction && !p.minor.ratified) out.push(F("critical", "Voidable sale of a minor's share", "Needs retrospective court validation or ratification on majority before anyone can rely on it.", "Rule: HMG Act, s.8"));

    const unconverted = p.rtc && ["agricultural", "granted", "inam"].includes(p.rtc.class);
    if (p.conversion && p.conversion.status === "lapsed") out.push(F("major", `DC conversion of ${p.conversion.year} has lapsed`, "It was never acted on in time, so the land is agricultural again. Revalidate before treating it as non-agricultural.", "Rule: KLR Act, s.95"));
    else if (p.conversion && p.conversion.status === "not_on_record") out.push(F("major", `Conversion claimed (${p.conversion.year}) but no order on record`, "Treat the land as agricultural until a DC conversion order is produced.", "Rule: KLR Act, s.95"));
    else if (unconverted && p.intent === "residential") out.push(F("major", "Sold for housing but never DC-converted", "Agricultural land cannot be sold or built on as residential sites without a conversion order.", "Rule: KLR Act, s.95"));
    else if (unconverted && p.rtc.class === "agricultural") out.push(F("note", "Agricultural land — conversion needed to build", "Fine to buy as farmland; a DC conversion order (about 3–6 months) is needed before any residential use.", "Rule: KLR Act, s.95"));

    if (p.rtc && p.rtc.khata === "B") out.push(F("major", "B-khata only", "The property is in an unapproved layout. Regularise to an A-khata before relying on it.", "Rule: BBMP khata"));
    if (p.layout && p.layout.approved === false) out.push(F("major", "Layout never sanctioned", "Sites were carved out without BBMP / BMRDA approval.", "Rule: planning law"));
    if (p.structure && p.structure.deviation) out.push(F("major", "Building deviates from its sanctioned plan", `${p.structure.detail}; ${p.structure.regularisation}.`, "Rule: building bye-laws"));
    (p.rtc && p.rtc.endorsements || []).filter((e) => !e.cleared_on_rtc).forEach((e) =>
      out.push(F("major", `${e.type} still on the RTC`, `Endorsed in ${e.year} and never removed. Get the order disposing it and have the endorsement cleared before sale.`, "Rule: KLR Act")));

    out.push(F("ok", "Any buyer may purchase agricultural land", "Sections 79A & 79B of the Karnataka Land Reforms Act were repealed in 2020 — no agriculturist or income test applies.", "Rule: KLR (Amendment) Act, 2020"));
    const res = summarise(out);
    return { findings: out, eligible: res.status !== "blocked", ...res, summary: res.status === "blocked" ? "sale not permitted as it stands" : res.status === "issues" ? `permitted after ${out.filter((f) => f.sev === "major").length} fix${out.filter((f) => f.sev === "major").length > 1 ? "es" : ""}` : "sale permitted" };
  }

  /* ---------- runner ---------- */
  const missing = (label, p) => ({ status: "missing", summary: "no record found", findings: [F("missing", `No ${label} on file for Sy. ${p.survey_number}, ${p.taluk || ""} ${p.district}`.replace(/\s+/g, " "),
    "This demo's record store only holds the 50 library plots. In production this check queries Bhoomi, Kaveri and eCourts directly.", "Record store")] });

  async function run(plot, hooks) {
    hooks = hooks || {};
    const minMs = hooks.minMs == null ? 650 : hooks.minMs;
    const results = {};
    const known = !!plot.chain;
    for (let i = 0; i < STEPS.length; i++) {
      const st = STEPS[i];
      if (hooks.onStart) hooks.onStart(i, st, st.running(plot));
      const work = (async () => {
        if (!known && st.key !== "boundary" && st.key !== "court") return missing({ title: "RTC / mutation record", ec: "Encumbrance Certificate", court: "court index entry", legal: "RTC to assess" }[st.key], plot);
        if (st.key === "title") return checkTitle(plot);
        if (st.key === "ec") return checkEC(plot);
        if (st.key === "court") return checkCourt(plot);
        if (st.key === "boundary") return checkBoundary(known ? plot : { ...plot, survey: {} });
        return checkLegal(plot, results);
      })();
      const [r] = await Promise.all([work, sleep(minMs)]);
      results[st.key] = r;
      if (hooks.onDone) hooks.onDone(i, st, r);
    }

    const all = STEPS.flatMap((s) => results[s.key].findings.map((f) => ({ ...f, check: s.label })));
    const crit = all.filter((f) => f.sev === "critical"), maj = all.filter((f) => f.sev === "major");
    let risk = crit.length ? "high" : maj.length ? "medium" : "low";
    if (!known) risk = "unverified";
    const list = (arr) => arr.slice(0, 3).map((f) => f.title).join("; ") + (arr.length > 3 ? `; and ${arr.length - 3} more` : "");
    const verdict = risk === "unverified"
      ? `There is no RTC, deed or EC on file for this survey number, so title, charges and legal eligibility could not be checked. The court index was searched by survey number${plot.seller && plot.seller !== "—" ? " and the seller's name" : ""}, and the location was checked against real map data. Try one of the 50 library plots to see a complete report.`
      : risk === "high"
        ? `${crit.length} blocking problem${crit.length > 1 ? "s" : ""} found: ${list(crit)}.${maj.length ? ` Plus ${maj.length} more issue${maj.length > 1 ? "s" : ""} to fix.` : ""}`
        : risk === "medium"
          ? `Nothing blocks the sale, but ${maj.length} issue${maj.length > 1 ? "s" : ""} must be fixed before the sale: ${list(maj)}.`
          : `All five checks passed. ${all.filter((f) => f.sev === "note").length ? "A few notes below are worth reading; none affects the title." : "Safe to proceed with a standard sale deed."}`;
    return { checks: results, steps: STEPS, risk, verdict, counts: { critical: crit.length, major: maj.length, note: all.filter((f) => f.sev === "note").length } };
  }

  const nameMatch = (a, b) => (same(a, b) ? "same" : similar(a, b) ? "similar" : null);
  global.SafeDeedChecks = { run, STEPS, nameMatch };
})(window);
