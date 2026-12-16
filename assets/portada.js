/* Portada: escena ilustrada, buscador de procesos, comparador antes/después, resultados y tableros en vivo.
   Usa los ayudantes de app.js y demos.js; se llama desde render() en app.js. */

const ESTRELLA = `<svg class="astro" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1.500 8 4 10.500 12 12-8 1.500-10.500 4-12 12-1.500-8-4-10.500-12-12C8 10.500 10.500 8 12 0z" fill="currentColor"/></svg>`;

function heroInicio() {
  const t = T(), pf = perfilL();
  return `<div class="wrap hero-in">
    <div class="hero-txt">
      <p class="greet">${esc(PERFIL.marca)} · ${esc(pf.puesto)}</p>
      <h1 id="vTitle" class="tit rt ya" tabindex="-1">${linea(t.hero[0])}${linea(t.hero[1], "", 1)}${linea(t.hero[2], "cinta", 2)}</h1>
      <p class="sub">${esc(pf.frase)}</p>
      <div class="btns"><a class="btn btn-lg" href="${PERFIL.wa}" target="_blank" rel="noopener">${svg("phone")}${t.cta}</a><a class="btn ghost btn-lg" href="#/proyectos">${t.seeProjects} ${svg("arrow")}</a></div>
    </div>
    <div class="hero-arte">
      <div class="capa" data-prof="10">${escena()}</div>
      <a class="nota-f n1" href="#/proyecto/sms-files" data-prof="26"><span>${t.fines}</span><b>−90%</b><i class="medidor"><i style="--v:.1"></i></i><small>${t.finesSub}</small></a>
      <a class="nota-f n2" href="#/proyecto/minepresente" data-prof="34"><span>${t.att}</span><b>95%</b><i class="medidor"><i style="--v:.95"></i></i><small>${t.attSub}</small></a>
      <div class="sello" data-prof="18" aria-hidden="true"><svg viewBox="0 0 140 140"><defs><path id="aro" d="M70 70m-54 0a54 54 0 1 1 108 0a54 54 0 1 1-108 0"/></defs><circle cx="70" cy="70" r="70" fill="currentColor"/><g class="gira"><text><textPath href="#aro" textLength="334">${esc(t.sticker)}</textPath></text></g></svg><b>+4</b><span>${t.years}</span></div>
    </div>
  </div>
  <div class="cinta-m"><div class="cinta-in">${[0, 1].map(k => `<ul${k ? ' aria-hidden="true"' : ""}>${t.marq.map(m => `<li>${esc(m)}${ESTRELLA}</li>`).join("")}</ul>`).join("")}</div></div>`;
}

/* ── buscador: área + necesidad → tres proyectos ── */
const NECESIDAD = {
  papel: ["sms-files", "minelaundry", "minerh", "minelobby", "minepresente", "mineevalua", "minemenu", "viaticos", "almacen-food", "rh-bot", "soporte-ti"],
  autorizar: ["minebienvenida", "sap-requisiciones", "almacen-food", "viaticos", "sap-compras", "sap-equipos", "soporte-ti"],
  ver: ["dashboard-rh", "dashboard-bonos", "dash-operacion", "dash-almacen", "dash-finanzas", "dash-hoteleria", "dash-gerencia", "dashboards-codigo", "sms-files"]
};
const F = { area: "RH", need: "papel" };
/* primero lo que cumple ambas respuestas, luego el área, luego la necesidad; el orden de PROYECTOS desempata */
const tresMejores = () => PROYECTOS.map((p, i) => ({ p, n: (p.areas.includes(F.area) ? 2 : 0) + (p.areas[0] === F.area ? .5 : 0) + (NECESIDAD[F.need].includes(p.id) ? 2.5 : 0) - i / 1000 })).sort((a, b) => b.n - a.n).slice(0, 3).map(x => x.p);
const opcion = (k, v, html) => `<button type="button" class="opc" data-buscar="${k}" data-v="${esc(v)}" aria-pressed="${F[k] === v}">${html}</button>`;
function pintaTres() {
  document.querySelectorAll("[data-buscar]").forEach(b => b.setAttribute("aria-pressed", F[b.dataset.buscar] === b.dataset.v));
  $("#tres3").innerHTML = tresMejores().map((p0, i) => { const p = loc(p0); return `<a class="pick" href="#/proyecto/${p.id}" style="--i:${i}"><span class="pick-n">0${i + 1}</span><span class="pick-arte">${arteDe(p)}</span><b>${esc(p.nombre)}</b><small>${esc(p.sub)}</small><span class="ir">${svg("arrow")}</span></a>`; }).join("");
}

