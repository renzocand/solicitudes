import axiosInstance from '../../../shared/lib/axiosInstance';
import type {
  Solicitud,
  SolicitudCreate,
  SolicitudDetalle,
  Status,
} from '../types';

// ── Tipos de respuesta del backend ────────────────────────────────────────────

export interface PageResponse<T> {
  content:       T[];
  totalElements: number;
  totalPages:    number;
  number:        number;   // página actual (0-indexed)
  size:          number;
}

export interface ListParams {
  status?:   Status | '';
  priority?: string;
  category?: string;
  q?:        string;
  page?:     number;
  size?:     number;
  sort?:     string;
}

/** Conteos globales por estado para el sidebar (RN-02). */
export type Conteos = Record<'todos' | Status, number>;

// ── Endpoints ─────────────────────────────────────────────────────────────────

/** GET /api/v1/solicitudes */
export async function fetchSolicitudes(params: ListParams): Promise<PageResponse<Solicitud>> {
  const { data } = await axiosInstance.get<PageResponse<Solicitud>>('/solicitudes', {
    params: {
      ...params,
      // el back ignora params vacíos, pero limpiamos los vacíos para no ensuciar la URL
      status:   params.status   || undefined,
      priority: params.priority || undefined,
      category: params.category || undefined,
      q:        params.q        || undefined,
    },
  });
  return data;
}

/** GET /api/v1/solicitudes/conteos — conteos globales por estado para el sidebar */
export async function fetchConteos(): Promise<Conteos> {
  const { data } = await axiosInstance.get<Conteos>('/solicitudes/conteos');
  return data;
}

/** GET /api/v1/solicitudes/:id */
export async function fetchSolicitudById(id: number): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.get<SolicitudDetalle>(`/solicitudes/${id}`);
  return data;
}

/** POST /api/v1/solicitudes */
export async function createSolicitud(payload: SolicitudCreate): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.post<SolicitudDetalle>('/solicitudes', payload);
  return data;
}

/** PUT /api/v1/solicitudes/:id */
export async function updateSolicitud(id: number, payload: SolicitudCreate): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.put<SolicitudDetalle>(`/solicitudes/${id}`, payload);
  return data;
}

/** PATCH /api/v1/solicitudes/:id — cambio de estado */
export async function cambiarEstado(
  id: number,
  status: Status,
  comentario?: string,
): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.patch<SolicitudDetalle>(`/solicitudes/${id}`, {
    status,
    comentario,
    autor: 'operador',
  });
  return data;
}

/** PATCH /api/v1/solicitudes/:id — solo prioridad (RN-09) */
export async function cambiarPrioridad(
  id: number,
  priority: Solicitud['priority'],
): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.patch<SolicitudDetalle>(`/solicitudes/${id}`, {
    priority,
    autor: 'operador',
  });
  return data;
}

/** DELETE /api/v1/solicitudes/:id — soft delete (RN-08) */
export async function deleteSolicitud(id: number): Promise<SolicitudDetalle> {
  const { data } = await axiosInstance.delete<SolicitudDetalle>(`/solicitudes/${id}`);
  return data;
}
