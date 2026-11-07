/* SafeDeed — "For Landowners" page: Record Health Check.
   Runs the same five-check engine as Check a Plot (checks.js), from the owner's side:
   the record only opens for the recorded owner, and findings are grouped by what
   the owner has to do about them. */
(function () {
  const I = window.ICONS || {};
  const REAL = window.SafeDeedReal;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEP_ICONS = { title: I.link, ec: I.lock, court: I.scale, boundary: I.mapPin, legal: I.landmark };
  const STATUS_ICON = { clear: I.check, issues: I.alert, blocked: I.x, missing: I.search };

  const form = document.getElementById("record-form");
  const out = document.getElementById("record-result");
  const proc = document.getElementById("record-proc");
  if (!form) return;

  const scrollTo = (el, block) => el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: block || "start" });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- form: real districts, taluks and villages ---------- */
  const distSel = form.elements.district, talukSel = form.elements.taluk, villageIn = form.elements.village;
  const villageList = document.getElementById("r-village-list");
  (REAL ? REAL.districts() : []).forEach((d) => distSel.add(new Option(d.former ? `${d.name} (formerly ${d.former})` : d.name, d.name)));

  function fillTaluks(selected) {
    const d = REAL && REAL.byName(distSel.value);
    talukSel.innerHTML = "";
    talukSel.add(new Option(distSel.value ? "Select a taluk…" : "Pick a district first…", ""));
    (d ? REAL.taluksFor(d) : []).forEach((t) => talukSel.add(new Option(t, t)));
    if (selected) {
      let opt = [...talukSel.options].find((o) => REAL.sameName(o.value, selected));
      if (!opt) { talukSel.add(new Option(selected, selected)); opt = talukSel.options[talukSel.options.length - 1]; }
      talukSel.value = opt.value;
    }
  }
  function fillVillages() {
    villageList.innerHTML = "";
    const d = REAL && REAL.byName(distSel.value);
    if (!d) return;
    REAL.load(d.id).then((data) => {
      if (REAL.byName(distSel.value) !== d) return;
      const ti = REAL.talukIndex(d, talukSel.value), seen = new Set();
      villageList.innerHTML = data.places.filter((p) => ti < 0 || p[4] === ti).map((p) => p[0])
        .filter((n) => !seen.has(n) && seen.add(n)).sort((a, b) => a.localeCompare(b))
        .map((n) => `<option value="${esc(n)}"></option>`).join("");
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
  const RULES = [["owner", "Enter your name as on the RTC"], ["survey", "Enter the survey or plot number"],
                 ["district", "Choose a district"], ["taluk", "Choose a taluk"]];
  RULES.forEach(([n]) => {
    const el = form.elements[n];
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => setFieldError(el, ""));
  });
  function validate() {
    let first = null;
    RULES.forEach(([n, msg]) => {
      const el = form.elements[n], ok = el.value.trim() !== "";
      setFieldError(el, ok ? "" : msg);
      if (!ok && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }

  /* ---------- quick examples ---------- */
  document.querySelectorAll("[data-owner-example]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = window.SafeDeedReport.getById(chip.dataset.ownerExample);
      if (!p) return;
      form.elements.owner.value = chip.dataset.owner;
      form.elements.survey.value = p.survey_number;
      const d = REAL && REAL.byName(p.district);
      distSel.value = d ? d.name : p.district;
      fillTaluks(p.taluk);
      villageIn.value = p.village || "";
      fillVillages();
      RULES.forEach(([n]) => setFieldError(form.elements[n], ""));
      form.requestSubmit();
    });
  });

  /* ---------- owner gate: a record only opens for the recorded owner ---------- */
  function ownerMatch(plot, name) {
    const C = window.SafeDeedChecks;
    const tips = {};
    plot.chain.forEach((t) => { tips[t.line || "main"] = t.owner; });
    const known = [...(plot.rtc ? plot.rtc.holders : []), ...Object.values(tips)];
    if (known.some((k) => C.nameMatch(k, name) === "same")) return { ok: true };
    const near = known.find((k) => C.nameMatch(k, name) === "similar");
    return near ? { ok: true, near } : { ok: false };
  }

  /* ---------- run ---------- */
  let running = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (running || !validate()) return;
    const name = form.elements.owner.value.trim();
    const plot = window.SafeDeedReport.resolve({
      survey_number: form.elements.survey.value, district: distSel.value, taluk: talukSel.value,
      village: villageIn.value, seller: name, buyer: name
    });

    out.classList.add("hidden");
    out.innerHTML = "";
    if (!plot.notFound) {
      const gate = ownerMatch(plot, name);
      if (!gate.ok) return showDenied(plot);
      plot.seller = name;
      if (plot.seller_capacity && plot.seller_capacity.type === "gpa") delete plot.seller_capacity;
      plot._near = gate.near || null;
    }

    running = true;
    const steps = window.SafeDeedChecks.STEPS;
    proc.innerHTML = steps.map((s) => `<div class="proc-step" data-step="${s.key}">
        <span class="proc-step__dot">${STEP_ICONS[s.key]}</span>
        <span><span class="proc-step__label">${s.label}</span><br><span class="proc-step__sub">Waiting…</span><span class="proc-step__result"></span></span>
      </div>`).join("");
    proc.classList.remove("hidden");
    scrollTo(proc, "center");
    const nodes = [...proc.children];

    const result = await window.SafeDeedChecks.run(plot, {
      minMs: reduce ? 0 : 500,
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

    await new Promise((res) => setTimeout(res, reduce ? 0 : 400));
    proc.classList.add("hidden");
    showResult(plot, name, result);
    running = false;
  });

  function againButton() {
    const b = document.getElementById("record-again");
    if (b) b.addEventListener("click", () => {
      out.classList.add("hidden");
      form.reset();
      fillTaluks();
      villageList.innerHTML = "";
      scrollTo(form);
    });
  }

  function showDenied(plot) {
    out.innerHTML = `
      <div class="card card--pad-lg">
        <span class="orb health-orb health-orb--none">${I.lock}</span>
        <h3 class="mt-1">That name isn't on this record</h3>
        <p class="mt-1">
          Survey ${esc(plot.survey_number)} in ${esc(plot.taluk)} exists, but the name you entered doesn't match its
          recorded owner. A health check shows the problems on someone's land, so SafeDeed only opens it for the
          owner. Check the spelling against your RTC and try again.
        </p>
        <button class="btn btn--ghost btn--sm mt-2" id="record-again">${I.search} Try again</button>
      </div>`;
    out.classList.remove("hidden");
    againButton();
    scrollTo(out, "nearest");
  }

  const HEAD = {
    high: ["st-high", I.xCircle, "This land can't be sold safely yet", (c) => `${c.critical} problem${c.critical > 1 ? "s" : ""} would stop a sale. You still own what you own — these need to be resolved first, usually with a lawyer's help.`],
    medium: ["st-medium", I.alert, "A few things to fix before you sell", (c) => `${c.major} issue${c.major > 1 ? "s" : ""} would make a buyer hesitate. None of them mean you lose the land, and most are paperwork.`],
    low: ["st-low", I.checkCircle, "Your records are in good shape", () => "All five checks passed. A buyer's lawyer should find nothing that stops a sale."],
    unverified: ["st-none", I.search, "We couldn't find this record", () => "This demo's record store only holds its sample plots, so ownership, charges and legal status couldn't be checked. The court search and the map checks still ran."]
  };

  function showResult(plot, name, r) {
    const [cls, icon, title, text] = HEAD[r.risk];
    const all = r.steps.flatMap((s) => r.checks[s.key].findings);
    if (plot._near) {
      all.unshift({ sev: "major", title: "Your name is spelled differently on the record", detail: `You entered "${name}" and the record says "${plot._near}". Use one spelling everywhere; a correction application or same-person affidavit fixes it.`, source: "RTC vs your entry" });
    }
    const groups = [["critical", "Stops a sale"], ["major", "Fix before you sell"], ["missing", "Couldn't check"], ["note", "Good to know"], ["ok", "Already in order"]];
    const body = groups.map(([sev, label]) => {
      const list = all.filter((f) => f.sev === sev);
      return list.length ? `<h4 class="health-group">${label} <span>${list.length}</span></h4>${window.SafeDeedReport.findingsHtml(list)}` : "";
    }).join("");
    const meter = r.steps.map((s) => {
      const st = r.checks[s.key].status;
      return `<div class="health-cell st-${st}"><i>${STATUS_ICON[st] || ""}</i>${esc(s.label.replace(" Check", "").replace(" Search", "").replace(" Verification", "").replace(" Eligibility", ""))}</div>`;
    }).join("");
    const toFix = r.counts.critical + r.counts.major + (plot._near ? 1 : 0);

    out.innerHTML = `
      <div class="card card--pad-lg">
        <div class="health-head">
          <span class="orb health-orb health-orb--${cls}">${icon}</span>
          <div>
            <span class="eyebrow">Record Health Check</span>
            <h3>${title}</h3>
            <p class="report__meta">Survey ${esc(plot.survey_number)} · ${esc(plot.taluk)} · ${esc(plot.district)} · ${esc(name)}</p>
          </div>
        </div>
        <p class="mt-1">${text(r.counts)}</p>
        <div class="health-meter mt-2">${meter}</div>
        <div class="mt-3">${body}</div>
        <div class="real-ctx health-ctx" data-real-ctx hidden></div>
        <div class="callout callout--note mt-2">${I.bell}<div>Next step: SafeDeed can watch this plot's documents and alert you if copies start circulating elsewhere, an early sign of an attempted forgery. This part isn't built into the demo yet.</div></div>
        <div class="btn-row mt-2">
          ${toFix ? `<button class="btn btn--primary btn--sm" data-stub>${I.fileCheck} Get help fixing these</button>` : ""}
          <button class="btn btn--ghost btn--sm" id="record-again">${I.search} Check another record</button>
        </div>
        <p class="report__meta mt-2">Ownership records are illustrative demo data; the checks are computed live. Geography is real OpenStreetMap data.</p>
      </div>`;
    out.classList.remove("hidden");
    if (REAL) REAL.attach(plot, out.querySelector("[data-real-ctx]"));
    const stub = out.querySelector("[data-stub]");
    if (stub) stub.addEventListener("click", () => {
      stub.outerHTML = `<span class="pill pill--note">A field officer would call you back — disabled in this demo</span>`;
    });
    againButton();
    scrollTo(out);
  }
})();
