package com.renzo.solicitudes.solicitud;

import org.springframework.data.jpa.domain.Specification;

/**
 * Filtros dinámicos para el listado (ADR-011). Cada método devuelve una
 * Specification que se combina con {@code and}; las nulas se ignoran, de modo
 * que solo se aplican los filtros realmente presentes en la query.
 */
public final class SolicitudSpecifications {

    private SolicitudSpecifications() {
    }

    public static Specification<Solicitud> conStatus(Status status) {
        if (status == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<Solicitud> conPriority(Priority priority) {
        if (priority == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("priority"), priority);
    }

    public static Specification<Solicitud> conCategoria(String codigoCategoria) {
        if (codigoCategoria == null || codigoCategoria.isBlank()) {
            return null;
        }
        return (root, query, cb) ->
                cb.equal(root.get("categoria").get("codigo"), codigoCategoria);
    }

    /** Búsqueda libre por id (código), título o solicitante (RN/HU003). */
    public static Specification<Solicitud> conTextoLibre(String q) {
        if (q == null || q.isBlank()) {
            return null;
        }
        String like = "%" + q.trim().toLowerCase() + "%";
        return (root, query, cb) -> {
            var porTitulo = cb.like(cb.lower(root.get("title")), like);
            var porSolicitante = cb.like(cb.lower(root.get("requester")), like);
            var porCodigo = cb.like(
                    cb.lower(root.get("id").as(String.class)), like);
            return cb.or(porTitulo, porSolicitante, porCodigo);
        };
    }
}
