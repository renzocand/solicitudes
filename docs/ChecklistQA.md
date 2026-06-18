# Checklist QA — Gestor de Solicitudes

> Antes de entregar, recorre el sistema como lo haría el usuario y marca cada caso. No pruebes
> solo "que funcione": prueba también qué pasa cuando el usuario hace algo mal (campos vacíos,
> datos inválidos, API caída) y las **transiciones de estado inválidas**. Cada bloque referencia
> la historia (HU) del Backlog para mantener la trazabilidad.
>
> **Leyenda:** ✅ Pasa · ❌ Falla · ⬜ Sin probar

---

## Pruebas funcionales por historia

### HU001 — Navegación por bandejas
- [ ] El sidebar muestra "Todos" + 5 bandejas con contadores correctos. ⬜
- [ ] Seleccionar una bandeja filtra el listado por ese estado. ⬜
- [ ] La bandeja activa se distingue del botón "Nueva solicitud". ⬜
- [ ] Tras cambiar el estado de una solicitud, los contadores se actualizan. ⬜

### HU002 — Listar solicitudes
- [ ] La tabla muestra código, título, solicitante, prioridad, estado (badge) y acción Ver. ⬜
- [ ] Los datos provienen de la API (al apagar el backend, entra en estado de error). ⬜
- [ ] Clic en una fila abre el detalle correcto. ⬜

### HU003 — Buscar, filtrar y ordenar
- [ ] Buscar por código devuelve la solicitud correcta. ⬜
- [ ] Buscar por título / solicitante filtra bien. ⬜
- [ ] Filtrar por prioridad muestra solo esa prioridad. ⬜
- [ ] Filtrar por categoría muestra solo esa categoría. ⬜
- [ ] Ordenar por prioridad usa el peso real (baja→crítica), no alfabético. ⬜
- [ ] Una combinación sin resultados muestra el estado vacío. ⬜

### HU004 — Registrar solicitud
- [ ] Registrar con datos válidos guarda, confirma y vuelve al listado/detalle. ⬜
- [ ] La nueva solicitud queda en estado `pendiente` (RN-01). ⬜
- [ ] Guardar sin título / descripción / solicitante / categoría / prioridad muestra error por campo (RN-04). ⬜
- [ ] Descripción demasiado corta es rechazada. ⬜
- [ ] El campo Estado no es editable en el formulario (RN-05). ⬜

### HU005 — Ver detalle
- [ ] Muestra todos los campos en solo lectura y el estado actual. ⬜
- [ ] Un id inexistente muestra error controlado. ⬜
- [ ] Muestra las acciones de estado válidas y el acceso a Editar. ⬜

### HU006 — Editar solicitud
- [ ] Precarga los valores actuales. ⬜
- [ ] Editar con datos válidos guarda (PUT) y actualiza `lastChangeDate` (RN-10). ⬜
- [ ] Mismas validaciones de obligatorios que registrar. ⬜
- [ ] El estado no se puede cambiar desde el formulario (RN-05). ⬜

### HU007 — Cambiar estado con acciones guiadas
- [ ] Desde "Pendiente" solo aparecen "Enviar a revisión" y "Rechazar". ⬜
- [ ] Desde "En revisión" aparecen "Aprobar", "Rechazar" y "Devolver". ⬜
- [ ] Desde "Aprobada" / "Rechazada" solo aparece "Cerrar". ⬜
- [ ] Desde "Cerrada" no hay acciones de flujo (estado final). ⬜
- [ ] Una acción directa aplica el cambio (PATCH) y actualiza badge y contadores. ⬜

### HU008 — Justificación de acciones (modal)
- [ ] "Rechazar" abre el modal y exige comentario (RN-06). ⬜
- [ ] "Devolver" abre el modal y exige comentario. ⬜
- [ ] Confirmar con comentario vacío muestra error y no aplica el cambio. ⬜
- [ ] El comentario queda guardado en el historial. ⬜

