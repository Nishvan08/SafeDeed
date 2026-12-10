/* =====================================================================
   SafeDeed — scroll-driven homepage story
   Every [data-story] section is pinned while you scroll through it; its
   progress (0 → 1) drives one scene function. With reduced motion the
   page is static (html lacks .story-on) and scenes jump to their end state.
   ===================================================================== */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const on = document.documentElement.classList.contains("story-on");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const win = (p, a, b) => clamp((p - a) / (b - a));
  // 0 → n in n steps; each step rests for `rest` of its scroll, then eases to the next stop
  const steps = (p, n, rest = .42) => {
    const x = clamp(p) * n, i = Math.min(Math.floor(x), n - 1);
    return i + ease(clamp((x - i - rest) / (1 - rest)));
  };
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  // ticker: duplicate items for a seamless loop
  document.querySelectorAll("[data-ticker]").forEach((t) => { t.innerHTML += t.innerHTML; });

  /* ================= scene 1: aerial map → one plot ================= */
  function sceneMap(sec) {
    const svg = sec.querySelector(".map-svg");
    const cam = svg.querySelector("#map-cam");
    let seed = 11;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const C = 16, R = 10, W = 1600, H = 1000, cw = W / C, ch = H / R;
    const pts = [];
    for (let r = 0; r <= R; r++) {
      pts[r] = [];
      for (let c = 0; c <= C; c++) {
        const edge = c === 0 || c === C || r === 0 || r === R;
        pts[r][c] = [c * cw + (edge ? 0 : (rnd() - .5) * cw * .5), r * ch + (edge ? 0 : (rnd() - .5) * ch * .5)];
      }
    }
    const cell = (c, r) => [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
    const d = (p) => "M" + p.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + "Z";
    const centre = (p) => [p.reduce((s, q) => s + q[0], 0) / 4, p.reduce((s, q) => s + q[1], 0) / 4];

    const TC = 8, TR = 5;                 // target parcel, near the middle
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (c === TC && r === TR) continue;
      const p = cell(c, r), f = rnd();
      cam.appendChild(el("path", { d: d(p), class: "pc" + (f < .2 ? " f1" : f < .32 ? " f2" : f < .4 ? " f3" : "") }));
      const [x, y] = centre(p);
      const t = el("text", { x, y: y + 2, "text-anchor": "middle", class: "lbl" });
      t.textContent = `${10 + r * C + c}/${1 + Math.floor(rnd() * 6)}`;
      cam.appendChild(t);
    }
    // village roads along two grid lines
    const rowLine = (r) => "M" + pts[r].map((q) => q.join(" ")).join("L");
    const colLine = (c) => "M" + pts.map((row) => row[c].join(" ")).join("L");
    [rowLine(3), colLine(11), colLine(4)].forEach((dd) => { cam.appendChild(el("path", { d: dd, class: "rd" })); cam.appendChild(el("path", { d: dd, class: "rd-c" })); });
    // national highway
    cam.appendChild(el("path", { d: "M -20 880 C 420 760, 760 820, 1080 520 S 1500 160, 1640 120", class: "nh" }));
    const nh = el("text", { x: 1180, y: 380, class: "nh-lbl", transform: "rotate(-32 1180 380)" }); nh.textContent = "NH 44"; cam.appendChild(nh);
    // tanks (kere)
    const blob = (cx, cy, rx, ry, k) => {
      let s = "";
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2, w = 1 + .13 * Math.sin(a * 3 + k) + .06 * Math.sin(a * 5 - k);
        s += (i ? "L" : "M") + (cx + Math.cos(a) * rx * w).toFixed(1) + " " + (cy + Math.sin(a) * ry * w).toFixed(1);
      }
      return s + "Z";
    };
    [[300, 250, 92, 64, 1.1], [1290, 760, 120, 78, 2.3], [610, 760, 54, 40, 0.4]].forEach(([x, y, rx, ry, k]) => {
      cam.appendChild(el("path", { d: blob(x, y, rx, ry, k), class: "lake" }));
      const t = el("text", { x, y: y + 3, "text-anchor": "middle", class: "lake-lbl" }); t.textContent = "KERE"; cam.appendChild(t);
    });
    // the plot we zoom into
    const tp = cell(TC, TR), [tx, ty] = centre(tp);
    const tgt = el("path", { d: d(tp), class: "tgt" });
    cam.appendChild(tgt);
    const tl = el("text", { x: tx, y: ty + 2, "text-anchor": "middle", class: "lbl", style: "fill:rgba(111,211,155,.95)" }); tl.textContent = "32/4"; cam.appendChild(tl);
    const corners = tp.map((q) => { const c = el("circle", { cx: q[0], cy: q[1], r: 4, class: "corner" }); cam.appendChild(c); return c; });
    const len = tgt.getTotalLength();
    const tw = Math.hypot(tp[1][0] - tp[0][0], tp[1][1] - tp[0][1]);

    const copy = sec.querySelector(".s1-copy"), words = [...sec.querySelectorAll(".s1-words span")];
    const stamp = sec.querySelector(".stamp"), cue = sec.querySelector(".scroll-cue");
    const hz = sec.querySelector("#hud-zoom"), hc = sec.querySelector("#hud-coord"), hp = sec.querySelector("#hud-plot");
    let geo = null;
    function measure() {
      const m = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint();
      const r = svg.getBoundingClientRect(), mobile = r.width < 760;
      const at = (fx, fy) => { pt.x = r.left + r.width * fx; pt.y = r.top + r.height * fy; return pt.matrixTransform(m); };
      const a = at(0, .5), b = at(1, .5), dest = at(mobile ? .5 : .68, mobile ? .36 : .46);
      const vw = b.x - a.x;
      geo = { dx: dest.x, dy: dest.y, S: clamp(((mobile ? .5 : .3) * vw) / tw, 2.5, 9) };
    }

    return {
      measure,
      update(p) {
        if (!geo) measure();
        const e = ease(win(p, .1, .62)), s = 1 + (geo.S - 1) * e;
        cam.setAttribute("transform", `translate(${lerp(tx, geo.dx, e)} ${lerp(ty, geo.dy, e)}) scale(${s}) translate(${-tx} ${-ty})`);
        const draw = ease(win(p, .52, .68));
        tgt.style.strokeWidth = 3 / s;
        tgt.style.strokeDasharray = len;
        tgt.style.strokeDashoffset = len * (1 - draw);
        corners.forEach((c) => { c.setAttribute("r", 5 / s); c.style.strokeWidth = 2 / s; c.style.opacity = draw >= 1 ? 1 : 0; });

        const c1 = win(p, .12, .2);
        copy.style.opacity = 1 - c1;
        copy.style.transform = `translateY(${-70 * c1}px)`;
        copy.style.pointerEvents = c1 > .5 ? "none" : "";
        const spans = [[.23, .4], [.46, .6], [.66, 2]];
        words.forEach((w, i) => {
          const [a, b] = spans[i];
          const vin = win(p, a, a + .06), vout = b > 1 ? 0 : win(p, b - .05, b);
          w.style.opacity = vin * (1 - vout);
          w.style.transform = `translateY(calc(-50% + ${(1 - vin) * 50 - vout * 50}px))`;
        });
        stamp.classList.toggle("is-in", p > .74);
        cue.style.opacity = p > .03 ? 0 : 1;
        hz.textContent = "×" + s.toFixed(1);
        hc.textContent = `${lerp(12.97, 13.2111, e).toFixed(4)}°N · ${lerp(77.59, 77.647, e).toFixed(4)}°E`;
        hp.style.opacity = draw;
      }
    };
  }

  /* ================= scene 2: the problem, stamped onto a deed ================= */
  function sceneProblem(sec) {
    const tags = [...sec.querySelectorAll(".p-tag")];
    const deed = sec.querySelector(".deed"), stat = sec.querySelector(".p-stat");
    const spots = [[-275, -40, -9], [250, -135, 7], [-255, 140, 6], [245, 110, -6]];
    return {
      update(p) {
        const k = Math.min(1, window.innerWidth / 980), mobile = window.innerWidth < 760;
        tags.forEach((t, i) => {
          const q = ease(win(p, .1 + i * .16, .17 + i * .16));
          const [x, y, r] = spots[i];
          const fx = mobile ? (i % 2 ? 40 : -40) : x * k, fy = mobile ? (i - 1.5) * 92 - 30 : y * k;
          const from = (i % 2 ? 1 : -1) * window.innerWidth * .7;
          t.style.opacity = q;
          t.style.transform = `translate(-50%, -50%) translate(${fx + from * (1 - q)}px, ${fy}px) rotate(${r * q + (1 - q) * r * 3}deg) scale(${1 + (1 - q) * .5})`;
        });
        deed.style.transform = `translate(-50%, -50%) rotate(${-2 + win(p, .1, .7) * 3}deg) scale(${1 - win(p, .6, .9) * .06})`;
        const s = ease(win(p, .76, .84));
        stat.style.opacity = s;
        stat.style.transform = `translateY(${(1 - s) * 40}px)`;
      }
    };
  }

  /* ================= scene 3: the five checks slide past ================= */
  function sceneChecks(sec) {
    const track = sec.querySelector(".track"), cards = [...sec.querySelectorAll(".ck")];
    const bar = [...sec.querySelectorAll(".check-bar div")];
    let max = 0, stops = [0];
    const measure = () => {
      max = Math.max(0, track.scrollWidth - window.innerWidth);
      const mid = window.innerWidth / 2;
      stops = [0, ...cards.map((c) => clamp(-(c.offsetLeft + c.offsetWidth / 2 - mid), -max, 0))];
    };
    return {
      measure,
      update(p) {
        if (!max) measure();
        const v = steps(win(p, .02, .97), stops.length - 1);
        const i = Math.min(Math.floor(v), stops.length - 2);
        const x = lerp(stops[i], stops[i + 1], v - i);
        track.style.transform = `translateX(${x}px)`;
        const mid = window.innerWidth / 2;
        let best = null, bestD = Infinity;
        cards.forEach((c) => {
          const cx = c.offsetLeft + x + c.offsetWidth / 2, dd = Math.abs(cx - mid);
          if (dd < bestD) { bestD = dd; best = c; }
          c.classList.toggle("is-done", cx < mid * .7 && !c.classList.contains("ck--verdict"));
        });
        if (v > stops.length - 1.5) best = cards[cards.length - 1];   // always land on the verdict
        cards.forEach((c) => c.classList.toggle("is-on", c === best));
        const idx = cards.indexOf(best);
        bar.forEach((b, i) => b.classList.toggle("is-on", i <= idx));
      }
    };
  }

  /* ================= scene 4: roadmap, drawn as a road ================= */
  function sceneRoad(sec) {
    const svg = sec.querySelector(".road-svg"), pin = sec.querySelector(".story__pin");
    const road = svg.querySelector(".road"), done = svg.querySelector(".road-done"), rover = svg.querySelector(".rover");
    const dots = [...svg.querySelectorAll(".pin-dot")], ms = [...sec.querySelectorAll(".ms")];
    const L = road.getTotalLength();
    const AT = [.04, .36, .67, .97];
    const pts = AT.map((f) => road.getPointAtLength(L * f));
    dots.forEach((d, i) => { d.setAttribute("cx", pts[i].x); d.setAttribute("cy", pts[i].y); });
    done.style.strokeDasharray = L;
    function measure() {
      if (window.innerWidth < 761) { ms.forEach((n) => { n.style.left = n.style.top = ""; }); return; }
      const m = svg.getScreenCTM(), box = pin.getBoundingClientRect(), pt = svg.createSVGPoint();
      ms.forEach((n, i) => {
        pt.x = pts[i].x; pt.y = pts[i].y;
        const s = pt.matrixTransform(m);
        const left = clamp(s.x - box.left - n.offsetWidth / 2, 12, box.width - n.offsetWidth - 12);
        const above = i % 2 === 0;
        n.style.left = left + "px";
        n.style.top = (above ? s.y - box.top - n.offsetHeight - 26 : s.y - box.top + 26) + "px";
      });
    }
    return {
      measure,
      update(p) {
        const STOPS = [0, ...AT];
        const v = steps(win(p, .02, .96), STOPS.length - 1, .45);
        const k = Math.min(Math.floor(v), STOPS.length - 2);
        const q = lerp(STOPS[k], STOPS[k + 1], v - k);
        done.style.strokeDashoffset = L * (1 - q);
        const r = road.getPointAtLength(L * q);
        rover.setAttribute("cx", r.x); rover.setAttribute("cy", r.y);
        AT.forEach((f, i) => { const hit = q >= f - .005; dots[i].classList.toggle("is-on", hit); ms[i].classList.toggle("is-on", hit); });
      }
    };
  }

  /* ================= runner ================= */
  const FACTORY = { map: sceneMap, problem: sceneProblem, checks: sceneChecks, road: sceneRoad };
  const scenes = [...document.querySelectorAll("[data-story]")].map((sec) => {
    sec.style.setProperty("--len", sec.dataset.len || 3);
    return { sec, s: FACTORY[sec.dataset.story](sec) };
  });

  function progress(sec) {
    if (!on) return 1;
    const r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 1;
  }
  let queued = false;
  function frame() {
    queued = false;
    scenes.forEach(({ sec, s }) => {
      const r = sec.getBoundingClientRect();
      if (on && (r.bottom < -50 || r.top > window.innerHeight + 50)) return;
      s.update(progress(sec));
    });
  }
  const tick = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  function remeasure() { scenes.forEach(({ s }) => s.measure && s.measure()); tick(); }

  window.addEventListener("scroll", tick, { passive: true });
  window.addEventListener("resize", remeasure);
  window.addEventListener("load", remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  remeasure();
  if (!on) scenes.forEach(({ s }) => s.update(1));
})();
