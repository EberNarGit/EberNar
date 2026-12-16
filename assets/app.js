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
const card = (p0, i) => { const p = loc(p0); return `<a class="card appcard rv" href="#/proyecto/${p.id}" style="--i:${Math.min(i, 8)}"><div class="head"><span class="ico">${svg(p.icono)}</span><span><b>${esc(p.nombre)}</b><small>${esc(p.sub)}</small></span></div><p>${esc(p.resumen)}</p><div class="chips-s">${chipsArea(p)}${chipsHerr(p)}</div><div class="foot"><span>${p.cifras ? `<b>${esc(p.cifras[0][0])}</b> ${esc(p.cifras[0][1])}` : T().withDemo}</span><span class="dots-btn">${svg("arrow")}</span></div></a>`; };
const filtro = (k, v, n) => `<button type="button" class="chip" data-f="${k}" data-v="${esc(v)}" aria-pressed="${S[k] === v}">${esc(v ? (k === "area" ? AL(v) : HL(v)) : T().all)}<span class="n">${n}</span></button>`;
const contacto = () => `<div class="btns"><a class="btn" href="${PERFIL.wa}" target="_blank" rel="noopener">${svg("phone")}WhatsApp ${PERFIL.whatsapp}</a><a class="btn ghost" href="mailto:${PERFIL.correo}">${svg("mail")}${PERFIL.correo}</a></div>`;
const herrList = () => `<ul class="legend">${perfilL().herramientas.map(h => `<li><b>${esc(h[0])}</b><span>${esc(h[1])}</span></li>`).join("")}</ul>`;
const palabras = s => s.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ");

function homeHTML() {
  const t = T(), pf = perfilL(), star = loc(PROYECTOS.find(p => p.estrella)), resto = PROYECTOS.filter(p => !p.estrella).slice(0, 6);
  const cifras = pf.cifras.map((c, i) => lang === "en" ? { ...c, lbl: EN.perfil.lbls[i] } : c);
  return `<div class="stats intro-cards">${cifras.map((c, i) => `<${c.ir ? `a href="${c.ir}"` : "div"} class="card stat" style="--i:${i}"><div class="top"><span class="ico">${svg(c.icono)}</span></div><div><div class="num"><span>${c.pre}<span data-count="${c.n}">${fmt(c.n)}</span>${c.suf}</span></div><div class="lbl">${esc(c.lbl)}</div></div></${c.ir ? "a" : "div"}>`).join("")}</div>
  <section class="tagline" id="h-lema" aria-label="${esc(t.tagTitle)}"><p class="tag-text" data-tag>${palabras(t.tagTitle)}</p></section>
  <section class="card pad lead rv" id="h-quien"><span class="label">${t.who}</span><p class="big">${esc(pf.frase)}</p><p>${esc(t.whoText(PERFIL.marca, pf.puesto))}</p><div class="btns"><a class="btn" href="#/proyectos">${t.seeProjects} ${svg("arrow")}</a><a class="btn ghost" href="#/sobre-mi">${t.contact}</a></div></section>
  <section class="sec" id="h-estrella"><h2>${t.star}</h2><a class="card star rv" href="#/proyecto/${star.id}"><div class="eyebrow" style="display:flex;gap:12px;align-items:center"><span class="ico">${svg(star.icono)}</span><span class="pill star-p">${esc(AL(star.areas[0]))}</span></div><h3>${esc(star.nombre)}</h3><p>${esc(star.resumen)}</p>
    <div class="ba"><div><b>${t.before}</b>${esc(star.antes)}</div><div class="now"><b>${t.after}</b>${esc(star.construi[0])}</div></div>
    <div class="figs">${star.cifras.map(c => `<div class="fig"><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div>`).join("")}</div><span class="btn" style="justify-self:start">${t.seeHow} ${svg("arrow")}</span></a></section>
  <div class="grid g2" id="h-herr"><div class="card pad rv"><div class="card-title"><h3>${t.tools}</h3></div>${herrList()}</div>
    <div class="card pad rv"><div class="card-title"><h3>${t.areasWorked}</h3></div><p class="muted-p">${t.tapArea}</p><div class="chips-s">${AREAS.map(a => `<button type="button" data-f="area" data-v="${a}">${esc(AL(a))} · ${PROYECTOS.filter(p => p.areas.includes(a)).length}</button>`).join("")}</div>
    <p class="muted-p" style="margin-top:16px">${t.orTool}</p><div class="chips-s">${HERR.map(h => `<button type="button" data-f="herr" data-v="${h}">${esc(HL(h))}</button>`).join("")}</div></div></div>
  <section class="sec" id="h-proy"><h2>${t.projects} <small>${t.projectsSub}</small></h2><div class="grid g2 g3">${resto.map(card).join("")}</div><a class="btn ghost" href="#/proyectos" style="justify-self:start">${t.seeAll(PROYECTOS.length)} ${svg("arrow")}</a></section>
  <section class="card pad lead rv" id="h-contacto"><span class="label">${t.contact}</span><p class="big">${t.cta2}</p>${contacto()}<p class="muted-p">${t.visa}</p></section>`;
}

