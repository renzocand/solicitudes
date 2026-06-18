package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Priority;
import com.renzo.solicitudes.solicitud.Status;

/**
 * Cuerpo del PATCH parcial. Tiene dos usos (Arquitectura §8):
 * (a) cambio de estado -> {@code { status, comentario? }};
 * (b) solo prioridad   -> {@code { priority }} (RN-09).
 * El controller decide según qué campo viene presente.
 */
public record PatchSolicitudRequest(
        Status status,
        Priority priority,
        String comentario,
        String autor) {

    public boolean esCambioEstado() {
        return status != null;
    }

    public boolean esCambioPrioridad() {
        return priority != null;
    }
}
