/* Navegación por hash, vistas, búsqueda, filtros e idioma. Datos en proyectos.js, textos en i18n.js, demos en demos.js. */
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
const S = { q: "", area: "", herr: "" };

/* idioma */
let lang = store.get("ebr-lang") || (/^es/i.test(navigator.language) ? "es" : "en");
const T = () => UI[lang];
const AL = a => lang === "en" ? EN.areas[a] || a : a;
const HL = h => lang === "en" ? EN.herr[h] || h : h;
const loc = p => lang === "en" && EN.p[p.id] ? { ...p, ...EN.p[p.id] } : p;
const secL = k => lang === "en" && EN.secciones[k] ? { titulo: EN.secciones[k][0], sub: EN.secciones[k][1] } : SECCIONES[k];
const perfilL = () => lang === "en" ? { ...PERFIL, ...EN.perfil } : PERFIL;

const byId = Object.fromEntries(PROYECTOS.map(p => [p.id, p]));
const HERR = [...new Set(PROYECTOS.flatMap(p => p.herramientas))];
const NAV = [["inicio", "home"], ["proyectos", "grid"], ["dashboards", "chart"], ["soporte", "laptop"], ["sobre-mi", "user"]];
const href = k => k === "inicio" ? "#/" : "#/" + k;

// autocomprobación de datos: avisa en consola si un proyecto nuevo quedó mal definido
PROYECTOS.forEach(p => {
  console.assert(p.id && p.nombre && p.problema && p.antes && Array.isArray(p.construi) && Array.isArray(p.cambio), "Proyecto incompleto:", p.id);
  console.assert(!p.demo || DEMOS[p.demo], "Demo inexistente:", p.demo);
  console.assert(p.areas.every(a => AREAS.includes(a)), "Área fuera de la lista:", p.id);
  console.assert(EN.p[p.id], "Falta traducción al inglés:", p.id);
  const e = EN.p[p.id] || {};
  p._h = norm([p.nombre, p.sub, p.resumen, p.problema, p.antes, p.construi.join(" "), p.areas.join(" "), p.herramientas.join(" "), e.nombre, e.sub, e.resumen, e.problema, e.antes, (e.construi || []).join(" "), p.areas.map(a => EN.areas[a]).join(" ")].join(" "));
});

