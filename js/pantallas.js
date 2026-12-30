/* Pantallas del Centro de Control (parte 1): resumen, universidades, detalle,
   configuración de módulos, modelo educativo y catálogo. */
window.Pantallas = {};
(function () {
  const { icon, esc, num, pill, kpi, escudo, modal, confirmar, toast } = UI;
  const P = window.Pantallas;

  // ---------- Ayudas compartidas ----------
  const migas = (...m) => '<div class="migas">' + m.map((x, k) => k < m.length - 1 ? `<a href="#${x[1]}">${esc(x[0])}</a><span>/</span>` : `<span>${esc(x[0])}</span>`).join('') + '</div>';
  const activos = inst => Object.entries(inst.modulos).filter(([, v]) => v.activo);
  const integrOk = inst => inst.integraciones.filter(x => x.estado === 'Operativa').length;
  const pieVista = () => `<div class="pie-vista"><span class="fila" style="gap:6px">${icon('refresh')}Última sincronización ${esc(Api.meta().ultimaSincronizacion)}</span><span>Entorno de ${esc(Api.meta().entorno.toLowerCase())} · cifras ilustrativas</span></div>`;
  const selectorInst = (id, actual, todas) => `<select id="${id}" class="control" style="width:auto;min-width:240px" aria-label="Institución">${todas ? `<option value="">Todas las instituciones</option>` : ''}${Api.instituciones().map(i => `<option value="${esc(i.id)}" ${i.id === actual ? 'selected' : ''}>${esc(i.nombre)}</option>`).join('')}</select>`;
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  const elemento = (id) => Api.modulo(id) || Api.servicio(id);
  Object.assign(P, { _ayudas: { migas, activos, integrOk, pieVista, selectorInst } });

  // =============================== RESUMEN ===============================
  P.resumen = {
    titulo: 'Resumen',
    render() {
      const I = Api.instituciones(), S = Api.servicios(), ser = Api.series();
      const act = I.filter(i => i.estado === 'Activa').length;
      const mods = I.reduce((a, i) => a + activos(i).length, 0);
      const pend = I.flatMap(i => i.pendientes.map(p => ({ ...p, inst: i })));
      const altas = pend.filter(p => p.prioridad === 'Alta');
      return `
${migas(['Ecosistema', 'resumen'], ['Resumen'])}
<div class="cabecera"><div><h1>Buenos días, ${esc(Api.meta().usuarioActual.nombre.split(' ')[0])}</h1><p>Así está el ecosistema MEDIT hoy.</p></div><a class="btn pri" href="#registro">${icon('plus')}Registrar universidad</a></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Instituciones activas', valor: act + ' de ' + I.length, tono: 'blue', icono: 'bank', pill: pill('Operativas', 'verde'), serie: [3, 3, 4, 4, 4, 5, act] })}
  ${kpi({ titulo: 'Módulos de negocio activos', valor: mods, tono: 'violet', icono: 'grid', pill: pill('En crecimiento', 'azul'), serie: [8, 9, 11, 12, 14, 15, mods] })}
  ${kpi({ titulo: 'Servicios de plataforma', valor: S.filter(s => s.estado === 'Operativo').length + ' / ' + S.length, tono: 'green', icono: 'layers', pill: pill('Operativos', 'verde'), serie: [99.9, 99.95, 99.9, 99.97, 99.96, 99.98, 99.98] })}
  ${kpi({ titulo: 'Tareas pendientes', valor: pend.length, tono: 'amber', icono: 'alert', pill: pill(altas.length + ' de prioridad alta', 'ambar'), serie: [7, 6, 6, 5, 6, 5, pend.length] })}
</div>
${altas.length ? `<div class="aviso" style="margin-top:16px">${icon('shield')}<div>${altas.length} tareas de prioridad alta en ${new Set(altas.map(a => a.inst.id)).size} instituciones<p>${altas.map(a => esc(a.inst.sigla + ': ' + a.titulo.toLowerCase())).join(' · ')}</p></div><a class="link" href="#universidades">Revisar ${icon('arrow')}</a></div>` : ''}
<div class="lado" style="margin-top:16px">
  <div class="pila">
    <div class="card">
      <div class="card-h"><div><h2>Actividad del ecosistema</h2><p>Eventos procesados por día, en miles · últimos 14 días</p></div><div class="seg" id="serie-sel"><button class="on" data-s="eventosDiarios">Eventos</button><button data-s="tokensDiarios">Tokens de IA</button></div></div>
      <svg class="chart" id="graf" role="img" aria-label="Gráfica de actividad"></svg>
      <div class="leyenda"><span id="graf-ley"></span></div>
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Instituciones</h2><p>Estado y adopción de módulos de negocio</p></div><a class="link" href="#universidades">Ver todas ${icon('arrow')}</a></div>
      <div class="lista">${I.map(i => `<a href="#universidad-${esc(i.id)}" style="color:inherit;text-decoration:none">${escudo(i)}<div class="tx"><b>${esc(i.nombre)}</b><span>${esc(i.codigo)} · ${esc(i.datos.nivel)} · ${activos(i).length} módulos de negocio</span></div>${pill(i.estado)}</a>`).join('')}</div>
    </div>
  </div>
  <div class="pila">
    <div class="card">
      <div class="card-h"><div><h2>Servicios de plataforma</h2><p>Incluidos para todas las instituciones</p></div></div>
      <div class="lista">${S.map(s => `<div><span class="tile sm ${s.tono}">${icon(s.icono)}</span><div class="tx"><b>${esc(s.corto)}</b><span>Disponibilidad ${String(s.salud).replace('.', ',')} %</span></div>${pill(s.estado)}</div>`).join('')}</div>
    </div>
    <div class="card">
      <div class="card-h"><h2>Actividad reciente</h2><a class="link" href="#auditoria">Auditoría ${icon('arrow')}</a></div>
      <div class="lista">${Api.auditoria().slice(0, 5).map(a => `<div><span class="tile sm slate">${icon('activity')}</span><div class="tx"><b style="font-weight:500">${esc(a.accion)}</b><span>${esc(a.fecha)} · ${esc((Api.institucion(a.institucion) || {}).sigla || 'Ecosistema')}</span></div></div>`).join('')}</div>
    </div>
  </div>
</div>
${pieVista()}`;
    },
    montar(v) {
      const svg = v.querySelector('#graf');
      let serie = 'eventosDiarios';
      const ro = new ResizeObserver(() => dibujar());
      const dibujar = () => {
        if (!svg.isConnected) { ro.disconnect(); return; }
        const d = Api.series()[serie], w = svg.clientWidth || 600, h = 160, pad = 26;
        const max = Math.max(...d) * 1.1, x = k => pad + k * (w - pad * 2) / (d.length - 1), y = val => h - 22 - val / max * (h - 40);
        const linea = d.map((val, k) => (k ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(val).toFixed(1)).join(' ');
        const color = serie === 'eventosDiarios' ? '#1463f3' : '#6d4fd8';
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        svg.innerHTML = [0.25, 0.5, 0.75, 1].map(f => `<line x1="${pad}" x2="${w - pad}" y1="${y(max * f / 1.1)}" y2="${y(max * f / 1.1)}" stroke="currentColor" opacity=".08"/>`).join('') +
          `<path d="${linea} L${x(d.length - 1)} ${h - 22} L${x(0)} ${h - 22}Z" fill="${color}" opacity=".1"/><path d="${linea}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>` +
          `<circle cx="${x(d.length - 1)}" cy="${y(d[d.length - 1])}" r="5" fill="${color}"/><text x="${x(d.length - 1) - 8}" y="${y(d[d.length - 1]) - 12}" text-anchor="end" font-size="13" font-weight="700" fill="${color}">${String(d[d.length - 1]).replace('.', ',')}${serie === 'eventosDiarios' ? ' mil' : ' M'}</text>` +
          `<text x="${pad}" y="${h - 4}" font-size="12" fill="currentColor" opacity=".55">Hace 14 días</text><text x="${w - pad}" y="${h - 4}" font-size="12" text-anchor="end" fill="currentColor" opacity=".55">Hoy</text>`;
        v.querySelector('#graf-ley').textContent = serie === 'eventosDiarios' ? 'Eventos de todos los módulos, en miles por día.' : 'Tokens consumidos por el Orquestador de IA, en millones por día.';
      };
      v.querySelector('#serie-sel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; serie = b.dataset.s; v.querySelectorAll('#serie-sel button').forEach(x => x.classList.toggle('on', x === b)); dibujar(); });
      ro.observe(svg);
    }
  };

  // ============================ UNIVERSIDADES ============================
  P.universidades = {
    titulo: 'Universidades',
    render() {
      const I = Api.instituciones(), M = Api.modulos();
      const totalInt = I.reduce((a, i) => a + i.integraciones.length, 0), okInt = I.reduce((a, i) => a + integrOk(i), 0);
      const config = I.filter(i => i.estado === 'En configuración' || i.pendientes.some(p => p.prioridad === 'Alta'));
      return `
${migas(['Ecosistema', 'resumen'], ['Universidades'])}
<div class="cabecera"><div><h1>Universidades</h1><p>Administra las instituciones y las capacidades activas del ecosistema.</p></div><a class="btn pri" href="#registro">${icon('plus')}Registrar universidad</a></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Universidades activas', valor: I.filter(i => i.estado === 'Activa').length, tono: 'blue', icono: 'bank', pill: pill('Operativas', 'verde'), serie: [2, 3, 3, 4, 4, 4, 4] })}
  ${kpi({ titulo: 'Módulos de negocio activos', valor: I.reduce((a, i) => a + activos(i).length, 0), tono: 'violet', icono: 'grid', pill: pill('En crecimiento', 'azul'), serie: [5, 7, 9, 12, 14, 16, 18] })}
  ${kpi({ titulo: 'Integraciones saludables', valor: okInt + ' / ' + totalInt, tono: 'green', icono: 'link', pill: pill('Estables', 'verde'), serie: [8, 9, 9, 10, 10, 11, okInt] })}
  ${kpi({ titulo: 'Requieren atención', valor: config.length, tono: 'amber', icono: 'shield', pill: pill('Por revisar', 'ambar'), serie: [4, 4, 3, 4, 3, 3, config.length] })}
</div>
${config.length ? `<div class="aviso" style="margin-top:16px">${icon('shield')}<span>${config.length} universidades requieren completar su configuración de seguridad, datos o IA</span><a class="link" href="#seguridad">Revisar ${icon('arrow')}</a></div>` : ''}
<div class="lado" style="margin-top:16px">
  <div class="card">
    <div class="card-h"><div><h2>Instituciones conectadas <span class="pill sin azul" style="margin-left:6px">${I.length}</span></h2><p>Gestiona el acceso y las capacidades de cada institución.</p></div></div>
    <div class="fila wrap" style="margin-bottom:12px">
      <div class="buscar" style="max-width:none;flex:2 1 220px">${icon('search')}<input id="f-q" type="search" placeholder="Buscar universidad, código o dominio…" style="padding-right:12px" aria-label="Buscar universidad"></div>
      <select id="f-estado" class="control" style="flex:1 1 160px;width:auto" aria-label="Estado"><option value="">Todos los estados</option><option>Activa</option><option>En configuración</option><option>Suspendida</option></select>
      <select id="f-nivel" class="control" style="flex:1 1 140px;width:auto" aria-label="Nivel de datos"><option value="">Silo, Bridge y Pool</option><option>Silo</option><option>Bridge</option><option>Pool</option></select>
    </div>
    <div id="tabla"></div>
  </div>
  <div class="card">
    <div class="card-h"><div><h2>Adopción de módulos</h2><p>Módulos de negocio activos por institución</p></div></div>
    <div class="lista">${M.map(m => { const n = I.filter(i => i.modulos[m.id] && i.modulos[m.id].activo).length; return `<div><span class="tile sm ${m.tono}">${icon(m.icono)}</span><div class="tx"><b>${esc(m.nombre)}</b><span>${n} de ${I.length} instituciones</span></div>${pill(m.estadoCatalogo === 'Disponible' ? (n ? 'En uso' : 'Disponible') : m.estadoCatalogo, m.estadoCatalogo === 'Disponible' ? (n ? 'verde' : 'azul') : null)}</div>`; }).join('')}</div>
    <div class="aviso info" style="margin-top:12px;font-weight:500">${icon('layers')}<span class="small">Los 7 servicios de plataforma (seguridad, auditoría, integraciones, notificaciones, IA, EPC y analítica) están incluidos para todas.</span></div>
    <a class="link" href="#catalogo" style="margin-top:14px">Ver catálogo de módulos ${icon('arrow')}</a>
  </div>
</div>
${pieVista()}`;
    },
    montar(v) {
      let pagina = 1; const porPagina = 5;
      const pintar = () => {
        const q = v.querySelector('#f-q').value.trim().toLowerCase(), est = v.querySelector('#f-estado').value, niv = v.querySelector('#f-nivel').value;
        const lista = Api.instituciones().filter(i => (!q || (i.nombre + i.codigo + i.dominio + i.ciudad).toLowerCase().includes(q)) && (!est || i.estado === est) && (!niv || i.datos.nivel === niv));
        const paginas = Math.max(1, Math.ceil(lista.length / porPagina)); pagina = Math.min(pagina, paginas);
        const vis = lista.slice((pagina - 1) * porPagina, pagina * porPagina);
        v.querySelector('#tabla').innerHTML = `<table class="stack"><thead><tr><th>Universidad</th><th>Código</th><th>Estado</th><th>Capacidades</th><th>Última actividad</th><th></th></tr></thead><tbody>
          ${vis.map(i => `<tr class="click" data-id="${esc(i.id)}"><td class="primera"><div class="inst">${escudo(i)}<span>${esc(i.nombre)}<br><span class="muted small" style="font-weight:400">${esc(i.ciudad)} · ${esc(i.tipo)}</span></span></div></td><td style="white-space:nowrap">${esc(i.codigo)}</td><td>${pill(i.estado)}</td><td>${plural(activos(i).length, 'módulo', 'módulos')}<br><span class="muted small">${plural(i.integraciones.length, 'integración', 'integraciones')} · ${esc(i.datos.nivel)}</span></td><td>${esc(i.actividad)}</td><td><button class="btn mini icono" data-menu="${esc(i.id)}" aria-label="Acciones">${icon('more')}</button></td></tr>`).join('') || `<tr><td colspan="6" class="muted" style="text-align:center;padding:30px">No hay universidades con esos filtros.</td></tr>`}
        </tbody></table>
        <div class="fila entre wrap" style="margin-top:14px"><span class="muted small">Mostrando ${vis.length} de ${lista.length} universidades</span><div class="fila" style="gap:6px"><button class="btn mini icono" data-p="-1" ${pagina === 1 ? 'disabled' : ''} aria-label="Anterior">${icon('left')}</button>${Array.from({ length: paginas }, (_, k) => `<button class="btn mini ${k + 1 === pagina ? 'pri' : ''}" data-ir="${k + 1}">${k + 1}</button>`).join('')}<button class="btn mini icono" data-p="1" ${pagina === paginas ? 'disabled' : ''} aria-label="Siguiente">${icon('right')}</button></div></div>`;
      };
      ['#f-q', '#f-estado', '#f-nivel'].forEach(s => v.querySelector(s).addEventListener('input', () => { pagina = 1; pintar(); }));
      v.querySelector('#tabla').addEventListener('click', e => {
        const m = e.target.closest('[data-menu]');
        if (m) { e.stopPropagation(); menuInst(m, Api.institucion(m.dataset.menu)); return; }
        const p = e.target.closest('[data-p]'); if (p) { pagina += +p.dataset.p; return pintar(); }
        const ir = e.target.closest('[data-ir]'); if (ir) { pagina = +ir.dataset.ir; return pintar(); }
        const tr = e.target.closest('tr[data-id]'); if (tr) location.hash = 'universidad-' + tr.dataset.id;
      });
      pintar();
    }
  };

  function menuInst(boton, inst) {
    document.querySelectorAll('.menu').forEach(m => m.remove());
    const m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = `<a href="#universidad-${esc(inst.id)}">${icon('eye')}Ver detalle</a>${inst.id === 'ucund' ? `<a href="${esc(Ecosistema.url('portal'))}">${icon('globe')}Abrir portal</a>` : ''}<a href="#modulos-${esc(inst.id)}">${icon('grid')}Configurar módulos</a><a href="#modelo-${esc(inst.id)}">${icon('model')}Modelo educativo</a><a href="#datos-${esc(inst.id)}">${icon('db')}Datos e infraestructura</a><button data-x="estado">${icon(inst.estado === 'Suspendida' ? 'play' : 'lock')}${inst.estado === 'Suspendida' ? 'Reactivar' : 'Suspender'} institución</button>`;
    boton.parentElement.style.position = 'relative'; boton.parentElement.appendChild(m);
    m.style.top = '44px';
    m.querySelector('[data-x=estado]').onclick = () => suspender(inst);
    setTimeout(() => document.addEventListener('click', function f(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', f); } }));
  }
  function suspender(inst) {
    const susp = inst.estado === 'Suspendida';
    confirmar(susp ? '¿Reactivar ' + inst.nombre + '?' : '¿Suspender ' + inst.nombre + '?', susp ? 'Los usuarios de la institución podrán volver a ingresar y los módulos activos se reanudan.' : 'Los usuarios no podrán ingresar mientras dure la suspensión. Los datos no se eliminan, se conservan cifrados con la llave de la institución.', () => { Api.cambiarEstado(inst.id, susp ? 'Activa' : 'Suspendida'); toast(susp ? 'Institución reactivada' : 'Institución suspendida'); App.render(); }, { boton: susp ? 'Reactivar' : 'Suspender', peligro: !susp });
  }

  // ======================== DETALLE DE UNIVERSIDAD ========================
  P.universidad = {
    titulo: id => (Api.institucion(id) || {}).nombre || 'Universidad',
    render(id) {
      const i = Api.institucion(id);
      if (!i) return `${migas(['Universidades', 'universidades'], ['No encontrada'])}<div class="card"><h2>No encontramos esa institución</h2><p class="muted" style="margin:8px 0 16px">Puede haberse eliminado al restablecer los datos.</p><a class="btn pri" href="#universidades">Volver a universidades</a></div>`;
      const act = activos(i), cred = Api.credenciales(i.id), credDef = cred.find(c => c.id === i.ia.proveedorPorDefecto);
      const modelo = Api.modelo(i);
      const aud = Api.auditoria().filter(a => a.institucion === i.id).slice(0, 4);
      return `
${migas(['Universidades', 'universidades'], [i.nombre])}
<div class="cabecera">
  <div class="fila" style="gap:16px;align-items:center">${i.logo ? `<img src="${esc(i.logo)}" alt="" style="width:64px;height:64px;object-fit:contain;border-radius:16px;background:#fff;border:1px solid var(--line)">` : escudo(i, 'lg')}<div><div class="fila wrap" style="gap:10px"><h1>${esc(i.nombre)}</h1>${pill(i.estado)}</div><p style="margin-top:4px">${esc(i.codigo)} · ${esc(i.dominio)} · Institución ${esc(i.tipo.toLowerCase())}</p></div></div>
  <div class="fila wrap">${i.id === 'ucund' ? `<a class="btn" href="${esc(Ecosistema.url('portal'))}">${icon('globe')}Abrir portal</a>` : ''}<button class="btn" id="btn-estado">${icon(i.estado === 'Suspendida' ? 'play' : 'lock')}${i.estado === 'Suspendida' ? 'Reactivar' : 'Suspender'}</button><a class="btn pri" href="#modulos-${esc(i.id)}">${icon('settings')}Configurar módulos</a></div>
</div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Usuarios activos', valor: num(i.metricas.usuarios), tono: 'blue', icono: 'users', pill: i.metricas.variacionUsuarios ? pill('+' + i.metricas.variacionUsuarios + ' % este mes', 'verde') : pill('Sin usuarios aún', ''), serie: [3, 4, 4, 5, 6, 6, 7] })}
  ${kpi({ titulo: 'Módulos de negocio', valor: act.length, tono: 'violet', icono: 'grid', pill: pill('+ 7 servicios incluidos', 'azul'), serie: [1, 2, 2, 3, 4, 4, act.length || 1] })}
  ${kpi({ titulo: 'Integraciones activas', valor: integrOk(i) + ' / ' + i.integraciones.length, tono: 'green', icono: 'link', pill: pill(integrOk(i) === i.integraciones.length ? 'Operativas' : 'Revisar', integrOk(i) === i.integraciones.length ? 'verde' : 'ambar'), serie: [1, 2, 2, 3, 3, 4, 4] })}
  ${kpi({ titulo: 'Eventos este mes', valor: num(i.metricas.eventosMes), tono: 'amber', icono: 'chart', pill: pill('Trazabilidad EPC', 'azul'), serie: [2, 3, 3, 5, 6, 8, 9] })}
</div>
<nav class="tabs" aria-label="Secciones de la institución"><a class="on" href="#universidad-${esc(i.id)}">Resumen</a><a href="#modulos-${esc(i.id)}">Módulos</a><a href="#modelo-${esc(i.id)}">Modelo educativo</a><a href="#datos-${esc(i.id)}">Datos</a><a href="#ia-${esc(i.id)}">IA</a><a href="#integraciones">Integraciones</a><a href="#auditoria">Auditoría</a></nav>
<div class="lado">
  <div class="pila">
    <div class="grid g2">
      <div class="card"><h2 style="margin-bottom:12px">Estado general</h2><div class="fila"><span class="tile lg ${i.estado === 'Activa' ? 'green' : i.estado === 'Suspendida' ? 'slate' : 'amber'}">${icon(i.estado === 'Activa' ? 'checkc' : 'alert')}</span><div><b style="font-size:17px">${i.estado === 'Activa' ? 'Institución saludable' : i.estado === 'Suspendida' ? 'Institución suspendida' : 'Configuración en curso'}</b><p class="muted small">${i.estado === 'Activa' ? 'Servicios disponibles y operación estable.' : i.estado === 'Suspendida' ? 'Datos conservados y cifrados. Sin acceso de usuarios.' : 'Complete las tareas pendientes para activarla.'}</p></div></div><div class="fila entre wrap small" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><span class="fila" style="gap:6px"><span class="dot"></span>Disponibilidad ${String(i.metricas.disponibilidad).replace('.', ',')} %</span><span class="muted">Revisión hace 2 min</span></div></div>
      <div class="card"><div class="card-h" style="margin-bottom:10px"><h2>Datos institucionales</h2><a class="link" href="#datos-${esc(i.id)}">Gestionar ${icon('arrow')}</a></div><div class="fila"><span class="tile lg blue">${icon('db')}</span><div><div class="fila wrap" style="gap:6px">${pill(i.datos.nivel, null)}${pill('Aislada y cifrada', 'verde')}</div><p class="muted small" style="margin-top:4px">${esc(i.datos.motor)} · ${esc(i.datos.residencia)}</p></div></div><ul class="checks small" style="margin-top:8px"><li>${icon('key')}KEK ${esc(i.datos.llave.alias)} en ${esc(i.datos.llave.hsm)}</li><li>${icon('refresh')}Último respaldo: ${esc(i.datos.respaldo.ultimo)}</li></ul></div>
    </div>
    <div class="card">
      <div class="card-h"><h2>Módulos de negocio activos <span class="pill sin azul" style="margin-left:6px">${act.length}</span></h2><a class="link" href="#modulos-${esc(i.id)}">Gestionar módulos ${icon('arrow')}</a></div>
      ${act.length ? `<div class="grid g3">${act.map(([mid, cfg]) => { const m = Api.modulo(mid); return `<div class="card" style="box-shadow:none;padding:14px"><div class="fila"><span class="tile sm ${m.tono}">${icon(m.icono)}</span><div><b>${esc(m.nombre)}</b><div style="margin-top:4px">${pill(cfg.modo)}</div></div></div>${cfg.sistemaActual && cfg.modo !== 'Propio' ? `<p class="muted small" style="margin-top:8px">Sistema actual: ${esc(cfg.sistemaActual)}</p>` : ''}</div>`; }).join('')}</div>` : '<p class="muted">No hay módulos de negocio activos.</p>'}
      <div style="margin-top:16px"><span class="etq small muted">Servicios de plataforma incluidos</span><div class="fila wrap" style="gap:8px;margin-top:8px">${Api.servicios().map(s => `<span class="nodo">${icon(s.icono)}${esc(s.corto)}</span>`).join('')}</div></div>
    </div>
    <div class="card">
      <div class="card-h"><h2>Integraciones institucionales</h2><a class="link" href="#integraciones">Ver todas ${icon('arrow')}</a></div>
      ${i.integraciones.length ? `<table class="stack"><thead><tr><th>Sistema</th><th>Tipo</th><th>Uso</th><th>Estado</th><th>Última sincronización</th></tr></thead><tbody>${i.integraciones.map(x => `<tr><td class="primera"><b>${esc(x.nombre)}</b></td><td>${esc(x.tipo)}</td><td class="muted">${esc(x.descripcion)}</td><td>${pill(x.estado)}</td><td>${esc(x.ultima)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Sin integraciones registradas.</p>'}
    </div>
    <div class="card">
      <div class="card-h"><h2>Actividad reciente</h2><a class="link" href="#auditoria">Ver auditoría ${icon('arrow')}</a></div>
      <div class="lista">${aud.map(a => `<div><span class="tile sm slate">${icon('activity')}</span><div class="tx"><b style="font-weight:500">${esc(a.accion)}</b><span>${esc(a.fecha)} · ${esc(a.actor)} · ${esc(a.sello)}</span></div></div>`).join('') || '<p class="muted">Sin actividad registrada.</p>'}</div>
    </div>
  </div>
  <div class="pila">
    <div class="card"><div class="card-h"><div><h2>Acciones recomendadas</h2><p>${i.pendientes.length} tareas de configuración</p></div></div>
      ${i.pendientes.map(p => `<div class="card" style="box-shadow:none;padding:14px;margin-bottom:10px"><div class="fila" style="align-items:flex-start"><span class="tile sm ${p.prioridad === 'Alta' ? 'amber' : 'blue'}">${icon(p.ruta === 'ia' ? 'cpu' : p.ruta === 'datos' ? 'key' : p.ruta === 'integraciones' ? 'plug' : 'shield')}</span><div>${pill('Prioridad ' + p.prioridad.toLowerCase(), p.prioridad === 'Alta' ? 'ambar' : 'azul')}<b style="display:block;margin-top:6px">${esc(p.titulo)}</b><p class="muted small">${esc(p.detalle)}</p><a class="link small" style="margin-top:6px" href="#${p.ruta === 'ia' || p.ruta === 'datos' ? p.ruta + '-' + esc(i.id) : p.ruta}">${esc(p.accion)} ${icon('arrow')}</a></div></div></div>`).join('') || `<div class="fila muted">${icon('checkc')}Todo al día.</div>`}
    </div>
    <div class="card"><div class="card-h"><h2>Modelo educativo</h2><a class="link" href="#modelo-${esc(i.id)}">Configurar ${icon('arrow')}</a></div><b>${esc(modelo.nombre)}</b><div class="fila wrap" style="gap:6px;margin:8px 0">${pill(modelo.estado)}${pill('Versión ' + modelo.version, 'sin')}</div><p class="muted small">${modelo.campos.filter(c => c.activo).length} campos · ${modelo.dimensiones.length} dimensiones · ${modelo.fases.length} fases</p></div>
    <div class="card"><div class="card-h"><h2>Inteligencia artificial</h2><a class="link" href="#ia-${esc(i.id)}">Gestionar ${icon('arrow')}</a></div>${credDef ? `<div class="fila"><span class="tile sm violet">${icon('cpu')}</span><div><b>${esc(credDef.alias)}</b><p class="muted small">${esc(Api.proveedorIA(credDef.proveedor).nombre)} · ${esc(credDef.modelo)}</p></div></div><div style="margin-top:12px"><div class="fila entre small"><span>Tokens del mes</span><b>${UI.millones(i.ia.consumoTokens)} de ${UI.millones(i.ia.presupuestoTokens)}</b></div><div class="barra azul" style="margin-top:6px"><i style="width:${Math.min(100, i.ia.consumoTokens / (i.ia.presupuestoTokens || 1) * 100)}%"></i></div></div>` : `<div class="aviso" style="font-weight:500">${icon('alert')}<span class="small">Sin proveedor de IA configurado.</span></div>`}</div>
    <div class="card"><div class="fila" style="margin-bottom:8px"><span class="tile sm blue">${icon('shieldok')}</span><div><h2>Control institucional</h2><p class="muted small">Autonomía con supervisión central</p></div></div><ul class="checks"><li>${icon('checkc')}Datos aislados por institución</li><li>${icon('checkc')}Permisos administrados localmente</li><li>${icon('checkc')}Actividad registrada en auditoría</li><li>${icon('checkc')}${esc(i.seguridad.tls)}</li></ul></div>
  </div>
</div>
${pieVista()}`;
    },
    montar(v, id) { const b = v.querySelector('#btn-estado'); if (b) b.onclick = () => suspender(Api.institucion(id)); }
  };

  // ===================== CONFIGURACIÓN DE MÓDULOS =====================
  P.modulos = {
    titulo: 'Configuración de módulos',
    render(id) {
      const i = Api.institucion(id);
      if (!i) return P.universidad.render(id);
      return `
${migas(['Universidades', 'universidades'], [i.nombre, 'universidad-' + i.id], ['Configuración de módulos'])}
<div class="cabecera"><div class="fila" style="align-items:center">${escudo(i, 'lg')}<div><h1>Módulos de ${esc(i.sigla)}</h1><p>Activa los módulos de negocio y define cómo opera cada uno. Los servicios de plataforma están incluidos.</p></div></div>
<div class="fila wrap"><span class="pill ambar oculto" id="sucio">Cambios sin guardar</span><button class="btn" id="descartar" disabled>Descartar</button><button class="btn pri" id="guardar" disabled>${icon('save')}Guardar cambios</button></div></div>
<div class="card" style="margin-bottom:16px">
  <div class="card-h"><div><h2>Servicios de plataforma · incluidos</h2><p>Siempre activos para todas las instituciones. No dependen de ningún módulo de negocio.</p></div>${pill('7 de 7 activos', 'verde')}</div>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">${Api.servicios().map(s => `<div class="nodo" style="padding:10px 12px;justify-content:flex-start" title="${esc(s.descripcion)}"><span class="tile sm ${s.tono}">${icon(s.icono)}</span><span>${esc(s.corto)}<br><span class="muted small" style="font-weight:500">${icon('lock', '')} Incluido</span></span></div>`).join('')}</div>
</div>
<div class="fila wrap entre" style="margin-bottom:12px"><h2>Módulos de negocio</h2><div class="chips" id="filtros"></div></div>
<div class="lado"><div class="grid g2" id="mods"></div><div class="card" id="deps" style="position:sticky;top:90px"></div></div>
<div class="aviso" style="margin-top:16px">${icon('alert')}<span>Desactivar un módulo no elimina datos y siempre pide confirmación. Los cambios quedan en auditoría.${i.id === 'ucund' ? ` En esta demostración también se reflejan en el <a href="${esc(Ecosistema.url('portal'))}">Portal Institucional</a> y en CMA 3.0.` : ''}</span></div>`;
    },
    montar(v, id) {
      const i = Api.institucion(id); if (!i) return;
      let cfg = JSON.parse(JSON.stringify(i.modulos)), filtro = 'Todos', sel = 'cma3';
      const original = JSON.stringify(i.modulos);
      const FILTROS = ['Todos', 'Activos', 'Inactivos', 'Tercero integrado', 'En paralelo', 'Propio'];
      const cuenta = f => Api.modulos().filter(m => pasa(m, f)).length;
      const pasa = (m, f) => f === 'Todos' || (f === 'Activos' && cfg[m.id].activo) || (f === 'Inactivos' && !cfg[m.id].activo) || (cfg[m.id].activo && cfg[m.id].modo === f);
      const sucio = () => JSON.stringify(cfg) !== original;
      const pintar = () => {
        v.querySelector('#filtros').innerHTML = FILTROS.map(f => `<button class="chip ${f === filtro ? 'on' : ''}" data-f="${f}">${f} <span class="c">(${cuenta(f)})</span></button>`).join('');
        v.querySelector('#mods').innerHTML = Api.modulos().filter(m => pasa(m, filtro)).map(m => {
          const c = cfg[m.id], dis = m.estadoCatalogo !== 'Disponible', cambio = JSON.stringify(c) !== JSON.stringify(JSON.parse(original)[m.id]);
          return `<div class="card mod ${c.activo ? '' : 'apagado'} ${cambio ? 'sucio' : ''}" data-m="${m.id}" ${m.id === sel ? 'style="outline:2px solid var(--azul);outline-offset:-1px"' : ''}>
            <div class="cab"><span class="tile ${m.tono}">${icon(m.icono)}</span><div style="flex:1"><h3>${esc(m.nombre)}</h3><div class="sub">${esc(m.subtitulo)}</div><div class="fila wrap" style="gap:6px;margin-top:6px">${dis ? pill(m.estadoCatalogo) : pill(c.activo ? 'Activo' : 'Inactivo', c.activo ? 'verde' : '')}${c.activo ? pill(c.modo) : ''}</div></div>
            <label class="sw" title="${dis ? 'Aún no disponible' : 'Activar o desactivar'}"><input type="checkbox" data-t="${m.id}" ${c.activo ? 'checked' : ''} ${dis ? 'disabled' : ''} aria-label="Activar ${esc(m.nombre)}"><span></span></label></div>
            <p class="desc">${esc(m.descripcion)}</p>
            ${c.activo ? `<div><span class="etq small">Modo de operación</span><div class="seg" style="margin-top:6px;display:flex">${m.modos.map(mo => `<button data-modo="${mo}" data-mm="${m.id}" class="${c.modo === mo ? 'on' : ''}">${mo}</button>`).join('')}</div>${c.modo !== 'Propio' ? `<div class="campo" style="margin-top:10px"><label for="sa-${m.id}" class="small">Sistema actual que se integra</label><input id="sa-${m.id}" data-sa="${m.id}" value="${esc(c.sistemaActual || '')}" placeholder="Ej.: ERP administrativo-financiero"></div>` : ''}</div>` : ''}
            <div class="pie"><span class="fila" style="gap:6px">${icon('layers')}${m.submodulos.length} submódulos</span><button class="link" data-ver="${m.id}">Ver dependencias ${icon('arrow')}</button></div></div>`;
        }).join('') || '<p class="muted">No hay módulos con este filtro.</p>';
        const m = Api.modulo(sel);
        v.querySelector('#deps').innerHTML = `<div class="fila" style="margin-bottom:12px"><span class="tile ${m.tono}">${icon(m.icono)}</span><div><h2>Dependencias de ${esc(m.nombre)}</h2><p class="muted small">Qué usa este módulo para funcionar</p></div></div>
          <div class="mapa"><div class="capa"><b>Módulo de negocio</b><div class="nodos"><span class="nodo on">${icon(m.icono)}${esc(m.nombre)}</span></div></div>
          <div class="flecha">${icon('down')}usa estos servicios de plataforma</div>
          <div class="capa"><b>Servicios de plataforma</b><div class="nodos">${Api.servicios().map(s => `<span class="nodo ${m.usaServicios.includes(s.id) ? 'on' : ''}" style="${m.usaServicios.includes(s.id) ? '' : 'opacity:.45'}">${icon(s.icono)}${esc(s.corto)}</span>`).join('')}</div></div></div>
          <div style="margin-top:14px"><span class="etq small">Submódulos</span><div class="subm" style="margin-top:6px">${m.submodulos.map(s => `<span>${esc(s)}</span>`).join('')}</div></div>
          <div class="aviso info" style="margin-top:14px;font-weight:500">${icon('info')}<span class="small">Los servicios de plataforma no dependen de los módulos de negocio: la dependencia va siempre del módulo hacia la plataforma.</span></div>`;
        const s = sucio();
        v.querySelector('#sucio').classList.toggle('oculto', !s); v.querySelector('#guardar').disabled = !s; v.querySelector('#descartar').disabled = !s;
      };
      v.addEventListener('click', e => {
        const f = e.target.closest('[data-f]'); if (f) { filtro = f.dataset.f; return pintar(); }
        const mo = e.target.closest('[data-modo]'); if (mo) { cfg[mo.dataset.mm].modo = mo.dataset.modo; return pintar(); }
        const ver = e.target.closest('[data-ver]'); if (ver) { sel = ver.dataset.ver; pintar(); if (innerWidth < 1080) v.querySelector('#deps').scrollIntoView({ behavior: 'smooth' }); return; }
        const card = e.target.closest('[data-m]'); if (card && !e.target.closest('input,button,label')) { sel = card.dataset.m; pintar(); }
      });
      v.addEventListener('change', e => {
        const t = e.target.closest('[data-t]');
        if (t) {
          const m = Api.modulo(t.dataset.t);
          if (!t.checked) { t.checked = true; confirmar('¿Desactivar ' + m.nombre + '?', 'Los usuarios dejarán de ver el módulo. Los datos no se eliminan y se pueden recuperar al reactivarlo.', () => { cfg[m.id].activo = false; pintar(); }, { boton: 'Desactivar', peligro: true }); }
          else { cfg[m.id].activo = true; sel = m.id; pintar(); }
        }
        const sa = e.target.closest('[data-sa]'); if (sa) { cfg[sa.dataset.sa].sistemaActual = sa.value; pintar(); }
      });
      v.querySelector('#guardar').onclick = () => { Api.guardarModulos(i.id, cfg); toast('Configuración de módulos guardada'); App.render(); };
      v.querySelector('#descartar').onclick = () => { cfg = JSON.parse(original); pintar(); };
      pintar();
    }
  };

  // ========================= MODELO EDUCATIVO =========================
  P.modelo = {
    titulo: 'Modelo educativo',
    render(id) {
      const i = Api.institucion(id);
      if (!i) return P.universidad.render(id);
      return `
${migas(['Universidades', 'universidades'], [i.nombre, 'universidad-' + i.id], ['Modelo educativo'])}
<div class="cabecera"><div><h1>Modelo educativo</h1><p>Configura los campos, dimensiones y fases que usa CMA 3.0 en esta institución.</p></div>
<div class="fila wrap">${selectorInst('sel-inst', i.id)}<button class="btn" id="borrador">${icon('save')}Guardar borrador</button><button class="btn pri" id="publicar">${icon('rocket')}Publicar versión</button></div></div>
<div class="lado"><div class="pila" id="editor"></div><div class="pila" id="vista-previa"></div></div>`;
    },
    montar(v, id) {
      const i = Api.institucion(id); if (!i) return;
      const m = JSON.parse(JSON.stringify(Api.modelo(i)));
      v.querySelector('#sel-inst').onchange = e => location.hash = 'modelo-' + e.target.value;
      const pintar = () => {
        v.querySelector('#editor').innerHTML = `
<div class="card"><div class="card-h"><div><h2>Identidad del modelo</h2><p>Nombre y versión que verán los comités curriculares.</p></div>${pill(m.estado)}</div>
  <div class="form"><div class="campo"><label for="m-nombre">Nombre del modelo</label><input id="m-nombre" value="${esc(m.nombre)}"></div><div class="campo"><label for="m-ver">Versión</label><input id="m-ver" value="${esc(m.version)}"></div><div class="campo full"><label for="m-apr">Instancia que aprueba los planes de aprendizaje</label><input id="m-apr" value="${esc(m.aprobacion)}"></div></div></div>
<div class="card"><div class="card-h"><div><h2>Campos y tipos de campo</h2><p>El campo multidimensional se compone de estos campos. Los tipos CAI, CADI y CAC son configuraciones, no submódulos.</p></div></div>
  <div class="grid g3">${m.campos.map((c, k) => `<label class="opcion ${c.activo ? 'on' : ''}"><input type="checkbox" data-campo="${k}" ${c.activo ? 'checked' : ''}><div><b>${esc(c.nombre)}</b><span>${c.activo ? 'Habilitado' : 'Deshabilitado'}</span></div></label>`).join('')}</div>
  <div class="grid g3" style="margin-top:12px">${m.tiposCampo.map((t, k) => `<label class="opcion ${t.activo ? 'on' : ''}"><input type="checkbox" data-tipo="${k}" ${t.activo ? 'checked' : ''}><div><b>${esc(t.sigla)}</b><span>${esc(t.nombre)}</span></div></label>`).join('')}</div></div>
<div class="card"><div class="card-h"><div><h2>Dimensiones <span class="pill sin azul">${m.dimensiones.length}</span></h2><p>Cada campo se compone de estas dimensiones.</p></div></div>
  <div class="fila wrap" style="gap:8px">${m.dimensiones.map((d, k) => `<span class="nodo">${esc(d)}<button class="ib" style="width:28px;height:28px" data-qd="${k}" aria-label="Quitar ${esc(d)}">${icon('x')}</button></span>`).join('')}</div>
  <form class="fila" id="f-dim" style="margin-top:12px"><input class="control" id="n-dim" placeholder="Nueva dimensión" aria-label="Nueva dimensión"><button class="btn">${icon('plus')}Agregar</button></form></div>
<div class="card"><div class="card-h"><div><h2>Fases de la metodología <span class="pill sin azul">${m.fases.length}</span></h2><p>Orden en que transcurre un campo de aprendizaje. Usa las flechas para reordenar.</p></div></div>
  <ol style="list-style:none;padding:0;margin:0" class="lista">${m.fases.map((f, k) => `<li><span class="tile sm blue" style="font-weight:800">${k + 1}</span><div class="tx"><b>${esc(f)}</b></div><button class="btn mini icono" data-sube="${k}" ${k ? '' : 'disabled'} aria-label="Subir">${icon('down', '')}</button><button class="btn mini icono" data-baja="${k}" ${k < m.fases.length - 1 ? '' : 'disabled'} aria-label="Bajar">${icon('down')}</button><button class="btn mini icono" data-qf="${k}" aria-label="Quitar fase">${icon('trash')}</button></li>`).join('')}</ol>
  <form class="fila" id="f-fase" style="margin-top:12px"><input class="control" id="n-fase" placeholder="Nueva fase" aria-label="Nueva fase"><button class="btn">${icon('plus')}Agregar</button></form></div>
<div class="card"><h2 style="margin-bottom:6px">Resultados esperados de aprendizaje (REA)</h2><p class="muted small" style="margin-bottom:12px">Estructura con la que se formulan los REA en el Plan de Aprendizaje Digital.</p>
  <div class="fila wrap" style="gap:8px">${m.rea.estructura.map((e, k) => `<span class="nodo on">${k + 1}. ${esc(e)}</span>`).join(icon('right'))}</div>
  <p class="small" style="margin-top:12px">Categorías verbales: ${m.rea.categoriasVerbales.map(c => pill(c, 'violeta')).join(' ')}</p></div>`;
        v.querySelectorAll('[data-sube] svg').forEach(s => s.style.transform = 'rotate(180deg)');
        const camposAct = m.campos.filter(c => c.activo), tipos = m.tiposCampo.filter(t => t.activo);
        v.querySelector('#vista-previa').innerHTML = `
<div class="card"><h2>Vista previa</h2><p class="muted small" style="margin:4px 0 14px">Así se arma un campo de aprendizaje con esta configuración.</p>
  <div class="mapa"><div class="capa"><b>Campos habilitados</b><div class="nodos">${camposAct.map(c => `<span class="nodo on">${esc(c.nombre.replace('Campo ', ''))}</span>`).join('') || '<span class="muted small">Ninguno</span>'}</div></div>
  <div class="capa"><b>× ${m.dimensiones.length} dimensiones</b><div class="nodos">${m.dimensiones.map(d => `<span class="nodo">${esc(d)}</span>`).join('')}</div></div>
  <div class="capa"><b>Recorrido en ${m.fases.length} fases</b>${m.fases.map((f, k) => `<div class="fila small" style="gap:8px;padding:3px 0"><span class="pill sin azul" style="min-width:28px;justify-content:center">${k + 1}</span>${esc(f)}</div>`).join('')}</div></div>
  <p class="small" style="margin-top:12px">Tipos de campo: ${tipos.map(t => pill(t.sigla, 'azul')).join(' ') || 'ninguno'}</p></div>
<div class="aviso info" style="font-weight:500">${icon('info')}<span class="small">Publicar crea una versión nueva. Los planes de aprendizaje ya aprobados conservan la versión con la que se aprobaron.</span></div>`;
      };
      const leer = () => { m.nombre = v.querySelector('#m-nombre').value; m.version = v.querySelector('#m-ver').value; m.aprobacion = v.querySelector('#m-apr').value; };
      v.addEventListener('change', e => {
        const c = e.target.closest('[data-campo]'); if (c) { leer(); m.campos[+c.dataset.campo].activo = c.checked; pintar(); }
        const t = e.target.closest('[data-tipo]'); if (t) { leer(); m.tiposCampo[+t.dataset.tipo].activo = t.checked; pintar(); }
      });
      v.addEventListener('click', e => {
        const b = e.target.closest('[data-qd],[data-qf],[data-sube],[data-baja]'); if (!b) return; leer();
        if (b.dataset.qd) m.dimensiones.splice(+b.dataset.qd, 1);
        if (b.dataset.qf) m.fases.splice(+b.dataset.qf, 1);
        if (b.dataset.sube) { const k = +b.dataset.sube; [m.fases[k - 1], m.fases[k]] = [m.fases[k], m.fases[k - 1]]; }
        if (b.dataset.baja) { const k = +b.dataset.baja; [m.fases[k + 1], m.fases[k]] = [m.fases[k], m.fases[k + 1]]; }
        pintar();
      });
      v.addEventListener('submit', e => {
        e.preventDefault(); leer();
        if (e.target.id === 'f-dim') { const x = v.querySelector('#n-dim').value.trim(); if (x) m.dimensiones.push(x); }
        if (e.target.id === 'f-fase') { const x = v.querySelector('#n-fase').value.trim(); if (x) m.fases.push(x); }
        pintar();
      });
      v.querySelector('#borrador').onclick = () => { leer(); m.estado = 'Borrador'; Api.guardarModelo(i.id, JSON.parse(JSON.stringify(m))); toast('Borrador del modelo guardado'); pintar(); };
      v.querySelector('#publicar').onclick = () => { leer(); confirmar('¿Publicar la versión ' + m.version + '?', 'La nueva versión queda disponible para los planes de aprendizaje que se creen desde hoy. El cambio se registra en auditoría y en EPC.', () => { m.estado = 'Publicado'; Api.guardarModelo(i.id, JSON.parse(JSON.stringify(m))); toast('Modelo educativo publicado'); pintar(); }, { boton: 'Publicar', icono: 'rocket', tono: 'blue' }); };
      pintar();
    }
  };

  // ============================== CATÁLOGO ==============================
  P.catalogo = {
    titulo: 'Catálogo de módulos',
    render() {
      const I = Api.instituciones(), M = Api.modulos(), S = Api.servicios();
      const paralelo = I.reduce((a, i) => a + Object.values(i.modulos).filter(c => c.activo && c.modo === 'En paralelo').length, 0);
      return `
${migas(['Ecosistema', 'resumen'], ['Catálogo de módulos'])}
<div class="cabecera"><div><h1>Catálogo de módulos</h1><p>Servicios de plataforma incluidos y módulos de negocio que cada institución activa.</p></div><button class="btn pri" id="proponer">${icon('plus')}Proponer módulo</button></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Servicios de plataforma', valor: S.length, tono: 'blue', icono: 'layers', pill: pill('Incluidos', 'verde') })}
  ${kpi({ titulo: 'Módulos de negocio', valor: M.length, tono: 'violet', icono: 'grid', pill: pill(M.filter(m => m.estadoCatalogo === 'Disponible').length + ' disponibles', 'verde') })}
  ${kpi({ titulo: 'Instituciones conectadas', valor: I.length, tono: 'green', icono: 'bank', pill: pill('Operativas', 'verde') })}
  ${kpi({ titulo: 'Operación en paralelo', valor: paralelo, tono: 'amber', icono: 'refresh', pill: pill('Migraciones en curso', 'ambar') })}
</div>
<div class="lado" style="margin-top:16px">
  <div>
    <div class="fila wrap entre" style="margin-bottom:12px"><div class="chips" id="cats"></div><div class="buscar" style="flex:0 1 260px">${icon('search')}<input id="c-q" type="search" placeholder="Buscar módulo…" style="padding-right:12px" aria-label="Buscar módulo"></div></div>
    <div id="cat-grid"></div>
  </div>
  <div class="card">
    <h2>Mapa de dependencias</h2><p class="muted small" style="margin:4px 0 14px">Los módulos de negocio se apoyan en la plataforma común. La plataforma no depende de ningún módulo.</p>
    <div class="mapa">
      <div class="capa"><b>Módulos de negocio · se activan por institución</b><div class="nodos">${M.map(m => `<span class="nodo ${m.id === 'cma3' ? 'on' : ''}">${icon(m.icono)}${esc(m.nombre)}</span>`).join('')}</div></div>
      <div class="flecha">${icon('down')}usan</div>
      <div class="capa"><b>Servicios de plataforma · incluidos</b><div class="nodos">${S.map(s => `<span class="nodo">${icon(s.icono)}${esc(s.corto)}</span>`).join('')}</div></div>
      <div class="flecha">${icon('down')}sobre</div>
      <div class="capa"><b>Datos de cada institución</b><div class="nodos"><span class="nodo">${icon('db')}Silo</span><span class="nodo">${icon('db')}Bridge</span><span class="nodo">${icon('db')}Pool</span><span class="nodo">${icon('key')}KEK en HSM</span></div></div>
    </div>
    <div class="lista" style="margin-top:12px">
      <div><span class="tile sm blue">${icon('cap')}</span><div class="tx"><b>CMA 3.0, el primer módulo</b><span>Campo Multidimensional de Aprendizaje: el eje académico del ecosistema.</span></div></div>
      <div><span class="tile sm teal">${icon('plug')}</span><div class="tx"><b>Tercero integrado → En paralelo → Propio</b><span>Los procesos que hoy usan sistemas externos se integran primero y luego se reemplazan uno a uno.</span></div></div>
    </div>
  </div>
</div>`;
    },
    montar(v) {
      let cat = 'Todos';
      const CATS = ['Todos', 'Servicios de plataforma', 'Académico', 'Institucional', 'Administrativo'];
      const I = Api.instituciones();
      const tarjeta = (x, esServicio) => {
        const n = esServicio ? I.length : I.filter(i => i.modulos[x.id] && i.modulos[x.id].activo).length, pct = Math.round(n / I.length * 100);
        return `<div class="card mod" style="cursor:pointer" data-det="${x.id}"><div class="cab"><span class="tile ${x.tono}">${icon(x.icono)}</span><div style="flex:1"><h3>${esc(x.nombre)}</h3><div class="sub">${esc(esServicio ? 'Servicio de plataforma' : x.categoria + ' · ' + x.horizonte)}</div><div style="margin-top:6px">${esServicio ? pill('Incluido', 'azul') : pill(x.estadoCatalogo)}</div></div></div><p class="desc">${esc(x.descripcion)}</p>
          ${x.estadoCatalogo === 'Próximamente' ? `<div class="fila small muted" style="gap:6px">${icon('info')}Próximamente</div>` : `<div class="fila entre small"><span class="fila" style="gap:6px">${icon('users')}${esServicio ? 'Todas las instituciones' : n + ' instituciones activas'}</span><b>${pct} %</b></div><div class="barra ${esServicio ? 'azul' : ''}"><i style="width:${pct}%"></i></div>`}
          <button class="btn mini" style="width:100%">Ver detalle ${icon('arrow')}</button></div>`;
      };
      const pintar = () => {
        const q = v.querySelector('#c-q').value.trim().toLowerCase();
        const ok = x => !q || (x.nombre + ' ' + x.descripcion + ' ' + (x.submodulos || []).join(' ')).toLowerCase().includes(q);
        v.querySelector('#cats').innerHTML = CATS.map(c => `<button class="chip ${c === cat ? 'on' : ''}" data-c="${c}">${c}</button>`).join('');
        const S = (cat === 'Todos' || cat === 'Servicios de plataforma') ? Api.servicios().filter(ok) : [];
        const M = cat === 'Servicios de plataforma' ? [] : Api.modulos().filter(m => (cat === 'Todos' || m.categoria === cat) && ok(m));
        v.querySelector('#cat-grid').innerHTML = (M.length ? `<h3 style="margin:4px 0 10px">Módulos de negocio</h3><div class="grid cat">${M.map(m => tarjeta(m, false)).join('')}</div>` : '') + (S.length ? `<h3 style="margin:20px 0 10px">Servicios de plataforma</h3><div class="grid cat">${S.map(s => tarjeta(s, true)).join('')}</div>` : '') + (!M.length && !S.length ? '<p class="muted">Sin resultados.</p>' : '');
      };
      v.querySelector('#c-q').addEventListener('input', pintar);
      v.addEventListener('click', e => {
        const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; return pintar(); }
        const d = e.target.closest('[data-det]'); if (d) detalle(elemento(d.dataset.det));
      });
      v.querySelector('#proponer').onclick = () => modal({ titulo: 'Proponer un módulo de negocio', icono: 'plus', sub: 'La propuesta pasa a análisis de costo y beneficio antes de entrar al catálogo.', cuerpo: `<div class="form"><div class="campo full"><label for="p-n">Nombre</label><input id="p-n" placeholder="Ej.: Egresados"></div><div class="campo"><label for="p-c">Categoría</label><select id="p-c"><option>Académico</option><option>Institucional</option><option>Administrativo</option></select></div><div class="campo"><label for="p-s">Sistema actual que reemplazaría</label><input id="p-s" placeholder="Opcional"></div><div class="campo full"><label for="p-d">Qué problema resuelve</label><textarea id="p-d"></textarea></div></div>`, botones: [{ texto: 'Cancelar' }, { texto: 'Enviar propuesta', clase: 'pri', accion: mv => { const n = mv.querySelector('#p-n'); if (!n.value.trim()) { n.focus(); n.style.borderColor = 'var(--rojo)'; return false; } toast('Propuesta «' + n.value.trim() + '» registrada'); } }] });
      pintar();
    }
  };
  function detalle(x) {
    const esServicio = !!Api.servicio(x.id);
    const I = Api.instituciones();
    const usadoPor = esServicio ? Api.modulos().filter(m => m.usaServicios.includes(x.id)) : [];
    modal({ ancho: true, titulo: x.nombre, sub: esServicio ? 'Servicio de plataforma · incluido para todas las instituciones' : x.subtitulo + ' · ' + x.categoria, icono: x.icono, tono: x.tono, cuerpo: `
      <p class="muted">${esc(x.descripcion)}</p>
      <div class="grid g2" style="margin-top:16px">
        <div><span class="etq small">${esServicio ? 'Componentes' : 'Submódulos'}</span><div class="subm" style="margin-top:6px">${(x.submodulos || x.componentes).map(s => `<span>${esc(s)}</span>`).join('')}</div></div>
        <div><span class="etq small">${esServicio ? 'Lo usan estos módulos de negocio' : 'Usa estos servicios de plataforma'}</span><div class="subm" style="margin-top:6px">${(esServicio ? usadoPor.map(m => m.nombre) : x.usaServicios.map(s => Api.servicio(s).corto)).map(s => `<span>${esc(s)}</span>`).join('')}</div></div>
      </div>
      ${esServicio ? '' : `<div style="margin-top:16px"><span class="etq small">Modos de operación permitidos</span><div class="fila wrap" style="gap:6px;margin-top:6px">${x.modos.map(m => pill(m)).join('')}</div></div>
      <div style="margin-top:16px"><span class="etq small">Instituciones</span><div class="lista">${I.map(i => { const c = i.modulos[x.id]; return `<a href="#modulos-${esc(i.id)}" style="color:inherit;text-decoration:none">${escudo(i)}<div class="tx"><b>${esc(i.nombre)}</b><span>${c && c.activo ? 'Activo · ' + esc(c.modo) : 'Inactivo'}</span></div>${pill(c && c.activo ? 'Activo' : 'Inactivo', c && c.activo ? 'verde' : '')}</a>`; }).join('')}</div></div>`}`,
      botones: [{ texto: 'Cerrar' }] });
  }
})();
