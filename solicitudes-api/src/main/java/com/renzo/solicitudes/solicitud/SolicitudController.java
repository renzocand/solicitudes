package com.renzo.solicitudes.solicitud;

import com.renzo.solicitudes.solicitud.dto.CambioEstadoRequest;
import com.renzo.solicitudes.solicitud.dto.CambioPrioridadRequest;
import com.renzo.solicitudes.solicitud.dto.ConteosResponse;
import com.renzo.solicitudes.solicitud.dto.PageResponse;
import com.renzo.solicitudes.solicitud.dto.PatchSolicitudRequest;
import com.renzo.solicitudes.solicitud.dto.SolicitudRequest;
import com.renzo.solicitudes.solicitud.dto.SolicitudResponse;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * API REST de solicitudes (ADR-011): solo HTTP — rutas, status, validación de
 * entrada con {@code @Valid}. Las reglas viven en {@link SolicitudService}.
 */
@RestController
@RequestMapping("/api/v1/solicitudes")
public class SolicitudController {

    private final SolicitudService service;

    public SolicitudController(SolicitudService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<SolicitudResponse> listar(
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "lastChangeDate,desc") String sort) {

        Pageable pageable = PageRequest.of(page, size, parseSort(sort));
        Page<SolicitudResponse> pagina = service.listar(status, priority, category, q, pageable);
        return PageResponse.from(pagina, pagina.getContent());
    }

    /** Conteos globales por estado para los badges del sidebar (RN-02). */
    @GetMapping("/conteos")
    public ConteosResponse conteos() {
        return service.conteos();
    }

    @GetMapping("/{id}")
    public SolicitudResponse obtener(@PathVariable Long id) {
        return service.obtenerDetalle(id);
    }

    @PostMapping
    public ResponseEntity<SolicitudResponse> crear(@Valid @RequestBody SolicitudRequest req) {
        SolicitudResponse creada = service.crear(req);
        return ResponseEntity
                .created(URI.create("/api/v1/solicitudes/" + creada.id()))
                .body(creada);
    }

    @PutMapping("/{id}")
    public SolicitudResponse editar(@PathVariable Long id, @Valid @RequestBody SolicitudRequest req) {
        return service.editar(id, req);
    }

    /**
     * PATCH parcial con dos usos (Arquitectura §8): cambio de estado
     * {@code { status, comentario? }} o solo prioridad {@code { priority }}.
     */
    @PatchMapping("/{id}")
    public SolicitudResponse actualizarParcial(@PathVariable Long id, @RequestBody PatchSolicitudRequest req) {
        if (req.esCambioEstado()) {
            return service.cambiarEstado(id, new CambioEstadoRequest(req.status(), req.comentario(), req.autor()));
        }
        if (req.esCambioPrioridad()) {
            return service.cambiarPrioridad(id, new CambioPrioridadRequest(req.priority(), req.autor()));
        }
        throw new IllegalArgumentException("El PATCH debe incluir 'status' o 'priority'");
    }

    /** Borrado lógico: marca como cerrada (RN-08, ADR-003). */
    @DeleteMapping("/{id}")
    public SolicitudResponse cerrar(@PathVariable Long id, @RequestParam(required = false) String autor) {
        return service.cerrar(id, autor);
    }

    /**
     * Traduce el query param {@code sort=campo,dir} a un {@link Sort}. Acepta
     * varios criterios separados por ';' (p.ej. {@code priority,desc;title,asc}).
     */
    private static Sort parseSort(String sort) {
        if (sort == null || sort.isBlank()) {
            return Sort.unsorted();
        }
        List<Sort.Order> orders = java.util.Arrays.stream(sort.split(";"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(SolicitudController::parseOrder)
                .toList();
        return orders.isEmpty() ? Sort.unsorted() : Sort.by(orders);
    }

    private static Sort.Order parseOrder(String criterio) {
        String[] partes = criterio.split(",");
        String campo = partes[0].trim();
        Sort.Direction dir = partes.length > 1 && partes[1].trim().equalsIgnoreCase("desc")
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;
        return new Sort.Order(dir, campo);
    }
}