function route() {
  const h = decodeURIComponent(location.hash).replace(/^#\/?/, "").split("/").filter(Boolean);
  if (h[0] === "proyecto" && byId[h[1]]) return { v: "proyecto", p: byId[h[1]] };
  return { v: NAV.some(n => n[0] === h[0]) ? h[0] : "inicio" };
}

/* ── piezas ── */
const chipsHerr = p => p.herramientas.map(h => `<span>${esc(HL(h))}</span>`).join("");
const chipsArea = p => p.areas.map(a => `<span class="area">${esc(AL(a))}</span>`).join("");
const arteDe = p => arte(ARTE_DE[p.id]);
/* título en dos tonos: cada línea sube desde detrás de su propia base */
const linea = (s, c = "", i = 0) => `<span class="ln ${c}" style="--i:${i}"><span>${esc(s)}</span></span> `;
const titulo = ([a, b]) => `<h2 class="tit rt">${linea(a)}${linea(b, "dos", 1)}</h2>`;
/* "75% → 95%" se lee como punto de partida chico y resultado grande */
const cifra = c => { const [a, b] = c[0].split(" → "); return `<span class="cifra">${b ? `<small>${esc(a)} →</small> ` : ""}<b>${esc(b || a)}</b></span>`; };
const card = (p0, i) => { const p = loc(p0); return `<a class="pcard rv t${i % 4}" href="#/proyecto/${p.id}" style="--i:${i % 3}"><span class="pcard-arte">${arteDe(p)}</span><span class="pcard-txt"><b>${esc(p.nombre)}</b><small>${esc(p.sub)}</small></span><span class="pcard-pie"><span>${p.cifras ? `<b>${esc(p.cifras[0][0])}</b> ${esc(p.cifras[0][1])}` : esc(p.areas.map(AL).join(" · "))}</span><span class="ir">${svg("arrow")}</span></span></a>`; };
const filtro = (k, v, n) => `<button type="button" class="chip" data-f="${k}" data-v="${esc(v)}" aria-pressed="${S[k] === v}">${esc(v ? (k === "area" ? AL(v) : HL(v)) : T().all)}<span class="n">${n}</span></button>`;
const contacto = () => `<div class="btns"><a class="btn" href="${PERFIL.wa}" target="_blank" rel="noopener">${svg("phone")}WhatsApp ${PERFIL.whatsapp}</a><a class="btn ghost" href="mailto:${PERFIL.correo}">${svg("mail")}${PERFIL.correo}</a></div>`;
const herrList = () => `<ul class="legend">${perfilL().herramientas.map(h => `<li><b>${esc(h[0])}</b><span>${esc(h[1])}</span></li>`).join("")}</ul>`;
const palabras = s => s.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ");

const listaFiltrada = () => {
  const w = norm(S.q.trim()).split(/\s+/).filter(Boolean);
  return PROYECTOS.filter(p => (!S.area || p.areas.includes(S.area)) && (!S.herr || p.herramientas.includes(S.herr)) && w.every(x => p._h.includes(x)));
};
function proyectosHTML() {
  const t = T();
  return `<label class="search">${svg("search")}<input id="q" type="search" value="${esc(S.q)}" placeholder="${t.search}" autocomplete="off" aria-label="${t.searchLabel}"><kbd aria-hidden="true">/</kbd></label>
    <div class="filters"><div class="frow"><span class="label" id="l-area">${t.area}</span><div class="chips" role="group" aria-labelledby="l-area">${["", ...AREAS].map(a => filtro("area", a, a ? PROYECTOS.filter(p => p.areas.includes(a)).length : PROYECTOS.length)).join("")}</div></div>
    <div class="frow"><span class="label" id="l-herr">${t.tool}</span><div class="chips" role="group" aria-labelledby="l-herr">${["", ...HERR].map(h => filtro("herr", h, h ? PROYECTOS.filter(p => p.herramientas.includes(h)).length : PROYECTOS.length)).join("")}</div></div></div>
    <p class="count" id="count" role="status"></p><div class="pgrid" id="lista"></div>`;
}
function drawList() {
  const t = T(), l = listaFiltrada(), el = $("#lista"); if (!el) return;
  document.querySelectorAll("[data-f].chip").forEach(b => b.setAttribute("aria-pressed", S[b.dataset.f] === b.dataset.v));
  $("#count").textContent = l.length + " " + (l.length === 1 ? t.count1 : t.countN) + (S.q.trim() ? t.forQ(S.q.trim()) : "");
  el.innerHTML = l.map(card).join("") || `<div class="card empty" style="grid-column:1/-1"><b>${t.noMatch}</b>${t.noMatchTip}</div>`;
  reveal();
}

const DET = ["d-problema", "d-solucion", "d-cambio", "d-demo", "d-construi", "d-herr", "d-areas"];
function detailHTML(p0) {
  const t = T(), p = loc(p0), i = PROYECTOS.indexOf(p0), prev = PROYECTOS[i - 1], next = PROYECTOS[i + 1];
  const sec = (id, label, body) => `<div class="sec" id="${id}"><h3 class="label" style="margin:0">${label}</h3>${body}</div>`;
  return `<div class="tres">
    <section class="card pad t-prob" id="d-problema"><h2 class="label">${svg("x")}${t.problem}</h2><p>${esc(p.problema)}</p><p class="antes"><b>${t.before2}</b> ${esc(p.antes)}</p></section>
    <section class="card pad t-sol" id="d-solucion"><h2 class="label">${svg(p.icono)}${t.solution}</h2><p>${esc(p.resumen)}</p></section>
    <section class="card pad t-res" id="d-cambio"><h2 class="label">${svg("check")}${t.helped}</h2>${p.cifras ? `<div class="figs">${p.cifras.map(c => `<div class="fig"><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div>`).join("")}</div>` : ""}<ul class="built">${p.cambio.map(c => `<li>${svg("check")}<span>${esc(c)}</span></li>`).join("")}</ul></section>
  </div>
  ${p.demo ? `<section class="card demo" id="d-demo" aria-labelledby="t-demo-${p.id}"><div class="demo-top"><div><span class="label">${t.demoKicker}</span><h3 id="t-demo-${p.id}">${esc(p.demoTitulo)}</h3></div><div class="demo-actions"><span class="badge b-warn">${t.sample}</span><button type="button" class="chip" data-restart>${svg("redo")} ${t.restart}</button></div></div>${t.demoLang && !p.id.startsWith("dash-") ? `<p class="muted-p">${t.demoLang}</p>` : ""}<div class="demo-root" data-demo="${p.demo}" tabindex="-1"></div></section>` : ""}
  <article class="card hero-app">
    ${sec("d-construi", t.built, `<ul class="built">${p.construi.map(c => `<li>${svg("check")}<span>${esc(c)}</span></li>`).join("")}</ul>`)}
    ${sec("d-herr", t.toolsH, `<div class="chips-s">${chipsHerr(p)}</div>`)}
    ${p.areas.length ? sec("d-areas", t.areasWork, `<div class="chips-s">${chipsArea(p)}</div>`) : ""}
    ${p.nota ? `<p class="nota">${esc(p.nota)}</p>` : ""}
  </article>
  <nav class="pager" aria-label="${t.prevNext}">${prev ? `<a class="btn ghost" href="#/proyecto/${prev.id}">${svg("back")}${esc(loc(prev).nombre)}</a>` : "<span></span>"}${next ? `<a class="btn ghost" href="#/proyecto/${next.id}">${esc(loc(next).nombre)}${svg("arrow")}</a>` : ""}</nav>`;
}

function sobreHTML() {
  const t = T(), pf = perfilL();
  return `<section class="card pad lead" id="s-yo"><span class="label">${t.about}</span><p class="big">${PERFIL.marca} · ${esc(pf.puesto)}</p><p>${esc(pf.frase)}</p><p>${t.aboutText}</p></section>
  <div class="grid g2"><div class="card pad" id="s-herr"><div class="card-title"><h3>${t.toolsH}</h3></div>${herrList()}</div>
  <div class="card pad" id="s-areas"><div class="card-title"><h3>${t.areasWorked}</h3></div><div class="chips-s">${AREAS.map(a => `<button type="button" data-f="area" data-v="${a}">${esc(AL(a))}</button>`).join("")}</div><p class="muted-p" style="margin-top:12px">${t.reports}</p></div></div>
  <section class="card pad lead" id="s-contacto"><span class="label">${t.contact}</span><p class="big">${t.write}</p><p>${t.reply}</p>${contacto()}<p class="muted-p">${t.visa}</p></section>`;
}

/* ── render ── */
function head(r) {
  const t = T(), pf = perfilL();
  if (r.v === "proyectos") return [t.projects, t.pTitle, t.pSub, "expediente"];
  if (r.v === "sobre-mi") return [t.contact, t.about, pf.puesto + ".", "gafete"];
  if (r.v === "proyecto") { const p = loc(r.p); return [p.areas.map(AL).join(" · "), p.nombre, p.sub, ARTE_DE[p.id]]; }
  const s = secL(r.v); return [t.nav[r.v], s.titulo, s.sub, r.v === "soporte" ? "servidor" : "tablero"];
}
const heroInterior = ([g, ti, sub, ar]) => `<div class="wrap hero-in int"><div class="hero-txt"><p class="greet">${esc(g)}</p><h1 id="vTitle" class="tit rt ya" tabindex="-1">${linea(ti)}</h1><p class="sub">${esc(sub)}</p></div><div class="int-arte">${arte(ar)}</div></div>`;
const sideBtns = l => l.map(([id, t]) => `<button type="button" data-scroll="${id}">${t}</button>`).join("");
let lastKey = null;
function render() {
  const t = T(), r = route(), key = r.v + (r.p ? r.p.id : ""), sec = SECCIONES[r.v], inicio = r.v === "inicio", h = inicio ? null : head(r);
  document.body.dataset.view = r.v;
  $("#hero").innerHTML = inicio ? heroInicio() : heroInterior(h);
  document.title = inicio ? t.title : h[1] + " · EberNar";
  let html, side = "";
  if (inicio) html = homeHTML();
  else if (r.v === "proyectos") html = proyectosHTML();
  else if (r.v === "sobre-mi") html = sobreHTML();
  else if (sec) html = `<div class="pgrid">${sec.ids.map((id, i) => card(byId[id], i)).join("")}</div>`;
  else {
    const p0 = r.p, p = loc(p0);
    html = detailHTML(p0);
    side = `<h3>${esc(p.nombre)}</h3>${sideBtns(DET.filter(d => d !== "d-areas" || p0.areas.length).map(d => [d, t.det[d]]))}<h3>${t.moreProjects}</h3>${PROYECTOS.filter(x => x.seccion === p0.seccion && x !== p0).map(x => `<a href="#/proyecto/${x.id}">${esc(loc(x).nombre)}</a>`).join("")}`;
  }
  $("#view").innerHTML = html; $("#side").innerHTML = side;
  if (r.v === "proyectos") drawList();
  updateNav(r.v === "proyecto" ? r.p.seccion : r.v);
  document.querySelectorAll("[data-demo]").forEach(mountDemo);
  montaInicio(); reveal(); tagline();
  if (lastKey !== null && lastKey !== key) { menu(false); scrollTo({ top: 0, behavior: "instant" }); $("#vTitle").focus({ preventScroll: true }); }
  lastKey = key;
}
// Sin startViewTransition: si la pestaña no está pintando, su callback no corre y la página se queda en la vista anterior.
const update = render;

/* aparición al entrar a la vista */
const io = "IntersectionObserver" in window ? new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" }) : null;
function reveal() { document.querySelectorAll(".rv:not(.vis),.rt:not(.vis)").forEach(e => io ? io.observe(e) : e.classList.add("vis")); }

/* lema: cada palabra pasa del tono apagado al color pleno al cruzar la línea de activación (60% de la altura). Una vez activa, se queda. */
const ioTag = "IntersectionObserver" in window ? new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); ioTag.unobserve(e.target); } }), { rootMargin: "0px 0px -40% 0px" }) : null;
function tagline() {
  const p = document.querySelector("[data-tag]"); if (!p) return;
  const ws = p.querySelectorAll(".w");
  if (reduce || !ioTag) { ws.forEach(w => w.classList.add("on")); return; }
  ws.forEach((w, i) => { w.style.setProperty("--k", i % 6); ioTag.observe(w); });
}

