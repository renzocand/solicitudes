package com.renzo.solicitudes.solicitud;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Prioridad de una solicitud (RN-03). Declarada de menor a mayor peso
 * (baja -> critica), de modo que el orden natural del enum coincide con el
 * peso real usado para ordenar.
 */
public enum Priority {
    BAJA,
    MEDIA,
    ALTA,
    CRITICA;

    /** Valor de cable (contrato con el front): minúsculas, p.ej. "baja". */
    @JsonValue
    public String wire() {
        return name().toLowerCase();
    }

    @JsonCreator
    public static Priority fromWire(String value) {
        if (value == null) {
            return null;
        }
        try {
            return Priority.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Prioridad inválida: '" + value + "'");
        }
    }
}
