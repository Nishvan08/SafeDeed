/* SafeDeed — Land Data page: totals, sortable district table, district explorer */
(function () {
  const META = window.SD_REAL;
  const R = window.SafeDeedReal;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("en-IN"));
  const osm = (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
  const links = (ref, lat, lng) => {
    const u = R.osmUrl(ref);
    return `<span class="row-links">${u ? `<a href="${u}" target="_blank" rel="noopener" title="Open this exact record on OpenStreetMap">source ↗</a>` : ""}<a href="${osm(lat, lng)}" target="_blank" rel="noopener">${lat.toFixed(4)}, ${lng.toFixed(4)}</a></span>`;
  };

  if (!META || !R) {
    $("x-summary").textContent = "Real data files are missing — run data/scripts/collect_osm.py and build_db.py.";
    return;
  }

  /* ---------- totals ---------- */
  const T = META.totals;
  const cells = [
    ["01", T.districts, "districts"],
    ["02", T.taluks + "", "taluk boundaries mapped"],
    ["03", T.places, "named villages & places with coordinates"],
    ["04", T.water_bodies, "named lakes, tanks & reservoirs"]
  ];
  $("totals").innerHTML = cells.map(([n, v, l]) =>
    `<div class="ledger__cell" data-n="${n}"><div class="ledger__num" data-count="${v}">${fmt(v)}</div><div class="ledger__label">${l}</div></div>`).join("");
  $("generated").textContent = `Built ${META.generated} · also ${fmt(T.national_highways)} district–highway links, ${fmt(T.courts)} courts, ${fmt(T.revenue_offices)} revenue / registration offices.`;
  $("attribution").textContent = META.attribution.join(" · ");

  /* ---------- district table ---------- */
  const rows = META.districts.map((d) => ({
    d, name: d.name, hq: d.hq || "", pop: d.pop, area: d.area, density: d.density,
    taluks: R.taluksFor(d).length, places: (d.counts || {}).places || 0, water: (d.counts || {}).water || 0, nh: (d.nh || []).length
  }));
  let sortKey = "name", asc = true, picked = null;
  const tbody = document.querySelector("#district-table tbody");
  function renderTable() {
    const sorted = [...rows].sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      const c = typeof x === "number" || typeof y === "number" ? (x || 0) - (y || 0) : String(x).localeCompare(String(y));
      return asc ? c : -c;
    });
    tbody.innerHTML = sorted.map((r) => `
      <tr data-id="${r.d.id}" class="${picked === r.d.id ? "is-picked" : ""}" style="cursor:pointer">
        <td><strong>${esc(r.name)}</strong>${r.d.former ? `<br><span class="report__meta">formerly ${esc(r.d.former)}</span>` : ""}</td>
        <td>${esc(r.hq)}</td>
        <td class="num">${fmt(r.pop)}</td><td class="num">${fmt(r.area)}</td><td class="num">${fmt(r.density)}</td>
        <td class="num">${r.taluks}</td><td class="num">${fmt(r.places)}</td><td class="num">${fmt(r.water)}</td><td class="num">${r.nh}</td>
        <td class="nowrap"><span class="row-links">${r.d.osm ? `<a href="https://www.openstreetmap.org/relation/${r.d.osm}" target="_blank" rel="noopener" title="District boundary on OpenStreetMap">OSM ↗</a>` : ""}${r.d.wiki ? `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(r.d.wiki.replace(/ /g, "_"))}" target="_blank" rel="noopener" title="Wikipedia article (Census 2011 figures)">Wiki ↗</a>` : ""}</span></td>
      </tr>`).join("");
    document.querySelectorAll("#district-table th[data-sort]").forEach((th) => th.classList.toggle("is-sorted", th.dataset.sort === sortKey));
  }
  document.querySelector("#district-table thead").addEventListener("click", (e) => {
    const th = e.target.closest("th[data-sort]");
    if (!th) return;
    asc = th.dataset.sort === sortKey ? !asc : th.dataset.sort === "name" || th.dataset.sort === "hq";
    sortKey = th.dataset.sort;
    renderTable();
  });
  tbody.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    distSel.value = tr.dataset.id;
    openDistrict();
    $("explore").scrollIntoView({ behavior: "smooth" });
  });
  renderTable();

  /* ---------- explorer ---------- */
  const distSel = $("x-district"), talukSel = $("x-taluk"), q = $("x-q");
  META.districts.forEach((d) => distSel.add(new Option(d.former ? `${d.name} (formerly ${d.former})` : d.name, d.id)));
  let tab = "places", data = null, current = null;

  $("x-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    tab = b.dataset.tab;
    document.querySelectorAll("#x-tabs .chip").forEach((c) => c.classList.toggle("is-on", c === b));
    talukSel.disabled = tab !== "places";
    renderResults();
  });
  distSel.addEventListener("change", openDistrict);
  talukSel.addEventListener("change", renderResults);
  q.addEventListener("input", renderResults);

  function openDistrict() {
    current = META.districts.find((d) => String(d.id) === String(distSel.value));
    picked = current.id;
    renderTable();
    talukSel.innerHTML = '<option value="-1">All taluks</option>' + (current.taluks || []).map((t, i) => `<option value="${i}">${esc(t)}</option>`).join("");
    $("x-nh").innerHTML = (current.nh || []).length
      ? `<h4 class="report__meta" style="margin-bottom:8px">National highways through ${esc(current.name)}</h4><div class="tag-row">${current.nh.map((n) => `<span class="tag">${esc(n)}</span>`).join("")}</div>`
      : "";
    data = null;
    $("x-summary").textContent = "Loading " + current.name + "…";
    $("x-results").innerHTML = "";
    R.load(current.id).then((d) => { if (current && d) { data = d; renderResults(); } })
      .catch(() => { $("x-summary").textContent = "No detailed data for " + current.name + " yet — re-run the collector."; });
  }

  function renderResults() {
    if (!data) return;
    const term = q.value.trim().toLowerCase();
    const ti = parseInt(talukSel.value, 10);
    let list, row;
    if (tab === "places") {
      list = data.places.filter((p) => (ti < 0 || p[4] === ti) && (!term || p[0].toLowerCase().includes(term)));
      row = (p) => `<li><span><b>${esc(p[0])}</b> <span class="meta">${R.PLACE_TYPES[p[1]] || ""}${p[4] >= 0 ? " · " + esc(current.taluks[p[4]]) : ""}</span></span>${links(p[5], p[2], p[3])}</li>`;
    } else if (tab === "water") {
      list = data.water.filter((w) => !term || w[0].toLowerCase().includes(term)).sort((a, b) => (b[4] || 0) - (a[4] || 0));
      row = (w) => `<li><span><b>${esc(R.waterName(w))}</b> <span class="meta">${esc(w[1])}${w[4] ? " · " + w[4] + " ha" : ""}</span></span>${links(w[5], w[2], w[3])}</li>`;
    } else if (tab === "offices") {
      list = data.offices.filter((o) => !term || o[0].toLowerCase().includes(term));
      row = (o) => `<li><span><b>${esc(o[0])}</b> <span class="meta">${esc(o[1])}</span></span>${links(o[4], o[2], o[3])}</li>`;
    } else {
      list = data.courts.filter((c) => !term || c[0].toLowerCase().includes(term));
      row = (c) => `<li><span><b>${esc(c[0])}</b></span>${links(c[3], c[1], c[2])}</li>`;
    }
    const shown = list.slice(0, 200);
    $("x-summary").textContent = `${fmt(list.length)} result${list.length === 1 ? "" : "s"} in ${current.name}${list.length > shown.length ? " — showing the first 200, search to narrow" : ""}`;
    $("x-results").innerHTML = shown.length ? shown.map(row).join("") : `<li><span>Nothing matches.</span></li>`;
  }

  const start = META.districts.find((d) => d.name === "Bengaluru Urban") || META.districts[0];
  distSel.value = start.id;
  openDistrict();
})();