/* menú: enlaces en la barra; en pantallas chicas, panel de alto completo */
function buildNav() { $("#nav").innerHTML = NAV.map(([k], i) => `<a href="${href(k)}" data-view="${k}" style="--i:${i}">${T().nav[k]}</a>`).join("") + `<a class="btn menu-wa" style="--i:5" href="${PERFIL.wa}" target="_blank" rel="noopener">${svg("phone")}${T().cta}</a>`; }
function updateNav(v) { $("#nav").querySelectorAll("[data-view]").forEach(b => b.dataset.view === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")); }
function menu(abrir) {
  const b = $("#btnMenu");
  document.body.classList.toggle("menu-on", abrir);
  [$("#hero"), document.querySelector(".layout"), document.querySelector(".pie")].forEach(e => e.inert = abrir);
  b.setAttribute("aria-expanded", abrir); b.setAttribute("aria-label", abrir ? T().closeMenu : T().openMenu);
}
$("#btnMenu").addEventListener("click", () => menu(!document.body.classList.contains("menu-on")));
$("#nav").addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
matchMedia("(min-width:1000px)").addEventListener("change", () => menu(false));

/* tema claro / oscuro: index.html ya dejó data-theme puesto antes de pintar */
const mqDark = matchMedia("(prefers-color-scheme: dark)"), tema = () => document.documentElement.getAttribute("data-theme");
function ponTema(v) {
  document.documentElement.setAttribute("data-theme", v);
  const b = $("#btnTema"); b.innerHTML = svg(v === "dark" ? "sun" : "moon"); b.setAttribute("aria-label", v === "dark" ? T().toLight : T().toDark);
  document.querySelector('meta[name="theme-color"]').content = v === "dark" ? "#14211A" : "#A3B285";
}
$("#btnTema").addEventListener("click", () => { const v = tema() === "dark" ? "light" : "dark"; store.set("ebr-theme", v); ponTema(v); });
mqDark.addEventListener("change", () => { if (!store.get("ebr-theme")) ponTema(mqDark.matches ? "dark" : "light"); });

/* idioma: textos fijos de index.html */
function syncLang() {
  const t = T(), seg = $("#segLang");
  document.documentElement.lang = lang === "en" ? "en" : "es-MX";
  [...seg.querySelectorAll("button")].forEach((b, k) => { const on = b.dataset.v === lang; b.setAttribute("aria-pressed", on); if (on) seg.dataset.pos = k; });
  $(".skip").textContent = t.skip; seg.setAttribute("aria-label", t.lang);
  $("#nav").setAttribute("aria-label", t.sections); $("#side").setAttribute("aria-label", t.index);
  $("#foot").textContent = t.foot;
  buildNav(); ponTema(tema()); menu(document.body.classList.contains("menu-on"));
}
$("#segLang").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b || b.dataset.v === lang) return;
  lang = b.dataset.v; store.set("ebr-lang", lang); syncLang(); render();
});
document.body.insertAdjacentHTML("afterbegin", ARTE_DEFS);
syncLang();

/* eventos */
addEventListener("hashchange", update);
document.addEventListener("input", e => { if (e.target.id === "q") { S.q = e.target.value; drawList(); } });
addEventListener("keydown", e => {
  if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); if (route().v === "proyectos") $("#q").focus(); else { location.hash = "#/proyectos"; setTimeout(() => $("#q")?.focus(), 60); } }
  if (e.key === "Escape") { if (document.body.classList.contains("menu-on")) { menu(false); $("#btnMenu").focus(); } else if (document.activeElement.id === "q") { S.q = $("#q").value = ""; drawList(); } }
});
document.addEventListener("click", e => {
  const f = e.target.closest("[data-f]"), sc = e.target.closest("[data-scroll]"), rs = e.target.closest("[data-restart]");
  if (f) { S[f.dataset.f] = f.classList.contains("chip") && S[f.dataset.f] === f.dataset.v ? "" : f.dataset.v; route().v === "proyectos" ? drawList() : location.hash = "#/proyectos"; }
  else if (sc) document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  else if (rs) rs.closest(".demo").querySelector("[data-demo]")._restart();
  else if (e.target.closest(".skip")) { e.preventDefault(); $("#view").focus(); $("#view").scrollIntoView(); }
});
render();
