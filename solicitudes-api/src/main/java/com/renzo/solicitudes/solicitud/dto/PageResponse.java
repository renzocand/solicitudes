package com.renzo.solicitudes.solicitud.dto;

import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Envoltura de paginación estable para el contrato de la API (no se expone el
 * {@code Page} de Spring, cuyo formato JSON es inestable entre versiones).
 */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {

    public static <S, T> PageResponse<T> from(Page<S> page, List<T> content) {
        return new PageResponse<>(
                content,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isFirst(),
                page.isLast());
    }
}
