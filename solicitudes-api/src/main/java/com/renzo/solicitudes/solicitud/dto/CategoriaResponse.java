package com.renzo.solicitudes.solicitud.dto;

import com.renzo.solicitudes.solicitud.Categoria;

/** Categoría del catálogo expuesta al front (slug + etiqueta legible). */
public record CategoriaResponse(String codigo, String nombre) {

    public static CategoriaResponse from(Categoria c) {
        return new CategoriaResponse(c.getCodigo(), c.getNombre());
    }
}
