# Arquitectura — Gestor de Solicitudes

> Este documento responde "¿cómo está construido y por qué?". La parte de **Decisiones (ADR)**
> registra cada elección técnica con su contexto y consecuencias: es la base para sustentar
> la solución en la entrevista técnica.

---

## 1. Visión general

Aplicación web (SPA) para **registrar, consultar, actualizar y visualizar solicitudes internas**
de una organización. El usuario trabaja sobre **bandejas por estado** (colas), abre el detalle de
una solicitud, registra una nueva, edita los campos permitidos y hace avanzar la solicitud por su
ciclo de vida mediante **acciones guiadas** (no editando el estado a mano).

La UX sigue el patrón de **gestión de casos (case management)**: un sidebar de colas por estado con
contadores, un detalle con las acciones válidas según el estado actual, y un **historial de
trazabilidad** que registra quién hizo qué, cuándo y por qué (ver ADR-010). Las acciones que
requieren justificación (rechazar, devolver) capturan un comentario obligatorio mediante un modal.

El foco principal del proyecto es el **front-end** (arquitectura de componentes, tipado estricto,
UX y consumo de API), pero el backend es **real**: una API REST en **Spring Boot** con persistencia
en **PostgreSQL** (ver ADR-002). El sistema es un **monorepo** con tres piezas: `solicitudes-web`
(front), `solicitudes-api` (back Spring Boot) y `docs` (esta documentación).

## 2. Stack tecnológico

### Frontend (`solicitudes-web`)

| Capa | Tecnología | Versión | Rol |
|---|---|---|---|
| Runtime | Node.js | 22 LTS | Entorno de ejecución / build |
| Build / dev | Vite | 8 | Bundler y servidor de desarrollo |
| UI | React | 19 (React Compiler activado) | Librería de componentes (Hooks) |
| Lenguaje | TypeScript | 6 (modo `strict`) | Tipado estático estricto |
| Estilos | Tailwind CSS | 3+ | Utilidades de diseño y responsive |
| Ruteo | React Router | 7 | Navegación entre vistas (listado, detalle, form) |
| Estado | Redux Toolkit (`createSlice` + `createAsyncThunk`) | 2 | Estado global y llamadas asíncronas a la API |
| Formularios | React Hook Form + Zod | — | Manejo y validación de formularios |
| HTTP | Axios | — | Cliente HTTP en la capa de servicios |
| Testing | Vitest + React Testing Library | — | Pruebas unitarias y de integración |
| E2E (opcional) | Playwright | — | Flujo crítico crear/consultar |

### Backend (`solicitudes-api`)

| Capa | Tecnología | Versión | Rol |
|---|---|---|---|
| Lenguaje | Java | 17 | Lenguaje del backend |
| Framework | Spring Boot | 4.1.0 | API REST (Spring Web MVC) |
| Persistencia | Spring Data JPA / Hibernate | (Boot 4.1) | ORM y repositorios |
| Base de datos | PostgreSQL | 16 | Almacén relacional |
| Validación | Bean Validation (Hibernate Validator) | (Boot 4.1) | `@NotBlank`, `@Size`, etc. en los DTO |
| Utilidades | Lombok | — | Reduce boilerplate (getters/builders) |
| Observabilidad | Spring Boot Actuator | — | `/actuator/health` (healthcheck Docker) |
| Build | Maven | — | Gestión de dependencias y empaquetado |
| Docs API (opcional) | springdoc-openapi (Swagger UI) | — | Documentación interactiva de la API |

### Infraestructura

| Pieza | Tecnología | Rol |
|---|---|---|
| Contenedores | Docker + Docker Compose | Levantar web + api + db reproducible |
| Servidor web / proxy | Nginx | Sirve la SPA y proxya `/api/v1` al backend |

> **Proyecto base:** generado con `npm create vite` (plantilla React + TS). Trae **React 19 con
> React Compiler** (memoización automática) y ESLint 10. Versiones exactas en `package.json`.
>
> **Modo estricto obligatorio:** la plantilla de Vite **no activa `strict` por defecto**. Hay que
> añadir `"strict": true` en `tsconfig.app.json` para cumplir el requisito de tipado estricto del
> reto (15%) y la regla de "cero `any`" (ver ADR-004).
>
> **Nota:** React Hook Form + Zod y Playwright suman calidad pero pueden recortarse si el tiempo
> aprieta; cada una tiene su alternativa más simple en su ADR.

