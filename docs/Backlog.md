# Backlog — Gestor de Solicitudes

> Funcionalidades como historias cortas (HU), ordenadas por prioridad. Cada HU conserva sus
> **criterios de aceptación** (la definición de "terminado"). Las reglas de negocio (RN) que toca
> cada historia se referencian para mantener la trazabilidad con Arquitectura y ChecklistQA.

**Estados:** Pendiente · En progreso · Terminado

---

## Reglas de negocio (RN)

- **RN-01:** Una solicitud nueva siempre inicia en estado `pendiente`.
- **RN-02:** El `status` solo puede tomar uno de: `pendiente`, `en_revision`, `aprobada`, `rechazada`, `cerrada`.
- **RN-03:** La `priority` solo puede tomar uno de: `baja`, `media`, `alta`, `critica`.
- **RN-04:** Título, descripción, solicitante, categoría y prioridad son obligatorios al crear o editar.
- **RN-05:** El estado **no se edita en el formulario**: solo cambia mediante acciones guiadas que
  respetan las transiciones válidas del ciclo de vida (Arquitectura §7.2).
- **RN-06:** Las acciones de "rechazar" y "devolver" exigen un **comentario obligatorio** (justificación).
- **RN-07:** Cada acción (creación, cambio de estado, edición) queda registrada en el **historial**
  con fecha, autor y, si aplica, comentario (trazabilidad).
- **RN-08:** "Eliminar" es un borrado lógico: la solicitud pasa a `cerrada`, no se borra físicamente.
- **RN-09:** El cambio de **solo prioridad** se hace con PATCH sin alterar el resto de campos.
- **RN-10:** Toda modificación actualiza `lastChangeDate`.

---

## Tablero rápido

| Prioridad | ID | Historia | Estado |
|---|---|---|---|
| 1 | HU001 | Navegación por bandejas (colas) | Pendiente |
| 2 | HU002 | Listar solicitudes de la bandeja | Pendiente |
| 3 | HU003 | Buscar, filtrar y ordenar | Pendiente |
| 4 | HU004 | Registrar solicitud | Pendiente |
| 5 | HU005 | Ver detalle de solicitud | Pendiente |
| 6 | HU006 | Editar solicitud | Pendiente |
| 7 | HU007 | Cambiar estado con acciones guiadas | Pendiente |
| 8 | HU008 | Justificación de acciones (modal) | Pendiente |
| 9 | HU009 | Historial / trazabilidad | Pendiente |
| 10 | HU010 | Cambiar prioridad (PATCH) | Pendiente |
| 11 | HU011 | Cerrar solicitud (soft delete) | Pendiente |
| 12 | HU012 | Estados de carga, error y vacío | Pendiente |
| 13 | HU013 | Diseño responsive | Pendiente |

---

## HU001 — Navegación por bandejas (colas)
**Como** usuario, **quiero** un sidebar con bandejas por estado, **para** trabajar enfocado en lo que me toca.

**Criterios de aceptación:**
- [ ] El sidebar muestra "Todos" + las 5 bandejas de estado, cada una con su contador.
- [ ] Seleccionar una bandeja filtra el listado por ese estado.
- [ ] La bandeja activa se distingue visualmente (no se confunde con el botón de acción).
- [ ] Los contadores reflejan los datos reales y se actualizan tras cambios de estado.

## HU002 — Listar solicitudes de la bandeja
**Como** usuario, **quiero** ver la tabla de solicitudes de la bandeja, **para** revisarlas.

**Criterios de aceptación:**
- [ ] La tabla muestra: código, título, solicitante, prioridad, estado (badge de color) y acción Ver.
- [ ] Los datos vienen de la API (`GET /api/v1/solicitudes`), no de datos locales.
- [ ] Clic en una fila abre el detalle de esa solicitud.

## HU003 — Buscar, filtrar y ordenar
**Como** usuario, **quiero** buscar y filtrar, **para** encontrar solicitudes rápido.

**Criterios de aceptación:**
- [ ] Búsqueda por código, título o solicitante.
- [ ] Filtro por prioridad y por categoría (el de estado lo da el sidebar).
- [ ] Ordenamiento por columnas; la prioridad ordena por peso real (baja→crítica).
- [ ] Los criterios se traducen a query params de la API.
- [ ] Si no hay resultados, se muestra el estado vacío.

## HU004 — Registrar solicitud
**Como** usuario, **quiero** registrar una solicitud, **para** que quede en el sistema.

