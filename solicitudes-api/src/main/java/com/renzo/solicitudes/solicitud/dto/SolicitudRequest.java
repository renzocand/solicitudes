package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Payload de creación y edición (PUT/POST). El estado NO viaja aquí: al crear
 * inicia en {@code pendiente} y luego solo cambia por acciones guiadas
 * (RN-01, RN-05). Campos obligatorios según RN-04.
 *
 * @param category código (slug) de la categoría, p.ej. "soporte_ti".
 * @param autor    quién registra/edita; opcional, se usa para el historial.
 */
public record SolicitudRequest(
        @NotBlank(message = "El título es obligatorio")
        @Size(min = 3, max = 120, message = "El título debe tener entre 3 y 120 caracteres")
        String title,

        @NotBlank(message = "La descripción es obligatoria")
        @Size(min = 10, max = 2000, message = "La descripción debe tener al menos 10 caracteres")
        String description,

        @NotBlank(message = "El solicitante es obligatorio")
        @Size(max = 120)
        String requester,

        @NotBlank(message = "La categoría es obligatoria")
        String category,

        @NotNull(message = "La prioridad es obligatoria")
        Priority priority,

        String autor) {
}
