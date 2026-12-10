/* =====================================================================
   SafeDeed — shared chrome + motion layer
   Injects banner / nav / footer into data-partial placeholders, fills
   [data-icon] slots, draws contour backgrounds, and runs scroll reveal,
   count-up numbers and the timeline progress line.
   ===================================================================== */
(function () {
  document.documentElement.classList.add("js");
  const I = window.ICONS || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const NAV_LINKS = [
    { href: "index.html", label: "Home" },
    { href: "check-a-plot.html", label: "Check a Plot" },
    { href: "for-landowners.html", label: "Landowners" },
    { href: "how-it-works.html", label: "How It Works" },
    { href: "land-data.html", label: "Land Data" },
    { href: "about.html", label: "About" },
    { href: "dashboard.html", label: "Dashboard" }
  ];

  const MARK = `
    <svg class="brand__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 3l11 4v7c0 7-4.7 13.4-11 15.6C9.7 27.4 5 21 5 14V7l11-4z" fill="#E2654F" stroke="#000" stroke-width="1.5"/>
      <path d="M11 16.2l3.4 3.4L22 12" stroke="#140d0b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  function currentPage() {
    const p = location.pathname.split("/").pop().toLowerCase();
    return p === "" ? "index.html" : p;
  }

  function injectBanner(el) {
    el.className = "demo-banner";
    el.innerHTML = `PROTOTYPE — every figure and record shown is <strong>illustrative</strong>. Not connected to any government land-record system.`;
  }

  function injectNav(el) {
    const here = currentPage();
    const link = (l) => `<a href="${l.href}" ${l.href === here ? 'class="is-active" aria-current="page"' : ""}>${l.label}</a>`;
    el.className = "nav";
    el.innerHTML = `
      <div class="container nav__inner">
        <a class="brand" href="index.html">${MARK}<span>SafeDeed</span></a>
        <nav class="nav__links" aria-label="Primary">${NAV_LINKS.map(link).join("")}</nav>
        <a class="btn btn--primary btn--sm nav__cta" href="check-a-plot.html">Check a Plot</a>
        <button class="nav__toggle" aria-expanded="false" aria-controls="nav-mobile" aria-label="Menu">${I.menu || "≡"}</button>
      </div>
      <div class="nav__mobile" id="nav-mobile">${NAV_LINKS.map(link).join("")}
        <a class="nav__mobile-cta" href="check-a-plot.html">→ Get a Land Health Report</a>
      </div>`;

    const toggle = el.querySelector(".nav__toggle");
    const mobile = el.querySelector(".nav__mobile");
    toggle.addEventListener("click", () => {
      const open = mobile.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    const onScroll = () => el.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function injectFooter(el) {
    const year = new Date().getFullYear();
    el.className = "site-footer";
    el.innerHTML = `
      <div class="container">
        <div class="site-footer__grid">
          <div>
            <a class="brand" href="index.html">${MARK}<span>SafeDeed</span></a>
            <p class="site-footer__blurb">
              An independent land-verification platform. Buyers get a standardized Land Health Report;
              small landowners get tools to protect what they own.
            </p>
            <p class="site-footer__scope">&ldquo;A health check for land.&rdquo; · Live in <b>Karnataka</b> · Maharashtra next</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="check-a-plot.html">Land Health Report</a></li>
              <li><a href="check-a-plot.html#examples">Example library</a></li>
              <li><a href="for-landowners.html">Seller Protection Toolkit</a></li>
              <li><a href="land-data.html">Real land data</a></li>
              <li><a href="dashboard.html">Dashboard demo</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="how-it-works.html">How it works</a></li>
              <li><a href="how-it-works.html#risks">Risks we watch</a></li>
              <li><a href="about.html">About &amp; impact</a></li>
              <li><a href="about.html#team">Team</a></li>
            </ul>
          </div>
        </div>
        <div class="site-footer__legal">
          <span>&copy; ${year} SafeDeed (prototype) · BITS Pilani, Dubai · Social Venture Creation (BITS F332)</span>
          <span>Not legal advice. SafeDeed coordinates verification; it does not replace a lawyer.</span>
        </div>
      </div>
      <div class="site-footer__word" aria-hidden="true">SafeDeed</div>`;
  }

  /* ---------- contour background ---------- */
  function rand(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }
  function topoSVG(seed) {
    const r = rand(seed);
    const W = 1200, H = 800;
    const centers = [
      { x: W * (0.2 + r() * 0.2), y: H * (0.25 + r() * 0.3) },
      { x: W * (0.65 + r() * 0.2), y: H * (0.45 + r() * 0.3) }
    ];
    let paths = "";
    centers.forEach((c, ci) => {
      const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
      for (let k = 1; k <= 16; k++) {
        const base = k * 34 + ci * 10;
        let d = "";
        const N = 72;
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * Math.PI * 2;
          const wob = 1 + 0.16 * Math.sin(a * 3 + ph[0] + k * 0.15)
                        + 0.09 * Math.sin(a * 5 + ph[1] - k * 0.1)
                        + 0.05 * Math.sin(a * 7 + ph[2]);
          const rr = base * wob;
          const x = (c.x + Math.cos(a) * rr * 1.25).toFixed(1);
          const y = (c.y + Math.sin(a) * rr).toFixed(1);
          d += (i ? "L" : "M") + x + " " + y;
        }
        paths += `<path d="${d}Z"/>`;
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${paths}</svg>`;
  }
  function addTopo(host, seed) {
    if (!host || host.querySelector(":scope > .topo")) return;
    const t = document.createElement("div");
    t.className = "topo";
    t.innerHTML = topoSVG(seed);
    host.prepend(t);
  }

  /* ---------- icons ---------- */
  function fillIcons(root) {
    root.querySelectorAll("[data-icon]").forEach((n) => {
      const svg = I[n.dataset.icon];
      if (svg && !n.querySelector("svg")) n.innerHTML = svg;
    });
  }

  /* ---------- accordions ---------- */
  function wireGenericAccordions(root) {
    root.addEventListener("click", (e) => {
      const head = e.target.closest(".acc-head, .faq__q");
      if (!head) return;
      const body = head.nextElementSibling;
      if (!body) return;
      const open = body.classList.toggle("is-open");
      head.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- scroll reveal ---------- */
  const REVEAL = [
    ".section h2", ".section .lead", ".section .eyebrow",
    ".card", ".stat", ".ledger__cell", ".split__col", ".tl-step", ".step-card",
    ".faq__item", ".bio", ".ex-card", ".districts", ".quote", ".mega", ".verdict-row"
  ].join(",");
  function setupReveal() {
    const nodes = [...document.querySelectorAll(REVEAL)].filter(
      (n) => !n.closest(".hero, .story, #result, #processing, #verif-report, .report, .page-hero h1")
    );
    if (reduce || !("IntersectionObserver" in window)) return;
    const counts = new Map();
    nodes.forEach((n) => {
      const parent = n.parentElement;
      const i = counts.get(parent) || 0;
      counts.set(parent, i + 1);
      n.style.setProperty("--d", Math.min(i, 5) * 80 + "ms");
      n.classList.add("reveal");
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach((n) => io.observe(n));
  }

  /* ---------- count-up ---------- */
  function setupCounters() {
    const nodes = document.querySelectorAll("[data-count]");
    const run = (n) => {
      const target = parseFloat(n.dataset.count);
      const dec = parseInt(n.dataset.decimals || "0", 10);
      const pre = n.dataset.prefix || "", suf = n.dataset.suffix || "";
      const fmt = (v) => pre + v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (reduce) { n.textContent = fmt(target); return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        n.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) { nodes.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    nodes.forEach((n) => io.observe(n));
  }

  /* ---------- timeline progress ---------- */
  function setupTimeline() {
    document.querySelectorAll(".timeline").forEach((tl) => {
      const fill = tl.querySelector(".timeline__fill");
      const steps = [...tl.querySelectorAll(".tl-step")];
      const update = () => {
        const rect = tl.getBoundingClientRect();
        const mid = window.innerHeight * 0.6;
        const p = Math.max(0, Math.min(1, (mid - rect.top) / rect.height));
        if (fill) fill.style.setProperty("--p", (p * 100).toFixed(1) + "%");
        steps.forEach((s) => s.classList.toggle("is-lit", s.getBoundingClientRect().top < mid));
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('[data-partial="banner"]').forEach(injectBanner);
    document.querySelectorAll('[data-partial="nav"]').forEach(injectNav);
    document.querySelectorAll('[data-partial="footer"]').forEach(injectFooter);
    fillIcons(document);

    // first section after the nav becomes a page hero (inner pages)
    const first = document.querySelector('[data-partial="nav"] + section');
    if (first && !first.classList.contains("hero") && !first.classList.contains("story")) {
      first.classList.add("page-hero");
      addTopo(first, location.pathname.length * 97 + 13);
    }
    document.querySelectorAll("[data-topo]").forEach((h, i) => addTopo(h, 40 + i * 211));

    wireGenericAccordions(document.body);
    setupReveal();
    setupCounters();
    setupTimeline();
    document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  });

  window.SafeDeedUI = { fillIcons };
})();