## 3. Modelo de dominio

Entidad central: **Solicitud** (el CRUD del reto). Como valor agregado, una entidad secundaria
**HistorialEvento** relacionada 1:N para la trazabilidad (ver más abajo).

| Campo | Tipo TS | Descripción |
|---|---|---|
| `id` | `number` | Identificador único |
| `title` | `string` | Título breve |
| `description` | `string` | Descripción detallada |
| `requester` | `string` | Nombre del solicitante |
| `category` | `Category` (unión) | Categoría; en el back es FK al catálogo `CATEGORIA` |
| `priority` | `Priority` (unión) | `baja \| media \| alta \| critica` |
| `status` | `Status` (unión) | `pendiente \| en_revision \| aprobada \| rechazada \| cerrada` |
| `creationDate` | `string` (ISO) | Fecha de creación |
| `lastChangeDate` | `string` (ISO) | Fecha de última actualización |

> En el **front** modelamos `priority`, `status` y `category` como **uniones literales** de
> TypeScript (ver ADR-004). En el **back**, los mismos valores son **enums de Java** persistidos
> como texto (`@Enumerated(EnumType.STRING)`), de modo que la base guarda cadenas legibles y el
> dominio queda tipado en ambos lados.

```ts
export type Priority = 'baja' | 'media' | 'alta' | 'critica';
export type Status = 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada' | 'cerrada';
export type Category = 'soporte_ti' | 'rrhh' | 'compras' | 'infraestructura' | 'administracion';

export interface Solicitud {
  id: number;
  title: string;
  description: string;
  requester: string;
  category: Category;
  priority: Priority;
  status: Status;
  creationDate: string;
  lastChangeDate: string;
}

// Payloads de escritura: el id y las fechas las maneja la capa de servicios.
export type SolicitudCreate = Omit<Solicitud, 'id' | 'creationDate' | 'lastChangeDate'>;
export type SolicitudUpdate = Partial<SolicitudCreate>;
```

### Trazabilidad (historial de acciones) — valor agregado

Para soportar la auditoría (clave en banca), cada solicitud guarda un **historial de eventos**:
creación, cambios de estado y ediciones, con fecha, autor y comentario opcional. No está en el
modelo mínimo del reto, pero es un diferenciador y encaja con el patrón de case management
(ver ADR-010). Con backend real se modela como una **tabla aparte** `historial_evento` con relación
**uno-a-muchos** (una solicitud tiene muchos eventos):

```java
@Entity
@Table(name = "historial_evento")
class HistorialEvento {
  @Id @GeneratedValue Long id;
  @ManyToOne Solicitud solicitud;
  @Enumerated(EnumType.STRING) TipoEvento tipo;     // CREACION | CAMBIO_ESTADO | EDICION
  @Enumerated(EnumType.STRING) Status estadoOrigen;  // null en la creación
  @Enumerated(EnumType.STRING) Status estadoDestino;
  String autor;
  String comentario;    // obligatorio en rechazar / devolver
  Instant fecha;
}
```

La descripción legible ("Pendiente → En revisión") se **deriva** en la app a partir de
`estadoOrigen`/`estadoDestino`, no se almacena. En el **front** se consume como parte del detalle
de la solicitud (`history: HistorialEvento[]`).

## 4. Estructura de carpetas

### Monorepo (raíz del repositorio)

Un solo repositorio público de GitHub con todo (front + back + docs + infra), como exige el reto.

```
solicitudes/                  # raíz del repo (git init aquí)
├── solicitudes-web/          # Frontend: Vite + React + TS
├── solicitudes-api/          # Backend: Spring Boot + PostgreSQL
├── docs/                     # Arquitectura.md, Backlog.md, ChecklistQA.md
├── wireframes/               # Propuesta visual (capturas)
├── docker-compose.yml        # Orquesta web + api + db
└── README.md                 # Instrucciones de instalación, ejecución y pruebas
```

### Frontend — arquitectura por features (feature-based)

Regla de organización:

