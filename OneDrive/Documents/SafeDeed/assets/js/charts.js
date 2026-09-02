/* =====================================================================
   SafeDeed — tiny hand-rolled SVG charts (no dependency, works offline)
     window.SafeDeedCharts.bars(el, { data, unit, accentIndex, valueFormat, ariaLabel })
     window.SafeDeedCharts.rangeBar(el, { low, high, min, max, format })
     window.SafeDeedCharts.donut(el, { data, ariaLabel })   // data: [{label,value}]
   All charts scale to their container via viewBox.
   ===================================================================== */
(function (global) {
  const NS = "http://www.w3.org/2000/svg";
  const PALETTE = ["#7c9c8a", "#B85042", "#C58A2E", "#3E7C5A", "#9A3F33"];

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
    const W = 620, rowH = 46, padL = 150, padR = 78, padT = 12;
    const H = padT * 2 + data.length * rowH;
    const max = Math.max(...data.map((d) => d.value), 1);
    const barMax = W - padL - padR;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img" });
    svg.setAttribute("aria-label", opts.ariaLabel || "Bar chart");

    data.forEach((d, i) => {
      const y = padT + i * rowH + 8;
      const bw = Math.max((d.value / max) * barMax, 2);
      const isAccent = i === accentIndex || /this plot/i.test(d.label);
      svg.appendChild(el("text", { x: padL - 12, y: y + 16, "text-anchor": "end", "font-size": "13" }, d.label));
      svg.appendChild(el("rect", { x: padL, y, width: barMax, height: 22, rx: 5, fill: "#efe9dc" }));
      svg.appendChild(el("rect", { x: padL, y, width: bw, height: 22, rx: 5, fill: isAccent ? "#B85042" : "#7c9c8a" }));
      svg.appendChild(el("text", { x: padL + bw + 8, y: y + 16, "font-size": "13", "font-weight": "600", fill: "#6b5d56" }, fmt(d.value)));
    });

    mount.innerHTML = "";
    mount.appendChild(svg);
  }

  function rangeBar(mount, opts) {
    const { low, high } = opts;
    const min = opts.min != null ? opts.min : Math.floor(low * 0.6);
    const max = opts.max != null ? opts.max : Math.ceil(high * 1.25);
    const fmt = opts.format || ((v) => String(v));
    const W = 620, H = 96, padX = 24, trackY = 46, trackH = 14;
    const inner = W - padX * 2;
    const px = (v) => padX + ((v - min) / (max - min)) * inner;

    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img" });
    svg.setAttribute("aria-label", `Fair price range ${fmt(low)} to ${fmt(high)} per acre`);
    svg.appendChild(el("rect", { x: padX, y: trackY, width: inner, height: trackH, rx: 7, fill: "#efe9dc" }));
    svg.appendChild(el("rect", { x: px(low), y: trackY, width: Math.max(px(high) - px(low), 4), height: trackH, rx: 7, fill: "#A7BEAE" }));

    [low, high].forEach((v) => {
      svg.appendChild(el("line", { x1: px(v), y1: trackY - 9, x2: px(v), y2: trackY + trackH + 9, stroke: "#B85042", "stroke-width": 3, "stroke-linecap": "round" }));
      svg.appendChild(el("text", { x: Math.min(Math.max(px(v), 40), W - 40), y: trackY - 17, "text-anchor": "middle", "font-size": "14", "font-weight": "700", fill: "#3A2E2A" }, fmt(v)));
    });
    svg.appendChild(el("text", { x: padX, y: H - 8, "font-size": "12", fill: "#9a8d85" }, fmt(min)));
    svg.appendChild(el("text", { x: W - padX, y: H - 8, "text-anchor": "end", "font-size": "12", fill: "#9a8d85" }, fmt(max)));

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
    svg.appendChild(el("circle", { cx, cy, r, fill: "none", stroke: "#efe9dc", "stroke-width": sw }));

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

  global.SafeDeedCharts = { bars, rangeBar, donut, PALETTE };
})(window);
