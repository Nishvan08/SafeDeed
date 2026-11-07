/* SafeDeed — About page: impact metrics dashboard (illustrative data) */
(function () {
  const DATA = (window.SAFEDEED_DATA || {}).IMPACT;
  if (!DATA) return;

  const C = window.SafeDeedCharts;

  const issues = document.getElementById("impact-issues");
  if (issues) C.bars(issues, {
    data: DATA.issues_by_type, valueFormat: (v) => v + "%",
    ariaLabel: "Most common problems found in rural land records"
  });

  const months = document.getElementById("impact-months");
  if (months) C.bars(months, {
    data: DATA.reports_by_month, valueFormat: (v) => v,
    ariaLabel: "Land Health Reports delivered per month"
  });

  const split = document.getElementById("impact-split");
  if (split) {
    C.donut(split, { data: DATA.risk_split, ariaLabel: "Verdict split across all reports" });
    const legend = document.getElementById("impact-split-legend");
    if (legend) legend.innerHTML = DATA.risk_split.map((d, i) =>
      `<span><i style="background:${C.PALETTE[i % C.PALETTE.length]}"></i>${d.label} — ${d.value}%</span>`
    ).join("");
  }
})();
