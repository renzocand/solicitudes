package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.MaquinaEstados.Transicion;
import com.renzo.solicitudes.solicitud.Status;

/**
 * Acción de estado válida desde el estado actual de una solicitud. El front la
 * usa para pintar solo las transiciones permitidas (ADR-010) y saber cuándo
 * abrir el modal de justificación.
 */
public record AccionDisponible(
        String accion,
        Status destino,
        boolean requiereComentario) {

    public static AccionDisponible from(Transicion t) {
        return new AccionDisponible(t.accion(), t.destino(), t.requiereComentario());
    }
}