const listaFiltrada = () => {
  const w = norm(S.q.trim()).split(/\s+/).filter(Boolean);
  return PROYECTOS.filter(p => (!S.area || p.areas.includes(S.area)) && (!S.herr || p.herramientas.includes(S.herr)) && w.every(x => p._h.includes(x)));
};
function proyectosHTML() {
  const t = T();
  return `<div class="filters"><div class="frow"><span class="label" id="l-area">${t.area}</span><div class="chips" role="group" aria-labelledby="l-area">${["", ...AREAS].map(a => filtro("area", a, a ? PROYECTOS.filter(p => p.areas.includes(a)).length : PROYECTOS.length)).join("")}</div></div>
    <div class="frow"><span class="label" id="l-herr">${t.tool}</span><div class="chips" role="group" aria-labelledby="l-herr">${["", ...HERR].map(h => filtro("herr", h, h ? PROYECTOS.filter(p => p.herramientas.includes(h)).length : PROYECTOS.length)).join("")}</div></div></div>
    <p class="count" id="count" role="status"></p><div class="grid g2 g3" id="lista"></div>`;
}
function drawList() {
  const t = T(), l = listaFiltrada(), el = $("#lista"); if (!el) return;
  document.querySelectorAll("[data-f].chip").forEach(b => b.setAttribute("aria-pressed", S[b.dataset.f] === b.dataset.v));
  $("#count").textContent = l.length + " " + (l.length === 1 ? t.count1 : t.countN) + (S.q.trim() ? t.forQ(S.q.trim()) : "");
  el.innerHTML = l.map(card).join("") || `<div class="card empty" style="grid-column:1/-1"><b>${t.noMatch}</b>${t.noMatchTip}</div>`;
  $("#side").innerHTML = `<h3>${t.projects}</h3>${l.map(p => `<a href="#/proyecto/${p.id}">${esc(loc(p).nombre)}</a>`).join("")}`;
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
  ${p.demo ? `<section class="card demo" id="d-demo" aria-labelledby="t-demo-${p.id}"><div class="demo-top"><div><span class="label">${t.demoKicker}</span><h3 id="t-demo-${p.id}">${esc(p.demoTitulo)}</h3></div><div class="demo-actions"><span class="badge b-warn">${t.sample}</span><button type="button" class="chip" data-restart>${svg("redo")} ${t.restart}</button></div></div>${t.demoLang ? `<p class="muted-p">${t.demoLang}</p>` : ""}<div class="demo-root" data-demo="${p.demo}" tabindex="-1"></div></section>` : ""}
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
  if (r.v === "inicio") return [PERFIL.marca + " · " + pf.puesto, t.heroTitle, pf.frase];
  if (r.v === "proyectos") return [t.projects, t.pTitle, t.pSub];
  if (r.v === "sobre-mi") return [t.contact, t.about, pf.puesto + "."];
  if (r.v === "proyecto") { const p = loc(r.p); return [p.areas.map(AL).join(" · "), p.nombre, p.sub]; }
  const s = secL(r.v); return [t.nav[r.v], s.titulo, s.sub];
}
const sideBtns = l => l.map(([id, t]) => `<button type="button" data-scroll="${id}">${t}</button>`).join("");
const sideKeys = ks => ks.map(k => [k, T().side[k]]);
let lastKey = null;
function render() {
  const t = T(), r = route(), key = r.v + (r.p ? r.p.id : ""), [g, ti, sub] = head(r);
  const navKey = r.v === "proyecto" ? r.p.seccion : r.v, sec = SECCIONES[r.v];
  $("#greet").textContent = g; $("#vTitle").textContent = ti; $("#vSub").textContent = sub;
  $("#heroCta").innerHTML = r.v === "inicio" ? `<a class="btn btn-lg" href="${PERFIL.wa}" target="_blank" rel="noopener">${svg("phone")}${t.cta}</a><a class="btn ghost btn-lg" href="#/proyecto/sms-files">${t.ctaProof} ${svg("arrow")}</a><p class="proof">${t.heroProof}</p>` : "";
  document.title = r.v === "inicio" ? t.title : ti + " · EberNar";
  const hl = $(".hello"); hl.classList.remove("swap"); void hl.offsetWidth; hl.classList.add("swap");
  let html, side = "";
  if (r.v === "inicio") { html = homeHTML(); side = `<h3>${t.nav.inicio}</h3>${sideBtns(sideKeys(["h-quien", "h-estrella", "h-herr", "h-proy", "h-contacto"]))}`; }
  else if (r.v === "proyectos") html = proyectosHTML();
  else if (r.v === "sobre-mi") { html = sobreHTML(); side = `<h3>${t.about}</h3>${sideBtns(sideKeys(["s-yo", "s-herr", "s-areas", "s-contacto"]))}`; }
  else if (sec && sec.ids.length > 1) { html = `<div class="grid g2">${sec.ids.map((id, i) => card(byId[id], i)).join("")}</div>`; side = `<h3>${esc(secL(r.v).titulo)}</h3>${sec.ids.map(id => `<a href="#/proyecto/${id}">${esc(loc(byId[id]).nombre)}</a>`).join("")}`; }
  else {
    const p0 = r.p || byId[sec.ids[0]], p = loc(p0);
    html = detailHTML(p0);
    side = `<h3>${esc(p.nombre)}</h3>${sideBtns(DET.filter(d => d !== "d-areas" || p0.areas.length).map(d => [d, t.det[d]]))}<h3>${t.moreProjects}</h3>${PROYECTOS.filter(x => x.seccion === p0.seccion && x !== p0).map(x => `<a href="#/proyecto/${x.id}">${esc(loc(x).nombre)}</a>`).join("")}`;
  }
  $("#view").innerHTML = html; $("#side").innerHTML = side;
  if (r.v === "proyectos") drawList();
  updateNav(navKey);
  document.querySelectorAll("[data-demo]").forEach(mountDemo);
  reveal(); tagline(); if (r.v === "inicio") countUp();
  if (lastKey !== null && lastKey !== key) { scrollTo({ top: 0, behavior: "auto" }); $("#vTitle").focus({ preventScroll: true }); }
  lastKey = key;
}
// Sin startViewTransition: si la pestaña no está pintando, su callback no corre y la página se queda en la vista anterior.
const update = render;

