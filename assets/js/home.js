/* SafeDeed — landing page: animated survey map + ticker loop */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- ticker: duplicate items for a seamless loop ---------- */
  document.querySelectorAll("[data-ticker]").forEach((t) => { t.innerHTML += t.innerHTML; });

  const svg = document.getElementById("survey-svg");
  if (!svg) return;

  /* ---------- cadastral map: jittered grid of parcels ---------- */
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const N = 4, S = 400 / N;
  const pts = [];
  for (let r = 0; r <= N; r++) {
    pts[r] = [];
    for (let c = 0; c <= N; c++) {
      const edgeX = c === 0 || c === N, edgeY = r === 0 || r === N;
      pts[r][c] = [
        c * S + (edgeX ? 0 : (rnd() - .5) * 38),
        r * S + (edgeY ? 0 : (rnd() - .5) * 38)
      ];
    }
  }
  const cellPts = (c, r) => [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
  const toD = (p) => "M" + p.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + "Z";
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  const labels = ["29/1", "30/3", "31/2", "88", "33", "45/2", "34/1", "35", "36/4", "37/1", "38", "39/2", "40/1", "32/4", "41", "42/3"];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const p = cellPts(c, r);
      svg.appendChild(el("path", { d: toD(p), class: "parcel" }));
      const cx = p.reduce((s, q) => s + q[0], 0) / 4, cy = p.reduce((s, q) => s + q[1], 0) / 4;
      const t = el("text", { x: cx, y: cy + 3, "text-anchor": "middle", class: "parcel-label" });
      t.textContent = labels[r * N + c];
      svg.appendChild(t);
    }
  }

  // road along the boundary between rows 1 and 2
  const roadD = "M" + pts[2].map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L");
  svg.appendChild(el("path", { d: roadD, class: "road" }));
  svg.appendChild(el("path", { d: roadD, class: "road-center" }));

  // a tank (kere) in the top-right with its buffer ring
  const blob = (cx, cy, rx, ry, k) => {
    let d = "";
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const w = 1 + .12 * Math.sin(a * 3 + k) + .06 * Math.sin(a * 5 - k);
      d += (i ? "L" : "M") + (cx + Math.cos(a) * rx * w).toFixed(1) + " " + (cy + Math.sin(a) * ry * w).toFixed(1);
    }
    return d + "Z";
  };
  svg.appendChild(el("path", { d: blob(345, 62, 48, 36, 1.2), class: "lake" }));
  const buffer = el("path", { d: blob(345, 62, 84, 68, 1.2), class: "buffer" });
  svg.appendChild(buffer);

  const active = el("path", { class: "parcel-active" });
  svg.appendChild(active);
  const corners = el("g", {});
  svg.appendChild(corners);

  /* ---------- states ---------- */
  const STATES = [
    { cell: [1, 3], st: "low", plot: "SY. 32/4", place: "SADAHALLI", id: "SD-BLR-3204", lat: 13.2468, lng: 77.7120,
      word: "Verified", sub: "Low risk", checks: ["ok", "ok", "ok", "ok", "ok"], buffer: false },
    { cell: [1, 1], st: "medium", plot: "SY. 45/2", place: "SARJAPURA", id: "SD-BLR-4502", lat: 12.8612, lng: 77.7860,
      word: "Caution", sub: "Medium risk", checks: ["ok", "warn", "ok", "warn", "warn"], buffer: false },
    { cell: [2, 0], st: "high", plot: "SY. 88", place: "ATTIBELE", id: "SD-BLR-0088", lat: 12.7790, lng: 77.7710,
      word: "Do not<br>proceed", sub: "High risk", checks: ["bad", "bad", "bad", "bad", "bad"], buffer: true }
  ];
  const MARK = { ok: "✓", warn: "!", bad: "✕" };

  const $ = (id) => document.getElementById(id);
  const stamp = $("hero-stamp"), word = $("stamp-word"), sub = $("stamp-sub");
  const checks = [...document.querySelectorAll("#survey-checks .survey__check")];
  let lat = STATES[0].lat, lng = STATES[0].lng;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function tickCoords(toLat, toLng, ms) {
    const fromLat = lat, fromLng = lng, t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
      lat = fromLat + (toLat - fromLat) * e; lng = fromLng + (toLng - fromLng) * e;
      $("hud-coord").textContent = lat.toFixed(4) + "°N · " + lng.toFixed(4) + "°E";
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function show(i, instant) {
    const s = STATES[i];
    const p = cellPts(s.cell[0], s.cell[1]);

    $("hud-plot").textContent = s.plot;
    $("hud-place").textContent = s.place;
    $("hud-id").textContent = s.id;

    stamp.className = "stamp st-" + s.st;
    word.innerHTML = s.word;
    sub.textContent = s.sub;
    checks.forEach((c) => { c.className = "survey__check"; c.querySelector("i").textContent = "·"; });
    buffer.classList.toggle("is-on", false);

    active.setAttribute("d", toD(p));
    active.setAttribute("class", "parcel-active st-" + s.st);
    corners.innerHTML = "";
    const col = { low: "var(--risk-low)", medium: "var(--risk-med)", high: "var(--risk-high)" }[s.st];
    corners.style.color = col;
    p.forEach((q) => corners.appendChild(el("circle", { cx: q[0], cy: q[1], r: 5, class: "corner" })));

    const finish = () => {
      corners.querySelectorAll(".corner").forEach((c) => c.classList.add("is-on"));
      checks.forEach((c, k) => {
        const apply = () => { c.classList.add(s.checks[k]); c.querySelector("i").textContent = MARK[s.checks[k]]; };
        instant ? apply() : later(apply, 250 * k);
      });
      if (s.buffer) instant ? buffer.classList.add("is-on") : later(() => buffer.classList.add("is-on"), 900);
      const slam = () => { void stamp.offsetWidth; stamp.classList.add("is-in"); };
      instant ? (stamp.style.opacity = 1, stamp.classList.add("is-in")) : later(slam, 1500);
    };

    if (instant) {
      active.style.strokeDasharray = "none";
      $("hud-coord").textContent = s.lat.toFixed(4) + "°N · " + s.lng.toFixed(4) + "°E";
      finish();
      return;
    }

    const len = active.getTotalLength();
    active.style.strokeDasharray = len;
    active.style.strokeDashoffset = len;
    active.classList.remove("is-drawing");
    void active.getBoundingClientRect();
    active.classList.add("is-drawing");
    tickCoords(s.lat, s.lng, 1400);
    later(finish, 1500);
  }

  if (reduce) { show(0, true); return; }

  let idx = 0;
  const cycle = () => {
    timers.forEach(clearTimeout); timers = [];
    show(idx, false);
    idx = (idx + 1) % STATES.length;
    later(cycle, 6400);
  };
  setTimeout(cycle, 600);
})();
