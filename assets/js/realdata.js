/* =====================================================================
   SafeDeed — real open-data layer (Karnataka)
   Reads assets/data/real/index.js (window.SD_REAL) and lazily loads one
   district file at a time (assets/data/real/d<ID>.js → window.SD_REAL_D).
   Script-tag loading (not fetch) so it also works from file://.

   Geography © OpenStreetMap contributors (ODbL 1.0).
   District statistics: Wikipedia (CC BY-SA 4.0), Census 2011.
   ===================================================================== */
(function (global) {
  const BASE = "assets/data/real/";
  const PLACE_TYPES = { v: "village", h: "hamlet", t: "town", c: "city", s: "suburb", n: "neighbourhood", l: "locality" };
  const pending = {};

  const meta = () => global.SD_REAL || null;
  const districts = () => (meta() ? meta().districts : []);
  const norm = (s) => String(s || "").toLowerCase().replace(/district|taluk[au]?|\(.*?\)|[^a-z0-9]/g, "");
  // spelling-insensitive key: "Bellary" ~ "Bellari", "Bagalakote" ~ "Bagalkote"
  const skel = (s) => norm(s).replace(/bangalore/g, "bengaluru").replace(/[aeiouy]/g, "").replace(/(.)+/g, "$1");
  const sameName = (a, b) => !!skel(a) && skel(a) === skel(b);
  const talukIndex = (d, name) => (d && name ? (d.taluks || []).findIndex((t) => skel(t) === skel(name)) : -1);

  function byName(name) {
    const n = norm(name);
    if (!n) return null;
    return districts().find((d) => norm(d.name) === n || (d.former && norm(d.former) === n)) || null;
  }

  function load(id) {
    if (global.SD_REAL_D && global.SD_REAL_D[id]) return Promise.resolve(global.SD_REAL_D[id]);
    if (pending[id]) return pending[id];
    const attempt = (retry) => new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = BASE + "d" + id + ".js?v=" + ((meta() && meta().generated) || "1") + (retry ? "&retry=1" : "");
      s.onload = () => (global.SD_REAL_D && global.SD_REAL_D[id] ? resolve(global.SD_REAL_D[id]) : reject(new Error("empty")));
      s.onerror = () => reject(new Error("missing district file"));
      document.head.appendChild(s);
    });
    pending[id] = attempt(false).catch(() => attempt(true)).catch((e) => { delete pending[id]; throw e; });
    return pending[id];
  }

  // OSM record page from a ref like "n123" / "w123" / "r123" (bare numbers are nodes)
  const OSM_TYPES = { n: "node", w: "way", r: "relation" };
  function osmUrl(ref) {
    if (ref == null || ref === "") return null;
    const r = String(ref), t = OSM_TYPES[r[0]];
    return t ? `https://www.openstreetmap.org/${t}/${r.slice(1)}` : `https://www.openstreetmap.org/node/${r}`;
  }

  function km(aLat, aLng, bLat, bLng) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (bLat - aLat) * r, dLng = (bLng - aLng) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  /* taluk options for a district: OSM boundaries + the official list, de-duplicated */
  function taluksFor(d) {
    if (!d) return [];
    const seen = new Set(), out = [];
    [...(d.taluks || []), ...(d.officialTaluks || [])].forEach((t) => {
      const k = skel(t);
      if (k && !seen.has(k)) { seen.add(k); out.push(t); }
    });
    return out.sort((a, b) => a.localeCompare(b));
  }

  /* find the best matching real place for a village / taluk name */
  function findPlace(data, d, village, taluk) {
    const P = data.places;
    const tryName = (name, pred) => {
      const n = norm(name);
      if (!n) return null;
      return P.find((p) => norm(p[0]) === n && (!pred || pred(p))) ||
             P.find((p) => norm(p[0]).startsWith(n) && (!pred || pred(p))) ||
             P.find((p) => skel(p[0]) === skel(name) && (!pred || pred(p))) || null;
    };
    const ti = talukIndex(d, taluk);
    const inTaluk = ti >= 0 ? (p) => p[4] === ti : null;
    let p = (inTaluk && tryName(village, inTaluk)) || tryName(village);
    let matched = "village";
    if (!p) { p = tryName(taluk, (q) => "tcs".includes(q[1])) || tryName(taluk); matched = "taluk"; }
    if (!p) { p = tryName(d.hq, (q) => "tc".includes(q[1])) || tryName(d.hq); matched = "district"; }
    return p ? { name: p[0], type: PLACE_TYPES[p[1]] || "place", lat: p[2], lng: p[3], taluk: p[4] >= 0 ? d.taluks[p[4]] : null, osm: p[5], matched } : null;
  }

  function nearest(list, lat, lng, latIdx, lngIdx, n, maxKm) {
    return list
      .map((x) => ({ x, d: km(lat, lng, x[latIdx], x[lngIdx]) }))
      .filter((o) => maxKm == null || o.d <= maxKm)
      .sort((a, b) => a.d - b.d)
      .slice(0, n);
  }

  async function context(plot) {
    const d = byName(plot.district);
    if (!d) return null;
    const data = await load(d.id);
    const village = plot.village || String(plot.address || "").split(",")[0];
    const place = findPlace(data, d, village, plot.taluk);
    if (!place) return { d, place: null };
    return {
      d, place,
      water: nearest(data.water, place.lat, place.lng, 2, 3, 5, 5),
      courts: nearest(data.courts, place.lat, place.lng, 1, 2, 1),
      offices: nearest(data.offices, place.lat, place.lng, 2, 3, 2),
      nh: (nearest(data.nh || [], place.lat, place.lng, 1, 2, 1)[0]) || null
    };
  }

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waterName = (w) => (w[0] === "Unnamed water body" ? `Unnamed ${w[1] === "water" ? "tank / lake" : w[1]}` : w[0]);
  const src = (ref) => { const u = osmUrl(ref); return u ? ` <a class="src-link" href="${u}" target="_blank" rel="noopener" title="View this record on OpenStreetMap">source ↗</a>` : ""; };
  const fmtKm = (v) => (v < 1 ? Math.round(v * 1000) + " m" : v.toFixed(1) + " km");

  async function attach(plot, el) {
    if (!el || !meta()) return;
    let c;
    try { c = await context(plot); } catch (e) { return; }
    if (!c || !c.place) return;
    const I = global.ICONS || {};
    const p = c.place;
    const osm = `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=15/${p.lat}/${p.lng}`;
    const where = c.place.matched === "village"
      ? `${esc(p.name)} (${p.type})${p.taluk ? " · " + esc(p.taluk) + " taluk" : ""}`
      : `${esc(p.name)} — nearest match at ${c.place.matched} level`;
    const close = c.water.filter((w) => w.d <= 1);
    el.innerHTML = `
      <div class="real-ctx__head">
        <span class="pill pill--low">${I.mapPin || ""} Real data</span>
        <h3>Real map context</h3>
        <p class="report__meta">${where} · ${esc(c.d.name)}${c.d.former ? " (formerly " + esc(c.d.former) + ")" : ""} · ${p.lat.toFixed(4)}°N, ${p.lng.toFixed(4)}°E · <a href="${osm}" target="_blank" rel="noopener">Map ↗</a>${p.osm ? ` · <a href="${osmUrl(p.osm)}" target="_blank" rel="noopener">Source record ↗</a>` : ""}</p>
      </div>
      <div class="real-ctx__grid">
        <div>
          <h4>Water bodies within 5 km</h4>
          ${c.water.length ? `<ul class="real-list">${c.water.map((w) => `<li><span>${esc(waterName(w.x))} <em>${esc(w.x[1])}${w.x[4] ? " · " + w.x[4] + " ha" : ""}</em>${src(w.x[5])}</span><b>${fmtKm(w.d)}</b></li>`).join("")}</ul>` : `<p class="report__meta">None mapped within 5 km.</p>`}
        </div>
        <div>
          <h4>Nearest offices &amp; courts</h4>
          <ul class="real-list">
            ${c.offices.map((o) => `<li><span>${esc(o.x[0])} <em>${esc(o.x[1])}</em>${src(o.x[4])}</span><b>${fmtKm(o.d)}</b></li>`).join("")}
            ${c.courts.map((o) => `<li><span>${esc(o.x[0])} <em>court</em>${src(o.x[3])}</span><b>${fmtKm(o.d)}</b></li>`).join("")}
            ${!c.offices.length && !c.courts.length ? `<li><span>None mapped in this district yet</span></li>` : ""}
          </ul>
          <h4 class="mt-2">National highways in ${esc(c.d.name)}</h4>
          <div class="tag-row">${(c.d.nh || []).length ? c.d.nh.map((n) => `<span class="tag">${esc(n)}</span>`).join("") : `<span class="report__meta">None mapped</span>`}</div>
        </div>
      </div>
      ${close.length ? `<div class="callout callout--note">${I.alert || ""}<div><b>${close.length} water bod${close.length > 1 ? "ies" : "y"} within 1 km.</b> Lake and rajakaluve buffer rules may restrict construction — the boundary check should confirm the buffer line.</div></div>` : ""}
      <p class="real-ctx__note">Geography is real. Every "source" link opens that exact record on OpenStreetMap (© OpenStreetMap contributors, ODbL). Ownership, charges and court findings in this report remain illustrative.</p>`;
    el.hidden = false;
  }

  global.SafeDeedReal = { districts, byName, load, km, osmUrl, sameName, taluksFor, talukIndex, findPlace, context, attach, waterName, PLACE_TYPES };
})(window);
