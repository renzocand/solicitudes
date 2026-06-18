package com.renzo.solicitudes.solicitud.dto;

import java.util.List;

/**
 * Conteos globales por estado para los badges del sidebar (independientes de la
 * paginación y de los filtros activos). {@code todos} es la suma de todos los
 * estados. Los nombres de campo casan con el contrato del front.
 */
public record ConteosResponse(
        long todos,
        long pendiente,
        long en_revision,
        long aprobada,
        long rechazada,
        long cerrada) {

    /** Agrega las filas del {@code GROUP BY status} en la respuesta, con 0 por defecto. */
    public static ConteosResponse from(List<ConteoEstado> filas) {
        long pendiente = 0, enRevision = 0, aprobada = 0, rechazada = 0, cerrada = 0;
        for (ConteoEstado fila : filas) {
            long total = fila.total() != null ? fila.total() : 0;
            switch (fila.status()) {
                case PENDIENTE   -> pendiente  = total;
                case EN_REVISION -> enRevision = total;
                case APROBADA    -> aprobada   = total;
                case RECHAZADA   -> rechazada  = total;
                case CERRADA     -> cerrada    = total;
            }
        }
        long todos = pendiente + enRevision + aprobada + rechazada + cerrada;
        return new ConteosResponse(todos, pendiente, enRevision, aprobada, rechazada, cerrada);
    }
}
