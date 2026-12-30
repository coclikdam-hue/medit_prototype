/* Estructura de la aplicación: enrutador por hash, barra lateral, barra superior,
   búsqueda global y landing pública. Las pantallas internas están en pantallas.js. */
(function () {
  const { icon, esc, num, pill } = UI;
  const raiz = document.getElementById('raiz');

  const NAV = [
    { sec: 'Ecosistema' },
    { id: 'resumen', t: 'Resumen', i: 'home' },
    { id: 'ecosistema', t: 'Ecosistema en vivo', i: 'link' },
    { id: 'universidades', t: 'Universidades', i: 'bank' },
    { id: 'catalogo', t: 'Catálogo de módulos', i: 'grid' },
    { sec: 'Configuración' },
    { id: 'ia', t: 'Proveedores de IA', i: 'cpu' },
    { id: 'roles', t: 'Roles y privilegios', i: 'users' },
    { id: 'datos', t: 'Datos e infraestructura', i: 'db' },
    { id: 'integraciones', t: 'Integraciones', i: 'plug' },
    { sec: 'Gobierno' },
    { id: 'seguridad', t: 'Seguridad', i: 'shield' },
    { id: 'auditoria', t: 'Auditoría', i: 'clipboard' }
  ];
  // Qué entrada del menú se ilumina para cada pantalla.
  const PADRE = { universidad: 'universidades', modulos: 'universidades', modelo: 'universidades', registro: 'universidades' };

  function ruta() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!h || h === 'inicio') return { nombre: 'inicio' };
    const m = h.match(/^(universidad|modulos|modelo|datos|ia)-(.+)$/);
    if (m) return { nombre: m[1], param: m[2] };
    return { nombre: h };
  }

  function shell(activa) {
    const meta = Api.meta(), u = meta.usuarioActual;
    const pendientes = Api.instituciones().reduce((a, i) => a + i.pendientes.length, 0);
    return `
<div class="app" id="app">
  <aside class="side" aria-label="Menú principal">
    <a class="marca" href="#inicio" aria-label="MEDIT, ir al inicio" style="text-decoration:none"><img src="assets/img/logo-medit-marca.png" alt=""><div><b>MEDIT</b><span>Centro de Control</span></div></a>
    <nav>${NAV.map(n => n.sec ? `<div class="sec-t">${n.sec}</div>` : `<a href="#${n.id}" class="${n.id === activa ? 'on' : ''}">${icon(n.i)}<span>${n.t}</span></a>`).join('')}</nav>
    <div class="pie"><b>Ecosistema conectado</b><div class="fila" style="gap:8px;margin:6px 0 10px"><span class="dot"></span><span>Servicios de plataforma operativos</span></div><span style="color:#7f97c8">${esc(meta.version)}</span></div>
  </aside>
  <div>
    <header class="top">
      <button class="ib menu-movil" id="abrir-menu" aria-label="Abrir menú">${icon('menu')}</button>
      <div class="buscar">${icon('search')}<input id="q" type="search" placeholder="Buscar en el ecosistema…" autocomplete="off" aria-label="Buscar en el ecosistema"><kbd>Ctrl K</kbd><div class="resultados oculto" id="res"></div></div>
      <div class="acciones">
        <span class="ilustrativo" title="Las cifras de este prototipo son ilustrativas">${icon('info')}<span class="txt">Datos ilustrativos</span></span>
        <div style="position:relative"><button class="ib" id="campana" aria-label="Notificaciones">${icon('bell')}${pendientes ? '<span class="badge"></span>' : ''}</button></div>
        <div style="position:relative"><button class="usuario" id="usuario" aria-haspopup="true"><span class="avatar">${esc(u.iniciales)}</span><div><b>${esc(u.nombre)}</b><span>${esc(u.rol)}</span></div>${icon('down')}</button></div>
      </div>
    </header>
    <main class="vista" id="vista" tabindex="-1"></main>
  </div>
</div>`;
  }

  function render() {
    const r = ruta();
    document.body.classList.toggle('landing', r.nombre === 'inicio');
    if (r.nombre === 'inicio') { document.title = 'MEDIT Centro de Control'; raiz.innerHTML = landing(); montarLanding(); window.scrollTo(0, 0); return; }
    const p = Pantallas[r.nombre] || Pantallas.resumen;
    const activa = PADRE[r.nombre] || r.nombre;
    if (!document.getElementById('app')) { raiz.innerHTML = shell(activa); montarShell(); }
    else document.querySelectorAll('.side nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + activa));
    document.getElementById('app').classList.remove('abierto');
    // Se reemplaza el contenedor para que los eventos de la pantalla anterior no se acumulen.
    const viejo = document.getElementById('vista'), v = viejo.cloneNode(false);
    viejo.replaceWith(v);
    v.innerHTML = p.render(r.param);
    if (p.montar) p.montar(v, r.param);
    document.title = (p.titulo ? (typeof p.titulo === 'function' ? p.titulo(r.param) : p.titulo) + ' · ' : '') + 'MEDIT Centro de Control';
    window.scrollTo(0, 0);
  }
  // Cuando otro sitio del ecosistema registra algo, la pantalla abierta se pone al día sin perder el lugar ni los filtros.
  function refrescar(que) {
    if (que.includes('medit') || que.includes('todo')) Api.recargar();
    if (!['resumen', 'ecosistema', 'universidad', 'auditoria'].includes(ruta().nombre) || document.querySelector('.velo')) return;
    const y = window.scrollY, activo = document.activeElement && document.activeElement.id, filtros = [...document.querySelectorAll('#vista [id^="a-"]')].filter(x => 'value' in x && x.tagName !== 'BUTTON').map(x => [x.id, x.value]);
    render();
    filtros.forEach(([id, valor]) => { const x = document.getElementById(id); if (x) x.value = valor; });
    if (filtros.length) document.getElementById(filtros[0][0]).dispatchEvent(new Event('input'));
    if (activo && document.getElementById(activo)) document.getElementById(activo).focus({ preventScroll: true });
    window.scrollTo(0, y);
  }
  Ecosistema.alCambiar(refrescar);
  window.App = { render, rehacerShell() { const a = document.getElementById('app'); if (a) a.remove(); render(); } };

  function montarShell() {
    const app = document.getElementById('app');
    document.getElementById('abrir-menu').onclick = () => app.classList.toggle('abierto');
    app.addEventListener('click', e => { if (app.classList.contains('abierto') && !e.target.closest('.side') && !e.target.closest('#abrir-menu')) app.classList.remove('abierto'); });

    // Búsqueda global
    const q = document.getElementById('q'), res = document.getElementById('res');
    const indice = () => [
      ...Api.instituciones().map(i => ({ t: i.nombre, s: i.codigo + ' · ' + i.estado, h: 'universidad-' + i.id, i: 'bank' })),
      ...Api.modulos().map(m => ({ t: m.nombre, s: 'Módulo de negocio · ' + m.subtitulo, h: 'catalogo', i: m.icono })),
      ...Api.servicios().map(s => ({ t: s.nombre, s: 'Servicio de plataforma', h: 'catalogo', i: s.icono })),
      ...NAV.filter(n => n.id).map(n => ({ t: n.t, s: 'Pantalla', h: n.id, i: n.i })),
      { t: 'Registrar universidad', s: 'Asistente de 7 pasos', h: 'registro', i: 'plus' }
    ];
    let sel = 0;
    const pintar = () => {
      const t = q.value.trim().toLowerCase();
      if (!t) { res.classList.add('oculto'); return; }
      const r = indice().filter(x => (x.t + ' ' + x.s).toLowerCase().includes(t)).slice(0, 8);
      sel = Math.min(sel, Math.max(r.length - 1, 0));
      res.innerHTML = r.length ? r.map((x, k) => `<a href="#${x.h}" class="${k === sel ? 'sel' : ''}"><span class="tile sm">${icon(x.i)}</span><span><b style="display:block;font-size:14px">${esc(x.t)}</b><span class="muted small">${esc(x.s)}</span></span></a>`).join('') : '<p class="muted small" style="padding:12px">Sin resultados para «' + esc(q.value) + '»</p>';
      res.classList.remove('oculto');
    };
    q.addEventListener('input', () => { sel = 0; pintar(); });
    q.addEventListener('keydown', e => {
      const items = res.querySelectorAll('a');
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, items.length - 1); pintar(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); pintar(); e.preventDefault(); }
      if (e.key === 'Enter' && items[sel]) { location.hash = items[sel].getAttribute('href'); q.value = ''; pintar(); q.blur(); }
      if (e.key === 'Escape') { q.value = ''; pintar(); q.blur(); }
    });
    res.addEventListener('click', () => { q.value = ''; setTimeout(pintar); });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); } });
    document.addEventListener('click', e => { if (!e.target.closest('.buscar')) res.classList.add('oculto'); if (!e.target.closest('.menu') && !e.target.closest('#usuario') && !e.target.closest('#campana')) document.querySelectorAll('.menu').forEach(m => m.remove()); });

    // Menús desplegables
    const desplegar = (boton, html) => {
      const ya = boton.parentElement.querySelector('.menu'); document.querySelectorAll('.menu').forEach(m => m.remove());
      if (ya) return;
      const m = document.createElement('div'); m.className = 'menu'; m.innerHTML = html; boton.parentElement.appendChild(m); return m;
    };
    document.getElementById('campana').onclick = e => {
      const p = Api.instituciones().flatMap(i => i.pendientes.map(x => ({ ...x, inst: i })));
      desplegar(e.currentTarget, '<div style="padding:8px 12px"><b>Pendientes del ecosistema</b></div>' + (p.length ? p.map(x => `<a href="#universidad-${x.inst.id}">${icon('alert')}<span><b style="display:block;font-size:13.5px">${esc(x.titulo)}</b><span class="muted small">${esc(x.inst.sigla)} · prioridad ${esc(x.prioridad.toLowerCase())}</span></span></a>`).join('') : '<p class="muted small" style="padding:8px 12px">Todo al día.</p>'));
    };
    document.getElementById('usuario').onclick = e => {
      const m = desplegar(e.currentTarget, `<a href="#roles">${icon('users')}Mis privilegios</a><a href="#inicio">${icon('globe')}Ver sitio público</a><button data-a="tema">${icon(document.documentElement.classList.contains('oscuro') ? 'sun' : 'moon')}${document.documentElement.classList.contains('oscuro') ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}</button><button data-a="reset">${icon('refresh')}Restablecer datos de demostración</button><a href="#inicio">${icon('logout')}Cerrar sesión</a>`);
      if (m) m.querySelector('[data-a=tema]').onclick = () => {
        const osc = document.documentElement.classList.toggle('oscuro');
        try { localStorage.setItem('medit-tema', osc ? 'oscuro' : 'claro'); } catch (e) {}
        m.remove(); UI.toast(osc ? 'Modo oscuro activado' : 'Modo claro activado');
      };
      if (m) m.querySelector('[data-a=reset]').onclick = () => UI.confirmar('¿Restablecer los datos de demostración?', 'Se borran los cambios hechos en este navegador y vuelven los datos originales del prototipo.', () => { Api.restablecer(); App.rehacerShell(); UI.toast('Datos de demostración restablecidos'); }, { boton: 'Restablecer', icono: 'refresh' });
    };
  }

  /* ---------------- LANDING ---------------- */
  function landing() {
    const S = Api.servicios(), M = Api.modulos(), I = Api.instituciones();
    // Posiciones (en %) de los nodos del diagrama del ecosistema.
    const nodos = [
      { x: 2, y: 6, t: 'CMA 3.0', s: 'Primer módulo de negocio', i: 'cap', tono: 'blue', negocio: true },
      { x: 0, y: 30, t: 'EPC', s: 'Registros verificables', i: 'link', tono: 'teal' },
      { x: 2, y: 54, t: 'Seguridad', s: 'Identidad y passkeys', i: 'shield', tono: 'blue' },
      { x: 67, y: 2, t: 'Orquestador de IA', s: 'Multi-proveedor', i: 'cpu', tono: 'violet' },
      { x: 69, y: 22, t: 'Analítica', s: 'Dato único', i: 'chart', tono: 'green' },
      { x: 69, y: 42, t: 'Notificaciones', s: 'Multicanal', i: 'bell', tono: 'amber' },
      { x: 67, y: 62, t: 'Integraciones', s: 'Sistemas existentes', i: 'plug', tono: 'green' }
    ];
    const cx = 50, cy = 46;
    return `
<header class="l-nav"><div class="in">
  <a href="#inicio"><img class="solo-claro" src="assets/img/logo-medit-h.png" alt="MEDIT"><img class="solo-oscuro" src="assets/img/logo-medit-h-blanco.png" alt="MEDIT"></a>
  <nav aria-label="Secciones"><a href="#inicio" data-ir="capacidades">Capacidades</a><a href="#inicio" data-ir="arquitectura">Arquitectura</a><a href="#inicio" data-ir="seguridad-l">Seguridad</a><a href="#inicio" data-ir="autonomia">Universidades</a></nav>
  <div class="der"><a class="btn" href="#resumen">${icon('users')}Acceder</a><a class="btn pri" href="#resumen">Ingresar al ecosistema ${icon('arrow')}</a></div>
</div></header>

<main>
<section class="contenedor hero">
  <div>
    <span class="eti">${icon('layers')}Ecosistema educativo inteligente</span>
    <h1>La educación transmoderna, <em>conectada y en evolución.</em></h1>
    <p class="lead">MEDIT integra el Campo Multidimensional de Aprendizaje, los procesos institucionales, la analítica y la inteligencia artificial en un solo ecosistema, para universidades más autónomas, seguras y conectadas.</p>
    <div class="fila wrap"><a class="btn pri" href="#resumen" style="min-height:50px;padding:0 24px">Ingresar al Centro de Control ${icon('arrow')}</a><a class="btn" href="#inicio" data-ir="capacidades" style="min-height:50px;padding:0 24px">Conocer capacidades</a></div>
  </div>
  <div class="eco" aria-label="Diagrama del ecosistema MEDIT">
    <svg class="lineas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${nodos.map(n => { const nx = n.x + (n.x < 50 ? 31 : 0), ny = n.y + 6; return `<path d="M${cx} ${cy} C ${(cx + nx) / 2} ${cy}, ${(cx + nx) / 2} ${ny}, ${nx} ${ny}" fill="none" stroke="#3b8cff" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-dasharray="${n.negocio ? '0' : '4 4'}" opacity=".65"/>`; }).join('')}
      <ellipse cx="50" cy="90" rx="44" ry="7" fill="none" stroke="#3b8cff" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" opacity=".5"/>
    </svg>
    <div class="hubw"><div class="hub"><div><img class="solo-claro" src="assets/img/logo-medit-v.png" alt="MEDIT"><img class="solo-oscuro" src="assets/img/logo-medit-v-blanco.png" alt="MEDIT"><small>Ecosistema Digital Inteligente para la Educación Transmoderna</small></div></div></div>
    ${nodos.map(n => `<div class="n ${n.negocio ? 'negocio' : ''}" style="left:${n.x}%;top:${n.y}%"><span class="tile sm ${n.tono}">${icon(n.i)}</span><div><b>${n.t}</b><span>${n.s}</span></div></div>`).join('')}
    ${I.slice(0, 3).map((u, k) => `<div class="n" style="left:${[8, 36, 64][k]}%;top:${[84, 88, 84][k]}%;width:28%;justify-content:center;animation-delay:${k}s">${UI.escudo(u, '')}<b style="font-size:12.5px">${esc(u.sigla)}</b></div>`).join('')}
  </div>
</section>

<section class="contenedor">
  <div class="cifras">
    <div>${icon('bank')}<b>${I.length}</b><span>Instituciones en la demo</span></div>
    <div>${icon('layers')}<b>${S.length}</b><span>Servicios de plataforma incluidos</span></div>
    <div>${icon('grid')}<b>${M.length}</b><span>Módulos de negocio en el catálogo</span></div>
    <div>${icon('key')}<b>KEK</b><span>Una llave propia por institución, en HSM</span></div>
  </div>
  <p class="nota-il">Cifras ilustrativas de la demostración. Se reemplazan por los datos reales del ecosistema.</p>
</section>

<section class="contenedor seccion" id="capacidades">
  <h2 class="tit">Una plataforma común, módulos que se activan</h2>
  <p class="sub">Los servicios de plataforma vienen incluidos para todas las instituciones. Los módulos de negocio se activan por institución y se apoyan en ellos.</p>
  <h3 style="margin-bottom:12px">Servicios de plataforma · incluidos</h3>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">
    ${S.map(s => `<div class="card cap"><span class="tile ${s.tono}">${icon(s.icono)}</span><b>${esc(s.corto)}</b><span>${esc(s.descripcion)}</span>${pill('Incluido', 'azul')}</div>`).join('')}
  </div>
  <h3 style="margin:26px 0 12px">Módulos de negocio · se activan por institución</h3>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(160px,1fr))">
    ${M.map(m => `<div class="card cap" ${m.id === 'cma3' ? 'style="border:1.5px solid var(--azul)"' : ''}><span class="tile ${m.tono}">${icon(m.icono)}</span><b>${esc(m.nombre)}</b><span>${esc(m.descripcion)}</span>${pill(m.id === 'cma3' ? 'Primer módulo' : m.estadoCatalogo)}</div>`).join('')}
  </div>
</section>

<section class="contenedor seccion" id="arquitectura">
  <h2 class="tit">Un motor, un Centro de Control y datos de cada universidad</h2>
  <p class="sub">Arquitectura modular agnóstica de proveedores: cada universidad elige su nube, su base de datos, su HSM y sus proveedores de IA.</p>
  <div class="arq">
    <div class="card capa-l"><span class="tile blue">${icon('settings')}</span><h3>Centro de Control</h3><p class="muted">Registra instituciones, activa módulos, gestiona roles y privilegios, proveedores y credenciales de IA, y aprovisiona las bases de datos de cada institución.</p></div>
    <div class="card capa-l"><span class="tile violet">${icon('layers')}</span><h3>Motor del ecosistema</h3><p class="muted">Monolito modular con plataforma común y módulos de negocio con límites estrictos. CMA 3.0 es el primero; los demás entran como terceros integrados y luego como módulos propios.</p></div>
    <div class="card capa-l"><span class="tile green">${icon('db')}</span><h3>Datos por institución</h3><p class="muted">Silo, Bridge o Pool según el tamaño y la residencia legal. Cada institución tiene su propia llave de cifrado y su respaldo.</p></div>
  </div>
</section>

<section class="contenedor seccion" id="seguridad-l">
  <h2 class="tit">Seguridad pensada para la próxima década</h2>
  <p class="sub">Controles que se configuran por institución y quedan registrados en auditoría.</p>
  <div class="grid g4">
    <div class="card cap"><span class="tile blue">${icon('finger')}</span><b>Passkeys</b><span>Obligatorias para roles privilegiados, aprobadores y el Centro de Control.</span></div>
    <div class="card cap"><span class="tile violet">${icon('lock')}</span><b>Cifrado de origen a destino</b><span>TLS 1.3 híbrido post-cuántico hacia afuera, mTLS entre servicios y JWE para los mensajes sensibles.</span></div>
    <div class="card cap"><span class="tile amber">${icon('key')}</span><b>Datos sensibles cifrados por campo</b><span>Documentos, salud, notas disciplinarias y datos financieros se cifran con la llave propia de cada universidad, guardada en un HSM.</span></div>
    <div class="card cap"><span class="tile teal">${icon('link')}</span><b>Registros verificables</b><span>Hashes, firmas y sellado de tiempo para que actas y credenciales se puedan verificar.</span></div>
  </div>
</section>

<section class="contenedor seccion" id="autonomia">
  <div class="card autonomia">
    <div><h2 class="tit" style="font-size:clamp(24px,2.6vw,32px)">Cada universidad conserva su autonomía.</h2><p class="muted" style="margin-top:12px;font-size:16px">El ecosistema comparte capacidades y conocimiento, mientras la información académica y administrativa permanece bajo el gobierno de cada institución, cifrada con su propia llave.</p>
    <ul class="checks" style="margin-top:16px"><li>${icon('checkc')}Datos aislados por institución</li><li>${icon('checkc')}Permisos administrados localmente</li><li>${icon('checkc')}Actividad registrada en auditoría</li></ul></div>
    <img src="assets/img/banner-autonomia.png" alt="Tres universidades conectadas a MEDIT, cada una con su candado">
  </div>
</section>
</main>

<section class="cta"><div class="in"><h2>Construyamos la evolución digital de la educación.</h2><a class="btn blanco" href="#resumen">Acceder a MEDIT ${icon('arrow')}</a><a class="btn borde" href="#registro">${icon('plus')}Registrar una institución</a></div></section>
<footer class="l-pie"><div class="in"><a href="#inicio"><img src="assets/img/logo-medit-h-blanco.png" alt="MEDIT, ir al inicio"></a><span>Ecosistema Digital Inteligente para la Educación Transmoderna · Prototipo navegable, datos ilustrativos.</span></div></footer>`;
  }
  function montarLanding() {
    document.querySelectorAll('[data-ir]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.ir); if (t) t.scrollIntoView({ behavior: 'smooth' }); }));
  }

  window.addEventListener('hashchange', render);
  render();
})();
