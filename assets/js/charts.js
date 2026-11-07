/* =====================================================================
   SafeDeed — tiny hand-rolled SVG charts (no dependency, works offline)
     window.SafeDeedCharts.bars(el, { data, unit, accentIndex, valueFormat, ariaLabel })
     window.SafeDeedCharts.donut(el, { data, ariaLabel })   // data: [{label,value}]
   All charts scale to their container via viewBox.
   ===================================================================== */
(function (global) {
  const NS = "http://www.w3.org/2000/svg";
  const PALETTE = ["#6fd39b", "#f2b84b", "#ff6b5b", "#8fb59e", "#e2654f"];
  const C = { track: "rgba(244,236,223,.08)", bar: "#8fb59e", accent: "#e2654f", text: "#c9bcad", strong: "#f4ecdf", faint: "#8e8174", range: "rgba(143,181,158,.55)" };

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  function bars(mount, opts) {
    const data = opts.data || [];
    const accentIndex = opts.accentIndex;
    const fmt = opts.valueFormat || ((v) => v + (opts.unit ? " " + opts.unit : ""));
    const W = 620, rowH = 50, padL = 178, padR = 96, padT = 12;
    const H = padT * 2 + data.length * rowH;
    const max = Math.max(...data.map((d) => d.value), 1);
    const barMax = W - padL - padR;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img" });
    svg.setAttribute("aria-label", opts.ariaLabel || "Bar chart");

    data.forEach((d, i) => {
      const y = padT + i * rowH + 8;
      const bw = Math.max((d.value / max) * barMax, 2);
      const isAccent = i === accentIndex || /this plot/i.test(d.label);
      svg.appendChild(el("text", { x: padL - 12, y: y + 16, "text-anchor": "end", "font-size": "16", fill: C.text }, d.label));
      svg.appendChild(el("rect", { x: padL, y, width: barMax, height: 22, rx: 5, fill: C.track }));
      svg.appendChild(el("rect", { x: padL, y, width: bw, height: 22, rx: 5, fill: isAccent ? C.accent : C.bar }));
      svg.appendChild(el("text", { x: padL + bw + 8, y: y + 17, "font-size": "16", "font-weight": "600", fill: C.strong }, fmt(d.value)));
    });

    mount.innerHTML = "";
    mount.appendChild(svg);
  }


  function donut(mount, opts) {
    const data = opts.data || [];
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    const size = 220, cx = 110, cy = 110, r = 82, sw = 30;
    const circ = 2 * Math.PI * r;

    const svg = el("svg", { viewBox: `0 0 ${size} ${size}`, class: "chart", role: "img", style: "max-width:220px;margin-inline:auto" });
    svg.setAttribute("aria-label", opts.ariaLabel || "Proportion chart");
    svg.appendChild(el("circle", { cx, cy, r, fill: "none", stroke: C.track, "stroke-width": sw }));

    let offset = 0;
    data.forEach((d, i) => {
      const frac = d.value / total;
      svg.appendChild(el("circle", {
        cx, cy, r, fill: "none",
        stroke: PALETTE[i % PALETTE.length],
        "stroke-width": sw,
        "stroke-dasharray": `${frac * circ} ${circ - frac * circ}`,
        "stroke-dashoffset": String(-offset * circ),
        transform: `rotate(-90 ${cx} ${cy})`
      }));
      offset += frac;
    });

    mount.innerHTML = "";
    mount.appendChild(svg);
  }

  global.SafeDeedCharts = { bars, donut, PALETTE };
})(window);