- **Conoce el dominio** (sabe qué es una "solicitud") → vive **dentro del feature**.
- **Genérico y reutilizable** (no sabe del dominio) → vive en **`shared`**.
- **Composición de la app** (store, providers, router) → vive en **`app`**.

```
solicitudes-web/src/
├── app/                          # Composición raíz de la aplicación
│   ├── store.ts                  # configureStore (combina reducers) + RootState / AppDispatch
│   ├── hooks.ts                  # useAppDispatch / useAppSelector tipados
│   ├── providers.tsx             # Provider de Redux y demás providers
│   └── routes.tsx                # Definición de rutas (React Router)
│
├── shared/                       # Transversal y reutilizable — SIN lógica de dominio
│   ├── components/
│   │   └── ui/                   # Button, Input, Select, Spinner, EmptyState
│   └── lib/                      # axiosInstance (baseURL, interceptores), helpers (formatDate)
│
├── features/
│   └── solicitudes/              # Todo lo del dominio "solicitudes" vive aquí
│       ├── components/           # BandejasNav (sidebar colas), SolicitudTable, SolicitudFilters,
│       │                         # SolicitudForm, StatusBadge, AccionesEstado, AccionModal, HistorialTimeline
│       ├── pages/                # ListadoPage (colas), DetallePage, FormPage (crear/editar)
│       ├── store/                # Estado del feature (Redux Toolkit)
│       │   ├── solicitudes.slice.ts     # createSlice (estado, reducers, extraReducers)
│       │   ├── solicitudes.thunks.ts    # createAsyncThunk (los "effects": GET/POST/PUT/PATCH/DELETE)
│       │   └── solicitudes.selectors.ts # selectores memoizados
│       ├── services/             # solicitudesApi (Axios) — específico del dominio
│       ├── types/                # Solicitud, Priority, Status, Category (dominio)
│       └── schema.ts             # Esquema Zod + tipos derivados
│
└── main.tsx                      # Punto de entrada
```

> El `store.ts` global solo **ensambla** los reducers de cada feature; cada feature es dueño de su
> propio slice, thunks y selectores. La instancia base de Axios vive en `shared/lib` (infra
> genérica), mientras que `solicitudesApi` —que conoce los endpoints del dominio— vive en el feature.

### Backend — arquitectura en capas (Spring Boot)

Separación clásica controller → service → repository, con DTOs para no exponer la entidad (ver ADR-011).

```
solicitudes-api/src/main/java/com/renzo/solicitudes/
├── SolicitudesApplication.java
├── solicitud/
│   ├── Solicitud.java              # @Entity (enums Priority/Status; FK a Categoria)
│   ├── Categoria.java              # @Entity catálogo de categorías
│   ├── HistorialEvento.java        # @Entity (1:N con Solicitud) — trazabilidad
│   ├── SolicitudController.java    # @RestController  /api/v1/solicitudes
│   ├── SolicitudService.java       # lógica de negocio + validación de transiciones
│   ├── SolicitudRepository.java    # extends JpaRepository (+ Specifications para filtros)
│   ├── CategoriaRepository.java    # catálogo de categorías
│   └── dto/                        # SolicitudRequest, SolicitudResponse, CambioEstadoRequest
├── common/
│   ├── exception/                  # GlobalExceptionHandler (@RestControllerAdvice)
│   └── config/                     # CORS, OpenAPI, etc.
└── resources/
    ├── application.yaml            # datasource por variables de entorno
    └── db/ (data.sql o migraciones) # datos de ejemplo / seed
```

---

## 5. Decisiones de arquitectura (ADR)

> Formato corto: contexto → decisión → consecuencias. No se borran; si una se revierte,
> se agrega una nueva ADR que la supere.

### ADR-001 — Vite + React (SPA) en lugar de Next.js
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El reto pide React con TypeScript; Next.js es solo "deseable". El alcance es un
  CRUD de una entidad sin necesidad de SSR, SEO ni rutas de servidor. El tiempo es ajustado.
- **Decisión:** Usar Vite + React como SPA, con React Router para la navegación.
- **Consecuencias:**
  - Ventaja: Setup mínimo, arranque y HMR muy rápidos; menos superficie de configuración.
  - Ventaja: Foco total en lo que evalúan: componentes, tipado, UX y consumo de API.
  - Limitación: Se renuncia al punto de "valor agregado" por uso de Next.js (App Router, SSR).
  - Limitación: Sin SSR; irrelevante para una herramienta interna autenticada.

