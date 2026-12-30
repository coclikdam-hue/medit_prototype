/*
 * Capa de datos del prototipo.
 * ------------------------------------------------------------------
 * Las pantallas nunca leen MEDIT_DATA directamente: siempre pasan por
 * este objeto `Api`. Así, para conectar el Centro de Control real basta
 * con cambiar `MODO` a "api" y completar `baseUrl`; las pantallas no
 * cambian.
 *
 * Mapa sugerido de endpoints del BFF del Centro de Control:
 *   GET    /instituciones                    -> instituciones
 *   POST   /instituciones                    -> registrar
 *   PATCH  /instituciones/{id}/modulos       -> guardarModulos
 *   PUT    /instituciones/{id}/modelo        -> guardarModelo
 *   PATCH  /instituciones/{id}/datos         -> guardarDatos
 *   POST   /instituciones/{id}/llave/rotar   -> rotarLlave
 *   GET    /catalogo/servicios | /catalogo/modulos
 *   GET    /ia/proveedores | /ia/credenciales ; POST /ia/credenciales
 *   GET    /roles ; PUT /roles/{id}/privilegios
 *   GET    /auditoria
 *
 * En modo "local" los cambios se guardan en el navegador (localStorage)
 * para que la demo se sienta real. "Restablecer datos" los borra.
 */
(function () {
  const MODO = 'local';            // 'local' | 'api'
  const baseUrl = '/api/control';  // usado solo en modo 'api'
  const CLAVE = 'medit-control-proto-v1';

  const copia = o => JSON.parse(JSON.stringify(o));
  let db;
  try { db = JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { db = null; }
  if (!db || db.__version !== 1) { db = copia(window.MEDIT_DATA); db.__version = 1; }

  function persistir() { try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) {} }
  function bitacora(accion, tipo, institucion) {
    const hex = () => Math.random().toString(16).slice(2, 6);
    db.auditoria.unshift({ fecha: 'Ahora', actor: db.meta.usuarioActual.nombre, institucion: institucion || '', accion, tipo, sello: 'EPC ' + hex() + '…' + hex() });
  }

  // Ejemplo de cómo sería una llamada real (no se usa en modo local).
  async function http(metodo, ruta, cuerpo) {
    const r = await fetch(baseUrl + ruta, { method: metodo, headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    if (!r.ok) throw new Error('Error ' + r.status);
    return r.json();
  }

  window.Api = {
    modo: MODO, http,
    meta: () => db.meta,
    servicios: () => db.serviciosPlataforma,
    servicio: id => db.serviciosPlataforma.find(s => s.id === id),
    modulos: () => db.modulosNegocio,
    modulo: id => db.modulosNegocio.find(m => m.id === id),
    instituciones: () => db.instituciones,
    institucion: id => db.instituciones.find(i => i.id === id),
    modelo: inst => db.modelosEducativos[inst.modeloEducativo] || db.modelosEducativos['medit-base'],
    proveedoresIA: () => db.proveedoresIA,
    proveedorIA: id => db.proveedoresIA.find(p => p.id === id),
    credenciales: inst => db.credencialesIA.filter(c => !inst || c.institucion === inst),
    roles: () => db.roles,
    privilegios: () => db.privilegios,
    matriz: () => db.matrizPrivilegios,
    auditoria: () => db.auditoria,
    series: () => db.series,
    opciones: () => db.opciones,
    cifrado: () => db.cifrado || window.MEDIT_DATA.cifrado,

    guardarModulos(id, modulos) {
      const inst = this.institucion(id); inst.modulos = modulos;
      bitacora('Actualizó la configuración de módulos', 'Módulos', id); persistir();
    },
    guardarModelo(id, modelo) {
      const inst = this.institucion(id);
      const clave = 'modelo-' + id;
      db.modelosEducativos[clave] = modelo; inst.modeloEducativo = clave;
      bitacora('Guardó el modelo educativo (' + modelo.estado + ')', 'Modelo educativo', id); persistir();
    },
    guardarDatos(id, datos) {
      const inst = this.institucion(id); Object.assign(inst.datos, datos);
      bitacora('Actualizó la configuración de datos e infraestructura', 'Datos', id); persistir();
    },
    rotarLlave(id) {
      const inst = this.institucion(id);
      const n = (parseInt(inst.datos.llave.alias.split('-').pop(), 10) || 1) + 1;
      inst.datos.llave.alias = inst.datos.llave.alias.replace(/-\d+$/, '-' + String(n).padStart(2, '0'));
      const d = new Date(); inst.datos.llave.ultimaRotacion = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      inst.pendientes = inst.pendientes.filter(p => p.ruta !== 'datos');
      bitacora('Rotó la llave KEK (' + inst.datos.llave.alias + ') en ' + inst.datos.llave.hsm, 'Datos', id); persistir();
    },
    cambiarEstado(id, estado) {
      const inst = this.institucion(id); inst.estado = estado;
      bitacora((estado === 'Suspendida' ? 'Suspendió' : 'Reactivó') + ' la institución', 'Instituciones', id); persistir();
    },
    agregarCredencial(c) {
      c.id = 'cred-' + Date.now(); db.credencialesIA.push(c);
      const inst = this.institucion(c.institucion);
      if (inst && !inst.ia.proveedorPorDefecto) { inst.ia.proveedorPorDefecto = c.id; inst.pendientes = inst.pendientes.filter(p => p.ruta !== 'ia'); }
      bitacora('Registró la credencial de IA «' + c.alias + '» (secreto en bóveda)', 'IA', c.institucion); persistir(); return c;
    },
    eliminarCredencial(id) {
      const c = db.credencialesIA.find(x => x.id === id); db.credencialesIA = db.credencialesIA.filter(x => x.id !== id);
      db.instituciones.forEach(i => { if (i.ia.proveedorPorDefecto === id) i.ia.proveedorPorDefecto = null; });
      bitacora('Revocó la credencial de IA «' + (c ? c.alias : id) + '»', 'IA', c && c.institucion); persistir();
    },
    probarCredencial(id) {
      const c = db.credencialesIA.find(x => x.id === id); c.estado = 'Verificada'; c.ultimaPrueba = 'Ahora';
      bitacora('Prueba de conexión exitosa: ' + c.alias, 'IA', c.institucion); persistir();
    },
    porDefectoIA(inst, credId) { this.institucion(inst).ia.proveedorPorDefecto = credId; bitacora('Cambió el proveedor de IA por defecto', 'IA', inst); persistir(); },
    presupuestoIA(inst, tokens) { this.institucion(inst).ia.presupuestoTokens = tokens; bitacora('Ajustó el presupuesto mensual de tokens', 'IA', inst); persistir(); },
    guardarMatriz(matriz) { db.matrizPrivilegios = matriz; bitacora('Actualizó la matriz de roles y privilegios', 'Seguridad', ''); persistir(); },
    agregarRol(rol) { db.roles.push(rol); db.matrizPrivilegios[rol.id] = []; bitacora('Creó el rol «' + rol.nombre + '»', 'Seguridad', ''); persistir(); },

    registrar(nueva) {
      db.instituciones.push(nueva);
      bitacora('Registró la institución ' + nueva.nombre, 'Instituciones', nueva.id); persistir(); return nueva;
    },
    restablecer() { try { localStorage.removeItem(CLAVE); } catch (e) {} db = copia(window.MEDIT_DATA); db.__version = 1; }
  };
})();