**Criterios de aceptación:**
- [ ] Formulario con título, descripción, solicitante, categoría y prioridad.
- [ ] No se guarda si falta un campo obligatorio; error por campo (RN-04).
- [ ] El estado inicial es `pendiente` y no es editable (RN-01, RN-05).
- [ ] Al guardar: `POST`, confirmación, registro en historial ("creación") y vuelve al listado/detalle.

## HU005 — Ver detalle de solicitud
**Como** usuario, **quiero** ver el detalle, **para** consultar toda su información antes de actuar.

**Criterios de aceptación:**
- [ ] Se obtiene por `GET /api/v1/solicitudes/{id}`.
- [ ] Muestra todos los campos en solo lectura, el estado actual (badge) y el historial.
- [ ] Si el id no existe, muestra error controlado.
- [ ] Ofrece las acciones de estado válidas y el acceso a Editar.

## HU006 — Editar solicitud
**Como** usuario, **quiero** editar los campos permitidos, **para** corregir información.

**Criterios de aceptación:**
- [ ] Carga los valores actuales en el formulario.
- [ ] Mismas validaciones de obligatorios que registrar (RN-04).
- [ ] El estado **no** se edita aquí (RN-05).
- [ ] Al guardar: `PUT`, actualiza `lastChangeDate` (RN-10), registra "edición" en historial y vuelve al detalle.

## HU007 — Cambiar estado con acciones guiadas
**Como** usuario, **quiero** hacer avanzar la solicitud con botones de acción, **para** seguir el flujo sin equivocarme.

**Criterios de aceptación:**
- [ ] En el detalle solo se muestran las transiciones válidas desde el estado actual (RN-05, §7.2).
- [ ] Una acción directa (enviar a revisión, aprobar, cerrar) aplica el cambio vía `PATCH status`.
- [ ] Tras el cambio se actualizan badge, contadores del sidebar e historial.
- [ ] Desde un estado final (`cerrada`) no hay acciones de flujo.

## HU008 — Justificación de acciones (modal)
**Como** organización, **quiero** que rechazar/devolver exija un motivo, **para** tener justificación auditable.

**Criterios de aceptación:**
- [ ] "Rechazar" y "Devolver" abren un modal con comentario obligatorio (RN-06).
- [ ] No se confirma la acción si el comentario está vacío.
- [ ] El comentario queda guardado en la entrada del historial.

## HU009 — Historial / trazabilidad
**Como** usuario, **quiero** ver el historial de la solicitud, **para** saber qué pasó y por qué.

**Criterios de aceptación:**
- [ ] El detalle muestra una línea de tiempo con cada evento (creación, cambios de estado, edición).
- [ ] Cada entrada muestra fecha, autor y comentario cuando aplica (RN-07).
- [ ] El evento más reciente se distingue del resto.

## HU010 — Cambiar prioridad (PATCH)
**Como** usuario, **quiero** cambiar solo la prioridad, **para** repriorizar sin editar todo.

**Criterios de aceptación:**
- [ ] La operación usa `PATCH /api/v1/solicitudes/{id}` enviando únicamente `{ priority }` (RN-09).
- [ ] El cambio se refleja en la UI tras la respuesta.

## HU011 — Cerrar solicitud (soft delete)
**Como** usuario, **quiero** cerrar una solicitud, **para** retirarla del flujo sin perder el registro.

**Criterios de aceptación:**
- [ ] La acción de cerrar/eliminar cambia el estado a `cerrada` (borrado lógico, RN-08).
- [ ] Se pide confirmación antes de ejecutar.
- [ ] La solicitud cerrada deja de aparecer en bandejas activas pero sigue consultable.

## HU012 — Estados de carga, error y vacío
**Como** usuario, **quiero** feedback claro, **para** entender qué ocurre.

**Criterios de aceptación:**
- [ ] Indicador de carga mientras se obtienen datos.
- [ ] Mensaje de error con opción de reintentar si la API falla.
- [ ] Estado vacío con mensaje claro cuando no hay datos.
- [ ] Mensajes de confirmación (toast) tras guardar o cambiar estado.

## HU013 — Diseño responsive
**Como** usuario, **quiero** usar la app en distintos dispositivos, **para** trabajar desde donde sea.

**Criterios de aceptación:**
- [ ] Funciona en desktop, laptop, tablet y mobile.
- [ ] El sidebar y la tabla se adaptan en pantallas pequeñas.
- [ ] Formularios, modal y botones son usables en mobile.