### ADR-002 — Backend real con Spring Boot + PostgreSQL
- **Estado:** Aceptada · **Fecha:** 17/06/2026 · *Supera la idea inicial de usar json-server.*
- **Contexto:** El reto acepta un mock, pero **valora explícitamente Spring Boot en su versión más
  reciente** (valor agregado) y el puesto es en **banca**, donde el stack Java/Spring es estándar.
  Un backend real permite además poner la **lógica de negocio del lado del servidor** (validación de
  transiciones de estado, integridad), no solo en el front.
- **Decisión:** Implementar la API en **Spring Boot 4.1 (Java 17)** con **Spring Data JPA** y
  **PostgreSQL** como base de datos. Exponer los endpoints bajo `/api/v1/solicitudes`. Documentar la
  API con springdoc-openapi (Swagger) — opcional.
- **Consecuencias:**
  - Ventaja: Suma en "valor agregado" (Spring Boot reciente) y demuestra capacidad full-stack en banca.
  - Ventaja: Las reglas de negocio (transiciones válidas, soft delete, trazabilidad) viven en el servidor.
  - Ventaja: Persistencia real y relacional; base para crecer (auditoría, usuarios, etc.).
  - Limitación: Más trabajo y un contenedor extra (PostgreSQL) frente a un mock. Asumido a conciencia.
  - Limitación: Requiere configurar el datasource por variables de entorno y orquestar el orden de arranque
    (la API espera a que la BD esté lista) — resuelto en Docker Compose (ADR-009).

### ADR-003 — DELETE como *soft delete* (marcar como `cerrada`)
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El reto define el DELETE de forma ambigua: "elimina o marca como cerrada, si
  aplica". Borrar físicamente una solicitud pierde trazabilidad e historial.
- **Decisión:** El DELETE realiza un **borrado lógico**: cambia `status` a `cerrada` (PATCH) en
  lugar de eliminar el registro.
- **Consecuencias:**
  - Ventaja: Se conserva el historial; coherente con un gestor de solicitudes real.
  - Ventaja: Reversible y auditable.
  - Limitación: Las solicitudes "cerradas" siguen en la base; se manejan con filtro de estado.

### ADR-004 — Tipado estricto con uniones literales (sin `any`)
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** TypeScript pesa 15% y se valora explícitamente la ausencia de `any`. El reto fija
  los valores posibles de `priority` y `status`.
- **Decisión:** `tsconfig` en modo `strict`. Modelar `priority`, `status` y `category` como
  **uniones de literales**. Validar los datos que entran (formularios) con **Zod**, derivando
  los tipos del esquema.
- **Consecuencias:**
  - Ventaja: El compilador previene estados/prioridades inválidos en tiempo de desarrollo.
  - Ventaja: Autocompletado y refactors seguros; cero `any`.
  - Limitación: Pequeño costo: mantener el esquema Zod y los tipos sincronizados (se mitiga derivando
    los tipos desde Zod con `z.infer`).

### ADR-005 — Redux Toolkit con `createAsyncThunk` para el estado
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El listado, el detalle y las operaciones de escritura necesitan manejar carga,
  error y refresco tras crear/editar. La evaluación de API valora loading/error y la separación
  de la capa de datos. Además, el contexto del puesto es **banca**, donde se prioriza un flujo de
  estado explícito, predecible y auditable.
- **Decisión:** Usar **Redux Toolkit**: `createSlice` para el estado y los reducers, y
  `createAsyncThunk` para las llamadas asíncronas a la API (los thunks cumplen el rol de los
  *effects* de NgRx). El estado del servidor (solicitudes) y el de UI (filtros) viven en el store;
  los componentes leen vía selectores memoizados. La capa de servicios (Axios) queda aislada y es
  lo que invocan los thunks.