/* aparición al entrar a la vista */
const io = "IntersectionObserver" in window ? new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" }) : null;
function reveal() { document.querySelectorAll(".rv:not(.in)").forEach(e => io ? io.observe(e) : e.classList.add("in")); }

/* lema: cada palabra pasa del tono apagado al color pleno al cruzar la línea de activación (60% de la altura). Una vez activa, se queda. */
const ioTag = "IntersectionObserver" in window ? new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); ioTag.unobserve(e.target); } }), { rootMargin: "0px 0px -40% 0px" }) : null;
function tagline() {
  const p = document.querySelector("[data-tag]"); if (!p) return;
  const ws = p.querySelectorAll(".w");
  if (reduce || !ioTag) { ws.forEach(w => w.classList.add("on")); return; }
  ws.forEach((w, i) => { w.style.setProperty("--k", i % 6); ioTag.observe(w); });
}

function countUp() {
  if (reduce) return;
  document.querySelectorAll("[data-count]").forEach(el => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(end * e)); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* menú con indicador deslizante */
function buildNav() { $("#nav").innerHTML = `<span class="nav-ind" aria-hidden="true"></span>` + NAV.map(([k, i]) => `<a href="${href(k)}" data-view="${k}">${svg(i)}${T().nav[k]}</a>`).join(""); }
function updateNav(v) {
  const nav = $("#nav"), ind = nav.querySelector(".nav-ind"); let cur = null;
  nav.querySelectorAll("[data-view]").forEach(b => { const on = b.dataset.view === v; on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); if (on) cur = b; });
  if (!cur) { ind.style.opacity = 0; return; }
  ind.style.opacity = 1; ind.style.left = cur.offsetLeft + "px"; ind.style.width = cur.offsetWidth + "px";
  if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: cur.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
}
const navNow = () => { const r = route(); updateNav(r.v === "proyecto" ? r.p.seccion : r.v); };
addEventListener("resize", navNow);
document.fonts?.ready.then(navNow);

