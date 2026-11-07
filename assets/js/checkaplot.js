/* SafeDeed — "Check a Plot" page controller: form -> processing -> report
   Scope: Karnataka, so the form asks for District + Taluk (not State). */
(function () {
  const I = window.ICONS || {};
  const DATA = { PLOTS: (window.SAFEDEED_RECORDS || {}).PLOTS || [] };


  const KA_DISTRICTS = [
    "Bagalkote", "Ballari", "Belagavi", "Bengaluru North", "Bengaluru South", "Bengaluru Urban", "Bidar",
    "Chamarajanagara", "Chikkaballapura", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere",
    "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru",
    "Raichur", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"
  ];
  const REAL = window.SafeDeedReal;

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
  const talukSel = form.elements.taluk;
  const villageIn = form.elements.village;
  const villageList = document.getElementById("village-list");
  const realDistricts = REAL ? REAL.districts() : [];
  (realDistricts.length ? realDistricts : KA_DISTRICTS.map((n) => ({ name: n }))).forEach((d) =>
    distSel.add(new Option(d.former ? `${d.name} (formerly ${d.former})` : d.name, d.name)));

  function fillTaluks(selected) {
    const d = REAL && REAL.byName(distSel.value);
    const list = d ? REAL.taluksFor(d) : [];
    talukSel.innerHTML = "";
    talukSel.add(new Option(distSel.value ? "Select a taluk…" : "Pick a district first…", ""));
    list.forEach((t) => talukSel.add(new Option(t, t)));
    if (selected) {
      const match = (o) => (REAL ? REAL.sameName(o.value, selected) : o.value.toLowerCase() === selected.toLowerCase());
      if (![...talukSel.options].some(match)) talukSel.add(new Option(selected, selected));
      talukSel.value = [...talukSel.options].find((o) => match(o) || o.value === selected).value;
    }
    if (!list.length && distSel.value && !selected) talukSel.add(new Option("Other / not listed", "Other"));
  }

  function fillVillages() {
    villageList.innerHTML = "";
    const d = REAL && REAL.byName(distSel.value);
    if (!d) return;
    REAL.load(d.id).then((data) => {
      if (REAL.byName(distSel.value) !== d) return;
      const ti = REAL.talukIndex(d, talukSel.value);
      const seen = new Set();
      const names = data.places
        .filter((p) => ti < 0 || p[4] === ti)
        .map((p) => p[0])
        .filter((n) => !seen.has(n) && seen.add(n))
        .sort((a, b) => a.localeCompare(b));
      villageList.innerHTML = names.map((n) => `<option value="${n.replace(/"/g, "&quot;")}"></option>`).join("");
      villageIn.placeholder = `${names.length.toLocaleString("en-IN")} real places — start typing`;
    }).catch(() => {});
  }

  distSel.addEventListener("change", () => { fillTaluks(); villageIn.value = ""; fillVillages(); });
  talukSel.addEventListener("change", fillVillages);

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
      ["taluk", "Choose a taluk"]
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
      village: villageIn.value,
      seller: form.elements.seller.value,
      buyer: form.elements.buyer.value
    });
  });

  /* ---------- quick chips + example library ---------- */
  function prefillFrom(ex) {
    form.elements.survey_number.value = ex.survey_number;
    const d = REAL && REAL.byName(ex.district);
    distSel.value = d ? d.name : ex.district;
    fillTaluks(ex.taluk || "");
    villageIn.value = ex.village || "";
    form.elements.seller.value = ex.seller || "";
    fillVillages();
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

  // Library cards deliberately show only where the plot is, never its verdict or problems.
  const villageOf = (p) => p.village || "";
  if (exGrid) {
    const plots = [...(DATA.PLOTS || [])].sort((a, b) =>
      a.district.localeCompare(b.district) || villageOf(a).localeCompare(villageOf(b)));
    exGrid.innerHTML = plots.map((p) => `<button class="ex-card" data-ex="${p.id}" data-district="${p.district}">
        <span class="ex-card__id">${p.id}</span>
        <b>${villageOf(p) || p.taluk}</b>
        <span class="ex-card__loc">Survey ${p.survey_number} · ${p.taluk} taluk · ${p.district} · ${p.size_acres} ac</span>
        <span class="ex-card__go">Run the five checks →</span>
      </button>`).join("");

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
      const counts = {};
      plots.forEach((p) => { counts[p.district] = (counts[p.district] || 0) + 1; });
      filters.innerHTML = `<button type="button" class="chip is-on" data-filter="all">All ${plots.length}</button>` +
        Object.keys(counts).sort().map((d) => `<button type="button" class="chip" data-filter="${d}">${d} <b>${counts[d]}</b></button>`).join("");
      filters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        filters.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("is-on", b === btn));
        const f = btn.dataset.filter;
        exGrid.querySelectorAll("[data-ex]").forEach((c) => {
          c.hidden = f !== "all" && c.dataset.district !== f;
        });
      });
    }
  }


  /* ---------- run: each step shows the real check running and its result ---------- */
  const STEP_ICONS = { title: I.link, ec: I.lock, court: I.scale, boundary: I.mapPin, legal: I.landmark };
  const STATUS_ICON = { clear: I.check, issues: I.alert, blocked: I.x, missing: I.search };
  let running = false;

  async function run(input) {
    if (running) return;
    running = true;
    const plot = window.SafeDeedReport.resolve(input);

    formCard.classList.add("hidden");
    if (exWrap) exWrap.classList.add("hidden");
    resultWrap.classList.add("hidden");
    resultWrap.innerHTML = "";
    procWrap.classList.remove("hidden");
    procWrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

    const steps = window.SafeDeedChecks.STEPS;
    procList.innerHTML = steps.map((s) => `<div class="proc-step" data-step="${s.key}">
        <span class="proc-step__dot">${STEP_ICONS[s.key]}</span>
        <span><span class="proc-step__label">${s.label}</span><br><span class="proc-step__sub">Waiting…</span><span class="proc-step__result"></span></span>
      </div>`).join("");
    const nodes = [...procList.children];

    const result = await window.SafeDeedChecks.run(plot, {
      minMs: reduce ? 0 : 650,
      onStart: (i, st, text) => {
        nodes[i].classList.add("is-active");
        nodes[i].querySelector(".proc-step__dot").innerHTML = '<span class="spinner"></span>';
        nodes[i].querySelector(".proc-step__sub").textContent = text;
      },
      onDone: (i, st, r) => {
        nodes[i].classList.remove("is-active");
        nodes[i].classList.add("is-done", "st-" + r.status);
        nodes[i].querySelector(".proc-step__dot").innerHTML = STATUS_ICON[r.status] || I.check;
        nodes[i].querySelector(".proc-step__result").textContent = r.summary;
      }
    });

    await new Promise((res) => setTimeout(res, reduce ? 0 : 500));
    procWrap.classList.add("hidden");
    resultWrap.classList.remove("hidden");
    window.SafeDeedReport.render(plot, resultWrap, result);
    const again = document.createElement("div");
    again.className = "center mt-3 no-print";
    again.innerHTML = `<button class="btn btn--ghost btn--sm" id="check-another">${I.search} Check another plot</button>`;
    resultWrap.appendChild(again);
    document.getElementById("check-another").addEventListener("click", () => {
      resultWrap.classList.add("hidden");
      formCard.classList.remove("hidden");
      if (exWrap) exWrap.classList.remove("hidden");
      form.reset();
      fillTaluks();
      villageList.innerHTML = "";
      clearErrors();
      formCard.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    resultWrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    running = false;
  }
  // deep link: check-a-plot.html?example=<slug> (after run() and its state are defined)
  const qp = new URLSearchParams(location.search).get("example");
  if (qp && window.SafeDeedReport.getById(qp)) {
    const ex = window.SafeDeedReport.getById(qp);
    prefillFrom(ex);
    run({ example: ex.id });
  }
})();
