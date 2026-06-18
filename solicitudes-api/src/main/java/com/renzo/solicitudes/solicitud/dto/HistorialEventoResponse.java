package com.renzo.solicitudes.solicitud.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.renzo.solicitudes.solicitud.HistorialEvento;
import com.renzo.solicitudes.solicitud.Status;
import com.renzo.solicitudes.solicitud.TipoEvento;
import java.time.Instant;

/**
 * Entrada del historial expuesta al front. La frase legible
 * ("Pendiente → En revisión") se deriva en el front a partir de
 * {@code estadoOrigen}/{@code estadoDestino} (Arquitectura §3).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record HistorialEventoResponse(
        Long id,
        TipoEvento tipo,
        Status estadoOrigen,
        Status estadoDestino,
        String autor,
        String comentario,
        Instant fecha) {

    public static HistorialEventoResponse from(HistorialEvento e) {
        return new HistorialEventoResponse(
                e.getId(),
                e.getTipo(),
                e.getEstadoOrigen(),
                e.getEstadoDestino(),
                e.getAutor(),
                e.getComentario(),
                e.getFecha());
    }
}
