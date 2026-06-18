import type { AccionDisponible, Status } from '../types';
import { ESTADOS_CONFIG } from '../types';
import { Button } from '../../../shared/components/ui/Button';

interface Props {
  accion:        AccionDisponible | null;
  estadoActual:  Status;
  comentario:    string;
  error:         string;
  onComentario:  (value: string) => void;
  onConfirmar:   () => void;
  onCancelar:    () => void;
}

export function AccionModal({
  accion, estadoActual, comentario, error,
  onComentario, onConfirmar, onCancelar,
}: Props) {
  if (!accion) return null;

  const etiqueta = accion.accion
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  const transicion = `${ESTADOS_CONFIG[estadoActual].label} → ${ESTADOS_CONFIG[accion.destino].label}`;
  const isDanger = accion.destino === 'rechazada';

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md shadow-xl">
        {/* Header */}
        <div className="px-5 py-3 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-semibold">{etiqueta}</h3>
          <button onClick={onCancelar} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div className="text-sm bg-gray-50 border border-gray-200 rounded p-2">
            <span className="text-gray-500">Cambio: </span>
            <span className="font-medium">{transicion}</span>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Justificación / comentario <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={comentario}
              onChange={e => onComentario(e.target.value)}
              placeholder="Describe el motivo de la acción..."
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {error && (
              <p className="text-red-600 text-xs mt-1">{error}</p>
            )}
          </div>

          <p className="text-xs text-gray-400">
            Esta acción quedará registrada en el historial (trazabilidad).
          </p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-200 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancelar}>Cancelar</Button>
          <Button variant={isDanger ? 'danger' : 'primary'} onClick={onConfirmar}>
            Confirmar
          </Button>
        </div>
      </div>
    </div>
  );
}
