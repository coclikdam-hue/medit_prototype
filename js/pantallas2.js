/* Pantallas del Centro de Control (parte 2): registro de institución, proveedores de IA,
   roles y privilegios, datos e infraestructura, integraciones, seguridad y auditoría. */
(function () {
  const { icon, esc, num, pill, kpi, escudo, modal, confirmar, toast, millones } = UI;
  const P = window.Pantallas;
  const { migas, activos, pieVista, selectorInst } = P._ayudas;

  // ===================== REGISTRO DE INSTITUCIÓN (7 pasos) =====================
  const PASOS = ['Información', 'Identidad', 'Datos', 'IA', 'Modelo', 'Módulos', 'Revisión'];
  const nuevoBorrador = () => ({
    paso: 0, nombre: '', sigla: '', codigo: '', dominio: '', pais: 'Colombia', ciudad: '', color: '#1d5fd6', logo: '', tipo: 'Cliente',
    adminNombre: '', adminCorreo: '', adminRol: 'Administrador institucional',
    idp: 'OIDC · Entra ID', ssoDominio: '', passkeys: true, abac: true,
    nivel: 'Bridge', motor: 'PostgreSQL 17 · esquema por institución', despliegue: 'SaaS gestionado', residencia: 'Colombia', hsm: 'Azure Key Vault Managed HSM', respaldo: 'Cada 12 h + PITR', retencion: '30 días',
    iaAhora: true, iaProveedor: 'azure-openai', iaModelo: 'gpt-4.1', iaPresupuesto: 10, piiGateway: true,
    plantilla: 'medit-ucund', campos: { institucional: true, disciplinar: true, cultural: true },
    modulos: { cma3: { activo: true, modo: 'Propio' } }
  });
  let B = null;
  try { B = JSON.parse(sessionStorage.getItem('medit-registro')) || null; } catch (e) {}
  const guardarB = () => { try { sessionStorage.setItem('medit-registro', JSON.stringify(B)); } catch (e) {} };

  const RECOMENDACIONES = [
    [['db', 'Base de datos aislada por institución', 'La información se mantiene independiente.', 'Activada', 'verde'], ['clipboard', 'Auditoría institucional', 'Registro inmutable de acciones relevantes.', 'Activada', 'verde'], ['shield', 'Roles con passkeys', 'Obligatorias para cuentas privilegiadas.', 'Requerida', 'ambar']],
    [['finger', 'Passkeys / WebAuthn', 'Sin contraseñas para administradores.', 'Requerida', 'ambar'], ['lock', 'TLS 1.3 híbrido post-cuántico', 'X25519 + ML-KEM en todas las conexiones.', 'Activado', 'verde'], ['users', 'RBAC + ABAC', 'Permisos por facultad, programa y periodo.', 'Activado', 'verde']],
    [['key', 'KEK propia en HSM', 'La llave maestra nunca sale del HSM.', 'Requerida', 'ambar'], ['refresh', 'Respaldo inmutable', 'Copias con bloqueo de escritura.', 'Activado', 'verde'], ['globe', 'Residencia de datos', 'Según la ley aplicable a la institución.', 'Definir', 'azul']],
    [['cpu', 'Credenciales en bóveda', 'El Centro de Control solo guarda la referencia.', 'Activado', 'verde'], ['eye', 'Redacción de datos personales', 'Antes de enviar texto al proveedor.', 'Recomendado', 'azul'], ['chart', 'Presupuesto de tokens', 'Alertas al 80 % y 100 %.', 'Activado', 'verde']],
    [['model', 'Modelo MEDIT', 'Campos, dimensiones y fases listos para usar.', 'Sugerido', 'azul'], ['clipboard', 'Versionado', 'Cada cambio publicado queda versionado.', 'Activado', 'verde']],
    [['cap', 'CMA 3.0', 'Primer módulo de negocio.', 'Sugerido', 'azul'], ['plug', 'Tercero integrado', 'Para procesos que hoy usan otro sistema.', 'Sugerido', 'azul']],
    [['checkc', 'Lista de verificación', 'Revisa todo antes de crear la institución.', 'Último paso', 'azul']]
  ];

  P.registro = {
    titulo: 'Registrar universidad',
    render() {
      if (!B) B = nuevoBorrador();
      return `
${migas(['Universidades', 'universidades'], ['Registrar universidad'])}
<div class="cabecera"><div><h1>Registrar nueva universidad</h1><p>Configura la identidad, los datos, la IA, el modelo educativo y los módulos iniciales de la institución.</p></div></div>
<div class="pasos" id="pasos" role="tablist"></div>
<div class="lado"><div class="card" id="paso-cuerpo"></div><div class="card" id="recom"></div></div>
<div class="barra-acciones"><button class="btn" id="r-cancelar">Cancelar</button><button class="btn sec" id="r-borrador">Guardar borrador</button><button class="btn" id="r-atras">${icon('left')}Atrás</button><button class="btn pri" id="r-sig">Continuar ${icon('arrow')}</button></div>`;
    },
    montar(v) {
      const O = Api.opciones();
      const f = (id, label, val, extra) => `<div class="campo ${extra && extra.full ? 'full' : ''}"><label for="${id}">${label}${extra && extra.req ? ' <i>*</i>' : ''}</label><input id="${id}" data-k="${id.slice(2)}" value="${esc(val)}" ${extra && extra.ph ? 'placeholder="' + esc(extra.ph) + '"' : ''} ${extra && extra.type ? 'type="' + extra.type + '"' : ''}>${extra && extra.ayuda ? `<small>${esc(extra.ayuda)}</small>` : ''}<span class="err">${extra && extra.err ? esc(extra.err) : 'Este campo es obligatorio.'}</span></div>`;
      const s = (id, label, val, ops, ayuda) => `<div class="campo"><label for="${id}">${label}</label><select id="${id}" data-k="${id.slice(2)}">${ops.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${ayuda ? `<small>${esc(ayuda)}</small>` : ''}</div>`;
      const cab = (ic, t, d) => `<div class="fila" style="margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid var(--line)"><span class="tile">${icon(ic)}</span><div><h2>${t}</h2><p class="muted small">${d}</p></div></div>`;
      const tog = (k, t, d, dis) => `<label class="opcion ${B[k] ? 'on' : ''}" style="align-items:center"><div style="flex:1"><b>${t}</b><span>${d}</span></div><span class="sw"><input type="checkbox" data-b="${k}" ${B[k] ? 'checked' : ''} ${dis ? 'disabled' : ''}><span></span></span></label>`;

      const cuerpos = [
        () => `${cab('bank', 'Información institucional', 'Datos principales que identifican a la institución en el ecosistema.')}
          <div class="form">
            ${f('r-nombre', 'Nombre de la institución', B.nombre, { req: true, full: true, ph: 'Universidad Tecnológica Regional', ayuda: 'Nombre oficial de la institución.' })}
            ${f('r-sigla', 'Sigla', B.sigla, { req: true, ph: 'UTR' })}
            ${f('r-codigo', 'Identificador institucional', B.codigo, { req: true, ph: 'UTR-007', ayuda: 'Código único dentro del ecosistema.', err: 'Obligatorio y sin repetir.' })}
            ${f('r-dominio', 'Dominio institucional', B.dominio, { req: true, ph: 'utr.edu.co', ayuda: 'Dominio de correo y servicios.', err: 'Escribe un dominio válido, como utr.edu.co' })}
            ${s('r-pais', 'País', B.pais, O.paises)}
            ${f('r-ciudad', 'Ciudad', B.ciudad, { ph: 'Tunja' })}
            <div class="campo"><span class="etq">Escudo o logotipo</span><div class="subir" id="subir">${B.logo ? `<img src="${esc(B.logo)}" alt="Logotipo cargado">` : `${icon('upload')}<span class="muted small">PNG, JPG o SVG. Máx. 5 MB.</span>`}<input type="file" id="r-logo" accept="image/png,image/jpeg,image/svg+xml" aria-label="Cargar logotipo"></div></div>
            <div class="campo"><span class="etq">Color institucional</span><div class="colores" id="colores">${O.colores.map(c => `<button type="button" data-color="${c}" class="${c === B.color ? 'on' : ''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</div>
              <div class="vista-marca" style="--c:${esc(B.color)};margin-top:12px">${B.logo ? `<img src="${esc(B.logo)}" alt="" style="height:40px;background:#fff;border-radius:8px;padding:4px">` : `<span class="escudo" style="background:rgb(255 255 255 / .2)">${esc((B.sigla || 'U').slice(0, 3))}</span>`}<div><b>${esc(B.sigla || 'Sigla')}</b><span class="small">${esc(B.nombre || 'Nombre de la institución')}</span></div></div></div>
          </div>
          <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--line)"><div class="fila" style="margin-bottom:14px"><span class="tile sm">${icon('users')}</span><div><h3>Administrador inicial</h3><p class="muted small">Persona que gestionará la institución en MEDIT.</p></div></div>
            <div class="form">${f('r-adminNombre', 'Nombre completo', B.adminNombre, { req: true, ph: 'Laura Gómez Rincón' })}${f('r-adminCorreo', 'Correo institucional', B.adminCorreo, { req: true, type: 'email', ph: 'laura.gomez@utr.edu.co', err: 'Debe ser un correo del dominio institucional.' })}</div></div>`,
        () => `${cab('finger', 'Identidad y acceso', 'Cómo inician sesión los usuarios y qué controles se exigen.')}
          <div class="form">${s('r-idp', 'Proveedor de identidad (IdP)', B.idp, O.idp, 'Federación SSO con el directorio de la institución.')}${f('r-ssoDominio', 'Dominio de inicio de sesión', B.ssoDominio || B.dominio, { ph: 'utr.edu.co' })}</div>
          <div class="pila" style="margin-top:16px">${tog('passkeys', 'Passkeys obligatorias para roles privilegiados', 'Administradores, aprobadores y emisión de registros EPC. No se puede desactivar.', true)}${tog('abac', 'Permisos por contexto (ABAC)', 'Restringe por facultad, programa, curso y periodo además del rol.')}
          <div class="opcion" style="cursor:default"><span class="tile sm violet">${icon('lock')}</span><div><b>TLS 1.3 híbrido post-cuántico</b><span>Intercambio de llaves X25519MLKEM768 activo por defecto, y mTLS entre servicios internos.</span></div>${pill('Activo', 'verde')}</div><div class="opcion" style="cursor:default"><span class="tile sm amber">${icon('key')}</span><div><b>Cifrado de datos sensibles por campo</b><span>Documento, salud, notas disciplinarias y datos financieros se cifran con la KEK de la institución.</span></div>${pill('Activo', 'verde')}</div></div>`,
        () => `${cab('db', 'Datos e infraestructura', 'Dónde viven los datos de la institución y cómo se protegen.')}
          <span class="etq">Nivel de aislamiento</span><div class="grid g3" style="margin:8px 0 18px">${O.nivelesDatos.map(n => `<label class="opcion ${B.nivel === n.id ? 'on' : ''}"><input type="radio" name="nivel" data-nivel="${n.id}" ${B.nivel === n.id ? 'checked' : ''}><div><b>${n.titulo}</b><span>${esc(n.perfil)}</span></div></label>`).join('')}</div>
          <p class="muted small" style="margin:-8px 0 16px">${esc(O.nivelesDatos.find(n => n.id === B.nivel).detalle)}</p>
          <div class="form">${s('r-motor', 'Base de datos', B.motor, O.motores)}${s('r-despliegue', 'Despliegue', B.despliegue, O.despliegues)}${s('r-residencia', 'Residencia de los datos', B.residencia, O.residencias)}${s('r-hsm', 'HSM para la llave KEK', B.hsm, O.hsm, 'La llave maestra de la institución se genera y queda en el HSM.')}${s('r-respaldo', 'Frecuencia de respaldo', B.respaldo, ['Cada 6 h + PITR', 'Cada 12 h + PITR', 'Diario + PITR'])}${s('r-retencion', 'Retención', B.retencion, ['14 días', '30 días', '35 días', '90 días'])}</div>`,
        () => `${cab('cpu', 'Inteligencia artificial', 'Proveedor de IA que usará el Orquestador para esta institución.')}
          ${tog('iaAhora', 'Configurar el proveedor ahora', 'Si lo dejas para después, las funciones de IA quedan apagadas hasta registrar una credencial.')}
          ${B.iaAhora ? `<div class="form" style="margin-top:16px">${s('r-iaProveedor', 'Proveedor', Api.proveedorIA(B.iaProveedor).nombre, Api.proveedoresIA().map(p => p.nombre))}${s('r-iaModelo', 'Modelo', B.iaModelo, Api.proveedorIA(B.iaProveedor).modelos)}
            <div class="campo"><label for="r-clave">Clave de API</label><input id="r-clave" type="password" autocomplete="off" placeholder="Se envía directo a la bóveda"><small>No se guarda en el Centro de Control: solo la referencia vault://${esc((B.sigla || 'inst').toLowerCase())}/ia/…</small></div>
            ${f('r-iaPresupuesto', 'Presupuesto mensual (millones de tokens)', B.iaPresupuesto, { type: 'number' })}</div>
            <div style="margin-top:14px">${tog('piiGateway', 'Redactar datos personales antes de enviarlos al proveedor', 'Recomendado. Nombres, documentos y correos se reemplazan por referencias.')}</div>` : ''}`,
        () => `${cab('model', 'Modelo educativo', 'Punto de partida para el CMA 3.0 de la institución. Se puede ajustar después.')}
          <div class="grid g3">${[['medit-ucund', 'MEDIT 2.ª edición', '3 campos, 7 dimensiones, 9 fases'], ['medit-base', 'Plantilla base', '2 campos, 4 dimensiones, 4 fases'], ['vacio', 'En blanco', 'La institución define su modelo']].map(([id, t, d]) => `<label class="opcion ${B.plantilla === id ? 'on' : ''}"><input type="radio" name="plantilla" data-plantilla="${id}" ${B.plantilla === id ? 'checked' : ''}><div><b>${t}</b><span>${d}</span></div></label>`).join('')}</div>
          <span class="etq" style="display:block;margin:18px 0 8px">Campos habilitados</span><div class="grid g3">${['institucional', 'disciplinar', 'cultural'].map(c => `<label class="opcion ${B.campos[c] ? 'on' : ''}"><input type="checkbox" data-campo="${c}" ${B.campos[c] ? 'checked' : ''}><div><b>Campo ${c}</b></div></label>`).join('')}</div>`,
        () => `${cab('grid', 'Módulos iniciales', 'Los servicios de plataforma vienen incluidos. Elige los módulos de negocio y su modo de operación.')}
          <div class="fila wrap" style="gap:8px;margin-bottom:16px">${Api.servicios().map(x => `<span class="nodo">${icon(x.icono)}${esc(x.corto)}</span>`).join('')}</div>
          <div class="lista">${Api.modulos().filter(m => m.estadoCatalogo === 'Disponible').map(m => { const c = B.modulos[m.id] || { activo: false, modo: m.modos[0] }; return `<div style="flex-wrap:wrap"><span class="tile sm ${m.tono}">${icon(m.icono)}</span><div class="tx" style="min-width:160px"><b>${esc(m.nombre)}</b><span>${esc(m.subtitulo)}</span></div>${c.activo ? `<select class="control" data-modo="${m.id}" style="width:auto;min-height:38px" aria-label="Modo de ${esc(m.nombre)}">${m.modos.map(mo => `<option ${mo === c.modo ? 'selected' : ''}>${mo}</option>`).join('')}</select>` : ''}<label class="sw"><input type="checkbox" data-mod="${m.id}" ${c.activo ? 'checked' : ''} aria-label="Activar ${esc(m.nombre)}"><span></span></label></div>`; }).join('')}</div>`,
        () => {
          const mods = Object.entries(B.modulos).filter(([, c]) => c.activo);
          const bloque = (t, paso, filas) => `<div class="card" style="box-shadow:none;padding:16px"><div class="fila entre"><h3>${t}</h3><button class="link small" data-ir-paso="${paso}">Editar</button></div><div class="lista small">${filas.map(([a, b]) => `<div><span class="tx muted">${a}</span><b>${esc(b)}</b></div>`).join('')}</div></div>`;
          return `${cab('checkc', 'Revisión y creación', 'Confirma la configuración. Al crear, se aprovisiona la base de datos y se genera la llave KEK.')}
          <div class="grid g2">
            ${bloque('Institución', 0, [['Nombre', B.nombre], ['Código', B.codigo], ['Dominio', B.dominio], ['País', B.pais], ['Administrador', B.adminNombre + ' · ' + B.adminCorreo]])}
            ${bloque('Identidad', 1, [['IdP', B.idp], ['Passkeys', 'Obligatorias para privilegiados'], ['ABAC', B.abac ? 'Activado' : 'Desactivado'], ['TLS', '1.3 híbrido post-cuántico']])}
            ${bloque('Datos', 2, [['Nivel', B.nivel], ['Base de datos', B.motor], ['Residencia', B.residencia], ['Llave KEK', B.hsm], ['Respaldo', B.respaldo + ' · ' + B.retencion]])}
            ${bloque('IA', 3, B.iaAhora ? [['Proveedor', Api.proveedorIA(B.iaProveedor).nombre], ['Modelo', B.iaModelo], ['Presupuesto', B.iaPresupuesto + ' M tokens/mes'], ['Datos personales', B.piiGateway ? 'Redactados' : 'Sin redacción']] : [['Proveedor', 'Se configura después']])}
            ${bloque('Modelo educativo', 4, [['Plantilla', { 'medit-ucund': 'MEDIT 2.ª edición', 'medit-base': 'Plantilla base', vacio: 'En blanco' }[B.plantilla]], ['Campos', Object.keys(B.campos).filter(k => B.campos[k]).join(', ') || 'Ninguno']])}
            ${bloque('Módulos de negocio', 5, mods.length ? mods.map(([id, c]) => [Api.modulo(id).nombre, c.modo]) : [['Ninguno', '—']])}
          </div>
          <div class="aviso info" style="margin-top:16px;font-weight:500">${icon('info')}<span class="small">La institución queda en estado «En configuración» hasta que su administrador inicial registre su passkey.</span></div>`;
        }
      ];

      const pintar = () => {
        v.querySelector('#pasos').innerHTML = PASOS.map((p, k) => `<button class="paso ${k === B.paso ? 'on' : k < B.paso ? 'ok' : ''}" data-paso="${k}" role="tab" aria-selected="${k === B.paso}"><span class="num">${k < B.paso ? icon('check') : k + 1}</span>${p}</button>`).join('');
        v.querySelector('#paso-cuerpo').innerHTML = cuerpos[B.paso]();
        v.querySelector('#recom').innerHTML = `<div class="fila" style="margin-bottom:14px"><span class="tile">${icon('settings')}</span><div><h2>Configuración recomendada</h2><p class="muted small">Sugerida para una incorporación segura y gobernada.</p></div></div><div class="lista">${RECOMENDACIONES[B.paso].map(([ic, t, d, e, tono]) => `<div><span class="tile sm">${icon(ic)}</span><div class="tx"><b>${t}</b><span>${d}</span></div>${pill(e, tono)}</div>`).join('')}</div><div class="aviso info" style="margin-top:14px;font-weight:500">${icon('info')}<span class="small">Los datos académicos permanecen bajo la administración de la institución.</span></div>`;
        v.querySelector('#r-atras').disabled = B.paso === 0;
        v.querySelector('#r-sig').innerHTML = B.paso === PASOS.length - 1 ? icon('rocket') + 'Crear institución' : 'Continuar ' + icon('arrow');
        guardarB();
      };
      const validar = () => {
        if (B.paso !== 0) return true;
        let ok = true;
        const marca = (id, mal) => { const c = v.querySelector('#' + id).closest('.campo'); c.classList.toggle('error', mal); if (mal && ok) { v.querySelector('#' + id).focus(); ok = false; } };
        marca('r-nombre', !B.nombre.trim());
        marca('r-sigla', !B.sigla.trim());
        marca('r-codigo', !B.codigo.trim() || Api.instituciones().some(i => i.codigo.toLowerCase() === B.codigo.trim().toLowerCase()));
        marca('r-dominio', !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(B.dominio.trim()));
        marca('r-adminNombre', !B.adminNombre.trim());
        marca('r-adminCorreo', !B.adminCorreo.toLowerCase().endsWith('@' + B.dominio.trim().toLowerCase()) || !B.dominio.trim());
        return ok;
      };
      const crear = () => {
        const id = B.sigla.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now().toString(36).slice(-4);
        const modulos = {}; Api.modulos().forEach(m => { modulos[m.id] = B.modulos[m.id] && B.modulos[m.id].activo ? { activo: true, modo: B.modulos[m.id].modo } : { activo: false, modo: m.modos[0] }; });
        const d = new Date(), hoy = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const nueva = {
          id, codigo: B.codigo.trim().toUpperCase(), nombre: B.nombre.trim(), sigla: B.sigla.trim(), tipo: B.tipo, dominio: B.dominio.trim().toLowerCase(), pais: B.pais, ciudad: B.ciudad, estado: 'En configuración', color: B.color, logo: B.logo, actividad: 'Ahora',
          admin: { nombre: B.adminNombre, correo: B.adminCorreo },
          metricas: { usuarios: 0, variacionUsuarios: 0, eventosMes: 0, disponibilidad: 100 },
          datos: { nivel: B.nivel, motor: B.motor, despliegue: B.despliegue, proveedorNube: B.hsm.split(' ')[0], residencia: B.residencia, region: B.residencia, respaldo: { frecuencia: B.respaldo, retencion: B.retencion, ultimo: 'Pendiente', rpo: '30 min', rto: '6 h', inmutable: true }, llave: { tipo: 'KEK por institución', hsm: B.hsm, alias: 'kek-' + B.sigla.toLowerCase().replace(/[^a-z0-9]/g, '') + '-01', algoritmo: 'AES-256-GCM', ultimaRotacion: hoy, rotacionDias: 180 }, vectorStore: 'Colección aislada', almacenamiento: 'Object storage con bloqueo' },
          seguridad: { sso: B.idp, passkeysAdmins: 0, tls: 'TLS 1.3 híbrido X25519MLKEM768', mfa: 'Passkeys obligatorias para roles privilegiados' },
          ia: { proveedorPorDefecto: null, presupuestoTokens: (+B.iaPresupuesto || 0) * 1e6, consumoTokens: 0 },
          modulos, integraciones: [],
          pendientes: [{ prioridad: 'Alta', titulo: 'Registrar la passkey del administrador inicial', detalle: 'Se envió la invitación a ' + B.adminCorreo + '.', accion: 'Ver seguridad', ruta: 'seguridad' }],
          modeloEducativo: B.plantilla === 'vacio' ? 'medit-base' : B.plantilla
        };
        Api.registrar(nueva);
        if (B.iaAhora) { const p = Api.proveedorIA(B.iaProveedor); Api.agregarCredencial({ institucion: id, proveedor: p.id, alias: p.nombre + ' institucional', modelo: B.iaModelo, secreto: 'vault://' + id + '/ia/' + p.id, estado: 'Verificada', ultimaPrueba: 'Ahora', usos: ['Agentes CMA 3.0'] }); }
        else nueva.pendientes.push({ prioridad: 'Media', titulo: 'Configurar el proveedor de IA', detalle: 'Las funciones de IA están apagadas.', accion: 'Ir a IA', ruta: 'ia' });
        B = null; try { sessionStorage.removeItem('medit-registro'); } catch (e) {}
        modal({ titulo: nueva.nombre + ' quedó registrada', icono: 'checkc', tono: 'green', cuerpo: `<ul class="checks"><li>${icon('checkc')}Base de datos ${esc(nueva.datos.nivel)} aprovisionada</li><li>${icon('checkc')}Llave ${esc(nueva.datos.llave.alias)} generada en ${esc(nueva.datos.llave.hsm)}</li><li>${icon('checkc')}${activos(nueva).length} módulos de negocio activados</li><li>${icon('checkc')}Invitación enviada a ${esc(nueva.admin.correo)}</li></ul>`, botones: [{ texto: 'Ir a la institución', clase: 'pri', accion: () => { location.hash = 'universidad-' + id; } }] });
      };

      v.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        if (e.target.tagName === 'SELECT') return;
        B[k] = e.target.value; e.target.closest('.campo').classList.remove('error');
        if (['nombre', 'sigla'].includes(k)) { const vm = v.querySelector('.vista-marca'); if (vm) { vm.querySelector('b').textContent = B.sigla || 'Sigla'; vm.querySelector('.small').textContent = B.nombre || 'Nombre de la institución'; const es = vm.querySelector('.escudo'); if (es) es.textContent = (B.sigla || 'U').slice(0, 3); } }
        guardarB();
      });
      v.addEventListener('change', e => {
        const t = e.target;
        if (t.tagName === 'SELECT' && t.dataset.k) {
          if (t.dataset.k === 'iaProveedor') { const p = Api.proveedoresIA().find(x => x.nombre === t.value); B.iaProveedor = p.id; B.iaModelo = p.modelos[0]; }
          else B[t.dataset.k] = t.value;
          if (t.dataset.k === 'nivel' || t.dataset.k === 'iaProveedor') pintar(); else guardarB();
        }
        if (t.dataset.b) { B[t.dataset.b] = t.checked; pintar(); }
        if (t.dataset.nivel) { B.nivel = t.dataset.nivel; B.motor = { Silo: 'PostgreSQL 17 dedicado', Bridge: 'PostgreSQL 17 · esquema por institución', Pool: 'PostgreSQL 17 compartido · RLS' }[B.nivel]; B.despliegue = B.nivel === 'Silo' ? 'Nube del cliente' : 'SaaS gestionado'; pintar(); }
        if (t.dataset.plantilla) { B.plantilla = t.dataset.plantilla; if (B.plantilla === 'medit-base') B.campos = { institucional: true, disciplinar: true, cultural: false }; else if (B.plantilla === 'medit-ucund') B.campos = { institucional: true, disciplinar: true, cultural: true }; pintar(); }
        if (t.dataset.campo) { B.campos[t.dataset.campo] = t.checked; pintar(); }
        if (t.dataset.mod) { const m = Api.modulo(t.dataset.mod); B.modulos[m.id] = { activo: t.checked, modo: (B.modulos[m.id] || {}).modo || m.modos[0] }; pintar(); }
        if (t.dataset.modo) { B.modulos[t.dataset.modo].modo = t.value; guardarB(); }
        if (t.id === 'r-logo' && t.files[0]) {
          if (t.files[0].size > 5 * 1024 * 1024) { toast('La imagen supera 5 MB'); return; }
          const fr = new FileReader(); fr.onload = () => { B.logo = fr.result; pintar(); }; fr.readAsDataURL(t.files[0]);
        }
      });
      v.addEventListener('click', e => {
        const c = e.target.closest('[data-color]'); if (c) { B.color = c.dataset.color; pintar(); return; }
        const p = e.target.closest('[data-paso]'); if (p) { const k = +p.dataset.paso; if (k <= B.paso || validar()) { B.paso = k; pintar(); } return; }
        const ip = e.target.closest('[data-ir-paso]'); if (ip) { B.paso = +ip.dataset.irPaso; pintar(); }
      });
      v.querySelector('#r-sig').onclick = () => { if (!validar()) return; if (B.paso === PASOS.length - 1) return crear(); B.paso++; pintar(); v.querySelector('#pasos').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      v.querySelector('#r-atras').onclick = () => { if (B.paso) { B.paso--; pintar(); } };
      v.querySelector('#r-borrador').onclick = () => { guardarB(); toast('Borrador guardado. Puedes retomarlo después.'); };
      v.querySelector('#r-cancelar').onclick = () => confirmar('¿Descartar el registro?', 'Se pierde la información que llevas en este asistente.', () => { B = null; try { sessionStorage.removeItem('medit-registro'); } catch (e) {} location.hash = 'universidades'; }, { boton: 'Descartar', peligro: true });
      pintar();
    }
  };

  // ========================= PROVEEDORES DE IA =========================
  P.ia = {
    titulo: 'Proveedores de IA',
    render(id) {
      const C = Api.credenciales(id), I = id ? [Api.institucion(id)].filter(Boolean) : Api.instituciones();
      const consumo = I.reduce((a, i) => a + i.ia.consumoTokens, 0), presu = I.reduce((a, i) => a + i.ia.presupuestoTokens, 0);
      return `
${migas(['Configuración', 'ia'], ['Proveedores y credenciales de IA'])}
<div class="cabecera"><div><h1>Proveedores de IA</h1><p>Cada institución trae sus propios proveedores. Las claves viven en la bóveda de secretos, nunca en la base de datos.</p></div><div class="fila wrap">${selectorInst('ia-inst', id, true)}<button class="btn pri" id="nueva-cred">${icon('plus')}Agregar credencial</button></div></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Credenciales registradas', valor: C.length, tono: 'violet', icono: 'key', pill: pill(C.filter(c => c.estado === 'Verificada').length + ' verificadas', 'verde') })}
  ${kpi({ titulo: 'Proveedores en uso', valor: new Set(C.map(c => c.proveedor)).size, tono: 'blue', icono: 'cpu', pill: pill('Multi-proveedor', 'azul') })}
  ${kpi({ titulo: 'Tokens este mes', valor: millones(consumo), tono: 'green', icono: 'chart', pill: pill(Math.round(consumo / (presu || 1) * 100) + ' % del presupuesto', 'azul'), serie: Api.series().tokensDiarios })}
  ${kpi({ titulo: 'Datos personales redactados', valor: '100 %', tono: 'amber', icono: 'eye', pill: pill('Antes del proveedor', 'verde') })}
</div>
<div class="lado" style="margin-top:16px">
  <div class="pila">
    <div class="card"><div class="card-h"><div><h2>Credenciales</h2><p>Solo se guarda la referencia al secreto. Probar la conexión no expone la clave.</p></div></div>
      ${C.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Credencial</th><th>Institución</th><th>Proveedor y modelo</th><th>Estado</th><th></th></tr></thead><tbody>${C.map(c => { const inst = Api.institucion(c.institucion) || {}; const def = inst.ia && inst.ia.proveedorPorDefecto === c.id; return `<tr><td class="primera"><b>${esc(c.alias)}</b>${def ? ' ' + pill('Por defecto', 'azul') : ''}<br><span class="muted small">${esc(c.usos.join(' · '))}</span><br><code class="small muted">${esc(c.secreto)}</code></td><td>${esc(inst.sigla || '')}</td><td>${esc(Api.proveedorIA(c.proveedor).nombre)}<br><span class="muted small">${esc(c.modelo)}</span></td><td>${pill(c.estado)}<br><span class="muted small">${esc(c.ultimaPrueba)}</span></td><td><div class="fila" style="gap:6px;justify-content:flex-end"><button class="btn mini" data-probar="${c.id}">Probar</button>${def ? '' : `<button class="btn mini" data-def="${c.id}">Usar por defecto</button>`}<button class="btn mini icono peligro" data-revocar="${c.id}" aria-label="Revocar">${icon('trash')}</button></div></td></tr>`; }).join('')}</tbody></table></div>` : `<div class="aviso">${icon('alert')}<span>Esta institución no tiene credenciales de IA. Agrega una para activar las funciones de IA.</span></div>`}
    </div>
    <div class="card"><div class="card-h"><div><h2>Presupuesto mensual de tokens</h2><p>Alertas al 80 % y corte suave al 100 %.</p></div></div>
      <div class="lista">${I.map(i => { const pct = i.ia.presupuestoTokens ? Math.round(i.ia.consumoTokens / i.ia.presupuestoTokens * 100) : 0; return `<div style="flex-wrap:wrap">${escudo(i)}<div class="tx" style="min-width:180px"><b>${esc(i.nombre)}</b><span>${millones(i.ia.consumoTokens)} de ${millones(i.ia.presupuestoTokens)} tokens · ${pct} %</span><div class="barra ${pct >= 90 ? 'rojo' : pct >= 80 ? 'ambar' : 'azul'}" style="margin-top:6px"><i style="width:${Math.min(pct, 100)}%"></i></div></div><button class="btn mini" data-presu="${i.id}">Ajustar</button></div>`; }).join('')}</div>
    </div>
  </div>
  <div class="pila">
    <div class="card"><h2 style="margin-bottom:12px">Proveedores compatibles</h2><div class="lista">${Api.proveedoresIA().map(p => `<div><span class="tile sm ${p.tipo === 'Local' ? 'green' : 'violet'}">${icon(p.tipo === 'Local' ? 'server' : 'cloud')}</span><div class="tx"><b>${esc(p.nombre)}</b><span>${esc(p.modelos.join(', '))}</span></div>${pill(p.tipo, p.tipo === 'Local' ? 'verde' : 'azul')}</div>`).join('')}</div></div>
    <div class="card"><h2 style="margin-bottom:12px">Reglas del orquestador</h2><ul class="checks"><li>${icon('checkc')}Redacción de datos personales antes de llamar al proveedor</li><li>${icon('checkc')}Datos sensibles se enrutan al modelo local de la institución</li><li>${icon('checkc')}Bitácora de decisiones de IA con sello EPC</li><li>${icon('checkc')}Los agentes consultan datos solo a través del módulo dueño</li></ul></div>
  </div>
</div>`;
    },
    montar(v, id) {
      v.querySelector('#ia-inst').onchange = e => location.hash = e.target.value ? 'ia-' + e.target.value : 'ia';
      v.addEventListener('click', e => {
        const pr = e.target.closest('[data-probar]');
        if (pr) { pr.disabled = true; pr.textContent = 'Probando…'; setTimeout(() => { Api.probarCredencial(pr.dataset.probar); toast('Conexión verificada: el proveedor respondió en 412 ms'); App.render(); }, 900); return; }
        const d = e.target.closest('[data-def]'); if (d) { const c = Api.credenciales().find(x => x.id === d.dataset.def); Api.porDefectoIA(c.institucion, c.id); toast('Proveedor por defecto actualizado'); App.render(); return; }
        const r = e.target.closest('[data-revocar]'); if (r) { const c = Api.credenciales().find(x => x.id === r.dataset.revocar); confirmar('¿Revocar «' + c.alias + '»?', 'El secreto se elimina de la bóveda y las funciones que lo usan pasan al siguiente proveedor disponible.', () => { Api.eliminarCredencial(c.id); toast('Credencial revocada'); App.render(); }, { boton: 'Revocar', peligro: true }); return; }
        const p = e.target.closest('[data-presu]'); if (p) { const i = Api.institucion(p.dataset.presu); modal({ titulo: 'Presupuesto de ' + i.sigla, icono: 'chart', cuerpo: `<div class="campo"><label for="pz">Millones de tokens al mes</label><input id="pz" type="number" min="0" step="1" value="${i.ia.presupuestoTokens / 1e6}"></div>`, botones: [{ texto: 'Cancelar' }, { texto: 'Guardar', clase: 'pri', accion: mv => { Api.presupuestoIA(i.id, Math.max(0, +mv.querySelector('#pz').value || 0) * 1e6); toast('Presupuesto actualizado'); App.render(); } }] }); }
      });
      v.querySelector('#nueva-cred').onclick = () => {
        const provs = Api.proveedoresIA();
        modal({ titulo: 'Agregar credencial de IA', icono: 'key', tono: 'violet', sub: 'La clave se envía a la bóveda de secretos. Aquí solo queda su referencia.', cuerpo: `<div class="form">
          <div class="campo full"><label for="c-inst">Institución</label>${selectorInst('c-inst', id || 'ucund').replace('class="control" style="width:auto;min-width:240px"', '')}</div>
          <div class="campo"><label for="c-prov">Proveedor</label><select id="c-prov">${provs.map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select></div>
          <div class="campo"><label for="c-mod">Modelo</label><select id="c-mod">${provs[0].modelos.map(m => `<option>${esc(m)}</option>`).join('')}</select></div>
          <div class="campo full"><label for="c-alias">Nombre de la credencial</label><input id="c-alias" placeholder="Ej.: Azure OpenAI institucional"></div>
          <div class="campo full"><label for="c-key">Clave de API</label><input id="c-key" type="password" autocomplete="off" placeholder="sk-…"><small>No se almacena en el Centro de Control.</small></div></div>`,
          alAbrir: mv => { mv.querySelector('#c-prov').onchange = e => { mv.querySelector('#c-mod').innerHTML = Api.proveedorIA(e.target.value).modelos.map(m => `<option>${esc(m)}</option>`).join(''); }; },
          botones: [{ texto: 'Cancelar' }, { texto: 'Guardar y probar', clase: 'pri', accion: mv => {
            const inst = mv.querySelector('#c-inst').value, prov = mv.querySelector('#c-prov').value, alias = mv.querySelector('#c-alias').value.trim() || Api.proveedorIA(prov).nombre + ' institucional';
            if (!mv.querySelector('#c-key').value.trim()) { const k = mv.querySelector('#c-key'); k.style.borderColor = 'var(--rojo)'; k.focus(); return false; }
            Api.agregarCredencial({ institucion: inst, proveedor: prov, alias, modelo: mv.querySelector('#c-mod').value, secreto: 'vault://' + inst + '/ia/' + prov, estado: 'Verificada', ultimaPrueba: 'Ahora', usos: ['Agentes CMA 3.0'] });
            toast('Credencial guardada en la bóveda y verificada'); App.render();
          } }] });
      };
    }
  };

  // ========================= ROLES Y PRIVILEGIOS =========================
  P.roles = {
    titulo: 'Roles y privilegios',
    render() {
      const R = Api.roles();
      return `
${migas(['Configuración', 'roles'], ['Roles y privilegios'])}
<div class="cabecera"><div><h1>Roles y privilegios</h1><p>Define qué puede hacer cada rol en el ecosistema y dentro de cada institución.</p></div><div class="fila wrap"><span class="pill ambar oculto" id="r-sucio">Cambios sin guardar</span><button class="btn" id="nuevo-rol">${icon('plus')}Nuevo rol</button><button class="btn pri" id="g-matriz" disabled>${icon('save')}Guardar cambios</button></div></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Roles definidos', valor: R.length, tono: 'blue', icono: 'users', pill: pill(R.filter(r => r.ambito === 'Ecosistema').length + ' del ecosistema', 'azul') })}
  ${kpi({ titulo: 'Privilegios', valor: Api.privilegios().reduce((a, g) => a + g.items.length, 0), tono: 'violet', icono: 'key', pill: pill(Api.privilegios().length + ' grupos', 'violeta') })}
  ${kpi({ titulo: 'Roles con passkey obligatoria', valor: R.filter(r => r.passkey).length, tono: 'green', icono: 'finger', pill: pill('Privilegiados', 'verde') })}
  ${kpi({ titulo: 'Usuarios asignados', valor: num(R.reduce((a, r) => a + r.usuarios, 0)), tono: 'amber', icono: 'users', pill: pill('Ilustrativo', 'ambar') })}
</div>
<div class="card" style="margin-top:16px"><div class="card-h"><div><h2>Matriz de privilegios</h2><p>Marca o desmarca para conceder privilegios. Los permisos por contexto (facultad, programa, periodo) se aplican encima del rol.</p></div><div class="seg" id="ambito"><button class="on" data-a="">Todos</button><button data-a="Ecosistema">Ecosistema</button><button data-a="Institución">Institución</button></div></div>
  <div class="scroll" id="matriz"></div></div>
<div class="grid g3" style="margin-top:16px">${R.map(r => `<div class="card"><div class="fila entre"><b>${esc(r.nombre)}</b>${pill(r.ambito, r.ambito === 'Ecosistema' ? 'violeta' : 'teal')}</div><p class="muted small" style="margin:6px 0 10px">${esc(r.descripcion)}</p><div class="fila wrap small" style="gap:8px"><span class="fila" style="gap:6px">${icon('users')}${num(r.usuarios)} usuarios</span>${r.passkey ? pill('Passkey obligatoria', 'verde') : pill('Passkey opcional', '')}</div></div>`).join('')}</div>`;
    },
    montar(v) {
      let M = JSON.parse(JSON.stringify(Api.matriz())), amb = '';
      const orig = JSON.stringify(M);
      const pintar = () => {
        const R = Api.roles().filter(r => !amb || r.ambito === amb);
        v.querySelector('#matriz').innerHTML = `<table class="matriz"><thead><tr><th>Privilegio</th>${R.map(r => `<th>${esc(r.nombre)}<small>${esc(r.ambito)}</small></th>`).join('')}</tr></thead><tbody>${Api.privilegios().map(g => `<tr><td class="g" colspan="${R.length + 1}">${esc(g.grupo)}</td></tr>` + g.items.map(p => `<tr><td>${esc(p.nombre)}</td>${R.map(r => `<td><input type="checkbox" data-r="${r.id}" data-p="${p.id}" ${(M[r.id] || []).includes(p.id) ? 'checked' : ''} ${r.id === 'admin-eco' ? 'disabled title="El administrador del ecosistema conserva todos los privilegios"' : ''} aria-label="${esc(p.nombre)} para ${esc(r.nombre)}"></td>`).join('')}</tr>`).join('')).join('')}</tbody></table>`;
        const s = JSON.stringify(M) !== orig; v.querySelector('#r-sucio').classList.toggle('oculto', !s); v.querySelector('#g-matriz').disabled = !s;
      };
      v.querySelector('#matriz').addEventListener('change', e => { const c = e.target; const l = M[c.dataset.r] = M[c.dataset.r] || []; if (c.checked) l.push(c.dataset.p); else l.splice(l.indexOf(c.dataset.p), 1); pintar(); });
      v.querySelector('#ambito').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; amb = b.dataset.a; v.querySelectorAll('#ambito button').forEach(x => x.classList.toggle('on', x === b)); pintar(); });
      v.querySelector('#g-matriz').onclick = () => { Api.guardarMatriz(M); toast('Matriz de privilegios guardada'); App.render(); };
      v.querySelector('#nuevo-rol').onclick = () => modal({ titulo: 'Nuevo rol', icono: 'users', cuerpo: `<div class="form"><div class="campo full"><label for="nr-n">Nombre del rol</label><input id="nr-n" placeholder="Ej.: Coordinador de programa"></div><div class="campo"><label for="nr-a">Ámbito</label><select id="nr-a"><option>Institución</option><option>Ecosistema</option></select></div><div class="campo"><label for="nr-p">Passkey</label><select id="nr-p"><option value="1">Obligatoria</option><option value="0">Opcional</option></select></div><div class="campo full"><label for="nr-d">Descripción</label><input id="nr-d"></div></div>`, botones: [{ texto: 'Cancelar' }, { texto: 'Crear rol', clase: 'pri', accion: mv => { const n = mv.querySelector('#nr-n').value.trim(); if (!n) { mv.querySelector('#nr-n').focus(); return false; } Api.agregarRol({ id: 'rol-' + Date.now().toString(36), nombre: n, ambito: mv.querySelector('#nr-a').value, usuarios: 0, passkey: mv.querySelector('#nr-p').value === '1', descripcion: mv.querySelector('#nr-d').value || 'Rol personalizado.' }); toast('Rol creado. Asígnale privilegios en la matriz.'); App.render(); } }] });
      pintar();
    }
  };

  // ======================= DATOS E INFRAESTRUCTURA =======================
  const diasDesde = f => Math.max(0, Math.round((Date.now() - new Date(f + 'T00:00:00').getTime()) / 864e5));
  P.datos = {
    titulo: 'Datos e infraestructura',
    render(id) {
      const I = Api.instituciones(), sel = Api.institucion(id) || I[0];
      const vencidas = I.filter(i => diasDesde(i.datos.llave.ultimaRotacion) >= i.datos.llave.rotacionDias);
      return `
${migas(['Configuración', 'datos'], ['Datos e infraestructura'])}
<div class="cabecera"><div><h1>Datos e infraestructura</h1><p>Aislamiento, base de datos, residencia, respaldo y llave de cifrado de cada institución.</p></div></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Instituciones en Silo', valor: I.filter(i => i.datos.nivel === 'Silo').length, tono: 'violet', icono: 'server', pill: pill('BD dedicada', 'violeta') })}
  ${kpi({ titulo: 'En Bridge', valor: I.filter(i => i.datos.nivel === 'Bridge').length, tono: 'blue', icono: 'db', pill: pill('Esquema propio + RLS', 'azul') })}
  ${kpi({ titulo: 'En Pool', valor: I.filter(i => i.datos.nivel === 'Pool').length, tono: 'teal', icono: 'layers', pill: pill('Pilotos y demos', 'teal') })}
  ${kpi({ titulo: 'Llaves por rotar', valor: vencidas.length, tono: vencidas.length ? 'amber' : 'green', icono: 'key', pill: pill(vencidas.length ? 'Ciclo cumplido' : 'Al día', vencidas.length ? 'ambar' : 'verde') })}
</div>
<div class="card" style="margin-top:16px"><div class="card-h"><div><h2>Mapa de datos del ecosistema</h2><p>Selecciona una institución para ver y editar su configuración.</p></div></div>
  <table class="stack"><thead><tr><th>Institución</th><th>Nivel</th><th>Base de datos</th><th>Residencia</th><th>Respaldo</th><th>Llave KEK</th></tr></thead><tbody>
  ${I.map(i => { const d = diasDesde(i.datos.llave.ultimaRotacion), venc = d >= i.datos.llave.rotacionDias; return `<tr class="click" data-sel="${esc(i.id)}" ${i.id === sel.id ? 'style="background:var(--azul-claro)"' : ''}><td class="primera"><div class="inst">${escudo(i)}${esc(i.nombre)}</div></td><td>${pill(i.datos.nivel)}</td><td>${esc(i.datos.motor)}</td><td>${esc(i.datos.residencia)}</td><td>${esc(i.datos.respaldo.ultimo)}</td><td>${esc(i.datos.llave.alias)}<br>${venc ? pill('Rotar', 'ambar') : `<span class="muted small">Rotada hace ${d} días</span>`}</td></tr>`; }).join('')}
  </tbody></table></div>
<div class="lado" style="margin-top:16px" id="editor-datos"></div>`;
    },
    montar(v, id) {
      const I = Api.instituciones(), inst = Api.institucion(id) || I[0], O = Api.opciones();
      const d = JSON.parse(JSON.stringify(inst.datos));
      v.querySelector('tbody').addEventListener('click', e => { const tr = e.target.closest('[data-sel]'); if (tr) location.hash = 'datos-' + tr.dataset.sel; });
      const sel = (k, label, ops, val) => `<div class="campo"><label for="d-${k}">${label}</label><select id="d-${k}" data-dk="${k}">${ops.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
      const pintar = () => {
        const dias = diasDesde(d.llave.ultimaRotacion), pct = Math.min(100, dias / d.llave.rotacionDias * 100);
        v.querySelector('#editor-datos').innerHTML = `
<div class="pila">
  <div class="card"><div class="card-h"><div class="fila">${escudo(inst)}<div><h2>${esc(inst.nombre)}</h2><p>${esc(inst.codigo)} · Data plane de la institución</p></div></div><div class="fila"><span class="pill ambar oculto" id="d-sucio">Cambios sin guardar</span><button class="btn pri" id="d-guardar" disabled>${icon('save')}Guardar</button></div></div>
    <span class="etq">Nivel de aislamiento</span>
    <div class="grid g3" style="margin:8px 0 16px">${O.nivelesDatos.map(n => `<label class="opcion ${d.nivel === n.id ? 'on' : ''}"><input type="radio" name="d-nivel" data-nivel="${n.id}" ${d.nivel === n.id ? 'checked' : ''}><div><b>${n.titulo}</b><span>${esc(n.perfil)}</span></div></label>`).join('')}</div>
    <p class="muted small" style="margin-bottom:16px">${esc(O.nivelesDatos.find(n => n.id === d.nivel).detalle)}</p>
    <div class="form">${sel('motor', 'Base de datos', O.motores, d.motor)}${sel('despliegue', 'Despliegue', O.despliegues, d.despliegue)}${sel('residencia', 'Residencia de los datos', O.residencias, d.residencia)}<div class="campo"><label for="d-region">Región o centro de datos</label><input id="d-region" data-dk="region" value="${esc(d.region)}"></div></div>
  </div>
  <div class="grid g2">
    <div class="card"><div class="fila" style="margin-bottom:12px"><span class="tile green">${icon('refresh')}</span><div><h2>Respaldo</h2><p class="muted small">Último: ${esc(d.respaldo.ultimo)}</p></div></div>
      <div class="form" style="grid-template-columns:minmax(0,1fr)">${sel('frecuencia', 'Frecuencia', ['Cada 6 h + PITR', 'Cada 12 h + PITR', 'Diario + PITR', 'Congelado'], d.respaldo.frecuencia)}${sel('retencion', 'Retención', ['14 días', '30 días', '35 días', '90 días'], d.respaldo.retencion)}</div>
      <div class="fila wrap small" style="gap:8px;margin-top:12px">${pill('RPO ' + d.respaldo.rpo, 'azul')}${pill('RTO ' + d.respaldo.rto, 'azul')}${d.respaldo.inmutable ? pill('Copia inmutable', 'verde') : pill('Sin bloqueo de escritura', 'ambar')}</div>
      <button class="btn mini" style="margin-top:12px" id="d-respaldar">${icon('play')}Respaldar ahora</button></div>
    <div class="card"><div class="fila" style="margin-bottom:12px"><span class="tile amber">${icon('key')}</span><div><h2>Llave de cifrado</h2><p class="muted small">${esc(d.llave.tipo)} · ${esc(d.llave.algoritmo)}</p></div></div>
      <div class="lista small"><div><span class="tx muted">Alias</span><b>${esc(d.llave.alias)}</b></div><div><span class="tx muted">Última rotación</span><b>${esc(d.llave.ultimaRotacion)}</b></div></div>
      ${sel('hsm', 'HSM', O.hsm, d.llave.hsm)}
      <div class="fila entre small" style="margin-top:12px"><span>Ciclo de rotación</span><b>${dias} de ${d.llave.rotacionDias} días</b></div><div class="barra ${pct >= 100 ? 'ambar' : 'azul'}" style="margin-top:6px"><i style="width:${pct}%"></i></div>
      <button class="btn mini ${pct >= 100 ? 'pri' : ''}" style="margin-top:12px" id="d-rotar">${icon('refresh')}Rotar llave</button></div>
  </div>
</div>
<div class="card"><h2 style="margin-bottom:4px">Cómo se protege</h2><p class="muted small" style="margin-bottom:14px">Capas del data plane de ${esc(inst.sigla)}</p>
  <div class="mapa">
    <div class="capa"><b>Aplicación</b><div class="nodos"><span class="nodo">${icon('lock')}TLS 1.3 + ML-KEM</span><span class="nodo">${icon('server')}mTLS interno</span><span class="nodo">${icon('finger')}Passkeys</span><span class="nodo">${icon('shieldok')}JWE en mensajes sensibles</span></div></div>
    <div class="capa"><b>Datos · ${esc(d.nivel)}</b><div class="nodos"><span class="nodo on">${icon('db')}${esc(d.motor)}</span><span class="nodo">${icon('cloud')}${esc(d.almacenamiento)}</span><span class="nodo">${icon('layers')}${esc(d.vectorStore)}</span></div></div>
    <div class="capa"><b>Cifrado</b><div class="nodos"><span class="nodo">${icon('key')}Cifrado por campo</span><span class="nodo">${icon('key')}DEK por expediente</span><span class="nodo on">${icon('lock')}KEK ${esc(d.llave.alias)}</span><span class="nodo">${icon('server')}${esc(d.llave.hsm)}</span></div></div>
    <div class="capa"><b>Residencia</b><div class="nodos"><span class="nodo">${icon('globe')}${esc(d.residencia)}</span><span class="nodo">${icon('cloud')}${esc(d.despliegue)}</span></div></div>
  </div>
  <p class="muted small" style="margin-top:12px">La KEK nunca sale del HSM. Las llaves de datos (DEK) se cifran con ella y se pueden revocar por institución.</p></div>`;
        const s = JSON.stringify(d) !== JSON.stringify(inst.datos); v.querySelector('#d-sucio').classList.toggle('oculto', !s); v.querySelector('#d-guardar').disabled = !s;
      };
      v.querySelector('#editor-datos').addEventListener('change', e => {
        const t = e.target;
        if (t.dataset.nivel) { d.nivel = t.dataset.nivel; d.motor = { Silo: 'PostgreSQL 17 dedicado', Bridge: 'PostgreSQL 17 · esquema por institución', Pool: 'PostgreSQL 17 compartido · RLS' }[d.nivel]; }
        const k = t.dataset.dk;
        if (k === 'frecuencia' || k === 'retencion') d.respaldo[k] = t.value; else if (k === 'hsm') d.llave.hsm = t.value; else if (k) d[k] = t.value;
        pintar();
      });
      v.querySelector('#editor-datos').addEventListener('click', e => {
        if (e.target.closest('#d-guardar')) { const cambioNivel = d.nivel !== inst.datos.nivel; const hacer = () => { Api.guardarDatos(inst.id, d); toast('Configuración de datos guardada'); App.render(); }; if (cambioNivel) confirmar('¿Migrar a ' + d.nivel + '?', 'Cambiar el nivel de aislamiento programa una migración de datos con ventana de mantenimiento. Se registra en auditoría.', hacer, { boton: 'Programar migración' }); else hacer(); }
        if (e.target.closest('#d-rotar')) confirmar('¿Rotar la llave ' + d.llave.alias + '?', 'Se genera una nueva versión de la KEK en ' + d.llave.hsm + ' y se re-cifran las llaves de datos. No hay interrupción del servicio.', () => { Api.rotarLlave(inst.id); toast('Llave rotada'); App.render(); }, { boton: 'Rotar llave', icono: 'key' });
        if (e.target.closest('#d-respaldar')) { const b = e.target.closest('#d-respaldar'); b.disabled = true; b.textContent = 'Respaldando…'; setTimeout(() => { inst.datos.respaldo.ultimo = 'Hace un momento'; d.respaldo.ultimo = 'Hace un momento'; toast('Respaldo completado y verificado'); pintar(); }, 1200); }
      });
      pintar();
      if (id && innerWidth < 1080) setTimeout(() => v.querySelector('#editor-datos').scrollIntoView({ block: 'start' }), 50);
    }
  };

  // ============================ INTEGRACIONES ============================
  P.integraciones = {
    titulo: 'Integraciones',
    render() {
      const filas = Api.instituciones().flatMap(i => i.integraciones.map((x, k) => ({ ...x, inst: i, k })));
      return `
${migas(['Configuración', 'integraciones'], ['Integraciones'])}
<div class="cabecera"><div><h1>Integraciones</h1><p>Conexiones con los sistemas que cada institución ya usa. Cada adaptador expone el contrato del futuro módulo propio.</p></div></div>
<div class="grid g4 kpis">
  ${kpi({ titulo: 'Integraciones', valor: filas.length, tono: 'blue', icono: 'plug' })}
  ${kpi({ titulo: 'Operativas', valor: filas.filter(f => f.estado === 'Operativa').length, tono: 'green', icono: 'checkc' })}
  ${kpi({ titulo: 'Por atender', valor: filas.filter(f => f.estado !== 'Operativa').length, tono: 'amber', icono: 'alert' })}
  ${kpi({ titulo: 'Conectores disponibles', valor: 12, tono: 'violet', icono: 'grid', pill: pill('LMS, ERP, correo', 'violeta') })}
</div>
<div class="card" style="margin-top:16px"><div class="card-h"><h2>Todas las integraciones</h2><div class="chips" id="i-f"><button class="chip on" data-f="">Todas</button><button class="chip" data-f="ok">Operativas</button><button class="chip" data-f="mal">Por atender</button></div></div>
  <table class="stack"><thead><tr><th>Sistema</th><th>Institución</th><th>Tipo</th><th>Estado</th><th>Última sincronización</th><th></th></tr></thead><tbody id="i-body">
  ${filas.map(f => `<tr data-e="${f.estado === 'Operativa' ? 'ok' : 'mal'}"><td class="primera"><b>${esc(f.nombre)}</b><br><span class="muted small">${esc(f.descripcion)}</span></td><td>${esc(f.inst.sigla)}</td><td>${esc(f.tipo)}</td><td>${pill(f.estado)}</td><td>${esc(f.ultima)}</td><td>${f.estado === 'Operativa' ? `<button class="btn mini" data-sync="${esc(f.inst.id)}|${f.k}">${icon('refresh')}Sincronizar</button>` : `<button class="btn mini pri" data-sync="${esc(f.inst.id)}|${f.k}">${icon('refresh')}${f.estado === 'Por configurar' ? 'Configurar' : 'Reintentar'}</button>`}</td></tr>`).join('')}
  </tbody></table></div>`;
    },
    montar(v) {
      v.querySelector('#i-f').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; v.querySelectorAll('#i-f .chip').forEach(x => x.classList.toggle('on', x === b)); v.querySelectorAll('#i-body tr').forEach(tr => tr.classList.toggle('oculto', !!b.dataset.f && tr.dataset.e !== b.dataset.f)); });
      v.querySelector('#i-body').addEventListener('click', e => {
        const b = e.target.closest('[data-sync]'); if (!b) return;
        const [iid, k] = b.dataset.sync.split('|'); b.disabled = true; b.textContent = 'Sincronizando…';
        setTimeout(() => { const x = Api.institucion(iid).integraciones[+k]; x.estado = 'Operativa'; x.ultima = 'Hace un momento'; toast(x.nombre + ' sincronizado'); App.render(); }, 1000);
      });
    }
  };

  // ============================== SEGURIDAD ==============================
  // Tres capas de cifrado: tránsito (TLS 1.3 híbrido + mTLS), campo (KEK por institución) y JWE.
  function cifradoHTML() {
    const C = Api.cifrado(); if (!C) return '';
    const [t, c, j] = C.capas;
    return `
<div class="card" style="margin-top:16px">
  <div class="card-h"><div><h2>Cifrado de origen a destino</h2><p>Tres capas que se suman. Solo se cifran por campo los datos sensibles, así el costo de rendimiento es bajo.</p></div>${pill('3 capas activas', 'verde')}</div>
  <div class="grid g3">${C.capas.map((x, k) => `<div class="card" style="box-shadow:none;padding:16px"><div class="fila"><span class="tile ${x.tono}">${icon(x.icono)}</span><div><span class="muted small">Capa ${k + 1}</span><h3>${esc(x.titulo)}</h3></div></div><p class="muted small" style="margin-top:10px">${esc(x.detalle)}</p></div>`).join('')}</div>
  <h3 style="margin:20px 0 10px">Capa 1 · Recorrido de una petición</h3>
  <div class="fila wrap" style="gap:6px">${t.tramos.map((x, k) => `<span class="nodo ${k === 0 || k === t.tramos.length - 1 ? 'on' : ''}">${icon(k === t.tramos.length - 1 ? 'db' : k === 0 ? 'globe' : 'server')}${esc(x)}</span>${k < t.tramos.length - 1 ? `<span class="pill sin violeta small">${icon('lock')}${k === 0 ? 'TLS 1.3 + ML-KEM' : 'mTLS'}</span>` : ''}`).join('')}</div>
  <div class="grid g2" style="margin-top:20px">
    <div><h3 style="margin-bottom:10px">Capa 2 · Campos cifrados en la aplicación</h3>
      <div class="scroll"><table class="stack"><thead><tr><th>Campo</th><th>Módulo dueño</th><th>Búsqueda</th></tr></thead><tbody>${C.camposSensibles.map(f => `<tr><td class="primera"><b>${esc(f.campo)}</b><br><span class="muted small">${esc(f.algoritmo)}</span></td><td>${esc(f.modulo)}</td><td class="muted small">${esc(f.busqueda)}</td></tr>`).join('')}</tbody></table></div>
      <p class="muted small" style="margin-top:8px">Cada valor se cifra con una llave de datos (DEK) que a su vez se cifra con la KEK de la institución, guardada en su HSM.</p></div>
    <div><h3 style="margin-bottom:10px">Capa 3 · Mensajes JWE de punta a punta</h3>
      <div class="lista">${C.usosJWE.map(u => `<div><span class="tile sm teal">${icon('shieldok')}</span><div class="tx"><b>${esc(u.caso)}</b><span>${esc(u.origen)} → ${esc(u.destino)} · firmado y cifrado, solo lo abre el destino</span></div></div>`).join('')}</div></div>
  </div>
</div>`;
  }
  P.seguridad = {
    titulo: 'Seguridad',
    render() {
      const I = Api.instituciones();
      const prom = Math.round(I.reduce((a, i) => a + i.seguridad.passkeysAdmins, 0) / I.length);
      return `
${migas(['Gobierno', 'seguridad'], ['Seguridad'])}
<div class="cabecera"><div><h1>Seguridad</h1><p>Postura de seguridad del ecosistema y de cada institución.</p></div></div>
<div class="grid g4">
  <div class="card cap"><span class="tile blue">${icon('finger')}</span><b>Passkeys</b><span>Obligatorias para roles privilegiados, aprobadores y el Centro de Control. Sin contraseñas para administradores.</span>${pill(prom + ' % de adopción', prom >= 80 ? 'verde' : 'ambar')}</div>
  <div class="card cap"><span class="tile violet">${icon('lock')}</span><b>TLS 1.3 híbrido + mTLS</b><span>X25519MLKEM768 hacia afuera y mTLS entre servicios internos.</span>${pill('Activo en todo el ecosistema', 'verde')}</div>
  <div class="card cap"><span class="tile amber">${icon('key')}</span><b>KEK por institución en HSM</b><span>Una llave maestra propia por institución; la llave nunca sale del HSM.</span>${pill(I.length + ' de ' + I.length + ' instituciones', 'verde')}</div>
  <div class="card cap"><span class="tile teal">${icon('shieldok')}</span><b>Confianza cero</b><span>RBAC + ABAC por institución, facultad, programa y periodo; mínimo privilegio por servicio.</span>${pill('Activo', 'verde')}</div>
</div>
${cifradoHTML()}
<div class="card" style="margin-top:16px"><div class="card-h"><div><h2>Postura por institución</h2><p>Porcentaje de cuentas privilegiadas con passkey registrada.</p></div></div>
  <table class="stack"><thead><tr><th>Institución</th><th>Inicio de sesión</th><th>Passkeys de administradores</th><th>Transporte</th><th>Cifrado por campo</th><th>Llave</th></tr></thead><tbody>
  ${I.map(i => `<tr><td class="primera"><div class="inst">${escudo(i)}<a href="#universidad-${esc(i.id)}">${esc(i.nombre)}</a></div></td><td>${esc(i.seguridad.sso)}</td><td style="min-width:180px"><div class="fila small"><div class="barra ${i.seguridad.passkeysAdmins >= 80 ? '' : 'ambar'}" style="flex:1"><i style="width:${i.seguridad.passkeysAdmins}%"></i></div><b>${i.seguridad.passkeysAdmins} %</b></div></td><td>${pill('TLS 1.3 + mTLS', 'verde')}</td><td>${pill('Activo', 'verde')}</td><td>${esc(i.datos.llave.hsm)}</td></tr>`).join('')}
  </tbody></table></div>
<div class="grid g2" style="margin-top:16px">
  <div class="card"><h2 style="margin-bottom:12px">Pendientes de seguridad</h2><div class="lista">${I.flatMap(i => i.pendientes.filter(p => p.ruta === 'seguridad').map(p => `<a href="#universidad-${esc(i.id)}" style="color:inherit;text-decoration:none">${escudo(i)}<div class="tx"><b>${esc(p.titulo)}</b><span>${esc(p.detalle)}</span></div>${pill(p.prioridad)}</a>`)).join('') || '<p class="muted">Sin pendientes.</p>'}</div></div>
  <div class="card"><h2 style="margin-bottom:12px">Registros verificables (EPC)</h2><ul class="checks"><li>${icon('checkc')}Hashes SHA-384 encadenados por evento</li><li>${icon('checkc')}Firmas institucionales en HSM</li><li>${icon('checkc')}Sellado de tiempo RFC 3161</li><li>${icon('checkc')}Credenciales verificables W3C</li></ul></div>
</div>`;
    }
  };

  // ============================== AUDITORÍA ==============================
  P.auditoria = {
    titulo: 'Auditoría',
    render() {
      const tipos = [...new Set(Api.auditoria().map(a => a.tipo))];
      return `
${migas(['Gobierno', 'auditoria'], ['Auditoría'])}
<div class="cabecera"><div><h1>Auditoría</h1><p>Bitácora inmutable de lo que pasa en MEDIT, el portal, CMA 3.0 y el verificador. Cada registro lleva su sello EPC.</p></div><button class="btn" id="a-copiar">${icon('copy')}Copiar como CSV</button></div>
<div class="card"><div class="fila wrap" style="margin-bottom:14px">
  <div class="buscar" style="max-width:none;flex:2 1 220px">${icon('search')}<input id="a-q" type="search" placeholder="Buscar en la bitácora…" style="padding-right:12px" aria-label="Buscar en la bitácora"></div>
  <select id="a-tipo" class="control" style="flex:1 1 160px;width:auto" aria-label="Tipo"><option value="">Todos los tipos</option>${tipos.map(t => `<option>${esc(t)}</option>`).join('')}</select>
  <select id="a-origen" class="control" style="flex:1 1 160px;width:auto" aria-label="Origen"><option value="">Todos los orígenes</option>${Object.entries(Ecosistema.SITIOS).map(([k, s]) => `<option value="${k}">${esc(s.corto)}</option>`).join('')}</select>
  ${selectorInst('a-inst', '', true).replace('min-width:240px', 'min-width:0;flex:1 1 200px')}
</div><div id="a-tabla"></div></div>`;
    },
    montar(v) {
      let filas = [];
      const pintar = () => {
        const q = v.querySelector('#a-q').value.trim().toLowerCase(), t = v.querySelector('#a-tipo').value, ins = v.querySelector('#a-inst').value, ori = v.querySelector('#a-origen').value;
        filas = Api.auditoria().filter(a => (!t || a.tipo === t) && (!ins || a.institucion === ins) && (!ori || (a.sitio || 'medit') === ori) && (!q || (a.accion + a.actor + a.sello).toLowerCase().includes(q)));
        v.querySelector('#a-tabla').innerHTML = `<table class="stack"><thead><tr><th>Fecha</th><th>Acción</th><th>Actor</th><th>Institución</th><th>Tipo</th><th>Sello</th></tr></thead><tbody>${filas.map(a => `<tr><td class="primera"><b>${esc(a.fecha)}</b></td><td>${esc(a.accion)}${a.sitio ? `<br><span class="muted small">Desde ${esc(Ecosistema.SITIOS[a.sitio].nombre)}</span>` : ''}</td><td>${esc(a.actor)}</td><td>${esc((Api.institucion(a.institucion) || {}).sigla || 'Ecosistema')}</td><td>${pill(a.tipo, 'sin')}</td><td><code class="small">${esc(a.sello)}</code></td></tr>`).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;padding:24px">Sin registros.</td></tr>'}</tbody></table><p class="muted small" style="margin-top:10px">${filas.length} registros</p>`;
      };
      ['#a-q', '#a-tipo', '#a-origen', '#a-inst'].forEach(s => v.querySelector(s).addEventListener('input', pintar));
      v.querySelector('#a-copiar').onclick = async () => {
        const csv = ['Fecha,Acción,Actor,Institución,Tipo,Sello'].concat(filas.map(a => [a.fecha, a.accion, a.actor, a.institucion, a.tipo, a.sello].map(x => '"' + String(x).replace(/"/g, '""') + '"').join(','))).join('\n');
        try { await navigator.clipboard.writeText(csv); toast(filas.length + ' registros copiados'); } catch (e) { toast('No se pudo copiar en este navegador'); }
      };
      window.__filasAud = () => filas;
      if (!window.__expAud) { window.__expAud = true; addEventListener('claude:export', e => { const f = document.querySelector('#a-tabla') && window.__filasAud(); if (f && e.detail && e.detail.setRows) e.detail.setRows('#a-tabla table', f.map(a => ({ Fecha: a.fecha, Acción: a.accion, Actor: a.actor, Institución: a.institucion, Tipo: a.tipo, Sello: a.sello }))); }); }
      pintar();
    }
  };
})();
