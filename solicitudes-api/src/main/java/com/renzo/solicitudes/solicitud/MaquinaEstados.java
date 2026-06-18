package com.renzo.solicitudes.solicitud;

import java.util.List;
import java.util.Optional;

/**
 * Máquina de estados del ciclo de vida de una solicitud (Arquitectura §7.2).
 *
 * <p>Es la fuente única de verdad de qué transiciones son válidas y cuáles
 * exigen un comentario de justificación (RN-05, RN-06). El servicio la consulta
 * antes de aplicar cualquier cambio de estado, de modo que el backend —y no solo
 * el front— rechaza transiciones inválidas (ADR-010: doble barrera de integridad).
 */
public final class MaquinaEstados {

    /**
     * Una transición permitida: del estado {@code origen} al {@code destino},
     * disparada por una {@code accion}, que opcionalmente exige comentario.
     */
    public record Transicion(Status origen, Status destino, String accion, boolean requiereComentario) {
    }

    private static final List<Transicion> TRANSICIONES = List.of(
            new Transicion(Status.PENDIENTE, Status.EN_REVISION, "enviar_a_revision", false),
            new Transicion(Status.PENDIENTE, Status.RECHAZADA, "rechazar", true),
            new Transicion(Status.EN_REVISION, Status.APROBADA, "aprobar", false),
            new Transicion(Status.EN_REVISION, Status.RECHAZADA, "rechazar", true),
            new Transicion(Status.EN_REVISION, Status.PENDIENTE, "devolver", true),
            new Transicion(Status.APROBADA, Status.CERRADA, "cerrar", false),
            new Transicion(Status.RECHAZADA, Status.CERRADA, "cerrar", false));

    private MaquinaEstados() {
    }

    /** Devuelve la transición (origen -> destino) si es válida. */
    public static Optional<Transicion> transicion(Status origen, Status destino) {
        return TRANSICIONES.stream()
                .filter(t -> t.origen() == origen && t.destino() == destino)
                .findFirst();
    }

    /** Transiciones válidas disponibles desde un estado dado. */
    public static List<Transicion> transicionesDesde(Status origen) {
        return TRANSICIONES.stream()
                .filter(t -> t.origen() == origen)
                .toList();
    }

    public static boolean esTransicionValida(Status origen, Status destino) {
        return transicion(origen, destino).isPresent();
    }

    /** Estado final: no admite más transiciones de flujo. */
    public static boolean esFinal(Status estado) {
        return transicionesDesde(estado).isEmpty();
    }
}
