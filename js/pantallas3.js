/* Pantallas del Centro de Control (parte 3): ecosistema en vivo.
   Reúne los cuatro prototipos: abre cada sitio, muestra qué controla cada módulo y lo último que pasó. */
(function () {
  const { icon, esc, pill, toast, confirmar } = UI;
  const P = window.Pantallas;
  const { migas, pieVista } = P._ayudas;
  const ID = 'ucund';

  const SITIOS = [
    { id: 'portal', icono: 'globe', tono: 'green', texto: 'Trámites, pagos, aprendizaje y credenciales de estudiantes, profesores, exalumnos y administrativos.' },
    { id: 'cma', entrada: '#/inicio', icono: 'cap', tono: 'blue', modulo: 'cma3', texto: 'Planeación, revisión y aprobación de los campos de aprendizaje CADI, CAI y CAC.' },
    { id: 'verificador', icono: 'shieldok', tono: 'teal', texto: 'Cualquier persona comprueba con el código o el QR si una credencial es auténtica y sigue vigente.' }
  ];
  // Qué cambia en los otros sitios cuando se activa o desactiva cada módulo.
  const EFECTOS = {
    cma3: 'Acceso a CMA 3.0 y los planes de aprendizaje que ven profesores y estudiantes.',
    financiero: 'Menú Pagos, pagos pendientes y trámites con costo.',
    talento: 'Nómina, certificado laboral y permisos.',
    admisiones: 'Matrícula y cancelación de campos.',
    'servicios-academicos': 'Certificados, documentos de grado y recursos del CGCA.'
  };
  const PASOS = [
    ['Pide un certificado', 'En el portal, entra como estudiante y solicita un certificado de logros.', 'portal', '#/como/estudiante/tramite/nuevo/cert-logros'],
    ['Apruébalo y págalo', 'Entra como administrativo y aprueba en Solicitudes. Vuelve como estudiante y paga.', 'portal', '#/como/administrativo/solicitudes'],
    ['Verifícalo', 'Abre el documento y pulsa «Abrir en el Verificador»: aparece auténtico y vigente.', 'portal', '#/como/estudiante/credenciales'],
    ['Revócalo', 'Como administrativo, revoca la credencial en Emitidas y vuelve a verificarla.', 'portal', '#/como/administrativo/emitidas'],
    ['Aprueba un plan en CMA 3.0', 'Al cambiar de estado, el profesor lo ve en el portal. Cuando se virtualiza, aparece al estudiante.', 'cma', '#/demostracion'],
    ['Desactiva un módulo', 'Desactiva Financiero y pagos y abre el portal: el menú Pagos ya no está.', '', '#modulos-' + ID]
  ];

  P.ecosistema = {
    titulo: 'Ecosistema en vivo',
    render() {
      const u = Api.institucion(ID), susp = u.estado === 'Suspendida';
      const estado = s => susp && s.id !== 'verificador' ? pill('Suspendido', 'ambar') : s.modulo && !u.modulos[s.modulo].activo ? pill('Módulo inactivo', '') : pill('Conectado', 'verde');
      const ultimos = Api.auditoria().filter(a => a.sitio || a.t).slice(0, 7);
      return `
${migas(['Ecosistema', 'resumen'], ['Ecosistema en vivo'])}
<div class="cabecera"><div><h1>Ecosistema en vivo</h1><p>Los sitios de la ${esc(u.nombre)}, conectados y gobernados desde aquí.</p></div><button class="btn" id="e-reset">${icon('refresh')}Reiniciar demostración</button></div>
${susp ? `<div class="aviso" style="margin-bottom:16px">${icon('lock')}<span>La institución está suspendida: el portal y CMA 3.0 no permiten ingresar. Las credenciales se siguen verificando.</span><a class="link" href="#universidad-${ID}">Reactivar ${icon('arrow')}</a></div>` : ''}
<div class="grid g3">${SITIOS.map(s => `<div class="card" style="display:flex;flex-direction:column;gap:12px"><div class="fila entre"><span class="tile ${s.tono}">${icon(s.icono)}</span>${estado(s)}</div><h2>${esc(Ecosistema.SITIOS[s.id].nombre)}</h2><p class="muted" style="flex:1">${s.texto}</p><a class="btn pri" href="${esc(Ecosistema.url(s.id, s.entrada))}">Abrir ${icon('arrow')}</a></div>`).join('')}</div>
<div class="lado" style="margin-top:16px">
  <div class="pila">
    <div class="card"><div class="card-h"><div><h2>Qué controla cada módulo</h2><p>Lo que aparece o desaparece en el portal al cambiarlo</p></div><a class="link" href="#modulos-${ID}">Configurar ${icon('arrow')}</a></div>
      <div class="lista">${Object.entries(EFECTOS).map(([id, t]) => { const m = Api.modulo(id), si = u.modulos[id].activo; return `<div><span class="tile sm ${m.tono}">${icon(m.icono)}</span><div class="tx"><b>${esc(m.nombre)}</b><span>${t}</span></div>${pill(si ? 'Activo' : 'Inactivo', si ? 'verde' : '')}</div>`; }).join('')}</div>
    </div>
    <div class="card"><div class="card-h"><div><h2>Recorrido de demostración</h2><p>Seis pasos para mostrar el ecosistema completo</p></div></div>
      <div class="lista">${PASOS.map(([t, d, s, h], k) => `<div><span class="tile sm blue" style="font-weight:800">${k + 1}</span><div class="tx"><b>${t}</b><span>${d}</span></div><a class="btn mini" href="${esc(s ? Ecosistema.url(s, h) : h)}" aria-label="Ir al paso ${k + 1}: ${t}">Ir</a></div>`).join('')}</div>
    </div>
  </div>
  <div class="card"><div class="card-h"><h2>Lo último que pasó</h2><a class="link" href="#auditoria">Auditoría ${icon('arrow')}</a></div>
    <div class="lista">${ultimos.map(a => `<div><span class="tile sm slate">${icon('activity')}</span><div class="tx"><b style="font-weight:500">${esc(a.accion)}</b><span>${esc(a.fecha)} · ${esc(a.actor)} · ${esc(Ecosistema.SITIOS[a.sitio || 'medit'].corto)}</span></div></div>`).join('') || '<p class="muted">Usa cualquiera de los sitios y aquí verás la actividad.</p>'}</div>
  </div>
</div>
${pieVista()}`;
    },
    montar(v) {
      v.querySelector('#e-reset').onclick = () => confirmar('¿Reiniciar la demostración?', 'Se borran en este navegador los cambios hechos en MEDIT, el portal, CMA 3.0 y las verificaciones. Todo vuelve a los datos iniciales.', () => { Ecosistema.restablecer(); Api.restablecer(); App.rehacerShell(); toast('Demostración reiniciada'); }, { boton: 'Reiniciar', icono: 'refresh' });
    }
  };
})();