/* ── tableros en vivo: usa las mismas demos del detalle, sin la barra de guía ── */
const PREV = { id: "dash-operacion" };
const areaTab = id => { const s = loc(byId[id]).nombre.replace(/^Dashboard de |\s?dashboard$/ig, ""); return s[0].toUpperCase() + s.slice(1); };
function pintaPrev() {
  const box = $("#prev"), d = DEMOS[PREV.id]; if (!box) return;
  const s = d.state(), draw = () => box.innerHTML = d.view(s); draw();
  box.onclick = e => { const b = e.target.closest("[data-a]"); if (!b) return; d.on(s, b.dataset.a, b.dataset.v); draw(); box.querySelector(`[data-v="${b.dataset.v}"]`)?.focus({ preventScroll: true }); };
  document.querySelectorAll("[data-prev]").forEach(b => b.setAttribute("aria-pressed", b.dataset.prev === PREV.id));
  $("#prevIr").href = "#/proyecto/" + PREV.id;
}

function homeHTML() {
  const t = T(), star = loc(PROYECTOS.find(p => p.estrella)), tabs = SECCIONES.dashboards.ids.filter(id => id.startsWith("dash-"));
  return `
  <section class="blk b-bosque" id="h-buscar"><div class="wrap">
    <div class="cab">${titulo(t.fT)}<p>${t.fS}</p></div>
    <div class="buscar">
      <div class="pregs">
        <div role="group" aria-labelledby="q1"><h3 id="q1"><i>01</i>${t.fQ1}</h3><div class="opcs o-area">${AREAS.map(a => opcion("area", a, `<b>${esc(AL(a))}</b>`)).join("")}</div></div>
        <div role="group" aria-labelledby="q2"><h3 id="q2"><i>02</i>${t.fQ2}</h3><div class="opcs o-need">${Object.keys(NECESIDAD).map(n => opcion("need", n, `<b>${t.needs[n][0]}</b><small>${t.needs[n][1]}</small>`)).join("")}</div></div>
      </div>
      <div class="caja"><div class="caja-cab"><h3>${t.fTop}</h3><span class="vivo">${t.fLive}</span></div><div class="tres3" id="tres3" aria-live="polite"></div><a class="btn" href="#/proyectos">${t.seeAll(PROYECTOS.length)} ${svg("arrow")}</a></div>
    </div>
  </div></section>

  <section class="blk b-crema" id="h-estrella"><div class="wrap estrella">
    <div class="est-txt">${titulo(t.sT)}<p class="nom">${esc(star.nombre)}</p><p>${esc(star.resumen)}</p>
      <div class="est-c">${star.cifras.map(c => `<div><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div>`).join("")}</div>
      <a class="btn" href="#/proyecto/${star.id}">${t.seeHow} ${svg("arrow")}</a></div>
    <figure class="comp-f rv"><div class="comp" id="comp"><div class="comp-a">${antesSVG(t.comp)}</div><div class="comp-b">${despuesSVG(t.comp)}</div><span class="et e1">${t.before}</span><span class="et e2">${t.after}</span><input type="range" min="0" max="100" value="50" aria-label="${t.sDrag}"><span class="asa" aria-hidden="true">${svg("back")}${svg("arrow")}</span></div><figcaption>${t.sCap}</figcaption></figure>
  </div></section>

  <section class="blk b-salvia" id="h-result"><div class="wrap">
    <div class="cab">${titulo(t.rT)}<p>${t.rS}</p></div>
    <div class="results">${["minelaundry", "minepresente", "minebienvenida", "sap-requisiciones"].map((id, i) => { const p = loc(byId[id]); return `<a class="res r${i} rv" style="--i:${i}" href="#/proyecto/${id}"><span class="res-arte">${arteDe(p)}</span>${cifra(p.cifras[0])}<span class="res-q">${esc(p.cifras[0][1])}</span><span class="res-pie"><b>${esc(p.nombre)}</b><span class="ir">${svg("arrow")}</span></span></a>`; }).join("")}</div>
  </div></section>

  <section class="blk b-musgo" id="h-tableros"><div class="wrap tableros">
    <div class="tab-txt">${titulo(t.dT)}<p>${t.dS}</p><div class="tabs" role="group" aria-label="${t.dTabs}">${tabs.map(id => `<button type="button" data-prev="${id}" aria-pressed="${id === PREV.id}">${arte(ARTE_DE[id])}${esc(areaTab(id))}</button>`).join("")}</div><a class="btn" id="prevIr" href="#/proyecto/${PREV.id}">${t.dOpen} ${svg("arrow")}</a></div>
    <div class="marco rv"><div class="marco-b" aria-hidden="true"><i></i><i></i><i></i></div><div class="demo-root" id="prev"></div></div>
  </div></section>

  <section class="blk b-crema" id="h-lema"><div class="wrap"><p class="tag-text" data-tag>${palabras(t.tagTitle)}</p>
    <h3 class="herr-t">${t.tools}</h3><ul class="herr-l">${perfilL().herramientas.map((h, i) => `<li class="rv" style="--i:${i}"><b>${esc(h[0])}</b><span>${esc(h[1])}</span></li>`).join("")}</ul></div></section>

  <section class="blk b-matcha final" id="h-contacto"><div class="wrap final-in"><div>${titulo(t.cT)}<p>${t.cS}</p>${contacto()}<p class="chico">${t.visa}</p></div><div class="final-arte" aria-hidden="true">${arte("evaluacion")}${arte("telefono")}${arte("mina")}</div></div></section>`;
}

