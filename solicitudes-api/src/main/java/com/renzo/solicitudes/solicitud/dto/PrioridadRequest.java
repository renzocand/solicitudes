package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Priority;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/** Payload del PATCH de solo prioridad (HU010, RN-09). */
@Data
public class PrioridadRequest {

    @NotNull
    private Priority priority;

    private String autor;
}
