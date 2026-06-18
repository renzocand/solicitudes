import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  selectItems, selectTotalElements,
  selectLoadingList, selectErrorList, selectFiltros,
} from '../store/solicitudes.selectors';
import {
  setFiltroSearch, setFiltroPriority, setFiltroCategory,
  setFiltroStatus, setSort,
} from '../store/solicitudes.slice';
import { fetchSolicitudes, fetchConteos } from '../store/solicitudes.thunks';
import type { Status } from '../types';
import { SolicitudFilters } from '../components/SolicitudFilters';
import { SolicitudTable } from '../components/SolicitudTable';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { ESTADOS_CONFIG } from '../types';

export function ListadoPage() {
  const dispatch     = useAppDispatch();
  const items        = useAppSelector(selectItems);
  const total        = useAppSelector(selectTotalElements);
  const loading      = useAppSelector(selectLoadingList);
  const error        = useAppSelector(selectErrorList);
  const filtros      = useAppSelector(selectFiltros);
  const [searchParams] = useSearchParams();

  // Sincroniza el filtro de estado con el query param ?status=
  useEffect(() => {
    const statusParam = (searchParams.get('status') ?? '') as Status | '';
    dispatch(setFiltroStatus(statusParam));
  }, [searchParams, dispatch]);

  // Recarga la lista cada vez que cambian los filtros
  useEffect(() => {
    const sort = `${filtros.sortKey},${filtros.sortDir}`;
    dispatch(fetchSolicitudes({
      status:   filtros.status,
      priority: filtros.priority,
      category: filtros.category,
      q:        filtros.search,
      page:     filtros.page,
      size:     20,
      sort,
    }));
  }, [dispatch, filtros]);

  // Refresca los conteos globales del sidebar (independientes de filtros/paginación)
  useEffect(() => {
    dispatch(fetchConteos());
  }, [dispatch]);

  const titulo = filtros.status
    ? `Bandeja: ${ESTADOS_CONFIG[filtros.status].label}`
    : 'Bandeja: Todos';

  type SortKey = 'id' | 'title' | 'requester' | 'priority' | 'status';

  return (
    <>
      <h1 className="text-xl font-bold mb-4">{titulo}</h1>

      <SolicitudFilters
        search={filtros.search}     onSearch={v => dispatch(setFiltroSearch(v))}
        priority={filtros.priority} onPriority={v => dispatch(setFiltroPriority(v))}
        category={filtros.category} onCategory={v => dispatch(setFiltroCategory(v))}
      />

      {loading && <Spinner />}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 mb-4 text-sm">
          {error}
          <button
            className="ml-3 underline"
            onClick={() => dispatch(fetchSolicitudes({ status: filtros.status }))}
          >
            Reintentar
          </button>
        </div>
      )}

      {!loading && (
        <SolicitudTable
          solicitudes={items}
          sortKey={filtros.sortKey as SortKey}
          sortDir={filtros.sortDir}
          onSort={key => dispatch(setSort({ key }))}
          total={total}
        />
      )}
    </>
  );
}