/* ── comportamiento, después de pintar ── */
let quitarHero = null;
function montaInicio() {
  quitarHero?.(); quitarHero = null;
  if (!$("#comp")) return;
  pintaTres(); pintaPrev();

  const comp = $("#comp"), rango = comp.querySelector("input"), pon = v => comp.style.setProperty("--x", v + "%");
  let tocado = false;
  rango.oninput = () => { tocado = true; pon(rango.value); };
  pon(50);
  /* la primera vez que se ve, el comparador se mueve solo para mostrar que se puede arrastrar */
  if (!reduce && "IntersectionObserver" in window) new IntersectionObserver((en, o) => {
    if (!en[0].isIntersecting) return; o.disconnect();
    const t0 = performance.now(), paso = n => { const k = Math.min(1, (n - t0) / 2200); if (tocado || !comp.isConnected) return; const v = 50 + Math.sin(k * Math.PI * 2) * 32 * (1 - k * .35); rango.value = v; pon(v); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }, { threshold: .5 }).observe(comp);

  /* profundidad de la escena con el puntero: un solo cuadro por movimiento y se detiene al llegar */
  if (reduce || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  const hero = $("#hero"), capas = [...hero.querySelectorAll("[data-prof]")]; let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
  const anda = () => { cx += (x - cx) * .08; cy += (y - cy) * .08; capas.forEach(c => c.style.translate = `${(cx * c.dataset.prof).toFixed(1)}px ${(cy * c.dataset.prof).toFixed(1)}px`); raf = Math.abs(x - cx) + Math.abs(y - cy) > .002 ? requestAnimationFrame(anda) : 0; };
  const mueve = e => { x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; raf ||= requestAnimationFrame(anda); };
  hero.addEventListener("pointermove", mueve);
  quitarHero = () => { hero.removeEventListener("pointermove", mueve); cancelAnimationFrame(raf); };
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-buscar]"), p = e.target.closest("[data-prev]");
  if (b) { F[b.dataset.buscar] = b.dataset.v; pintaTres(); }
  else if (p) { PREV.id = p.dataset.prev; pintaPrev(); }
});
