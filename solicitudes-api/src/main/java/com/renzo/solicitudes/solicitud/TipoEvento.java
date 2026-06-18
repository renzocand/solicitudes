package com.renzo.solicitudes.solicitud;

import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Tipo de evento registrado en el historial de trazabilidad (RN-07).
 */
public enum TipoEvento {
    CREACION,
    CAMBIO_ESTADO,
    EDICION;

    @JsonValue
    public String wire() {
        return name().toLowerCase();
    }
}
