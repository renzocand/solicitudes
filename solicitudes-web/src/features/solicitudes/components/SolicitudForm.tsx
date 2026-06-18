import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { solicitudSchema, type SolicitudFormData } from '../schema';
import { Button } from '../../../shared/components/ui/Button';

type Mode = 'create' | 'edit';

interface Props {
  mode:          Mode;
  initialData?:  Partial<SolicitudFormData>;
  /** Label del estado actual (solo lectura, RN-05). */
  estadoActual?: string;
  onSubmit:      (data: SolicitudFormData) => void;
  onCancel:      () => void;
}

/** Clases de input según si tiene error o no. */
function inputCls(hasError: boolean) {
  return `w-full bg-white border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-colors
    ${hasError
      ? 'border-red-400 focus:ring-red-300'
      : 'border-gray-300 focus:ring-blue-500'}`;
}

export function SolicitudForm({
  mode, initialData = {}, estadoActual, onSubmit, onCancel,
}: Props) {
  const isEdit = mode === 'edit';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SolicitudFormData>({
    resolver: zodResolver(solicitudSchema),
    defaultValues: {
      title:       initialData.title       ?? '',
      description: initialData.description ?? '',
      requester:   initialData.requester   ?? '',
      category:    initialData.category,
      priority:    initialData.priority,
    },
  });

  // Cuando llegan datos del servidor (modo edición), rellenamos el formulario
  useEffect(() => {
    if (initialData.title) reset(initialData as SolicitudFormData);
  }, [initialData.title, reset]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-gray-100 rounded-md p-6 space-y-4 text-sm max-w-2xl"
    >
      {/* ── Título ── */}
      <div>
        <label htmlFor="title" className="block font-semibold mb-1">
          Título <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          {...register('title')}
          placeholder="Ej. Acceso a servidor"
          className={inputCls(!!errors.title)}
        />
        {errors.title && (
          <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>
        )}
      </div>

      {/* ── Descripción ── */}
      <div>
        <label htmlFor="description" className="block font-semibold mb-1">
          Descripción <span className="text-red-500">*</span>
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={3}
          placeholder="Describe el detalle de la solicitud..."
          className={inputCls(!!errors.description)}
        />
        {errors.description && (
          <p className="text-red-600 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* ── Solicitante ── */}
        <div>
          <label htmlFor="requester" className="block font-semibold mb-1">
            Solicitante <span className="text-red-500">*</span>
          </label>
          <input
            id="requester"
            {...register('requester')}
            placeholder="Nombre del solicitante"
            className={inputCls(!!errors.requester)}
          />
          {errors.requester && (
            <p className="text-red-600 text-xs mt-1">{errors.requester.message}</p>
          )}
        </div>

        {/* ── Categoría ── */}
        <div>
          <label htmlFor="category" className="block font-semibold mb-1">
            Categoría <span className="text-red-500">*</span>
          </label>
          <select
            id="category"
            {...register('category')}
            className={inputCls(!!errors.category)}
          >
            <option value="">Selecciona una categoría</option>
            <option value="soporte_ti">Soporte TI</option>
            <option value="rrhh">RR.HH.</option>
            <option value="compras">Compras</option>
            <option value="infraestructura">Infraestructura</option>
            <option value="administracion">Administración</option>
          </select>
          {errors.category && (
            <p className="text-red-600 text-xs mt-1">{errors.category.message}</p>
          )}
        </div>

        {/* ── Prioridad ── */}
        <div>
          <label htmlFor="priority" className="block font-semibold mb-1">
            Prioridad <span className="text-red-500">*</span>
          </label>
          <select
            id="priority"
            {...register('priority')}
            className={inputCls(!!errors.priority)}
          >
            <option value="">Selecciona una prioridad</option>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
            <option value="critica">Crítica</option>
          </select>
          {errors.priority && (
            <p className="text-red-600 text-xs mt-1">{errors.priority.message}</p>
          )}
        </div>

        {/* ── Estado (solo lectura, RN-05) ── */}
        <div>
          <label className="block font-semibold mb-1">Estado</label>
          <input
            value={isEdit ? (estadoActual ?? '—') : 'Pendiente'}
            disabled
            readOnly
            className="w-full bg-gray-300/60 border border-gray-300 rounded px-3 py-2 text-gray-700"
          />
          <p className="text-xs text-gray-400 mt-1">
            {isEdit
              ? 'El estado se cambia con las acciones del detalle, no aquí.'
              : 'Toda solicitud nueva inicia en "Pendiente".'}
          </p>
        </div>

      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isEdit ? 'Actualizar' : 'Guardar'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
