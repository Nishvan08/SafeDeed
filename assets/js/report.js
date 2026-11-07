/* =====================================================================
   SafeDeed — Land Health Report: plot lookup + renderer
     SafeDeedReport.resolve(input)              -> record-store plot, or a bare
                                                   plot marked notFound
     SafeDeedReport.getById(id)                 -> a library plot or null
     SafeDeedReport.render(plot, mount, result) -> paints the engine's findings
                                                   (runs the engine if no result)
   ===================================================================== */
(function (global) {
  const I = global.ICONS || {};
  const PLOTS = (global.SAFEDEED_RECORDS || {}).PLOTS || [];

  const RISK_META = {
    low:        { word: "Low Risk",    pill: "pill--low",    badge: "risk--low",    icon: I.checkCircle, blurb: "Safe to proceed with standard diligence" },
    medium:     { word: "Medium Risk", pill: "pill--medium", badge: "risk--medium", icon: I.alert,       blurb: "Proceed only after fixing the open items" },
    high:       { word: "High Risk",   pill: "pill--high",   badge: "risk--high",   icon: I.xCircle,     blurb: "Do not proceed until these are resolved" },
    unverified: { word: "Not Verified", pill: "pill--none",  badge: "risk--none",   icon: I.search,      blurb: "No records found for this plot" }
  };
  const SEV = { critical: ["Blocking", I.xCircle], major: ["Fix first", I.alert], note: ["Note", I.eye], ok: ["Passed", I.check], missing: ["Not checked", I.search] };
  const INSTRUMENT = {
    ancestral: "Ancestral holding", grant: "Government grant", inam: "Inam tenure", sale: "Registered sale deed",
    gift: "Registered gift deed", partition: "Registered partition deed", release: "Registered release deed",
    inheritance: "Inheritance (mutation)", layout_release: "Layout release deed", panchayat_entry: "Panchayat entry only",
    unregistered: "Unregistered occupation / agreement"
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const norm = (s) => String(s || "").toLowerCase().replace(/\(part\)/g, "").replace(/[^a-z0-9]/g, "");
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function getById(id) {
    return PLOTS.find((p) => p.id === id || p.slug === id) || null;
  }

  /* Look the plot up in the record store by survey no. + district (+ taluk if given). */
  function resolve(input) {
    input = input || {};
    const stamp = (p) => {
      p.requested_by = input.buyer || "Demo user";
      p.requested_at = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      return p;
    };
    if (input.example) {
      const ex = getById(input.example);
      if (ex) return stamp(clone(ex));
    }
    const survey = (input.survey_number || "").trim(), district = (input.district || "").trim(), taluk = (input.taluk || "").trim();
    const sameTaluk = (a, b) => (global.SafeDeedReal ? global.SafeDeedReal.sameName(a, b) : norm(a) === norm(b));
    const hit = PLOTS.find((p) => norm(p.survey_number) === norm(survey) && norm(p.district) === norm(district) &&
      (!taluk || sameTaluk(p.taluk, taluk)));
    if (hit) return stamp(clone(hit));
    const code = (district.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase()) || "KA";
    let h = 0;
    for (const ch of survey + district + taluk) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return stamp({
      id: `SD-${code}-${(h % 9000) + 1000}`, notFound: true, survey_number: survey, district, taluk,
      village: (input.village || "").trim(), seller: (input.seller || "").trim() || "—", size_acres: null, land_use: "No record on file"
    });
  }

  function findings(list) {
    return `<ul class="finding-list">${list.map((f) => {
      const [label, icon] = SEV[f.sev] || SEV.note;
      return `<li class="finding finding--${f.sev}">
        <span class="finding__icon">${icon || ""}</span>
        <div><span class="finding__sev">${label}</span><b>${esc(f.title)}</b><p>${esc(f.detail)}</p><span class="finding__src">Source: ${esc(f.source)}</span></div>
      </li>`;
    }).join("")}</ul>`;
  }

  function chainTable(p) {
    if (!p.chain || !p.chain.length) return "";
    const yn = (v) => (v === true ? `<span class="tick-y">✓</span>` : v === false ? `<span class="tick-n">✕</span>` : `<span class="tick-na">—</span>`);
    return `<table class="data-table"><thead><tr><th>Owner</th><th>Held</th><th>Acquired by</th><th>Deed no.</th><th>Reg.</th><th>Mutated</th></tr></thead><tbody>
      ${p.chain.map((t) => `<tr><td>${esc(t.owner)}${t.line ? ` <span class="report__meta">line ${t.line}</span>` : ""}</td><td class="nowrap">${t.from}–${t.to || "now"}</td><td>${esc(INSTRUMENT[t.instrument] || t.instrument)}</td><td class="nowrap">${esc(t.doc || "—")}</td><td>${yn(t.registered)}</td><td>${yn(t.mutated)}</td></tr>`).join("")}
    </tbody></table>`;
  }
  function ecTable(p) {
    if (!p.ec || !p.ec.length) return "";
    const st = { active: "Active", cleared_pending: "Cleared — entry pending", cancelled: "Cancelled" };
    return `<table class="data-table"><thead><tr><th>Entry</th><th>In favour of / by</th><th>Year</th><th>Status</th></tr></thead><tbody>
      ${p.ec.map((e) => `<tr><td>${esc(e.desc)}</td><td>${esc(e.holder)}</td><td>${e.year || "—"}</td><td>${esc(st[e.state] || e.state)}</td></tr>`).join("")}
    </tbody></table>`;
  }
  function courtTable(res) {
    if (!res.hits || !res.hits.length) return "";
    return `<table class="data-table"><thead><tr><th>Case</th><th>Court</th><th>Parties</th><th>Status</th></tr></thead><tbody>
      ${res.hits.map(({ c }) => `<tr><td class="nowrap">${esc(c.case_no)}</td><td>${esc(c.court)}</td><td>${esc(c.parties.join(" v. "))}</td><td>${esc(c.status)}</td></tr>`).join("")}
    </tbody></table>`;
  }

  function section(icon, title, res, extraHtml) {
    const open = res.status === "blocked" || res.status === "issues" || res.status === "missing";
    return `
      <div class="report__section">
        <button class="acc-head" aria-expanded="${open}">
          <span class="acc-head__icon acc-head__icon--${res.status}">${icon}</span>
          <span class="acc-head__text"><b>${esc(title)}</b><span>${esc(res.summary)}</span></span>
          <span class="acc-head__chev">${I.chevronDown}</span>
        </button>
        <div class="acc-body ${open ? "is-open" : ""}">${findings(res.findings)}${extraHtml || ""}</div>
      </div>`;
  }

  function paint(plot, mount, r) {
    const meta = RISK_META[r.risk] || RISK_META.medium;
    const c = r.checks;
    const facts = plot.notFound
      ? `${esc(plot.taluk || "")} ${plot.taluk ? "taluk ·" : ""} Karnataka · no record on file`
      : `${esc(plot.village)} · ${esc(plot.taluk)} taluk · ${esc(plot.land_use)} · ${esc(plot.size_acres)} acres · Seller: ${esc(plot.seller)}`;
    const counts = r.risk === "unverified" ? "" :
      `<p class="report__meta mt-1">${r.counts.critical} blocking · ${r.counts.major} to fix · ${r.counts.note} notes — computed from the five checks below.</p>`;

    mount.innerHTML = `
      <article class="report" id="land-health-report">
        <header class="report__header">
          <div class="report__header-row">
            <div class="report__title">
              <span class="eyebrow">Land Health Report</span>
              <h2>Survey ${esc(plot.survey_number)}, ${esc(plot.district)}</h2>
              <p class="report__meta">${facts}</p>
              <p class="report__meta"><span class="report__id">Report ${esc(plot.id)}</span> · Prepared ${esc(plot.requested_at || "")} for ${esc(plot.requested_by || "—")}</p>
            </div>
            <div class="risk-badge ${meta.badge}">
              <div>
                <div class="risk-badge__word">${meta.word.replace(" ", "<br>")}</div>
                <div class="risk-badge__sub">Verdict</div>
              </div>
            </div>
          </div>
        </header>

        <div class="report__verdict">
          <strong>${meta.blurb}</strong>
          ${esc(r.verdict)}
          ${counts}
        </div>

        ${section(I.link, "Chain of Title", c.title, plot.notFound ? "" : chainTable(plot))}
        ${section(I.lock, "Encumbrance Check", c.ec, plot.notFound ? "" : ecTable(plot))}
        ${section(I.scale, "Litigation Search", c.court, courtTable(c.court))}
        ${section(I.mapPin, "Boundary Verification", c.boundary)}
        ${section(I.landmark, "Legal Eligibility", c.legal)}

        <div class="real-ctx" data-real-ctx hidden></div>

        <div class="report__footer" id="report-actions">
          <p class="report__paywall">
            Ownership records are illustrative demo data; the checks, rules and verdict are computed live.
            Geography is real OpenStreetMap data.
          </p>
          <div class="btn-row">
            <button class="btn btn--ghost btn--sm" onclick="window.print()">${I.print} Print / Save PDF</button>
          </div>
        </div>
      </article>`;

    if (global.SafeDeedReal) global.SafeDeedReal.attach(plot, mount.querySelector("[data-real-ctx]"));
  }

  function render(plot, mount, result) {
    if (result) return paint(plot, mount, result);
    mount.innerHTML = `<p class="report__meta">Running checks…</p>`;
    return global.SafeDeedChecks.run(plot, { minMs: 0 }).then((r) => paint(plot, mount, r));
  }

  global.SafeDeedReport = { resolve, getById, render, findingsHtml: findings, RISK_META };
})(window);
