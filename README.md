# MEDIT · Centro de Control — prototipo navegable

Prototipo funcional en HTML, CSS y JavaScript sin dependencias ni compilación. Usa la línea gráfica de los mockups 00 a 05 y los recursos aislados (logos y banner de autonomía).

## Cómo abrirlo

- Doble clic en `index.html` (funciona sin servidor), o
- `npx serve .` / `python -m http.server` dentro de esta carpeta.

## Pantallas (rutas por hash)

| Ruta | Pantalla |
|---|---|
| `#inicio` | Sitio público (landing) |
| `#resumen` | Resumen del ecosistema |
| `#universidades` | Lista de instituciones con búsqueda, filtros y paginación |
| `#universidad-<id>` | Detalle de una institución |
| `#modulos-<id>` | Configuración de módulos (servicios de plataforma incluidos + módulos de negocio con modo Tercero integrado / En paralelo / Propio) |
| `#modelo-<id>` | Modelo educativo por institución (campos, CAI/CADI/CAC, dimensiones, fases, REA) |
| `#registro` | Asistente de registro en 7 pasos: Información, Identidad, Datos, IA, Modelo, Módulos, Revisión |
| `#catalogo` | Catálogo con mapa de dependencias corregido (módulos → plataforma) |
| `#ia` / `#ia-<id>` | Proveedores y credenciales de IA, presupuestos de tokens |
| `#roles` | Roles y matriz de privilegios |
| `#datos` / `#datos-<id>` | Datos e infraestructura: Silo/Bridge/Pool, BD, residencia, respaldo y llave KEK en HSM |
| `#integraciones`, `#seguridad`, `#auditoria` | Integraciones, postura de seguridad y bitácora con sello EPC |

## Correcciones aplicadas respecto a los mockups

1. «MEDIT núcleo educativo» pasa a ser **CMA 3.0**, el primer módulo de negocio.
2. Los mapas de dependencias van en sentido correcto: los módulos de negocio **usan** los servicios de plataforma; la plataforma no depende de ningún módulo.
3. Los 7 **servicios de plataforma** (Seguridad, Auditoría, Integraciones, Notificaciones, IA, EPC y Analítica) están separados de los **módulos de negocio** que se activan.
4. Todas las cifras están marcadas como **ilustrativas**.

## Reemplazar los datos dummy

- Todos los datos están en `data/medit-data.js` (el objeto es JSON válido). Edita ese archivo con datos reales.
- Las pantallas no leen ese archivo directamente: pasan por `js/api.js`. Para conectar el backend real, cambia `MODO` a `'api'`, define `baseUrl` y sustituye cada función por una llamada `http(...)`. El mapa de endpoints sugerido está al inicio de `js/api.js`.
- En modo local, los cambios se guardan en el navegador (localStorage). Menú del usuario → «Restablecer datos de demostración» los borra.

## Estructura

```
index.html
css/medit.css          estilos (claro y oscuro, responsive)
data/medit-data.js     datos de demostración
js/api.js              capa de datos (local o API)
js/ui.js               íconos, componentes, modales y avisos
js/pantallas.js        resumen, universidades, detalle, módulos, modelo, catálogo
js/pantallas2.js       registro, IA, roles, datos, integraciones, seguridad, auditoría
js/app.js              enrutador, barra lateral, búsqueda global y landing
assets/img/            logos y banner
```

## Ecosistema MEDIT

Este prototipo se conecta con los otros tres (Centro de Control, Portal Institucional, CMA 3.0 y Verificador) por medio de `js/ecosistema.js`, un archivo idéntico en los cuatro repositorios. Si cambias uno, copia los otros.

La pantalla `#ecosistema` abre los otros sitios, muestra qué controla cada módulo, trae un recorrido de demostración y reinicia los datos de los cuatro. Activar o desactivar un módulo de la Universidad de Cundinamarca lo muestra o lo oculta en el portal, y la auditoría reúne la actividad de todos los sitios.

- **Menú común.** El portal, CMA 3.0 y el verificador tienen una franja superior para pasar de una plataforma a otra. Aquí no se muestra (`#eco-barra` en `css/medit.css`): se llega a ellas por `#ecosistema`.
- **Sigue funcionando solo.** Sin datos de los otros sitios, todos los módulos se consideran activos.
- **Alcance.** Los sitios comparten datos en el mismo navegador. Lo que se cambia en un computador no se ve en otro dispositivo; en la versión real lo resuelve el API del ecosistema.
- **Probarlo en el computador.** Deja las cuatro carpetas juntas, ejecuta `python -m http.server 8090` en la carpeta que las contiene y abre `http://localhost:8090/prototipo-medit/#ecosistema`.
- **Volver atrás.** La etiqueta `punto-recuperacion-2026-12-30` guarda la versión anterior a la integración. Para recuperarla sin borrar el historial: `git restore --source=punto-recuperacion-2026-12-30 --staged --worktree .` y luego un commit.
