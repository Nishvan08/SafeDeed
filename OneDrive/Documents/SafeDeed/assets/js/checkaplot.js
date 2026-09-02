/* SafeDeed — "Check a Plot" page controller: form -> processing -> report
   Scope: Karnataka, so the form asks for District + Taluk (not State). */
(function () {
  const I = window.ICONS || {};
  const DATA = window.SAFEDEED_DATA || {};

  const STEPS = [
    { key: "chain", label: "Chain of Title", sub: "Reconstructing ownership from the RTC and mutation register", icon: I.link },
    { key: "enc", label: "Encumbrance Check", sub: "Reading the Kaveri Encumbrance Certificate for 30 years", icon: I.coins },
    { key: "lit", label: "Litigation Search", sub: "Searching eCourts, the High Court and the Assistant Commissioner", icon: I.scale },
    { key: "bound", label: "Boundary Verification", sub: "Matching the Dishaank map and 11E sketch to the field check", icon: I.mapPin },
    { key: "legal", label: "Legal Eligibility", sub: "Checking conversion status, PTCL / grant history and ceiling", icon: I.landmark }
  ];

  const KA_DISTRICTS = [
    "Bengaluru Urban", "Bengaluru Rural", "Ramanagara", "Kolar", "Chikkaballapur", "Tumakuru",
    "Mandya", "Mysuru", "Hassan", "Chikkamagaluru", "Chitradurga", "Davanagere", "Ballari",
    "Belagavi", "Dharwad", "Haveri", "Kalaburagi", "Vijayapura", "Dakshina Kannada", "Udupi",
    "Uttara Kannada", "Shivamogga", "Bidar", "Raichur", "Koppal", "Bagalkote", "Gadag",
    "Yadgir", "Chamarajanagar", "Kodagu"
  ];

  const RISK = (window.SafeDeedReport || {}).RISK_META || {};
  const form = document.getElementById("plot-form");
  const formCard = document.getElementById("form-card");
  const procWrap = document.getElementById("processing");
  const procList = document.getElementById("proc-list");
  const resultWrap = document.getElementById("result");
  const exWrap = document.getElementById("examples");
  const exGrid = document.getElementById("ex-grid");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!form) return;

  const distSel = form.elements.district;
  KA_DISTRICTS.forEach((d) => distSel.add(new Option(d, d)));

  /* ---------- validation ---------- */
  function setFieldError(el, msg) {
    const field = el.closest(".field");
    if (!field) return;
    let err = field.querySelector(".field__err");
    if (!err) { err = document.createElement("span"); err.className = "field__err"; field.appendChild(err); }
    err.textContent = msg || "";
    field.classList.toggle("field--error", !!msg);
  }
  function clearErrors() {
    form.querySelectorAll(".field--error").forEach((f) => f.classList.remove("field--error"));
  }
  function validate() {
    const rules = [
      ["survey_number", "Enter the survey or plot number"],
      ["district", "Choose a district"],
      ["taluk", "Enter the taluk or hobli"]
    ];
    let firstBad = null;
    rules.forEach(([name, msg]) => {
      const el = form.elements[name];
      const ok = (el.value || "").trim() !== "";
      setFieldError(el, ok ? "" : msg);
      if (!ok && !firstBad) firstBad = el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  ["survey_number", "district", "taluk"].forEach((name) => {
    const el = form.elements[name];
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => setFieldError(el, ""));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    run({
      survey_number: form.elements.survey_number.value,
      district: form.elements.district.value,
      taluk: form.elements.taluk.value,
      seller: form.elements.seller.value,
      buyer: form.elements.buyer.value
    });
  });

  /* ---------- quick chips + example library ---------- */
  function prefillFrom(ex) {
    form.elements.survey_number.value = ex.survey_number;
    form.elements.district.value = ex.district;
    form.elements.taluk.value = ex.taluk || "";
    form.elements.seller.value = ex.seller || "";
    clearErrors();
  }

  document.querySelectorAll("[data-example]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const ex = window.SafeDeedReport.getById(chip.dataset.example);
      if (!ex) return;
      prefillFrom(ex);
      run({ example: ex.id });
    });
  });

  if (exGrid) {
    const plots = DATA.PLOTS || [];
    exGrid.innerHTML = plots.map((p) => {
      const m = RISK[p.risk_score] || {};
      return `<button class="ex-card" data-ex="${p.id}" data-risk="${p.risk_score}">
        <span class="pill ${m.pill || ""}">${m.word || p.risk_score}</span>
        <b>Survey ${p.survey_number} · ${p.taluk || p.district}</b>
        <span class="ex-card__loc">${p.district} · ${p.size_acres} ac · ${p.land_use}</span>
        <span class="ex-card__desc">${p.summary || ""}</span>
      </button>`;
    }).join("");

    exGrid.querySelectorAll("[data-ex]").forEach((card) => {
      card.addEventListener("click", () => {
        const ex = window.SafeDeedReport.getById(card.dataset.ex);
        if (!ex) return;
        prefillFrom(ex);
        run({ example: ex.id });
      });
    });

    const filters = document.getElementById("ex-filters");
    if (filters) {
      filters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        filters.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("is-on", b === btn));
        const f = btn.dataset.filter;
        exGrid.querySelectorAll("[data-ex]").forEach((c) => {
          c.hidden = f !== "all" && c.dataset.risk !== f;
        });
      });
    }
  }

  // deep link: check-a-plot.html?example=high-risk
  const qp = new URLSearchParams(location.search).get("example");
  if (qp && window.SafeDeedReport.getById(qp)) {
    const ex = window.SafeDeedReport.getById(qp);
    prefillFrom(ex);
    run({ example: ex.id });
  }

  /* ---------- run ---------- */
  function run(input) {
    const plot = window.SafeDeedReport.resolve(input);

    formCard.classList.add("hidden");
    if (exWrap) exWrap.classList.add("hidden");
    resultWrap.classList.add("hidden");
    resultWrap.innerHTML = "";
    procWrap.classList.remove("hidden");
    procWrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

    procList.innerHTML = STEPS.map(
      (s) => `<div class="proc-step" data-step="${s.key}">
        <span class="proc-step__dot">${s.icon}</span>
        <span><span class="proc-step__label">${s.label}</span><br><span class="proc-step__sub">${s.sub}</span></span>
      </div>`
    ).join("");

    const nodes = [...procList.children];
    const stepMs = reduce ? 60 : 780;

    nodes.forEach((node, i) => {
      setTimeout(() => {
        node.classList.add("is-active");
        node.querySelector(".proc-step__dot").innerHTML = '<span class="spinner"></span>';
        setTimeout(() => {
          node.classList.remove("is-active");
          node.classList.add("is-done");
          node.querySelector(".proc-step__dot").innerHTML = I.check;
        }, stepMs * 0.7);
      }, i * stepMs);
    });

    setTimeout(() => {
      procWrap.classList.add("hidden");
      resultWrap.classList.remove("hidden");
      window.SafeDeedReport.render(plot, resultWrap);
      const again = document.createElement("div");
      again.className = "center mt-3 no-print";
      again.innerHTML = `<button class="btn btn--ghost btn--sm" id="check-another">${I.search} Check another plot</button>`;
      resultWrap.appendChild(again);
      document.getElementById("check-another").addEventListener("click", () => {
        resultWrap.classList.add("hidden");
        formCard.classList.remove("hidden");
        if (exWrap) exWrap.classList.remove("hidden");
        form.reset();
        clearErrors();
        formCard.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
      resultWrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }, nodes.length * stepMs + 300);
  }
})();
