/* =====================================================================
   SafeDeed — shared chrome: demo banner, nav, footer, small interactions
   Injected into placeholder elements so every page stays in sync:
     <div data-partial="banner"></div>
     <div data-partial="nav"></div>
     <div data-partial="footer"></div>
   ===================================================================== */
(function () {
  const I = window.ICONS || {};

  const NAV_LINKS = [
    { href: "index.html", label: "Home" },
    { href: "check-a-plot.html", label: "Check a Plot" },
    { href: "for-landowners.html", label: "For Landowners" },
    { href: "how-it-works.html", label: "How It Works" },
    { href: "about.html", label: "About" },
    { href: "dashboard.html", label: "Dashboard" }
  ];

  const MARK = `
    <svg class="brand__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M16 3l11 4v7c0 7-4.7 13.4-11 15.6C9.7 27.4 5 21 5 14V7l11-4z" fill="#B85042"/>
      <path d="M11 16.2l3.4 3.4L22 12" stroke="#E7E8D1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  function currentPage() {
    const p = location.pathname.split("/").pop().toLowerCase();
    return p === "" ? "index.html" : p;
  }

  function injectBanner(el) {
    el.className = "demo-banner";
    el.innerHTML =
      `Prototype demo — every figure and record shown is <strong>illustrative</strong> and not connected to any government land-record system.`;
  }

  function injectNav(el) {
    const here = currentPage();
    const links = NAV_LINKS.map(
      (l) => `<a href="${l.href}" ${l.href === here ? 'class="is-active" aria-current="page"' : ""}>${l.label}</a>`
    ).join("");
    const mlinks = NAV_LINKS.map(
      (l) => `<a href="${l.href}" ${l.href === here ? 'class="is-active" aria-current="page"' : ""}>${l.label}</a>`
    ).join("");

    el.className = "nav";
    el.innerHTML = `
      <div class="container nav__inner">
        <a class="brand" href="index.html">${MARK}<span>SafeDeed</span></a>
        <nav class="nav__links" aria-label="Primary">${links}</nav>
        <a class="btn btn--primary btn--sm nav__cta nav__links" style="display:none" href="check-a-plot.html">Check a Plot</a>
        <button class="nav__toggle" aria-expanded="false" aria-controls="nav-mobile" aria-label="Menu">${I.menu || "≡"}</button>
      </div>
      <div class="nav__mobile" id="nav-mobile">${mlinks}
        <a href="check-a-plot.html" style="color:var(--terracotta-dark);font-weight:700">→ Get a Land Health Report</a>
      </div>`;

    // desktop CTA button: show only on wide screens via matchMedia
    const cta = el.querySelector(".nav__cta");
    const mq = window.matchMedia("(min-width: 900px)");
    const applyCta = () => { cta.style.display = mq.matches ? "inline-flex" : "none"; };
    applyCta();
    mq.addEventListener("change", applyCta);

    const toggle = el.querySelector(".nav__toggle");
    const mobile = el.querySelector(".nav__mobile");
    toggle.addEventListener("click", () => {
      const open = mobile.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  function injectFooter(el) {
    const year = new Date().getFullYear();
    el.className = "site-footer";
    el.innerHTML = `
      <div class="container">
        <div class="site-footer__grid">
          <div>
            <a class="brand" href="index.html">${MARK}<span>SafeDeed</span></a>
            <p style="max-width:38ch;color:#b6a89a;font-size:.92rem">
              An independent land-verification platform. We give buyers a standardized Land Health Report
              and give small landowners free tools to protect what they own.
            </p>
            <p style="margin-top:14px;font-size:.82rem;color:#8f8071">
              &ldquo;A CIBIL score for land.&rdquo; &nbsp;·&nbsp; Currently serving <strong style="color:#b6a89a">Karnataka</strong>. Maharashtra next.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="check-a-plot.html">Land Health Report</a></li>
              <li><a href="for-landowners.html">Seller Protection Toolkit</a></li>
              <li><a href="for-landowners.html#benchmark">Fair Price Benchmark</a></li>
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
          <span>&copy; ${year} SafeDeed (prototype). Built as a student project for KRITI, BITS Pilani SVC.</span>
          <span>Not legal advice. SafeDeed coordinates verification; it does not replace a lawyer.</span>
        </div>
      </div>`;
  }

  function wireGenericAccordions(root) {
    // Any <button class="acc-head"> toggling its next .acc-body sibling,
    // and any <button class="faq__q"> toggling its next .faq__a sibling.
    root.addEventListener("click", (e) => {
      const head = e.target.closest(".acc-head, .faq__q");
      if (!head) return;
      const body = head.nextElementSibling;
      if (!body) return;
      const open = body.classList.toggle("is-open");
      head.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('[data-partial="banner"]').forEach(injectBanner);
    document.querySelectorAll('[data-partial="nav"]').forEach(injectNav);
    document.querySelectorAll('[data-partial="footer"]').forEach(injectFooter);
    wireGenericAccordions(document.body);

    document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
  });
})();