- **Consecuencias:**
  - Ventaja: Flujo unidireccional explícito y trazable (acción → thunk → estado), bien visto en banca.
  - Ventaja: Estándar moderno de Redux (no el Redux clásico verboso); menos boilerplate con `createSlice`.
  - Ventaja: `createAsyncThunk` da los estados `pending/fulfilled/rejected` listos para loading/error.
  - Ventaja: Modelo mental idéntico a NgRx (store, actions, reducers, selectors, effects→thunks).
  - Limitación: Más código que una librería específica de data-fetching (ej. RTK Query / TanStack Query),
    que automatizan caché e invalidación. Se asume a cambio de control total y de usar lo que el
    equipo domina. *Alternativa si se quisiera menos código:* RTK Query (dentro del mismo RTK).

### ADR-006 — React Hook Form + Zod para formularios
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** Crear/editar requiere validación de campos obligatorios y formatos, con feedback
  claro. Las validaciones se evalúan en UX y en API.
- **Decisión:** **React Hook Form** para el manejo del formulario y **Zod** como esquema de
  validación (un único esquema reutilizado en crear y editar).
- **Consecuencias:**
  - Ventaja: Validación declarativa, mensajes por campo, buen rendimiento (menos renders).
  - Ventaja: El mismo esquema tipa el formulario y valida — fuente única de verdad.
  - Limitación: Dependencias extra. *Alternativa más simple:* estado controlado con `useState` y validación
    manual en el submit.

### ADR-007 — Diagramas mínimos con propósito (no C4 completo)
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El sistema es una SPA + API REST + base de datos. Un set C4 completo (contexto, contenedores,
  componentes) aporta poco aquí: el contexto sería una caja con una flecha y los contenedores son
  triviales. Sobre-documentar un sistema simple es una señal de mal criterio; saber **qué diagrama
  responde una pregunta real** es lo valioso.
- **Decisión:** Mantener solo los diagramas que comunican algo: **ER** (modelo de datos),
  **Estados** (ciclo de vida — el más importante del dominio), **Secuencia** (flujo dispatch →
  thunk → API → store) y **C4 Despliegue** (justificado porque Docker es entregable obligatorio).
  Se **omiten** los C4 de contexto y contenedores por triviales. ER y secuencia en **Mermaid**
  (GitHub los renderiza nativo); estados y despliegue en **PlantUML**.
- **Consecuencias:**
  - Ventaja: Documentación proporcional al tamaño del sistema; cada diagrama justifica su presencia.
  - Ventaja: Argumento de criterio para la entrevista: "elegí los diagramas con propósito, no por checklist".
  - Limitación: Los diagramas PlantUML requieren un renderizador (extensión de VS Code o servidor PlantUML).

### ADR-008 — Componente de formulario único en 3 modos (crear / editar / ver)
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** Las pantallas de crear, editar y ver comparten los mismos campos. La de "ver"
  es el mismo formulario con los campos deshabilitados.
- **Decisión:** Un solo `SolicitudForm` con una prop `mode: 'create' | 'edit' | 'view'` que
  controla valores iniciales, estado `disabled` y la acción del botón.
- **Consecuencias:**
  - Ventaja: Menos duplicación, comportamiento consistente, más fácil de testear.
  - Limitación: El componente concentra algo de lógica condicional (acotada y explícita por `mode`).

### ADR-009 — Docker Compose con tres servicios (web + api + db) y Nginx como proxy
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El reto exige levantar la solución con Docker de forma reproducible y multiplataforma,
  sin pasos manuales. Con backend real hay tres piezas: la app web, la API Spring Boot y PostgreSQL.
- **Decisión:** Un `docker-compose.yml` con tres servicios:
  - **`web`**: Dockerfile multi-stage (Node compila con Vite → Nginx sirve los estáticos). Nginx
    hace de **reverse proxy**: reenvía `/api/v1` al servicio `api`.
  - **`api`**: Spring Boot empaquetado (Dockerfile multi-stage: Maven build → JRE). Configurado por
    variables de entorno; usa `depends_on` + healthcheck para esperar a `db`.
  - **`db`**: PostgreSQL con un volumen para persistir los datos y un script de seed inicial.
  Todo en una red de Compose; un único `docker compose up` levanta el sistema completo.
- **Consecuencias:**
  - Ventaja: `docker compose up` deja todo operativo en cualquier SO con Docker (cumple el entregable).
  - Ventaja: El front llama a rutas relativas `/api/v1` → Nginx proxya a la API: sin problemas de CORS.
  - Ventaja: Imágenes de producción ligeras (Nginx para estáticos; JRE para la API, sin Maven en runtime).
  - Ventaja: Datos persistentes en el volumen de Postgres; reproducible entre entornos.
  - Limitación: Orden de arranque importa: la API debe esperar a que Postgres acepte conexiones (healthcheck).

