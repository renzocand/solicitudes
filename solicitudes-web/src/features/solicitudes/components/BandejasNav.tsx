import { Link, useSearchParams } from 'react-router';
import type { Status } from '../types';
import { ESTADOS_CONFIG } from '../types';

interface BandejaItem {
  key: 'todos' | Status;
  label: string;
  count: number;
  dot: string;
}

interface Props {
  /** Conteo de solicitudes por estado para los badges del sidebar. */
  conteos: Record<'todos' | Status, number>;
}

const BANDEJAS: Array<{ key: 'todos' | Status; label: string; dot: string }> = [
  { key: 'todos',       label: 'Todos',       dot: 'bg-gray-800'   },
  { key: 'pendiente',   label: 'Pendiente',   dot: ESTADOS_CONFIG.pendiente.dot   },
  { key: 'en_revision', label: 'En revisión', dot: ESTADOS_CONFIG.en_revision.dot },
  { key: 'aprobada',    label: 'Aprobada',    dot: ESTADOS_CONFIG.aprobada.dot    },
  { key: 'rechazada',   label: 'Rechazada',   dot: ESTADOS_CONFIG.rechazada.dot   },
  { key: 'cerrada',     label: 'Cerrada',     dot: ESTADOS_CONFIG.cerrada.dot     },
];

export function BandejasNav({ conteos }: Props) {
  const [searchParams] = useSearchParams();
  const activa = (searchParams.get('status') ?? 'todos') as BandejaItem['key'];

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-gray-200 min-h-[calc(100vh-3.5rem)] p-4">
      <Link
        to="/solicitudes/nueva"
        className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-2 rounded-md mb-5"
      >
        + Nueva solicitud
      </Link>

      <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Bandejas</p>

      <nav className="space-y-1">
        {BANDEJAS.map(({ key, label, dot }) => {
          const on = key === activa;
          const count = conteos[key] ?? 0;
          return (
            <Link
              key={key}
              to={key === 'todos' ? '/solicitudes' : `/solicitudes?status=${key}`}
              className={`w-full flex items-center justify-between pl-3 pr-3 py-2 rounded-md text-sm border-l-2 transition-colors
                ${on
                  ? 'bg-blue-50 text-blue-700 font-semibold border-blue-600'
                  : 'text-gray-700 border-transparent hover:bg-gray-100'
                }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${dot}`} />
                {label}
              </span>
              <span className={`text-xs rounded-full px-2 py-0.5 ${on ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                {count}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
