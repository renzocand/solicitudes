import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import {
  selectDetalle, selectLoadingDetalle,
  selectErrorDetalle, selectSaving, selectErrorSaving,
} from '../store/solicitudes.selectors';
import { fetchSolicitudById, cambiarEstado, deleteSolicitud, fetchConteos } from '../store/solicitudes.thunks';
import { limpiarDetalle, limpiarErrorSaving } from '../store/solicitudes.slice';
import type { AccionDisponible } from '../types';
import { formatCodigo, CATEGORIAS_CONFIG, PRIORIDADES_CONFIG } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { AccionesEstado } from '../components/AccionesEstado';
import { AccionModal } from '../components/AccionModal';
import { HistorialTimeline } from '../components/HistorialTimeline';
import { Spinner } from '../../../shared/components/ui/Spinner';

export function DetallePage() {
  const { id }   = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const solicitud     = useAppSelector(selectDetalle);
  const loading       = useAppSelector(selectLoadingDetalle);
  const error         = useAppSelector(selectErrorDetalle);
  const saving        = useAppSelector(selectSaving);
  const errorSaving   = useAppSelector(selectErrorSaving);

  const [accionActiva, setAccionActiva] = useState<AccionDisponible | null>(null);
  const [comentario,   setComentario]   = useState('');
  const [errorModal,   setErrorModal]   = useState('');

  useEffect(() => {
    if (id) dispatch(fetchSolicitudById(Number(id)));
    return () => { dispatch(limpiarDetalle()); };
  }, [id, dispatch]);

  useEffect(() => {
    if (errorSaving) {
      alert(`Error: ${errorSaving}`);
      dispatch(limpiarErrorSaving());
    }
  }, [errorSaving, dispatch]);

  function handleAccion(accion: AccionDisponible) {
    if (accion.requiereComentario) {
      setComentario('');
      setErrorModal('');
      setAccionActiva(accion);
    } else {
      dispatch(cambiarEstado({ id: Number(id), status: accion.destino }))
        .then(() => dispatch(fetchConteos()));
    }
  }

  function handleConfirmarModal() {
    if (!comentario.trim()) {
      setErrorModal('El comentario es obligatorio para esta acción.');
      return;
    }
    dispatch(cambiarEstado({
      id: Number(id),
      status: accionActiva!.destino,
      comentario,
    })).then(() => dispatch(fetchConteos()));
    setAccionActiva(null);
  }

  async function handleDelete() {
    if (!confirm('¿Cerrar esta solicitud? (borrado lógico)')) return;
    await dispatch(deleteSolicitud(Number(id)));
    navigate('/solicitudes');
  }

  if (loading) return <Spinner />;

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4 text-sm">
      {error}
      <button className="ml-3 underline" onClick={() => dispatch(fetchSolicitudById(Number(id)))}>
        Reintentar
      </button>
    </div>
  );

  if (!solicitud) return null;

  return (
    <>
      <div className="flex justify-between items-center mb-3">
        <Link to="/solicitudes" className="text-sm text-blue-600 hover:underline">
          ‹ Volver a la bandeja
        </Link>
        {solicitud.status !== 'cerrada' && (
          <button
            onClick={handleDelete}
            disabled={saving}
            className="text-sm text-red-600 hover:underline disabled:opacity-50"
          >
            Cerrar solicitud
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">

          {/* Datos */}
          <div className="bg-white border border-gray-200 rounded-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs text-gray-400">{formatCodigo(solicitud.id)}</p>
                <h1 className="text-xl font-bold">{solicitud.title}</h1>
              </div>
              <StatusBadge status={solicitud.status} />
            </div>

            <dl className="text-sm grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <dt className="text-gray-500">Descripción</dt>
                <dd className="mt-0.5">{solicitud.description}</dd>
              </div>
              <div><dt className="text-gray-500">Solicitante</dt><dd>{solicitud.requester}</dd></div>
              <div><dt className="text-gray-500">Categoría</dt><dd>{CATEGORIAS_CONFIG[solicitud.category]}</dd></div>
              <div><dt className="text-gray-500">Prioridad</dt><dd>{PRIORIDADES_CONFIG[solicitud.priority]}</dd></div>
              <div>
                <dt className="text-gray-500">Creación</dt>
                <dd>{new Date(solicitud.creationDate).toLocaleDateString('es-PE')}</dd>
              </div>
            </dl>
          </div>

          {/* Acciones */}
          {saving && <Spinner className="py-4" />}
          {!saving && (
            <AccionesEstado
              solicitudId={solicitud.id}
              status={solicitud.status}
              acciones={solicitud.accionesDisponibles}
              onAccion={handleAccion}
            />
          )}
        </div>

        {/* Historial */}
        <HistorialTimeline eventos={solicitud.history} />
      </div>

      <AccionModal
        accion={accionActiva}
        estadoActual={solicitud.status}
        comentario={comentario}
        error={errorModal}
        onComentario={setComentario}
        onConfirmar={handleConfirmarModal}
        onCancelar={() => setAccionActiva(null)}
      />
    </>
  );
}
