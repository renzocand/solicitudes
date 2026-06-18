package com.renzo.solicitudes.solicitud.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.renzo.solicitudes.solicitud.MaquinaEstados;
import com.renzo.solicitudes.solicitud.Priority;
import com.renzo.solicitudes.solicitud.Solicitud;
import com.renzo.solicitudes.solicitud.Status;
import java.time.Instant;
import java.util.List;

/**
 * Representación de salida de una solicitud (no se expone la @Entity, ADR-011).
 * {@code category} es el slug de la categoría para casar con la unión literal
 * del front. {@code history} y {@code accionesDisponibles} solo se incluyen en
 * el detalle; en el listado van nulos y se omiten (NON_NULL).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record SolicitudResponse(
        Long id,
        String title,
        String description,
        String requester,
        String category,
        Priority priority,
        Status status,
        Instant creationDate,
        Instant lastChangeDate,
        List<HistorialEventoResponse> history,
        List<AccionDisponible> accionesDisponibles) {

    /** Versión ligera para el listado (sin historial ni acciones). */
    public static SolicitudResponse resumen(Solicitud s) {
        return new SolicitudResponse(
                s.getId(),
                s.getTitle(),
                s.getDescription(),
                s.getRequester(),
                s.getCategoria().getCodigo(),
                s.getPriority(),
                s.getStatus(),
                s.getCreationDate(),
                s.getLastChangeDate(),
                null,
                null);
    }

    /** Versión completa para el detalle (incluye historial y acciones válidas). */
    public static SolicitudResponse detalle(Solicitud s) {
        List<HistorialEventoResponse> history = s.getHistorial().stream()
                .map(HistorialEventoResponse::from)
                .toList();
        List<AccionDisponible> acciones = MaquinaEstados.transicionesDesde(s.getStatus()).stream()
                .map(AccionDisponible::from)
                .toList();
        return new SolicitudResponse(
                s.getId(),
                s.getTitle(),
                s.getDescription(),
                s.getRequester(),
                s.getCategoria().getCodigo(),
                s.getPriority(),
                s.getStatus(),
                s.getCreationDate(),
                s.getLastChangeDate(),
                history,
                acciones);
    }
}
