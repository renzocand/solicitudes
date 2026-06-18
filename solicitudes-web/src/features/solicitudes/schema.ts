import { z } from 'zod';

/**
 * Esquema Zod del formulario de solicitud (ADR-006). Es la fuente única de
 * verdad: valida la entrada Y produce el tipo `SolicitudFormData` mediante
 * `z.infer`. Los mensajes coinciden con los criterios de §9 de la arquitectura.
 */
export const solicitudSchema = z.object({
  title: z
    .string()
    .min(1,   'El título es requerido')
    .min(3,   'El título debe tener al menos 3 caracteres')
    .max(120, 'El título no puede superar 120 caracteres'),

  description: z
    .string()
    .min(1,  'La descripción es requerida')
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(2000, 'La descripción no puede superar 2000 caracteres'),

  requester: z
    .string()
    .min(1,   'El solicitante es requerido')
    .max(120, 'El nombre no puede superar 120 caracteres'),

  category: z.enum(
    ['soporte_ti', 'rrhh', 'compras', 'infraestructura', 'administracion'],
    { error: 'Selecciona una categoría válida' },
  ),

  priority: z.enum(
    ['baja', 'media', 'alta', 'critica'],
    { error: 'Selecciona una prioridad válida' },
  ),
});

/** Tipo derivado del esquema — fuente única de verdad (ADR-006). */
export type SolicitudFormData = z.infer<typeof solicitudSchema>;
