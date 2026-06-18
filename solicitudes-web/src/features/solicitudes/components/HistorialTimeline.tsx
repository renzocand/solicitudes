import type { HistorialEvento, Status } from '../types';
import { ESTADOS_CONFIG } from '../types';

interface Props {
  eventos: HistorialEvento[];
}

function describir(evento: HistorialEvento): string {
  if (evento.tipo === 'creacion') return 'Solicitud creada';
  if (evento.tipo === 'edicion')  return 'Solicitud editada';
  if (evento.estadoOrigen && evento.estadoDestino) {
    const desde = ESTADOS_CONFIG[evento.estadoOrigen as Status].label;
    const hasta = ESTADOS_CONFIG[evento.estadoDestino as Status].label;
    return `${desde} → ${hasta}`;
  }
  return 'Evento registrado';
}

export function HistorialTimeline({ eventos }: Props) {
  // El más reciente primero
  const ordenados = [...eventos].reverse();

  return (
    <div className="bg-white border border-gray-200 rounded-md p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Historial</h3>

      {ordenados.length === 0 && (
        <p className="text-sm text-gray-400">Sin eventos registrados.</p>
      )}

      <ol className="space-y-4 text-sm">
        {ordenados.map((ev, idx) => (
          <li key={ev.id} className="relative pl-5">
            <span
              className={`absolute left-0 top-1 w-2.5 h-2.5 rounded-full ${idx === 0 ? 'bg-blue-600' : 'bg-gray-300'}`}
            />
            <p className="font-medium">{describir(ev)}</p>
            <p className="text-xs text-gray-400">{ev.fecha} · {ev.autor}</p>
            {ev.comentario && (
              <p className="text-xs text-gray-600 mt-0.5 italic">"{ev.comentario}"</p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
