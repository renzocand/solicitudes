import { Link } from 'react-router';
import type { AccionDisponible, Status } from '../types';
import { ESTADOS_CONFIG } from '../types';
import { Button } from '../../../shared/components/ui/Button';

interface Props {
  solicitudId: number;
  status:      Status;
  acciones:    AccionDisponible[];
  /** Llamado cuando el usuario hace clic en una acción. */
  onAccion:    (accion: AccionDisponible) => void;
}

export function AccionesEstado({ solicitudId, status, acciones, onAccion }: Props) {
  const esFinal = acciones.length === 0;

  return (
    <div className="bg-white border border-gray-200 rounded-md p-5">
      <p className="text-xs text-gray-400 mb-3">
        {esFinal
          ? `"${ESTADOS_CONFIG[status].label}" es un estado final. Solo lectura.`
          : `Acciones disponibles desde "${ESTADOS_CONFIG[status].label}":`}
      </p>

      <div className="flex flex-wrap gap-2">
        {acciones.map(accion => {
          const variant =
            accion.destino === 'rechazada' ? 'danger'
            : accion.destino === 'cerrada' ? 'dark'
            : accion.destino === 'pendiente' ? 'ghost'
            : 'primary';
          return (
            <Button
              key={accion.accion}
              variant={variant}
              onClick={() => onAccion(accion)}
            >
              {accion.accion.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </Button>
          );
        })}

        {!esFinal && (
          <Link
            to={`/solicitudes/${solicitudId}/editar`}
            className="px-4 py-2 rounded-md text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Editar
          </Link>
        )}
      </div>
    </div>
  );
}
