import { Link } from 'react-router';
import type { Solicitud } from '../types';
import { formatCodigo, PRIORIDADES_CONFIG } from '../types';
import { StatusBadge } from './StatusBadge';
import { EmptyState } from '../../../shared/components/ui/EmptyState';

type SortKey = 'id' | 'title' | 'requester' | 'priority' | 'status';
type SortDir = 'asc' | 'desc';

interface Props {
  solicitudes: Solicitud[];
  sortKey:     SortKey;
  sortDir:     SortDir;
  onSort:      (key: SortKey) => void;
  total:       number;
}

const COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'id',        label: 'Código'      },
  { key: 'title',     label: 'Título'      },
  { key: 'requester', label: 'Solicitante' },
  { key: 'priority',  label: 'Prioridad'   },
  { key: 'status',    label: 'Estado'      },
];

export function SolicitudTable({ solicitudes, sortKey, sortDir, onSort, total }: Props) {
  const indicator = (key: SortKey) =>
    sortKey === key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-900 text-white text-left">
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  className="px-4 py-3 cursor-pointer select-none hover:bg-gray-700"
                  onClick={() => onSort(col.key)}
                >
                  {col.label}{indicator(col.key)}
                </th>
              ))}
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {solicitudes.map(s => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 text-xs">{formatCodigo(s.id)}</td>
                <td className="px-4 py-3 font-medium">{s.title}</td>
                <td className="px-4 py-3">{s.requester}</td>
                <td className="px-4 py-3">{PRIORIDADES_CONFIG[s.priority]}</td>
                <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                <td className="px-4 py-3 text-center">
                  <Link
                    to={`/solicitudes/${s.id}`}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {solicitudes.length === 0 && <EmptyState />}
      </div>

      <p className="mt-3 text-sm text-gray-500">
        Mostrando {solicitudes.length} de {total}
      </p>
    </>
  );
}