### ADR-010 — UX de colas (case management) con transiciones guiadas y trazabilidad
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** El dominio es un flujo por estados (no lineal). Un select de estado libre en el
  formulario permitía transiciones inválidas y no dejaba rastro de por qué se cambió. El puesto es
  en **banca**, donde importan la revisión previa y la auditoría.
- **Decisión:** Adoptar el patrón de **gestión de casos**:
  - **Sidebar de colas** por estado (Todos + 5 estados) con contadores: el usuario trabaja "por bandeja".
  - **Detalle con acciones guiadas:** solo se muestran las transiciones válidas desde el estado
    actual (máquina de estados), en vez de un select libre. Esto **previene estados inválidos**.
  - **Modal de justificación** solo cuando la acción lo requiere (rechazar, devolver): comentario obligatorio.
  - **Historial de trazabilidad** en el detalle: registra cada acción con fecha, autor y comentario.
- **Consecuencias:**
  - Ventaja: Coincide con el modelo mental del proceso; previene errores (Nielsen #5); escala con el volumen.
  - Ventaja: Trazabilidad/auditoría: alineado con expectativas de banca y excelente argumento de entrevista.
  - Ventaja: El estado deja de ser un campo editable del formulario: cambia solo por acciones controladas.
  - Limitación: Más componentes y lógica (acciones por estado, modal, timeline) que un CRUD plano.
  - Ventaja: Las transiciones se validan **en el backend** (Spring Boot): el servidor rechaza un cambio de
    estado inválido, no solo el front. Doble barrera de integridad.

### ADR-011 — Backend en capas con DTOs y manejo global de errores
- **Estado:** Aceptada · **Fecha:** 17/06/2026
- **Contexto:** Un backend mantenible y "de banca" necesita separación de responsabilidades, no
  exponer la entidad JPA directamente, y respuestas de error consistentes.
- **Decisión:** Arquitectura en capas **controller → service → repository**:
  - **Controller** (`@RestController`): solo HTTP (rutas, status, validación de entrada con `@Valid`).
  - **Service**: lógica de negocio (transiciones de estado válidas, soft delete, registro de historial).
  - **Repository** (`JpaRepository` + Specifications): acceso a datos, filtros y ordenamiento.
  - **DTOs** de entrada/salida (no se expone la `@Entity`); mapeo entidad↔DTO.
  - **`@RestControllerAdvice`** para manejo global de errores (respuestas de error uniformes).
- **Consecuencias:**
  - Ventaja: Separación de responsabilidades clara; testeable por capas; estándar en banca.
  - Ventaja: La API no filtra detalles internos de la entidad; contrato estable.
  - Limitación: Algo más de boilerplate (DTOs + mapeo); se mitiga con Lombok y mappers simples.

---

## 6. Requerimientos no funcionales

- **Rendimiento:** la lista carga en < 2s con el volumen esperado; paginación y datos en el store.
- **Accesibilidad:** labels asociados a inputs, foco visible, roles ARIA en tabla y badges,
  navegación por teclado en acciones.
- **Responsive:** desktop, laptop, tablet y mobile (Tailwind breakpoints).
- **Manejo de errores:** estados de carga, error y vacío en todas las vistas; mensajes de
  confirmación tras crear/editar.
- **Mantenibilidad:** componentes pequeños y bien nombrados; capa de servicios aislada; cero `any`.
- **Reproducibilidad:** `docker compose up` levanta web + API + PostgreSQL sin pasos manuales.
- **Seguridad/config:** credenciales de BD por variables de entorno (no hardcodeadas en el repo).

---

## 7. Diagramas del sistema

### 7.1 Entidad-Relación (modelo de datos)

Modelo normalizado (nivel pragmático): `CATEGORIA` como catálogo (FK desde `SOLICITUD`), e
`HISTORIAL_EVENTO` (1:N) para la trazabilidad. `priority` y `status` se quedan como **enum** (dominio
fijo); `requester` y `autor` como texto (siguiendo el modelo del reto). En el historial se guardan
`estado_origen` y `estado_destino` (datos reales), no una descripción derivada.

```mermaid
erDiagram
    CATEGORIA ||--o{ SOLICITUD : "clasifica"
    SOLICITUD ||--o{ HISTORIAL_EVENTO : "tiene"

    CATEGORIA {
        bigint id PK
        varchar nombre
    }
    SOLICITUD {
        bigint id PK
        varchar title
        varchar description
        varchar requester
        bigint category_id FK
        varchar priority
        varchar status
        timestamp creation_date
        timestamp last_change_date
    }
    HISTORIAL_EVENTO {
        bigint id PK
        bigint solicitud_id FK
        varchar tipo
        varchar estado_origen
        varchar estado_destino
        varchar autor
        varchar comentario
        timestamp fecha
    }
```

> **Decisión de normalización (3NF pragmática):** se extrae `CATEGORIA` a su propio catálogo y el
> historial guarda los estados origen/destino en vez de un texto derivado. `priority`/`status` se
> mantienen como enum (dominio fijo, no amerita tabla) y `requester`/`autor` como texto (el reto los
> define como `string`). En un sistema real, `requester`/`autor` evolucionarían a una tabla `USUARIO`.

### 7.2 Ciclo de vida de una Solicitud (estados)

El diagrama más relevante: documenta la "gestión de estados" que pide el reto y qué
transiciones son válidas. Es la regla que el front valida (ver Backlog RN/HU).

```
@startuml
hide empty description

[*] --> Pendiente : crear

Pendiente --> EnRevision : enviar a revisión
Pendiente --> Rechazada : rechazar

EnRevision --> Aprobada : aprobar
EnRevision --> Rechazada : rechazar
EnRevision --> Pendiente : devolver

Aprobada --> Cerrada : cerrar
Rechazada --> Cerrada : cerrar

Cerrada --> [*]
@enduml
```



### 7.3 Secuencia — Crear una solicitud

Muestra el flujo y dónde ocurren validación, loading y manejo de error/éxito.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant F as SolicitudForm (RHF + Zod)
    participant T as Thunk (createAsyncThunk)
    participant R as Store (slice)
    participant S as solicitudesApi (Axios)
    participant A as API Spring Boot
    participant D as PostgreSQL

    U->>F: Completa campos y envía
    F->>F: Valida con Zod
    alt Datos inválidos
        F-->>U: Muestra errores por campo
    else Datos válidos
        F->>T: dispatch(createSolicitud(payload))
        T->>R: estado "pending" (loading)
        T->>S: createSolicitud(payload)
        S->>A: POST /api/v1/solicitudes
        A->>A: Valida (Bean Validation) + reglas de negocio
        A->>D: INSERT solicitud + evento de creación
        D-->>A: OK
        A-->>S: 201 Created (Solicitud)
        S-->>T: Solicitud creada
        T->>R: estado "fulfilled" (agrega al listado)
        R-->>U: Toast de éxito + redirige al listado
    end
```

### 7.4 C4 — Despliegue (Docker)

Cómo se ejecuta el sistema: tres contenedores orquestados por Docker Compose. Nginx sirve la app y
hace de reverse proxy hacia la API Spring Boot, que persiste en PostgreSQL (ver ADR-009).

```plantuml
@startuml C4_Despliegue
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Deployment.puml

title Gestor de Solicitudes — Despliegue (Docker Compose)

Deployment_Node(host, "Máquina host", "Windows / Linux / macOS con Docker") {
    Deployment_Node(compose, "Docker Compose", "red interna del proyecto") {
        Deployment_Node(webc, "Contenedor: web", "Nginx") {
            Container(spa, "App Web", "Vite + React (build estático)", "Sirve la SPA y proxya /api/v1")
        }
        Deployment_Node(apic, "Contenedor: api", "JRE 17") {
            Container(api, "API REST", "Spring Boot 4.1", "Expone /api/v1/solicitudes")
        }
        Deployment_Node(dbc, "Contenedor: db", "PostgreSQL 16") {
            ContainerDb(db, "Base de datos", "PostgreSQL", "Solicitudes e historial")
        }
    }
}

Rel(spa, api, "Proxy /api/v1 →", "HTTP (red de Compose)")
Rel(api, db, "JDBC", "SQL")
@enduml
```

---

## 8. API REST — contrato

Base: `/api/v1`. Implementado en Spring Boot (`@RequestMapping("/api/v1/solicitudes")`).

| Método | Endpoint | Descripción | Notas |
|---|---|---|---|
| GET | `/api/v1/solicitudes` | Listado | Filtros (`status`, `priority`, `category`), búsqueda (`q`), orden (`sort`) y paginación (`page`, `size`) vía query params + JPA Specifications |
| GET | `/api/v1/solicitudes/{id}` | Detalle | 404 si no existe; incluye `history` (eventos) |
| POST | `/api/v1/solicitudes` | Crear | `status` inicia en `pendiente`; registra evento de creación |
| PUT | `/api/v1/solicitudes/{id}` | Editar campos permitidos | Título, descripción, solicitante, categoría, prioridad; actualiza `lastChangeDate` |
| PATCH | `/api/v1/solicitudes/{id}` | Actualización parcial | Dos usos: (a) **cambio de estado** `{ status, comentario? }`; (b) **solo prioridad** `{ priority }` (caso del reto) |
| DELETE | `/api/v1/solicitudes/{id}` | Cerrar (soft delete) | Cambia `status` a `cerrada` (ADR-003) |

> **Transiciones de estado:** el **servicio** valida que el cambio sea una transición permitida
> según la máquina de estados (§7.2); si no, responde error. Cada cambio agrega una entrada al
> historial con autor, fecha y comentario (ADR-010, ADR-011). El comentario es obligatorio al
> rechazar o devolver.
>
> **Documentación viva:** con springdoc-openapi, el contrato queda navegable en `/swagger-ui.html`.

---

## 9. Navegación, pantallas y validación

### Navegación (patrón de colas — ADR-010)

- **Sidebar de colas:** Todos + los 5 estados, cada uno con contador. Selecciona la bandeja activa.
- **Listado (bandeja):** tabla de la cola seleccionada con búsqueda, filtros y orden.
- **Detalle:** datos en solo lectura + acciones de estado + historial. Se llega haciendo clic en la fila.
- **Registrar / Editar:** formulario. Estado fijo `pendiente` al registrar; no editable (cambia por acciones).

### Listado (bandeja)

- Columnas: Código, Título, Solicitante, Prioridad, Estado (badge de color), Acciones (Ver).
- **Búsqueda** por código, título o solicitante.
- **Filtros**: estado (vía sidebar), prioridad y categoría.
- **Ordenamiento** por columnas (la prioridad ordena por peso real baja→crítica, no alfabético).
- Estados de UI: cargando (skeleton/spinner), error (con reintento) y vacío ("No hay solicitudes").

### Formulario: Solicitud (crear / editar / ver — un solo componente, ADR-008)

| Campo | Tipo (UI) | Validación |
|---|---|---|
| Título | Texto | Requerido, 3–120 caracteres |
| Descripción | Textarea | Requerido, mínimo 10 caracteres |
| Solicitante | Texto | Requerido |
| Categoría | Select (lista fija) | Requerido, valor dentro del enum |
| Prioridad | Select (`baja\|media\|alta\|critica`) | Requerido |
| Estado | Solo lectura | No editable; `pendiente` al crear; cambia por acciones guiadas |

- En modo **ver**, todos los campos van `disabled` (mismo componente).
- En modo **editar**, las fechas (`creationDate`, `lastChangeDate`) son solo lectura.

### Detalle: acciones por estado (máquina de estados)

Solo se muestran las transiciones válidas desde el estado actual (§7.2):

| Estado actual | Acciones disponibles | ¿Requiere justificación (modal)? |
|---|---|---|
| Pendiente | Enviar a revisión · Rechazar | Rechazar: sí |
| En revisión | Aprobar · Rechazar · Devolver | Rechazar y Devolver: sí |
| Aprobada | Cerrar | No |
| Rechazada | Cerrar | No |
| Cerrada | (estado final, sin acciones) | — |

- Acción directa → se aplica y se registra en el historial.
- Acción con justificación → modal con **comentario obligatorio** antes de aplicar.
- Cada acción agrega una entrada al **historial** (fecha, autor, comentario).
