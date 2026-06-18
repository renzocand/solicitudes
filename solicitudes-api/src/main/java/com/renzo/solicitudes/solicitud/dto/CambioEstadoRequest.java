package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Status;
import jakarta.validation.constraints.NotNull;

/**
 * PATCH de cambio de estado: {@code { status, comentario? }}. El comentario es
 * obligatorio solo en transiciones que lo exigen (rechazar/devolver, RN-06);
 * esa regla la valida el servicio contra la máquina de estados.
 */
public record CambioEstadoRequest(
        @NotNull(message = "El estado destino es obligatorio")
        Status status,

        String comentario,

        String autor) {
}
