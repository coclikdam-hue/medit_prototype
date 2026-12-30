/*
 * MEDIT · Centro de Control — Datos de demostración
 * ------------------------------------------------------------------
 * Todo lo que muestra el prototipo sale de este objeto. Las cifras son
 * ILUSTRATIVAS: no representan mediciones reales.
 *
 * Para usar datos reales hay dos caminos:
 *   1) Reemplazar los valores de este archivo (misma estructura JSON).
 *   2) Cambiar js/api.js a modo "api" y apuntar `baseUrl` al BFF del
 *      Centro de Control. Cada colección de abajo corresponde a un
 *      endpoint REST (ver el mapa en js/api.js).
 *
 * El contenido entre "window.MEDIT_DATA =" y el ";" final es JSON válido.
 */
window.MEDIT_DATA = {
  "meta": {
    "producto": "MEDIT · Centro de Control",
    "version": "v1.0 · Fase 1",
    "entorno": "Demostración",
    "datosIlustrativos": true,
    "ultimaSincronizacion": "hace 2 minutos",
    "usuarioActual": {
      "nombre": "Camila Rojas",
      "iniciales": "CR",
      "rol": "Administradora del ecosistema",
      "correo": "camila.rojas@medit.demo"
    }
  },

  "serviciosPlataforma": [
    { "id": "seguridad", "nombre": "Seguridad e identidad", "corto": "Seguridad", "icono": "shield", "tono": "blue",
      "descripcion": "SSO OIDC/SAML, passkeys, RBAC + ABAC por institución, facultad, programa y periodo.",
      "componentes": ["Federación SSO", "Passkeys / WebAuthn", "RBAC + ABAC", "Consentimientos"], "salud": 99.99, "estado": "Operativo" },
    { "id": "auditoria", "nombre": "Auditoría y cumplimiento", "corto": "Auditoría", "icono": "clipboard", "tono": "slate",
      "descripcion": "Bitácora WORM inmutable de acciones administrativas, accesos a datos personales y cambios de llaves.",
      "componentes": ["Bitácora WORM", "Solicitudes ARCO", "Reportes regulatorios"], "salud": 100, "estado": "Operativo" },
    { "id": "integraciones", "nombre": "Integraciones y ACL", "corto": "Integraciones", "icono": "plug", "tono": "green",
      "descripcion": "Adaptadores anticorrupción para LMS, sistemas académicos, financieros, ERP y correo.",
      "componentes": ["Moodle / LTI 1.3", "Sistemas académicos", "ERP y financiero", "Webhooks"], "salud": 99.7, "estado": "Operativo" },
    { "id": "notificaciones", "nombre": "Notificaciones", "corto": "Notificaciones", "icono": "bell", "tono": "amber",
      "descripcion": "Plantillas multicanal: correo, push, SMS, in-app y WhatsApp, con reintentos e historial.",
      "componentes": ["Correo", "Push", "SMS", "WhatsApp", "In-app"], "salud": 99.95, "estado": "Operativo" },
    { "id": "ia", "nombre": "Orquestador de IA", "corto": "IA", "icono": "cpu", "tono": "violet",
      "descripcion": "Enrutamiento multi-proveedor, RAG por institución, guardrails, presupuestos de tokens y bitácora de decisiones.",
      "componentes": ["Multi-LLM BYO", "RAG por institución", "Guardrails y redacción de PII", "Presupuestos"], "salud": 99.6, "estado": "Operativo" },
    { "id": "epc", "nombre": "EPC · Registros verificables", "corto": "EPC", "icono": "link", "tono": "teal",
      "descripcion": "Cadena de procesos educativos: hashes SHA-384, firmas en HSM, sellado RFC 3161 y credenciales W3C VC.",
      "componentes": ["Ledger append-only", "Sellado de tiempo", "Checkpoints Merkle", "API de verificación"], "salud": 100, "estado": "Operativo" },
    { "id": "analitica", "nombre": "Analítica y BI", "corto": "Analítica", "icono": "chart", "tono": "green",
      "descripcion": "Dato único en tiempo real, indicadores de deserción y progreso, tableros institucionales y alertas tempranas.",
      "componentes": ["Ingesta de eventos", "Tableros", "Alertas tempranas", "Datasets anonimizados"], "salud": 99.8, "estado": "Operativo" }
  ],

  "modulosNegocio": [
    { "id": "cma3", "nombre": "CMA 3.0", "subtitulo": "Campo Multidimensional de Aprendizaje", "icono": "cap", "tono": "blue",
      "categoria": "Académico", "estadoCatalogo": "Disponible", "horizonte": "Fase 1", "obligatorio": false,
      "descripcion": "Primer módulo de negocio del ecosistema: campo configurable, Plan de Aprendizaje Digital, ejecución, evaluación y coherencia.",
      "submodulos": ["Campo", "Planeación (PAD)", "Ejecución", "Evaluación (REA)", "Coherencia"],
      "usaServicios": ["seguridad", "auditoria", "epc", "ia", "analitica", "notificaciones", "integraciones"],
      "modos": ["Propio"] },
    { "id": "alta-calidad", "nombre": "Alta Calidad", "subtitulo": "Sistema de gestión y autoevaluación", "icono": "award", "tono": "teal",
      "categoria": "Institucional", "estadoCatalogo": "Disponible", "horizonte": "Fase 2 · propio en Fase 4", "obligatorio": false,
      "descripcion": "Tableros y procesos de calidad sobre SIGC y SIAC, gestión ambiental y seguridad y salud en el trabajo.",
      "submodulos": ["SIGC", "SIAC", "Gestión ambiental", "Seguridad y salud en el trabajo"],
      "usaServicios": ["seguridad", "auditoria", "analitica", "integraciones", "epc"],
      "modos": ["Tercero integrado", "En paralelo", "Propio"] },
    { "id": "admisiones", "nombre": "Admisiones y matrícula", "subtitulo": "Del aspirante al estudiante", "icono": "door", "tono": "blue",
      "categoria": "Académico", "estadoCatalogo": "Disponible", "horizonte": "Fase 4", "obligatorio": false,
      "descripcion": "Inscripción, selección, admisión y matrícula académica y financiera con trazabilidad.",
      "submodulos": ["Inscripción", "Selección y admisión", "Matrícula académica", "Matrícula financiera"],
      "usaServicios": ["seguridad", "auditoria", "notificaciones", "integraciones", "epc"],
      "modos": ["Tercero integrado", "En paralelo", "Propio"] },
    { "id": "financiero", "nombre": "Financiero y pagos", "subtitulo": "Liquidación, recaudo y cartera", "icono": "wallet", "tono": "green",
      "categoria": "Administrativo", "estadoCatalogo": "Disponible", "horizonte": "Fase 4", "obligatorio": false,
      "descripcion": "Liquidación de derechos, pagos en línea, conciliación y cartera institucional.",
      "submodulos": ["Liquidación", "Pagos en línea", "Conciliación", "Cartera"],
      "usaServicios": ["seguridad", "auditoria", "notificaciones", "integraciones", "analitica"],
      "modos": ["Tercero integrado", "En paralelo", "Propio"] },
    { "id": "talento", "nombre": "Talento humano y nómina", "subtitulo": "Personas de la institución", "icono": "users", "tono": "amber",
      "categoria": "Administrativo", "estadoCatalogo": "Disponible", "horizonte": "Fase 4", "obligatorio": false,
      "descripcion": "Vinculación, hojas de vida, nómina, evaluación de desempeño y formación docente.",
      "submodulos": ["Vinculación", "Nómina", "Evaluación de desempeño", "Formación docente"],
      "usaServicios": ["seguridad", "auditoria", "notificaciones", "integraciones"],
      "modos": ["Tercero integrado", "En paralelo", "Propio"] },
    { "id": "servicios-academicos", "nombre": "Servicios académicos", "subtitulo": "Gestión y apoyo académico", "icono": "book", "tono": "violet",
      "categoria": "Académico", "estadoCatalogo": "Disponible", "horizonte": "Fase 3", "obligatorio": false,
      "descripcion": "Banco de problemas translocales, Saber Pro, gestor administrativo con matriz de eficacia y coherencia, y multilenguaje.",
      "submodulos": ["Banco de problemas translocales", "Saber Pro", "Gestor administrativo", "Multilenguaje", "Programación y horarios", "Registro e historia académica", "Grados y reportes oficiales"],
      "usaServicios": ["seguridad", "auditoria", "ia", "analitica", "integraciones"],
      "modos": ["Tercero integrado", "En paralelo", "Propio"] },
    { "id": "bienestar", "nombre": "Bienestar universitario", "subtitulo": "Acompañamiento estudiantil", "icono": "heart", "tono": "rose",
      "categoria": "Institucional", "estadoCatalogo": "En diseño", "horizonte": "Por definir", "obligatorio": false,
      "descripcion": "Servicios, programas y seguimiento del bienestar con alertas tempranas de permanencia.",
      "submodulos": ["Servicios", "Programas", "Permanencia"],
      "usaServicios": ["seguridad", "auditoria", "notificaciones", "analitica"],
      "modos": ["Tercero integrado", "Propio"] },
    { "id": "investigacion", "nombre": "Investigación", "subtitulo": "Proyectos y producción académica", "icono": "flask", "tono": "slate",
      "categoria": "Académico", "estadoCatalogo": "Próximamente", "horizonte": "Por definir", "obligatorio": false,
      "descripcion": "Gestión de proyectos, grupos, producción académica e indicadores de investigación.",
      "submodulos": ["Proyectos", "Grupos", "Producción"],
      "usaServicios": ["seguridad", "auditoria", "ia", "analitica"],
      "modos": ["Tercero integrado", "Propio"] }
  ],

  "instituciones": [
    {
      "id": "ucund", "codigo": "UCUND-001", "nombre": "Universidad de Cundinamarca", "sigla": "UCundinamarca",
      "tipo": "Fundadora", "dominio": "ucundinamarca.edu.co", "pais": "Colombia", "ciudad": "Fusagasugá",
      "estado": "Activa", "color": "#1f7a4d", "actividad": "Hace 4 min",
      "admin": { "nombre": "Responsable funcional", "correo": "control@ucundinamarca.edu.co" },
      "metricas": { "usuarios": 2845, "variacionUsuarios": 12, "eventosMes": 128450, "disponibilidad": 99.98 },
      "datos": { "nivel": "Silo", "motor": "PostgreSQL 17 dedicado", "despliegue": "Nube del cliente", "proveedorNube": "Azure", "residencia": "Colombia", "region": "Centro de datos en Colombia",
        "respaldo": { "frecuencia": "Cada 6 h + PITR", "retencion": "35 días", "ultimo": "Hoy, 03:00", "rpo": "15 min", "rto": "4 h", "inmutable": true },
        "llave": { "tipo": "KEK por institución", "hsm": "Azure Key Vault Managed HSM", "alias": "kek-ucund-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-10-02", "rotacionDias": 180 },
        "vectorStore": "pgvector dedicado", "almacenamiento": "Azure Blob WORM" },
      "seguridad": { "sso": "OIDC · Entra ID", "passkeysAdmins": 62, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": "cred-ucund-azure", "presupuestoTokens": 40000000, "consumoTokens": 23600000 },
      "modulos": {
        "cma3": { "activo": true, "modo": "Propio" },
        "alta-calidad": { "activo": true, "modo": "Tercero integrado", "sistemaActual": "SIGC y SIAC" },
        "admisiones": { "activo": true, "modo": "Tercero integrado", "sistemaActual": "Sistema académico actual" },
        "financiero": { "activo": true, "modo": "Tercero integrado", "sistemaActual": "ERP administrativo-financiero" },
        "talento": { "activo": false, "modo": "Tercero integrado", "sistemaActual": "Sistema de nómina actual" },
        "servicios-academicos": { "activo": true, "modo": "En paralelo", "sistemaActual": "CMA 1.9 y 2.0" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [
        { "nombre": "Moodle", "tipo": "LMS · LTI 1.3", "descripcion": "Sincronización de cursos y usuarios", "estado": "Operativa", "ultima": "Hace 5 min" },
        { "nombre": "Sistema académico", "tipo": "ACL · REST", "descripcion": "Estudiantes, programas y notas", "estado": "Operativa", "ultima": "Hace 12 min" },
        { "nombre": "ERP financiero", "tipo": "ACL · Webhook", "descripcion": "Liquidaciones y pagos", "estado": "Credencial por vencer", "ultima": "Hace 1 h" },
        { "nombre": "SIGC / SIAC", "tipo": "ACL · Lotes", "descripcion": "Indicadores de calidad", "estado": "Operativa", "ultima": "Hoy, 02:00" },
        { "nombre": "Microsoft 365", "tipo": "Correo · Graph", "descripcion": "Correo institucional", "estado": "Operativa", "ultima": "Hace 2 min" }
      ],
      "pendientes": [
        { "prioridad": "Alta", "titulo": "Completar passkeys de administradores", "detalle": "62 % de las cuentas privilegiadas ya registró una passkey.", "accion": "Ver seguridad", "ruta": "seguridad" },
        { "prioridad": "Media", "titulo": "Renovar credencial del ERP financiero", "detalle": "La credencial vence en 15 días. La integración sigue operativa.", "accion": "Ver integraciones", "ruta": "integraciones" }
      ],
      "modeloEducativo": "medit-ucund"
    },
    {
      "id": "demo", "codigo": "DEMO-002", "nombre": "Institución Demo de Aislamiento", "sigla": "Demo",
      "tipo": "Demostración", "dominio": "demo.medit.edu.co", "pais": "Colombia", "ciudad": "Bogotá",
      "estado": "Activa", "color": "#6d4fd8", "actividad": "Hace 12 min",
      "admin": { "nombre": "Equipo MEDIT", "correo": "demo@medit.demo" },
      "metricas": { "usuarios": 140, "variacionUsuarios": 4, "eventosMes": 9800, "disponibilidad": 99.95 },
      "datos": { "nivel": "Pool", "motor": "PostgreSQL 17 compartido · RLS", "despliegue": "SaaS gestionado", "proveedorNube": "AWS", "residencia": "Colombia", "region": "Región sudamericana",
        "respaldo": { "frecuencia": "Diario + PITR", "retencion": "14 días", "ultimo": "Hoy, 02:30", "rpo": "1 h", "rto": "8 h", "inmutable": false },
        "llave": { "tipo": "KEK por institución", "hsm": "AWS CloudHSM", "alias": "kek-demo-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-11-20", "rotacionDias": 180 },
        "vectorStore": "Colección aislada", "almacenamiento": "S3 con Object Lock" },
      "seguridad": { "sso": "OIDC · Keycloak", "passkeysAdmins": 100, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": "cred-demo-ollama", "presupuestoTokens": 5000000, "consumoTokens": 1200000 },
      "modulos": {
        "cma3": { "activo": true, "modo": "Propio" },
        "alta-calidad": { "activo": false, "modo": "Tercero integrado" },
        "admisiones": { "activo": true, "modo": "Propio" },
        "financiero": { "activo": false, "modo": "Tercero integrado" },
        "talento": { "activo": false, "modo": "Tercero integrado" },
        "servicios-academicos": { "activo": true, "modo": "Propio" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [
        { "nombre": "Moodle sandbox", "tipo": "LMS · LTI 1.3", "descripcion": "Cursos de prueba", "estado": "Operativa", "ultima": "Hace 20 min" }
      ],
      "pendientes": [],
      "modeloEducativo": "medit-base"
    },
    {
      "id": "upac", "codigo": "UPAC-003", "nombre": "Universidad del Pacífico (demo)", "sigla": "UPacífico",
      "tipo": "Cliente", "dominio": "upacifico.edu.co", "pais": "Colombia", "ciudad": "Buenaventura",
      "estado": "Activa", "color": "#0f7c90", "actividad": "Hace 25 min",
      "admin": { "nombre": "Andrés Mosquera", "correo": "a.mosquera@upacifico.edu.co" },
      "metricas": { "usuarios": 8120, "variacionUsuarios": 6, "eventosMes": 61200, "disponibilidad": 99.93 },
      "datos": { "nivel": "Bridge", "motor": "PostgreSQL 17 · esquema por institución", "despliegue": "SaaS gestionado", "proveedorNube": "AWS", "residencia": "Colombia", "region": "Región sudamericana",
        "respaldo": { "frecuencia": "Cada 12 h + PITR", "retencion": "30 días", "ultimo": "Hoy, 01:00", "rpo": "30 min", "rto": "6 h", "inmutable": true },
        "llave": { "tipo": "KEK por institución", "hsm": "AWS CloudHSM", "alias": "kek-upac-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-06-15", "rotacionDias": 180 },
        "vectorStore": "Colección aislada", "almacenamiento": "S3 con Object Lock" },
      "seguridad": { "sso": "SAML · Google Workspace", "passkeysAdmins": 88, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": "cred-upac-anthropic", "presupuestoTokens": 15000000, "consumoTokens": 9100000 },
      "modulos": {
        "cma3": { "activo": true, "modo": "Propio" },
        "alta-calidad": { "activo": true, "modo": "Tercero integrado" },
        "admisiones": { "activo": true, "modo": "En paralelo" },
        "financiero": { "activo": true, "modo": "Tercero integrado" },
        "talento": { "activo": false, "modo": "Tercero integrado" },
        "servicios-academicos": { "activo": false, "modo": "Tercero integrado" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [
        { "nombre": "Canvas", "tipo": "LMS · LTI 1.3", "descripcion": "Cursos y calificaciones", "estado": "Operativa", "ultima": "Hace 9 min" },
        { "nombre": "Sistema académico", "tipo": "ACL · REST", "descripcion": "Estudiantes y programas", "estado": "Operativa", "ultima": "Hace 30 min" },
        { "nombre": "Google Workspace", "tipo": "Correo · API", "descripcion": "Correo institucional", "estado": "Operativa", "ultima": "Hace 3 min" }
      ],
      "pendientes": [
        { "prioridad": "Alta", "titulo": "Rotar la llave de cifrado", "detalle": "La KEK cumplió su ciclo de 180 días.", "accion": "Ver datos", "ruta": "datos" }
      ],
      "modeloEducativo": "medit-base"
    },
    {
      "id": "utr", "codigo": "UTR-004", "nombre": "Universidad Tecnológica Regional (demo)", "sigla": "UTR",
      "tipo": "Cliente", "dominio": "utr.edu.co", "pais": "Colombia", "ciudad": "Tunja",
      "estado": "En configuración", "color": "#1d5fd6", "actividad": "Hace 1 h",
      "admin": { "nombre": "Laura Gómez Rincón", "correo": "laura.gomez@utr.edu.co" },
      "metricas": { "usuarios": 0, "variacionUsuarios": 0, "eventosMes": 1240, "disponibilidad": 100 },
      "datos": { "nivel": "Bridge", "motor": "PostgreSQL 17 · esquema por institución", "despliegue": "SaaS gestionado", "proveedorNube": "GCP", "residencia": "Colombia", "region": "Región sudamericana",
        "respaldo": { "frecuencia": "Cada 12 h + PITR", "retencion": "30 días", "ultimo": "Pendiente", "rpo": "30 min", "rto": "6 h", "inmutable": true },
        "llave": { "tipo": "KEK por institución", "hsm": "Google Cloud KMS (HSM)", "alias": "kek-utr-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-12-20", "rotacionDias": 180 },
        "vectorStore": "Colección aislada", "almacenamiento": "Google Cloud Storage" },
      "seguridad": { "sso": "Pendiente", "passkeysAdmins": 0, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": null, "presupuestoTokens": 10000000, "consumoTokens": 0 },
      "modulos": {
        "cma3": { "activo": true, "modo": "Propio" },
        "alta-calidad": { "activo": false, "modo": "Tercero integrado" },
        "admisiones": { "activo": false, "modo": "Tercero integrado" },
        "financiero": { "activo": false, "modo": "Tercero integrado" },
        "talento": { "activo": false, "modo": "Tercero integrado" },
        "servicios-academicos": { "activo": false, "modo": "Tercero integrado" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [
        { "nombre": "Moodle", "tipo": "LMS · LTI 1.3", "descripcion": "Cursos y usuarios", "estado": "Por configurar", "ultima": "—" }
      ],
      "pendientes": [
        { "prioridad": "Alta", "titulo": "Configurar el proveedor de IA", "detalle": "La institución aún no tiene credenciales de IA registradas.", "accion": "Ir a IA", "ruta": "ia" },
        { "prioridad": "Alta", "titulo": "Conectar el inicio de sesión institucional", "detalle": "Falta registrar el IdP (OIDC o SAML).", "accion": "Ver seguridad", "ruta": "seguridad" }
      ],
      "modeloEducativo": "medit-base"
    },
    {
      "id": "ullano", "codigo": "ULLA-005", "nombre": "Corporación Universitaria del Llano (demo)", "sigla": "CULlano",
      "tipo": "Cliente", "dominio": "cullano.edu.co", "pais": "Colombia", "ciudad": "Villavicencio",
      "estado": "Activa", "color": "#c2741a", "actividad": "Hace 2 h",
      "admin": { "nombre": "Mónica Arévalo", "correo": "m.arevalo@cullano.edu.co" },
      "metricas": { "usuarios": 3410, "variacionUsuarios": 3, "eventosMes": 27400, "disponibilidad": 99.9 },
      "datos": { "nivel": "Bridge", "motor": "PostgreSQL 17 · esquema por institución", "despliegue": "SaaS gestionado", "proveedorNube": "Azure", "residencia": "Colombia", "region": "Centro de datos en Colombia",
        "respaldo": { "frecuencia": "Cada 12 h + PITR", "retencion": "30 días", "ultimo": "Hoy, 01:30", "rpo": "30 min", "rto": "6 h", "inmutable": true },
        "llave": { "tipo": "KEK por institución", "hsm": "Azure Key Vault Managed HSM", "alias": "kek-ulla-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-09-01", "rotacionDias": 180 },
        "vectorStore": "Colección aislada", "almacenamiento": "Azure Blob WORM" },
      "seguridad": { "sso": "OIDC · Entra ID", "passkeysAdmins": 75, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": "cred-ulla-gemini", "presupuestoTokens": 8000000, "consumoTokens": 7400000 },
      "modulos": {
        "cma3": { "activo": true, "modo": "Propio" },
        "alta-calidad": { "activo": true, "modo": "En paralelo" },
        "admisiones": { "activo": false, "modo": "Tercero integrado" },
        "financiero": { "activo": false, "modo": "Tercero integrado" },
        "talento": { "activo": false, "modo": "Tercero integrado" },
        "servicios-academicos": { "activo": true, "modo": "Tercero integrado" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [
        { "nombre": "Moodle", "tipo": "LMS · LTI 1.3", "descripcion": "Cursos y usuarios", "estado": "Operativa", "ultima": "Hace 40 min" },
        { "nombre": "Sistema académico", "tipo": "ACL · REST", "descripcion": "Estudiantes y notas", "estado": "Con errores", "ultima": "Hace 2 h" }
      ],
      "pendientes": [
        { "prioridad": "Media", "titulo": "Presupuesto de IA al 92 %", "detalle": "El consumo del mes está cerca del límite.", "accion": "Ir a IA", "ruta": "ia" }
      ],
      "modeloEducativo": "medit-base"
    },
    {
      "id": "uand", "codigo": "UAND-006", "nombre": "Universidad Andina (demo)", "sigla": "UAndina",
      "tipo": "Cliente", "dominio": "uandina.edu.co", "pais": "Colombia", "ciudad": "Pasto",
      "estado": "Suspendida", "color": "#64748b", "actividad": "Hace 3 días",
      "admin": { "nombre": "Jorge Benavides", "correo": "j.benavides@uandina.edu.co" },
      "metricas": { "usuarios": 0, "variacionUsuarios": 0, "eventosMes": 0, "disponibilidad": 0 },
      "datos": { "nivel": "Bridge", "motor": "PostgreSQL 17 · esquema por institución", "despliegue": "SaaS gestionado", "proveedorNube": "AWS", "residencia": "Colombia", "region": "Región sudamericana",
        "respaldo": { "frecuencia": "Congelado", "retencion": "90 días", "ultimo": "18 dic, 01:00", "rpo": "—", "rto": "—", "inmutable": true },
        "llave": { "tipo": "KEK por institución", "hsm": "AWS CloudHSM", "alias": "kek-uand-01", "algoritmo": "AES-256-GCM", "ultimaRotacion": "2026-08-10", "rotacionDias": 180 },
        "vectorStore": "Colección aislada", "almacenamiento": "S3 con Object Lock" },
      "seguridad": { "sso": "OIDC · Keycloak", "passkeysAdmins": 50, "tls": "TLS 1.3 híbrido X25519MLKEM768", "mfa": "Passkeys obligatorias para roles privilegiados" },
      "ia": { "proveedorPorDefecto": null, "presupuestoTokens": 0, "consumoTokens": 0 },
      "modulos": {
        "cma3": { "activo": false, "modo": "Propio" },
        "alta-calidad": { "activo": false, "modo": "Tercero integrado" },
        "admisiones": { "activo": false, "modo": "Tercero integrado" },
        "financiero": { "activo": false, "modo": "Tercero integrado" },
        "talento": { "activo": false, "modo": "Tercero integrado" },
        "servicios-academicos": { "activo": false, "modo": "Tercero integrado" },
        "bienestar": { "activo": false, "modo": "Tercero integrado" },
        "investigacion": { "activo": false, "modo": "Tercero integrado" }
      },
      "integraciones": [],
      "pendientes": [],
      "modeloEducativo": "medit-base"
    }
  ],

  "modelosEducativos": {
    "medit-ucund": {
      "nombre": "MEDIT · Modelo Educativo Digital Transmoderno",
      "version": "2.ª edición",
      "estado": "Publicado",
      "campos": [
        { "id": "institucional", "nombre": "Campo institucional", "activo": true },
        { "id": "disciplinar", "nombre": "Campo disciplinar", "activo": true },
        { "id": "cultural", "nombre": "Campo cultural", "activo": true }
      ],
      "dimensiones": ["La persona", "La cultura", "La institución", "El aula", "La familia", "La naturaleza", "La sociedad"],
      "fases": ["Planeación", "Socialización previa del contenido", "Interacción tecnológica", "La participación", "Trabajo colaborativo y cocreativo", "Recolección de datos", "Análisis de datos", "Retroalimentación, mejora y transformación", "Logro de aprendizaje"],
      "tiposCampo": [
        { "sigla": "CAI", "nombre": "Campo de aprendizaje institucional", "activo": true },
        { "sigla": "CADI", "nombre": "Campo de aprendizaje disciplinar", "activo": true },
        { "sigla": "CAC", "nombre": "Campo de aprendizaje cultural", "activo": true }
      ],
      "rea": { "estructura": ["Verbo", "Objeto", "Contexto", "Nivel"], "categoriasVerbales": ["Aplicar", "Crear"] },
      "aprobacion": "Comité Curricular de cada facultad"
    },
    "medit-base": {
      "nombre": "Plantilla base del ecosistema",
      "version": "1.0",
      "estado": "Borrador",
      "campos": [
        { "id": "institucional", "nombre": "Campo institucional", "activo": true },
        { "id": "disciplinar", "nombre": "Campo disciplinar", "activo": true },
        { "id": "cultural", "nombre": "Campo cultural", "activo": false }
      ],
      "dimensiones": ["La persona", "La institución", "El aula", "La sociedad"],
      "fases": ["Planeación", "Interacción", "Evaluación", "Retroalimentación"],
      "tiposCampo": [
        { "sigla": "CAI", "nombre": "Campo de aprendizaje institucional", "activo": true },
        { "sigla": "CADI", "nombre": "Campo de aprendizaje disciplinar", "activo": true },
        { "sigla": "CAC", "nombre": "Campo de aprendizaje cultural", "activo": false }
      ],
      "rea": { "estructura": ["Verbo", "Objeto", "Contexto", "Nivel"], "categoriasVerbales": ["Aplicar", "Crear"] },
      "aprobacion": "Consejo académico"
    }
  },

  "proveedoresIA": [
    { "id": "azure-openai", "nombre": "Azure OpenAI", "tipo": "Nube", "modelos": ["gpt-4.1", "gpt-4.1-mini", "text-embedding-3-large"] },
    { "id": "openai", "nombre": "OpenAI", "tipo": "Nube", "modelos": ["gpt-4.1", "gpt-4.1-mini"] },
    { "id": "anthropic", "nombre": "Anthropic", "tipo": "Nube", "modelos": ["claude-sonnet-5-5", "claude-haiku-5-5"] },
    { "id": "gemini", "nombre": "Google Gemini", "tipo": "Nube", "modelos": ["gemini-2.5-pro", "gemini-2.5-flash"] },
    { "id": "bedrock", "nombre": "AWS Bedrock", "tipo": "Nube", "modelos": ["claude-sonnet-5-5", "llama-3.3-70b"] },
    { "id": "ollama", "nombre": "Ollama / vLLM", "tipo": "Local", "modelos": ["llama-3.3-70b", "qwen-2.5-32b"] }
  ],

  "credencialesIA": [
    { "id": "cred-ucund-azure", "institucion": "ucund", "proveedor": "azure-openai", "alias": "Azure OpenAI institucional", "modelo": "gpt-4.1", "secreto": "vault://ucund/ia/azure-openai", "estado": "Verificada", "ultimaPrueba": "Hoy, 08:10", "usos": ["Agentes CMA 3.0", "Retroalimentación"] },
    { "id": "cred-ucund-ollama", "institucion": "ucund", "proveedor": "ollama", "alias": "Modelo local para datos sensibles", "modelo": "llama-3.3-70b", "secreto": "vault://ucund/ia/ollama", "estado": "Verificada", "ultimaPrueba": "Ayer, 18:40", "usos": ["Resúmenes con datos personales"] },
    { "id": "cred-demo-ollama", "institucion": "demo", "proveedor": "ollama", "alias": "vLLM sandbox", "modelo": "qwen-2.5-32b", "secreto": "vault://demo/ia/vllm", "estado": "Verificada", "ultimaPrueba": "Hoy, 07:00", "usos": ["Pruebas"] },
    { "id": "cred-upac-anthropic", "institucion": "upac", "proveedor": "anthropic", "alias": "Anthropic institucional", "modelo": "claude-sonnet-5-5", "secreto": "vault://upac/ia/anthropic", "estado": "Verificada", "ultimaPrueba": "Hoy, 06:45", "usos": ["Agentes CMA 3.0", "RAG"] },
    { "id": "cred-ulla-gemini", "institucion": "ullano", "proveedor": "gemini", "alias": "Gemini institucional", "modelo": "gemini-2.5-flash", "secreto": "vault://ullano/ia/gemini", "estado": "Por vencer", "ultimaPrueba": "Hace 3 días", "usos": ["Agentes CMA 3.0"] }
  ],

  "roles": [
    { "id": "admin-eco", "nombre": "Administrador del ecosistema", "ambito": "Ecosistema", "usuarios": 3, "passkey": true, "descripcion": "Control total del Centro de Control." },
    { "id": "operador-eco", "nombre": "Operador de plataforma", "ambito": "Ecosistema", "usuarios": 6, "passkey": true, "descripcion": "Opera infraestructura, integraciones y monitoreo." },
    { "id": "auditor", "nombre": "Auditor", "ambito": "Ecosistema", "usuarios": 2, "passkey": true, "descripcion": "Lectura de bitácoras y reportes de cumplimiento." },
    { "id": "admin-inst", "nombre": "Administrador institucional", "ambito": "Institución", "usuarios": 14, "passkey": true, "descripcion": "Gestiona su institución: módulos, roles locales e IA." },
    { "id": "comite", "nombre": "Comité curricular", "ambito": "Institución", "usuarios": 48, "passkey": true, "descripcion": "Aprueba planes de aprendizaje y el modelo educativo." },
    { "id": "gestor", "nombre": "Gestor de conocimiento", "ambito": "Institución", "usuarios": 620, "passkey": false, "descripcion": "Diseña y ejecuta campos de aprendizaje." },
    { "id": "estudiante", "nombre": "Estudiante", "ambito": "Institución", "usuarios": 21400, "passkey": false, "descripcion": "Participa en los campos de aprendizaje." }
  ],

  "privilegios": [
    { "grupo": "Instituciones", "items": [
      { "id": "inst.ver", "nombre": "Ver instituciones" },
      { "id": "inst.crear", "nombre": "Registrar instituciones" },
      { "id": "inst.suspender", "nombre": "Suspender o reactivar" } ] },
    { "grupo": "Módulos", "items": [
      { "id": "mod.activar", "nombre": "Activar o desactivar módulos" },
      { "id": "mod.modo", "nombre": "Cambiar modo de operación" } ] },
    { "grupo": "Modelo educativo", "items": [
      { "id": "modelo.editar", "nombre": "Editar modelo educativo" },
      { "id": "modelo.publicar", "nombre": "Publicar versión" } ] },
    { "grupo": "IA", "items": [
      { "id": "ia.credenciales", "nombre": "Gestionar credenciales" },
      { "id": "ia.presupuesto", "nombre": "Definir presupuestos" } ] },
    { "grupo": "Datos e infraestructura", "items": [
      { "id": "datos.ver", "nombre": "Ver infraestructura" },
      { "id": "datos.llaves", "nombre": "Rotar llaves" },
      { "id": "datos.respaldo", "nombre": "Restaurar respaldos" } ] },
    { "grupo": "Auditoría", "items": [
      { "id": "aud.ver", "nombre": "Ver bitácora" },
      { "id": "aud.exportar", "nombre": "Exportar reportes" } ] }
  ],

  "matrizPrivilegios": {
    "admin-eco": ["inst.ver", "inst.crear", "inst.suspender", "mod.activar", "mod.modo", "modelo.editar", "modelo.publicar", "ia.credenciales", "ia.presupuesto", "datos.ver", "datos.llaves", "datos.respaldo", "aud.ver", "aud.exportar"],
    "operador-eco": ["inst.ver", "mod.activar", "datos.ver", "datos.respaldo", "aud.ver"],
    "auditor": ["inst.ver", "datos.ver", "aud.ver", "aud.exportar"],
    "admin-inst": ["inst.ver", "mod.activar", "mod.modo", "modelo.editar", "ia.credenciales", "ia.presupuesto", "datos.ver", "aud.ver"],
    "comite": ["inst.ver", "modelo.editar", "modelo.publicar"],
    "gestor": ["inst.ver"],
    "estudiante": []
  },

  "auditoria": [
    { "fecha": "Hoy, 09:42", "actor": "Camila Rojas", "institucion": "ucund", "accion": "Activó el módulo Alta Calidad en modo Tercero integrado", "tipo": "Módulos", "sello": "EPC 7f3a…c91e" },
    { "fecha": "Hoy, 09:15", "actor": "Sistema", "institucion": "ucund", "accion": "Política de acceso institucional revisada", "tipo": "Seguridad", "sello": "EPC 1b07…4d2a" },
    { "fecha": "Hoy, 08:10", "actor": "Operador de plataforma", "institucion": "ucund", "accion": "Prueba de conexión con Azure OpenAI exitosa", "tipo": "IA", "sello": "EPC 9e21…0b7c" },
    { "fecha": "Hoy, 07:58", "actor": "Sistema", "institucion": "ullano", "accion": "Error de sincronización con el sistema académico (reintento programado)", "tipo": "Integraciones", "sello": "EPC 44c8…a310" },
    { "fecha": "Hoy, 03:00", "actor": "Sistema", "institucion": "ucund", "accion": "Respaldo completado y verificado", "tipo": "Datos", "sello": "EPC c0d5…7e19" },
    { "fecha": "Ayer, 17:20", "actor": "Laura Gómez Rincón", "institucion": "utr", "accion": "Registró la llave KEK en Google Cloud KMS", "tipo": "Datos", "sello": "EPC 2aa9…f06d" },
    { "fecha": "Ayer, 16:05", "actor": "Camila Rojas", "institucion": "utr", "accion": "Registró la institución Universidad Tecnológica Regional", "tipo": "Instituciones", "sello": "EPC 5d1e…88b2" },
    { "fecha": "18 dic, 11:30", "actor": "Camila Rojas", "institucion": "uand", "accion": "Suspendió la institución por fin de contrato piloto", "tipo": "Instituciones", "sello": "EPC e7b4…1c03" }
  ],

  "series": {
    "eventosDiarios": [61, 64, 58, 70, 76, 73, 80, 84, 79, 88, 92, 90, 97, 104],
    "tokensDiarios": [0.9, 1.1, 1.0, 1.3, 1.5, 1.2, 1.6, 1.8, 1.7, 1.9, 2.1, 2.0, 2.3, 2.4]
  },

  "cifrado": {
    "capas": [
      { "id": "transito", "titulo": "En tránsito, de origen a destino", "icono": "lock", "tono": "violet",
        "detalle": "TLS 1.3 híbrido post-cuántico (X25519MLKEM768) en todos los tramos, y mTLS entre Gateway, BFF y módulos. Nada viaja en claro, ni dentro de la red interna.",
        "tramos": ["Navegador o app", "Gateway", "BFF", "Módulo", "Base de datos"] },
      { "id": "campo", "titulo": "Cifrado a nivel de campo", "icono": "key", "tono": "amber",
        "detalle": "Los datos sensibles se cifran en la aplicación antes de guardarse, con llaves de datos protegidas por la KEK de la institución en su HSM. Ni un administrador de base de datos ni un respaldo robado pueden leerlos." },
      { "id": "jwe", "titulo": "Mensajes cifrados de punta a punta (JWE)", "icono": "shieldok", "tono": "teal",
        "detalle": "El cuerpo del mensaje va firmado y cifrado para que solo lo abra el módulo destino. Se usa en casos puntuales." }
    ],
    "camposSensibles": [
      { "campo": "Documento de identidad", "modulo": "Seguridad e identidad", "algoritmo": "AES-256-GCM", "busqueda": "Índice ciego (HMAC)" },
      { "campo": "Datos de salud y bienestar", "modulo": "Bienestar universitario", "algoritmo": "AES-256-GCM", "busqueda": "Sin búsqueda" },
      { "campo": "Notas disciplinarias", "modulo": "Servicios académicos", "algoritmo": "AES-256-GCM", "busqueda": "Sin búsqueda" },
      { "campo": "Datos financieros y bancarios", "modulo": "Financiero y pagos", "algoritmo": "AES-256-GCM", "busqueda": "Índice ciego (HMAC)" },
      { "campo": "Evidencias con datos personales", "modulo": "CMA 3.0", "algoritmo": "AES-256-GCM por expediente", "busqueda": "Sin búsqueda" }
    ],
    "usosJWE": [
      { "caso": "Credenciales de IA hacia la bóveda", "origen": "Centro de Control", "destino": "Bóveda de secretos" },
      { "caso": "Datos enviados a sistemas de terceros", "origen": "Integraciones", "destino": "Sistema externo" },
      { "caso": "Evidencias con datos personales", "origen": "CMA 3.0", "destino": "EPC" }
    ]
  },

  "opciones": {
    "paises": ["Colombia", "México", "Perú", "Ecuador", "Chile", "España"],
    "nivelesDatos": [
      { "id": "Silo", "titulo": "Silo", "perfil": "Instituciones grandes o con residencia legal estricta", "detalle": "Base de datos dedicada o propia (BYO-DB), almacenamiento y vector store aislados, HSM propio." },
      { "id": "Bridge", "titulo": "Bridge", "perfil": "Instituciones medianas en SaaS gestionado", "detalle": "PostgreSQL compartido con esquema por institución y Row-Level Security; llaves y buckets independientes." },
      { "id": "Pool", "titulo": "Pool", "perfil": "Pilotos, demos y pruebas", "detalle": "Esquemas compartidos con identificador de institución obligatorio y RLS forzado." }
    ],
    "motores": ["PostgreSQL 17 dedicado", "PostgreSQL 17 · esquema por institución", "PostgreSQL 17 compartido · RLS", "BYO-DB (base propia de la institución)"],
    "residencias": ["Colombia", "Unión Europea", "Estados Unidos", "On-premise institucional"],
    "hsm": ["Azure Key Vault Managed HSM", "AWS CloudHSM", "Google Cloud KMS (HSM)", "HashiCorp Vault / OpenBao", "HSM propio vía PKCS#11"],
    "despliegues": ["SaaS gestionado", "Nube del cliente", "On-premise"],
    "idp": ["OIDC · Entra ID", "OIDC · Keycloak", "SAML · Google Workspace", "SAML · ADFS"],
    "colores": ["#1d5fd6", "#6d4fd8", "#1f7a4d", "#c2741a", "#d64545", "#0f7c90", "#64748b"]
  }
};
