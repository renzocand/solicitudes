import { http, HttpResponse } from 'msw';
import type { SolicitudDetalle } from '../../features/solicitudes/types';

// ── Datos de prueba reutilizables ─────────────────────────────────────────────

export const solicitudPendiente = {
  id: 1,
  title: 'Acceso a servidor',
  description: 'Necesito acceso al servidor de producción para el deploy.',
  requester: 'María Gómez',
  category: 'infraestructura',
  priority: 'alta',
  status: 'pendiente',
  creationDate: '2026-06-14T09:00:00Z',
  lastChangeDate: '2026-06-14T09:00:00Z',
} as const;

export const solicitudDetalleFixture: SolicitudDetalle = {
  ...solicitudPendiente,
  accionesDisponibles: [
    { destino: 'en_revision', accion: 'enviar_a_revision', requiereComentario: false },
    { destino: 'rechazada',   accion: 'rechazar',          requiereComentario: true  },
  ],
  history: [
    {
      id: 1,
      tipo: 'creacion',
      estadoDestino: 'pendiente',
      autor: 'María Gómez',
      fecha: '2026-06-14T09:00:00Z',
    },
  ],
};

export const pageResponse = {
  content:       [solicitudPendiente],
  totalElements: 1,
  totalPages:    1,
  number:        0,
  size:          20,
};

export const conteosFixture = {
  todos: 5, pendiente: 2, en_revision: 1, aprobada: 1, rechazada: 1, cerrada: 0,
} as const;

// ── Handlers MSW (interceptan las llamadas reales de Axios) ───────────────────

export const handlers = [
  http.get('/api/v1/solicitudes', () =>
    HttpResponse.json(pageResponse),
  ),

  // Debe ir ANTES del handler /:id para que 'conteos' no se interprete como un id.
  http.get('/api/v1/solicitudes/conteos', () =>
    HttpResponse.json(conteosFixture),
  ),

  http.get('/api/v1/solicitudes/:id', ({ params }) => {
    if (params.id === '1') return HttpResponse.json(solicitudDetalleFixture);
    return HttpResponse.json({ message: 'No encontrado' }, { status: 404 });
  }),

  http.post('/api/v1/solicitudes', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...solicitudDetalleFixture, ...body, id: 99 },
      { status: 201 },
    );
  }),

  http.put('/api/v1/solicitudes/:id', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...solicitudDetalleFixture, ...body });
  }),

  http.patch('/api/v1/solicitudes/:id', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const nuevoStatus = body['status'] as string ?? solicitudDetalleFixture.status;
    return HttpResponse.json({
      ...solicitudDetalleFixture,
      status: nuevoStatus,
      accionesDisponibles: [],
    });
  }),
];
