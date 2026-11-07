/* SafeDeed — Dashboard demo: "My Verifications" list + inline report view */
(function () {
  const I = window.ICONS || {};
  const DATA = window.SAFEDEED_DATA || {};
  const RISK = (window.SafeDeedReport || {}).RISK_META || {};

  const listWrap = document.getElementById("verif-list");
  const reportWrap = document.getElementById("verif-report");
  if (!listWrap) return;

  function verdictPill(v) {
    if (!v) return "—";
    const m = RISK[v] || {};
    return `<span class="pill ${m.pill || ""}">${m.icon || ""} ${m.word || v}</span>`;
  }

  function renderList() {
    const rows = (DATA.VERIFICATIONS || []).map((r) => `
      <tr>
        <td><strong>${r.report_id}</strong></td>
        <td>${r.plot}</td>
        <td class="nowrap">${r.requested}</td>
        <td><span class="status-tag status-tag--${r.status}">${r.status === "complete" ? "Complete" : "Processing"}</span></td>
        <td data-verdict="${r.status === "complete" ? r.report_id : ""}">${r.status === "complete" ? '<span class="report__meta">computing…</span>' : "—"}</td>
        <td class="nowrap">${
          r.status === "complete"
            ? `<button class="btn btn--ghost btn--sm" data-view="${r.report_id}">${I.eye} View report</button>`
            : `<span class="proc-step__sub">ETA 2 days</span>`
        }</td>
      </tr>`).join("");

    listWrap.innerHTML = `
      <div style="overflow-x:auto">
        <table class="verif-table">
          <thead><tr><th>Report</th><th>Plot</th><th>Requested</th><th>Status</th><th>Verdict</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    listWrap.querySelectorAll("[data-view]").forEach((b) =>
      b.addEventListener("click", () => showReport(b.dataset.view))
    );
    // verdicts are computed by the check engine, not stored
    listWrap.querySelectorAll("[data-verdict]").forEach((td) => {
      const plot = td.dataset.verdict && window.SafeDeedReport.getById(td.dataset.verdict);
      if (!plot) return;
      window.SafeDeedChecks.run(JSON.parse(JSON.stringify(plot)), { minMs: 0 }).then((r) => { td.innerHTML = verdictPill(r.risk); });
    });
  }

  function showReport(id) {
    const found = window.SafeDeedReport.getById(id);
    if (!found) return;
    const plot = JSON.parse(JSON.stringify(found));
    plot.requested_at = (DATA.VERIFICATIONS.find((v) => v.report_id === id) || {}).requested || "";
    plot.requested_by = "You (demo account)";

    listWrap.classList.add("hidden");
    reportWrap.classList.remove("hidden");
    reportWrap.innerHTML = `<button class="btn btn--ghost btn--sm mb-2 no-print" id="back-to-list">${I.arrowLeft} Back to my verifications</button>`;
    const mount = document.createElement("div");
    reportWrap.appendChild(mount);
    window.SafeDeedReport.render(plot, mount);
    document.getElementById("back-to-list").addEventListener("click", () => {
      reportWrap.classList.add("hidden");
      listWrap.classList.remove("hidden");
      reportWrap.innerHTML = "";
    });
    reportWrap.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  renderList();

  const deep = new URLSearchParams(location.search).get("plot");
  if (deep && window.SafeDeedReport.getById(deep)) showReport(deep);
})();
