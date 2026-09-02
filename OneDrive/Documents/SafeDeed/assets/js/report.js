/* =====================================================================
   SafeDeed — Land Health Report: data resolution + renderer
     SafeDeedReport.resolve(input)      -> a plot object (seeded or synthesised)
     SafeDeedReport.getById(id)         -> a seeded plot or null
     SafeDeedReport.render(plot, mount) -> paints the report into `mount`
   ===================================================================== */
(function (global) {
  const I = global.ICONS || {};
  const DATA = global.SAFEDEED_DATA || {};
  const PLOTS = DATA.PLOTS || [];

  const RISK_META = {
    low:    { word: "Low Risk",    pill: "pill--low",    badge: "risk--low",    icon: I.checkCircle, blurb: "Safe to proceed with standard diligence" },
    medium: { word: "Medium Risk", pill: "pill--medium", badge: "risk--medium", icon: I.alert,       blurb: "Proceed with caution — close the open items first" },
    high:   { word: "High Risk",   pill: "pill--high",   badge: "risk--high",   icon: I.xCircle,     blurb: "Do not proceed until these are resolved" }
  };

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  function getById(id) {
    return PLOTS.find((p) => p.id === id || p.slug === id) || null;
  }

  /* Resolve a form submission to a plot.
     - exact-ish match on a seeded example -> return it
     - otherwise pick an archetype deterministically and relabel it with
       the user's inputs so the demo feels bespoke for any entry. */
  function resolve(input) {
    input = input || {};
    const survey = (input.survey_number || "").trim();
    const district = (input.district || "").trim();
    const taluk = (input.taluk || "").trim();

    const seeded = PLOTS.find(
      (p) =>
        survey && p.survey_number.toLowerCase() === survey.toLowerCase() &&
        (!district || p.district.toLowerCase() === district.toLowerCase())
    );
    if (seeded) return withRequest(clone(seeded), input);

    if (input.example) {
      const ex = getById(input.example);
      if (ex) return withRequest(clone(ex), input);
    }

    const key = (survey + "|" + district + "|" + taluk + "|" + (input.seller || "")).toLowerCase();
    const pool = PLOTS.filter((p) => p.fallback);
    const src = pool.length ? pool : PLOTS;
    const archetype = src[hash(key || "safedeed") % src.length];
    const p = clone(archetype);

    if (survey) p.survey_number = survey;
    p.state = "Karnataka";
    if (district) p.district = district;
    if (taluk) p.taluk = taluk;
    p.address = [taluk || p.taluk, district || p.district, "Karnataka"].filter(Boolean).join(", ");
    if (input.seller) p.seller = input.seller;
    const code = ((district || "KA").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase()) || "KA";
    p.id = "SD-" + code + "-" + String(hash(key) % 9000 + 1000);
    p.synthetic = true;
    return withRequest(p, input);
  }

  function withRequest(plot, input) {
    plot.requested_by = input.buyer || input.seller || "Demo user";
    plot.requested_at = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    return plot;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function statusPill(kind, text) {
    return `<span class="pill pill--${kind}">${kind === "clear" ? I.check : kind === "flag" ? I.alert : I.alert} ${esc(text)}</span>`;
  }

  function accordion(icon, title, sub, bodyHtml, openByDefault) {
    const open = openByDefault ? "true" : "false";
    return `
      <div class="report__section">
        <button class="acc-head" aria-expanded="${open}">
          <span class="acc-head__icon">${icon}</span>
          <span class="acc-head__text"><b>${esc(title)}</b><span>${esc(sub)}</span></span>
          <span class="acc-head__chev">${I.chevronDown}</span>
        </button>
        <div class="acc-body ${openByDefault ? "is-open" : ""}">${bodyHtml}</div>
      </div>`;
  }

  function chainBody(plot) {
    const rows = plot.chain_of_title.map(
      (t) => `<tr><td>${esc(t.owner_name)}</td><td>${esc(t.from_date)} – ${esc(t.to_date)}</td><td>${esc(t.transaction_type)}</td></tr>`
    ).join("");
    const broken = typeof plot.chain_broken === "boolean"
      ? plot.chain_broken
      : plot.chain_of_title.some((t) => /unregistered|no registered|claimed|disputed|fabricated|not traceable|competing|void/i.test(t.transaction_type));
    return `
      <p>${esc(plot.chain_note || "")}</p>
      <table class="data-table">
        <thead><tr><th>Owner</th><th>Period</th><th>How it transferred</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      ${broken
        ? `<div class="callout callout--flag">${I.alert}<div><b>Break in the chain.</b> At least one transfer has no registered deed behind it, so every later owner's title is uncertain.</div></div>`
        : `<div class="callout callout--ok">${I.check}<div>Every transfer is backed by a registered document and a matching mutation entry.</div></div>`}`;
  }

  function encumbranceBody(plot) {
    if (!plot.encumbrances.length) {
      return `<p>${esc(plot.encumbrance_note || "")}</p>
        <div class="callout callout--ok">${I.check}<div>No subsisting mortgage, lien or charge found.</div></div>`;
    }
    const rows = plot.encumbrances.map(
      (e) => `<tr><td>${esc(e.type)}</td><td>${esc(e.amount)}</td><td>${esc(e.holder)}</td><td>${esc(e.status)}</td></tr>`
    ).join("");
    const active = plot.encumbrances.some((e) => /active|not discharged|pending/i.test(e.status));
    return `
      <p>${esc(plot.encumbrance_note || "")}</p>
      <table class="data-table">
        <thead><tr><th>Type</th><th>Amount</th><th>Held by</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="callout ${active ? "callout--flag" : "callout--note"}">${active ? I.alert : I.alert}
        <div>${active
          ? "<b>Active charge on the plot.</b> A clean registration is not possible until this is discharged."
          : "A charge is recorded but repaid — get the satisfaction entry posted before registration."}</div>
      </div>`;
  }

  function litigationBody(plot) {
    if (!plot.litigation.length) {
      return `<p>${esc(plot.litigation_note || "")}</p>
        <div class="callout callout--ok">${I.check}<div>No pending or past court cases tied to this plot or its owner.</div></div>`;
    }
    const cards = plot.litigation.map(
      (c) => `<table class="data-table">
        <tbody>
          <tr><th>Case</th><td>${esc(c.case_number)}</td></tr>
          <tr><th>Court</th><td>${esc(c.court)}</td></tr>
          <tr><th>Filed</th><td>${esc(c.filed_date)}</td></tr>
          <tr><th>Status</th><td>${esc(c.status)}</td></tr>
          <tr><th>What it is about</th><td>${esc(c.summary)}</td></tr>
        </tbody>
      </table>`
    ).join("");
    return `<p>${esc(plot.litigation_note || "")}</p>${cards}
      <div class="callout callout--flag">${I.alert}<div><b>Pending litigation found.</b> Until it is decided or settled, the seller cannot give a clear title.</div></div>`;
  }

  function boundaryBody(plot) {
    return `
      <p>${esc(plot.boundary_notes || "")}</p>
      <div class="callout ${plot.boundary_verified ? "callout--ok" : "callout--flag"}">
        ${plot.boundary_verified ? I.check : I.alert}
        <div>${plot.boundary_verified
          ? "Physical boundary matches the survey map. Field agent visit with GPS-tagged photos on file."
          : "<b>Boundary could not be verified.</b> Possession on the ground is smaller than the extent on paper."}</div>
      </div>`;
  }

  function eligibilityBody(plot) {
    const e = plot.legal_eligibility || {};
    return `
      <p>${esc(e.notes || "")}</p>
      <div class="callout ${e.eligible ? "callout--ok" : "callout--flag"}">
        ${e.eligible ? I.check : I.alert}
        <div>${e.eligible
          ? "The seller can legally sell this land to this buyer."
          : "<b>The sale is not legally permitted as it stands.</b> A written clearance is needed before it can proceed."}</div>
      </div>`;
  }

  function render(plot, mount) {
    const meta = RISK_META[plot.risk_score] || RISK_META.medium;

    mount.innerHTML = `
      <article class="report" id="land-health-report">
        <header class="report__header">
          <div class="report__header-row">
            <div class="report__title">
              <span class="eyebrow">Land Health Report</span>
              <h2>Survey ${esc(plot.survey_number)}, ${esc(plot.district)}</h2>
              <p class="report__meta">${esc(plot.state)} · ${esc(plot.land_use || "Land")} · ${esc(plot.size_acres)} acres · Seller: ${esc(plot.seller || "—")}</p>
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
          ${esc(plot.overall_verdict || "")}
          ${plot.synthetic ? '<p class="report__meta" style="margin-top:10px">This report was generated from your inputs against SafeDeed’s sample dataset for demonstration.</p>' : ""}
        </div>

        ${accordion(I.link, "Chain of Title", "Ownership history reconstructed from records", chainBody(plot), plot.risk_score !== "low")}
        ${accordion(I.coins, "Encumbrance Check", "Loans, mortgages and claims registered against the plot", encumbranceBody(plot), false)}
        ${accordion(I.scale, "Litigation Search", "Pending or past court cases tied to the plot", litigationBody(plot), plot.litigation.length > 0)}
        ${accordion(I.mapPin, "Boundary Verification", "Field agent check against the survey map", boundaryBody(plot), !plot.boundary_verified)}
        ${accordion(I.landmark, "Legal Eligibility", "Can the seller legally sell to this buyer", eligibilityBody(plot), !(plot.legal_eligibility || {}).eligible)}

        <div class="report__footer" id="report-actions">
          <p class="report__paywall">
            This is the free summary. The full report with certified copies of every record costs
            <strong>&#8377;5,000</strong> and is delivered in 5&ndash;7 working days.
          </p>
          <div class="btn-row">
            <button class="btn btn--ghost btn--sm" onclick="window.print()">${I.print} Print / Save PDF</button>
            <button class="btn btn--primary btn--sm" data-paywall>${I.lock} Order full report</button>
          </div>
        </div>
      </article>`;

    const pay = mount.querySelector("[data-paywall]");
    if (pay) pay.addEventListener("click", () => {
      pay.outerHTML = `<span class="pill pill--note">${I.clock || ""} Payment is disabled in this demo</span>`;
    });
  }

  global.SafeDeedReport = { resolve, getById, render, RISK_META };
})(window);
