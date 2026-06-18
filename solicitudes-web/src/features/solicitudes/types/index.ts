// ── Tipos del dominio (Arquitectura §3) ───────────────────────────────────────

export type Priority = 'baja' | 'media' | 'alta' | 'critica';
export type Status   = 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada' | 'cerrada';
export type Category = 'soporte_ti' | 'rrhh' | 'compras' | 'infraestructura' | 'administracion';

export interface Solicitud {
  id:             number;
  title:          string;
  description:    string;
  requester:      string;
  category:       Category;
  priority:       Priority;
  status:         Status;
  creationDate:   string;
  lastChangeDate: string;
}

// El status no se envía al crear (siempre inicia en `pendiente`, RN-01)
// ni al editar (cambia solo por acciones guiadas, RN-05).
export type SolicitudCreate = Omit<Solicitud, 'id' | 'status' | 'creationDate' | 'lastChangeDate'>;

export type SolicitudUpdate = Partial<SolicitudCreate>;

export interface HistorialEvento {
  id:            number;
  tipo:          'creacion' | 'cambio_estado' | 'edicion';
  estadoOrigen?: Status;
  estadoDestino?: Status;
  autor:         string;
  comentario?:   string;
  fecha:         string;
}

export interface AccionDisponible {
  destino:            Status;
  accion:             string;
  requiereComentario: boolean;
}

export interface SolicitudDetalle extends Solicitud {
  history:             HistorialEvento[];
  accionesDisponibles: AccionDisponible[];
}

// ── Configuración de display (labels y colores por valor de dominio) ──────────

export const ESTADOS_CONFIG: Record<Status, { label: string; badge: string; dot: string }> = {
  pendiente:   { label: 'Pendiente',   badge: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500'  },
  en_revision: { label: 'En revisión', badge: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500'   },
  aprobada:    { label: 'Aprobada',    badge: 'bg-green-100 text-green-700',  dot: 'bg-green-500'  },
  rechazada:   { label: 'Rechazada',   badge: 'bg-red-100 text-red-700',      dot: 'bg-red-500'    },
  cerrada:     { label: 'Cerrada',     badge: 'bg-gray-200 text-gray-600',    dot: 'bg-gray-400'   },
};

export const PRIORIDADES_CONFIG: Record<Priority, string> = {
  baja:   'Baja',
  media:  'Media',
  alta:   'Alta',
  critica:'Crítica',
};

export const CATEGORIAS_CONFIG: Record<Category, string> = {
  soporte_ti:      'Soporte TI',
  rrhh:            'RR.HH.',
  compras:         'Compras',
  infraestructura: 'Infraestructura',
  administracion:  'Administración',
};

/** Formatea un id como "SOL-001042". */
export const formatCodigo = (id: number) =>
  'SOL-' + String(id).padStart(6, '0');