### HU009 — Historial / trazabilidad
- [ ] El detalle muestra la línea de tiempo de eventos. ⬜
- [ ] Cada cambio de estado agrega una entrada con fecha y autor (RN-07). ⬜
- [ ] El rechazo/devolución muestra el comentario en su entrada. ⬜
- [ ] El evento más reciente se distingue del resto. ⬜

### HU010 — Cambiar prioridad (PATCH)
- [ ] Cambiar la prioridad actualiza solo ese campo (RN-09). ⬜
- [ ] El cambio se refleja en la UI tras la respuesta. ⬜

### HU011 — Cerrar solicitud (soft delete)
- [ ] Cerrar pide confirmación. ⬜
- [ ] Tras confirmar, la solicitud pasa a `cerrada` y no se borra físicamente (RN-08). ⬜
- [ ] Deja de verse en bandejas activas pero sigue consultable. ⬜

### HU012 — Estados de carga, error y vacío
- [ ] Se ve el indicador de carga durante las peticiones. ⬜
- [ ] Con la API apagada, se ve el error y el botón de reintentar funciona. ⬜
- [ ] Sin datos, se ve el estado vacío. ⬜
- [ ] Al guardar o cambiar estado, aparece el toast de confirmación. ⬜

### HU013 — Responsive
- [ ] Se ve bien en desktop. ⬜
- [ ] Se ve bien en tablet. ⬜
- [ ] Se ve bien en mobile (sidebar, tabla, modal y formularios usables). ⬜

---

## Pruebas automatizadas (Vitest + React Testing Library)

> Ejecutables desde CLI (`npm test`). Cubren renderizado, interacción, validación, consumo de API y estados.

- [ ] **Renderizado:** la tabla renderiza filas a partir de datos mock. ⬜
- [ ] **Renderizado:** el StatusBadge aplica la clase/etiqueta correcta por estado. ⬜
- [ ] **Renderizado:** las acciones del detalle dependen del estado (solo transiciones válidas). ⬜
- [ ] **Interacción:** la búsqueda dispara la consulta esperada. ⬜
- [ ] **Interacción:** seleccionar una bandeja/filtro actualiza la consulta. ⬜
- [ ] **Validación:** formulario vacío muestra mensajes de error por campo. ⬜
- [ ] **Validación:** el modal de justificación bloquea confirmar sin comentario. ⬜
- [ ] **Servicios/API:** `solicitudesApi` probado con HTTP mockeado (éxito y error). ⬜
- [ ] **Estado (Redux):** el thunk de cambio de estado pasa por `pending`/`fulfilled` y actualiza el store. ⬜
- [ ] **(Opcional E2E - Playwright):** crear → aparece en bandeja → abrir detalle → cambiar estado. ⬜

---

## Pruebas no funcionales

- [ ] Las pantallas cargan en menos de 2 segundos con el volumen de ejemplo. ⬜
- [ ] La interfaz es responsive (desktop, laptop, tablet, mobile). ⬜
- [ ] Accesibilidad básica: labels en inputs, foco visible, navegación por teclado en acciones y modal. ⬜
- [ ] Sin errores ni warnings de TypeScript (`tsc --noEmit` limpio, sin `any`). ⬜
- [ ] El linter pasa sin errores. ⬜
- [ ] `docker compose up` levanta front + API sin pasos manuales. ⬜

---

## Revisión final antes de entregar

- [ ] Todos los criterios de aceptación del Backlog están cubiertos. ⬜
- [ ] El proyecto compila sin errores (`npm run build`). ⬜
- [ ] Las pruebas pasan desde CLI (`npm test`). ⬜
- [ ] El README explica instalación, ejecución (Docker), comandos, pruebas y supuestos. ⬜
- [ ] Repositorio público en GitHub con todo el código (front + API + config + pruebas). ⬜
- [ ] Capturas/exportaciones de la propuesta visual (Figma) incluidas. ⬜
- [ ] Evidencia de pruebas (reporte/capturas) guardada. ⬜

---

## Defectos encontrados

> Registra aquí los bugs que vayas hallando, con cómo reproducirlos.

| ID | Título | Pasos para reproducir | Esperado | Actual | Severidad | Estado |
|---|---|---|---|---|---|---|
| | | | | | | |
