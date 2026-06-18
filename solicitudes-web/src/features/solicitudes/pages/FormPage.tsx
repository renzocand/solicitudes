import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  selectDetalle, selectLoadingDetalle,
  selectSaving, selectErrorSaving,
} from '../store/solicitudes.selectors';
import { fetchSolicitudById, createSolicitud, updateSolicitud } from '../store/solicitudes.thunks';
import { limpiarDetalle, limpiarErrorSaving } from '../store/solicitudes.slice';
import type { SolicitudFormData } from '../schema';
import { ESTADOS_CONFIG } from '../types';
import { SolicitudForm } from '../components/SolicitudForm';
import { Spinner } from '../../../shared/components/ui/Spinner';

type Mode = 'create' | 'edit';
interface Props { mode: Mode }

export function FormPage({ mode }: Props) {
  const { id }   = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isEdit   = mode === 'edit';

  const solicitud   = useAppSelector(selectDetalle);
  const loading     = useAppSelector(selectLoadingDetalle);
  const saving      = useAppSelector(selectSaving);
  const errorSaving = useAppSelector(selectErrorSaving);

  useEffect(() => {
    if (isEdit && id) dispatch(fetchSolicitudById(Number(id)));
    return () => { dispatch(limpiarDetalle()); };
  }, [isEdit, id, dispatch]);

  useEffect(() => {
    if (errorSaving) {
      alert(`Error al guardar: ${errorSaving}`);
      dispatch(limpiarErrorSaving());
    }
  }, [errorSaving, dispatch]);

  async function handleSubmit(data: SolicitudFormData) {
    if (isEdit && id) {
      const result = await dispatch(updateSolicitud({ id: Number(id), payload: data }));
      if (updateSolicitud.fulfilled.match(result)) navigate(`/solicitudes/${id}`);
    } else {
      const result = await dispatch(createSolicitud(data));
      if (createSolicitud.fulfilled.match(result)) {
        navigate(`/solicitudes/${result.payload.id}`);
      }
    }
  }

  if (loading) return <Spinner />;

  const backTo     = isEdit ? `/solicitudes/${id}` : '/solicitudes';
  const titulo     = isEdit
    ? `Editar solicitud${id ? ` — SOL-${String(id).padStart(6, '0')}` : ''}`
    : 'Registrar solicitud';
  const estadoLabel = isEdit && solicitud
    ? ESTADOS_CONFIG[solicitud.status].label
    : undefined;
  const initialData: Partial<SolicitudFormData> = isEdit && solicitud
    ? {
        title:       solicitud.title,
        description: solicitud.description,
        requester:   solicitud.requester,
        category:    solicitud.category,
        priority:    solicitud.priority,
      }
    : {};

  return (
    <>
      <Link to={backTo} className="text-sm text-blue-600 hover:underline mb-3 inline-block">
        ‹ Cancelar
      </Link>
      <h1 className="text-xl font-bold mb-4">{titulo}</h1>

      {saving && <Spinner />}
      {!saving && (
        <SolicitudForm
          mode={mode}
          initialData={initialData}
          estadoActual={estadoLabel}
          onSubmit={handleSubmit}
          onCancel={() => navigate(backTo)}
        />
      )}
    </>
  );
}
