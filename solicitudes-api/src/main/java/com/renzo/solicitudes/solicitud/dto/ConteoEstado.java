package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Status;

/**
 * Proyección del agregado {@code COUNT(*) GROUP BY status}: una fila por estado
 * con su total. Uso interno del repositorio; se agrega luego en
 * {@link ConteosResponse}.
 */
public record ConteoEstado(Status status, Long total) {
}
