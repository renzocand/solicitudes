package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Priority;
import jakarta.validation.constraints.NotNull;

/**
 * PATCH de solo prioridad: {@code { priority }} (RN-09). No altera el resto de
 * campos ni el estado.
 */
public record CambioPrioridadRequest(
        @NotNull(message = "La prioridad es obligatoria")
        Priority priority,

        String autor) {
}