/* tema claro / oscuro */
const mqDark = matchMedia("(prefers-color-scheme: dark)");
const effTheme = () => document.documentElement.getAttribute("data-theme") || (mqDark.matches ? "dark" : "light");
function syncTheme() { const v = effTheme(), seg = $("#segTheme"); [...seg.querySelectorAll("button")].forEach((b, k) => { const on = b.dataset.v === v; b.setAttribute("aria-pressed", on); if (on) seg.dataset.pos = k; }); }
$("#segTheme").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b || b.dataset.v === effTheme()) return;
  store.set("ebr-theme", b.dataset.v);
  document.documentElement.setAttribute("data-theme", b.dataset.v); syncTheme();
});
mqDark.addEventListener?.("change", syncTheme);

/* idioma: textos fijos de index.html */
function syncLang() {
  const t = T(), seg = $("#segLang");
  document.documentElement.lang = lang === "en" ? "en" : "es-MX";
  [...seg.querySelectorAll("button")].forEach((b, k) => { const on = b.dataset.v === lang; b.setAttribute("aria-pressed", on); if (on) seg.dataset.pos = k; });
  $(".skip").textContent = t.skip; seg.setAttribute("aria-label", t.lang);
  $("#segTheme").setAttribute("aria-label", t.theme); const tb = $("#segTheme").querySelectorAll("button"); tb[0].textContent = t.light; tb[1].textContent = t.dark;
  $("#nav").setAttribute("aria-label", t.sections); $("#side").setAttribute("aria-label", t.index);
  $("#q").placeholder = t.search; $("#q").setAttribute("aria-label", t.searchLabel);
  $("#foot").textContent = t.foot;
  buildNav();
}
$("#segLang").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b || b.dataset.v === lang) return;
  lang = b.dataset.v; store.set("ebr-lang", lang); syncLang(); render();
});
syncTheme(); syncLang();

/* eventos */
addEventListener("hashchange", update);
$("#q").addEventListener("input", e => { S.q = e.target.value; route().v === "proyectos" ? drawList() : location.hash = "#/proyectos"; });
addEventListener("keydown", e => {
  if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { e.preventDefault(); $("#q").focus(); }
  if (e.key === "Escape" && document.activeElement === $("#q")) { S.q = $("#q").value = ""; drawList(); }
});
document.addEventListener("click", e => {
  const f = e.target.closest("[data-f]"), sc = e.target.closest("[data-scroll]"), rs = e.target.closest("[data-restart]");
  if (f) { S[f.dataset.f] = f.classList.contains("chip") && S[f.dataset.f] === f.dataset.v ? "" : f.dataset.v; route().v === "proyectos" ? drawList() : location.hash = "#/proyectos"; }
  else if (sc) document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  else if (rs) rs.closest(".demo").querySelector("[data-demo]")._restart();
  else if (e.target.closest(".skip")) { e.preventDefault(); $("#view").focus(); $("#view").scrollIntoView(); }
});
render();
