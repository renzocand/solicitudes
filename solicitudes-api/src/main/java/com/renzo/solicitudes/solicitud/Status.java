package com.renzo.solicitudes.solicitud;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Estado del ciclo de vida de una solicitud (RN-02, Arquitectura §7.2).
 * Las transiciones válidas entre estados las define {@link MaquinaEstados}.
 */
public enum Status {
    PENDIENTE,
    EN_REVISION,
    APROBADA,
    RECHAZADA,
    CERRADA;

    /** Valor de cable (contrato con el front): minúsculas, p.ej. "en_revision". */
    @JsonValue
    public String wire() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static Status fromWire(String value) {
        if (value == null) {
            return null;
        }
        try {
            return Status.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Estado inválido: '" + value + "'");
        }
    }
}
