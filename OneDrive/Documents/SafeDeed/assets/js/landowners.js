/* SafeDeed — "For Landowners" page: Record Health Check + Fair Price Benchmark
   Scope: Karnataka. */
(function () {
  const I = window.ICONS || {};
  const DATA = window.SAFEDEED_DATA || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  function setFieldError(el, msg) {
    const field = el.closest(".field");
    if (!field) return;
    let err = field.querySelector(".field__err");
    if (!err) { err = document.createElement("span"); err.className = "field__err"; field.appendChild(err); }
    err.textContent = msg || "";
    field.classList.toggle("field--error", !!msg);
  }
  function requireFields(fmEl, rules) {
    let firstBad = null;
    rules.forEach(([name, msg]) => {
      const el = fmEl.elements[name];
      const ok = (el.value || "").trim() !== "";
      setFieldError(el, ok ? "" : msg);
      if (!ok && !firstBad) firstBad = el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  // ₹ formatter: crore for >= 1cr, else lakh
  const money = (n) =>
    n >= 1e7
      ? "₹" + (n / 1e7).toFixed(2).replace(/\.?0+$/, "") + " Cr"
      : "₹" + Math.round(n / 1e5) + " L";
  const lakhLabel = (v) => (v >= 100 ? "₹" + (v / 100).toFixed(1).replace(/\.0$/, "") + " Cr" : "₹" + v + " L");

  /* ---------- Record Health Check ---------- */
  const rForm = document.getElementById("record-form");
  const rOut = document.getElementById("record-result");

  if (rForm) {
    ["owner", "survey"].forEach((n) => rForm.elements[n].addEventListener("input", (ev) => setFieldError(ev.target, "")));
    rForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!requireFields(rForm, [["owner", "Enter your name as on the RTC"], ["survey", "Enter the survey or plot number"]])) return;
      const name = rForm.elements.owner.value.trim();
      const survey = rForm.elements.survey.value.trim();
      const sets = DATA.RECORD_ISSUE_SETS || [];
      const set = sets[hash((name + survey).toLowerCase() || "x") % sets.length] || [];

      const flags = set.filter((s) => s.severity !== "ok").length;
      const tone = flags >= 3 ? "high" : flags === 0 ? "ok" : "med";
      const summary = flags === 0
        ? "Good news — nothing serious turned up. A couple of housekeeping items are worth doing before you sell."
        : `We found <strong>${flags} issue${flags > 1 ? "s" : ""}</strong> you should fix before trying to sell. None of them mean you lose the land — they mean a buyer or a bank will hesitate until they're cleared.`;

      rOut.innerHTML = `
        <div class="card card--pad-lg">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:6px">
            <span class="orb" style="background:${tone === "high" ? "var(--risk-high-bg)" : tone === "ok" ? "var(--risk-low-bg)" : "var(--risk-med-bg)"};color:${tone === "high" ? "var(--risk-high)" : tone === "ok" ? "var(--risk-low)" : "var(--risk-med)"};border:none">${tone === "ok" ? I.checkCircle : I.shield}</span>
            <div><h3 style="margin:0">Record Health Check</h3><p style="margin:0;font-size:.88rem">Survey ${survey || "—"} · ${name || "Landowner"}</p></div>
          </div>
          <p class="mt-1">${summary}</p>
          <ul class="issue-list mt-2">
            ${set.map((s) => `
              <li class="issue issue--${s.severity === "ok" ? "ok" : s.severity === "high" ? "high" : "med"}">
                <span class="issue__icon">${s.severity === "ok" ? I.check : I.alert}</span>
                <span class="issue__body"><b>${s.title}</b><p>${s.detail}</p></span>
              </li>`).join("")}
          </ul>
          <div class="callout callout--note mt-2">${I.bell}<div>SafeDeed can watch this plot's documents and alert you if copies start circulating elsewhere — an early sign of an attempted forgery. This monitoring is free for holdings under 5 acres.</div></div>
          <div class="btn-row mt-2">
            <button class="btn btn--primary btn--sm" data-stub>${I.fileCheck} Get help fixing these</button>
            <button class="btn btn--ghost btn--sm" id="record-again">${I.search} Check another record</button>
          </div>
        </div>`;
      rOut.classList.remove("hidden");
      rOut.querySelector("[data-stub]").addEventListener("click", (ev) => {
        ev.target.outerHTML = `<span class="pill pill--note">A field officer would call you back — disabled in this demo</span>`;
      });
      document.getElementById("record-again").addEventListener("click", () => {
        rOut.classList.add("hidden"); rForm.reset(); rForm.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      });
      rOut.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
  }

  /* ---------- Fair Price Benchmark ---------- */
  const bForm = document.getElementById("benchmark-form");
  const bOut = document.getElementById("benchmark-result");

  if (bForm) {
    const sel = bForm.elements.district;
    (DATA.BENCHMARKS || []).forEach((b) => sel.add(new Option(b.district, b.district)));

    bForm.elements.size.addEventListener("input", (ev) => setFieldError(ev.target, ""));
    bForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sizeRaw = parseFloat(bForm.elements.size.value);
      if (!sel.value) { setFieldError(sel, "Choose a district"); sel.focus(); return; }
      if (!(sizeRaw > 0)) { setFieldError(bForm.elements.size, "Enter a plot size in acres"); bForm.elements.size.focus(); return; }
      const districtKey = sel.value;
      const size = Math.max(sizeRaw, 0.1);
      const b = (DATA.BENCHMARKS || []).find((x) => x.district === districtKey) || DATA.BENCHMARKS[DATA.BENCHMARKS.length - 1];
      const comps = (DATA.COMPARABLES || {})[districtKey] || DATA.COMPARABLES["Other Karnataka district"];

      const lowTotal = b.price_per_acre_low * size;
      const highTotal = b.price_per_acre_high * size;

      bOut.innerHTML = `
        <div class="card card--pad-lg">
          <h3 style="margin-bottom:4px">Fair price for ${size} acre${size === 1 ? "" : "s"} in ${b.district}</h3>
          <p style="font-size:.9rem">Based on ${b.sample_size} registered sales in the last 18 months (${b.size_range || "comparable plots"}).</p>

          <div class="range-result mt-2">
            <div class="range-result__val">${money(lowTotal)} &ndash; ${money(highTotal)}</div>
            <div class="range-result__cap">estimated total value of your plot</div>
          </div>
          <div id="range-chart" class="mt-1"></div>
          <p style="font-size:.82rem;color:var(--ink-faint);text-align:center">Per acre: ${money(b.price_per_acre_low)} &ndash; ${money(b.price_per_acre_high)}</p>

          <h4 class="mt-3" style="margin-bottom:6px">Recent comparable sales nearby</h4>
          <div id="comp-chart"></div>
          <p style="font-size:.8rem;color:var(--ink-faint)">Price per acre.</p>

          <div class="callout callout--note mt-2">${I.coins}<div>If a broker quotes you well below this range, ask why in writing. Distress-sale lowballing is one of the most common ways small landowners lose value.</div></div>
          <button class="btn btn--ghost btn--sm mt-2" id="benchmark-again">${I.search} Try another location</button>
        </div>`;
      bOut.classList.remove("hidden");

      window.SafeDeedCharts.rangeBar(document.getElementById("range-chart"), {
        low: b.price_per_acre_low, high: b.price_per_acre_high, format: money
      });
      window.SafeDeedCharts.bars(document.getElementById("comp-chart"), {
        data: comps, valueFormat: lakhLabel, ariaLabel: "Recent comparable sales per acre"
      });
      document.getElementById("benchmark-again").addEventListener("click", () => {
        bOut.classList.add("hidden"); bForm.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      });
      bOut.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
  }
})();
