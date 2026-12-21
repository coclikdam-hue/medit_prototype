/* Utilidades de interfaz: íconos, escape de texto, componentes, modal y avisos. */
(function () {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    bank: '<path d="M3 21h18"/><path d="M4 10h16"/><path d="m12 3 9 5H3z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    plug: '<path d="M9 2v6M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
    shieldok: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    cap: '<path d="m22 10-10-5-10 5 10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    door: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v13H5a2 2 0 0 1-2-2V5"/><path d="M16 14h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8"/>',
    flask: '<path d="M9 3h6M10 3v6L4 20a1 1 0 0 0 .9 1.5h14.2A1 1 0 0 0 20 20l-6-11V3"/><path d="M7 15h10"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M15 8l2 2"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    server: '<rect x="3" y="3" width="18" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    checkc: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    filter: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    cloud: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 1 0 6 16.9"/><path d="M6 19h11.5"/>',
    finger: '<path d="M12 11v3a8 8 0 0 1-1.5 5"/><path d="M8 11a4 4 0 0 1 8 0v2a12 12 0 0 1-.8 4.5"/><path d="M5 12a7 7 0 0 1 14-1v2"/><path d="M4.5 17a12 12 0 0 0 .5-4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    play: '<path d="m6 4 14 8-14 8z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    activity: '<path d="M22 12h-4l-3 8-6-16-3 8H2"/>',
    model: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2-.1-2.9a2.1 2.1 0 0 0-2.9-.1"/><path d="m12 15-3-3a22 22 0 0 1 2-4A13 13 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2"/>'
  };
  const icon = (n, cls) => '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.info) + '</svg>';

  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('es-CO');
  const millones = n => (n / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' M';

  const TONO_ESTADO = {
    'Activa': 'verde', 'Activo': 'verde', 'Operativa': 'verde', 'Operativo': 'verde', 'Verificada': 'verde', 'Disponible': 'verde', 'Publicado': 'verde',
    'En configuración': 'ambar', 'Por vencer': 'ambar', 'Credencial por vencer': 'ambar', 'Por configurar': 'ambar', 'Borrador': 'ambar', 'En diseño': 'azul', 'Media': 'ambar',
    'Suspendida': '', 'Inactivo': '', 'Próximamente': '',
    'Con errores': 'rojo', 'Alta': 'rojo',
    'Propio': 'azul', 'En paralelo': 'violeta', 'Tercero integrado': 'teal',
    'Silo': 'violeta', 'Bridge': 'azul', 'Pool': 'teal'
  };
  const pill = (t, tono) => '<span class="pill ' + (tono != null ? tono : (TONO_ESTADO[t] || '')) + '">' + esc(t) + '</span>';

  function spark(serie, color) {
    const w = 86, h = 32, max = Math.max(...serie), min = Math.min(...serie);
    const pts = serie.map((v, i) => [i * w / (serie.length - 1), h - 3 - (v - min) / (max - min || 1) * (h - 6)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path d="' + d + ' L' + w + ' ' + h + ' L0 ' + h + 'Z" fill="' + color + '" opacity=".12"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  const COLOR_TONO = { green: '#22a35a', blue: '#1463f3', amber: '#e08a14', violet: '#6d4fd8', teal: '#0f7c90', red: '#c42f2f' };
  function kpi(o) {
    return '<div class="card kpi"><div class="tile ' + o.tono + '">' + icon(o.icono) + '</div><div><div class="t">' + esc(o.titulo) + '</div><div class="n">' + esc(o.valor) + '</div>' + (o.pill || '') + '</div>' + (o.serie ? spark(o.serie, COLOR_TONO[o.tono] || '#1463f3') : '') + '</div>';
  }
  const escudo = (inst, cls) => '<span class="escudo ' + (cls || '') + '" style="background:' + esc(inst.color) + '">' + esc((inst.sigla || inst.nombre).replace(/[^A-ZÁÉÍÓÚÑ]/g, '').slice(0, 3) || inst.nombre.slice(0, 2).toUpperCase()) + '</span>';

  // Modal construido en la página (el visor bloquea alert/confirm).
  function modal(o) {
    const v = document.createElement('div');
    v.className = 'velo';
    v.innerHTML = '<div class="modal ' + (o.ancho ? 'ancho' : '') + '" role="dialog" aria-modal="true" aria-labelledby="m-tit"><div class="mh">' + (o.icono ? '<div class="tile ' + (o.tono || 'blue') + '">' + icon(o.icono) + '</div>' : '') + '<div><h2 id="m-tit">' + esc(o.titulo) + '</h2>' + (o.sub ? '<p class="muted small" style="margin-top:4px">' + esc(o.sub) + '</p>' : '') + '</div><button class="ib cerrar" aria-label="Cerrar">' + icon('x') + '</button></div><div class="mb">' + (o.cuerpo || '') + '</div><div class="mf">' + (o.botones || []).map((b, i) => '<button class="btn ' + (b.clase || '') + '" data-b="' + i + '">' + esc(b.texto) + '</button>').join('') + '</div></div>';
    const cerrar = () => { v.remove(); document.removeEventListener('keydown', tecla); };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    v.addEventListener('click', e => {
      if (e.target === v || e.target.closest('.cerrar') || e.target.closest('a[href]')) return cerrar();
      const b = e.target.closest('[data-b]');
      if (b) { const def = o.botones[+b.dataset.b]; if (!def.accion || def.accion(v) !== false) cerrar(); }
    });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(v);
    const f = v.querySelector('input,select,textarea,.mf .btn.pri'); if (f) f.focus();
    if (o.alAbrir) o.alAbrir(v);
    return v;
  }
  function confirmar(titulo, texto, ok, opciones) {
    opciones = opciones || {};
    modal({ titulo, icono: opciones.icono || 'alert', tono: opciones.tono || 'amber', cuerpo: '<p class="muted">' + esc(texto) + '</p>', botones: [{ texto: 'Cancelar' }, { texto: opciones.boton || 'Confirmar', clase: 'pri ' + (opciones.peligro ? 'peligro' : ''), accion: ok }] });
  }
  function toast(t) {
    let c = document.querySelector('.toasts');
    if (!c) { c = document.createElement('div'); c.className = 'toasts'; c.setAttribute('role', 'status'); document.body.appendChild(c); }
    const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = icon('checkc') + '<span>' + esc(t) + '</span>';
    c.appendChild(el); setTimeout(() => el.remove(), 3600);
  }

  window.UI = { icon, esc, num, millones, pill, spark, kpi, escudo, modal, confirmar, toast, TONO_ESTADO };
})();
