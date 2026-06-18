package com.renzo.solicitudes.solicitud;

import com.renzo.solicitudes.solicitud.dto.CategoriaResponse;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Catálogo de categorías (solo lectura) para poblar el select del formulario. */
@RestController
@RequestMapping("/api/v1/categorias")
public class CategoriaController {

    private final CategoriaRepository repository;

    public CategoriaController(CategoriaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<CategoriaResponse> listar() {
        return repository.findAll(Sort.by("nombre")).stream()
                .map(CategoriaResponse::from)
                .toList();
    }
}
