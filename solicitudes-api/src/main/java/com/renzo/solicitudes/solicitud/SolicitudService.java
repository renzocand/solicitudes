package com.renzo.solicitudes.solicitud;

import com.renzo.solicitudes.common.exception.NotFoundException;
import com.renzo.solicitudes.common.exception.TransicionInvalidaException;
import com.renzo.solicitudes.solicitud.MaquinaEstados.Transicion;
import com.renzo.solicitudes.solicitud.dto.CambioEstadoRequest;
import com.renzo.solicitudes.solicitud.dto.CambioPrioridadRequest;
import com.renzo.solicitudes.solicitud.dto.ConteosResponse;
import com.renzo.solicitudes.solicitud.dto.SolicitudRequest;
import com.renzo.solicitudes.solicitud.dto.SolicitudResponse;
import java.time.Instant;
import java.util.Objects;
import java.util.stream.Stream;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lógica de negocio de solicitudes (ADR-011): transiciones de estado válidas,
 * borrado lógico y registro de historial. El controller no contiene reglas;
 * solo orquesta HTTP.
 */
@Service
@Transactional
public class SolicitudService {

    private static final String AUTOR_POR_DEFECTO = "sistema";

    private final SolicitudRepository solicitudRepository;
    private final CategoriaRepository categoriaRepository;

    public SolicitudService(SolicitudRepository solicitudRepository, CategoriaRepository categoriaRepository) {
        this.solicitudRepository = solicitudRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public Page<SolicitudResponse> listar(Status status, Priority priority, String categoria, String q, Pageable pageable) {
        var specs = Stream.<Specification<Solicitud>>of(
                        SolicitudSpecifications.conStatus(status),
                        SolicitudSpecifications.conPriority(priority),
                        SolicitudSpecifications.conCategoria(categoria),
                        SolicitudSpecifications.conTextoLibre(q))
                .filter(Objects::nonNull)
                .toList();

        Page<Solicitud> pagina;
        if (specs.isEmpty()) {
            pagina = solicitudRepository.findAll(pageable);
        } else {
            Specification<Solicitud> spec = specs.stream()
                    .skip(1)
                    .reduce(specs.get(0), Specification::and);
            pagina = solicitudRepository.findAll(spec, pageable);
        }
        return pagina.map(SolicitudResponse::resumen);
    }

    /** Detalle por id con historial y acciones disponibles, mapeado dentro de la transacción. */
    @Transactional(readOnly = true)
    public SolicitudResponse obtenerDetalle(Long id) {
        return SolicitudResponse.detalle(obtenerConHistorial(id));
    }

    /** Conteos globales por estado para el sidebar (RN-02), independientes de filtros/paginación. */
    @Transactional(readOnly = true)
    public ConteosResponse conteos() {
        return ConteosResponse.from(solicitudRepository.contarPorEstado());
    }

    private Solicitud obtener(Long id) {
        return solicitudRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("No existe la solicitud con id " + id));
    }

    private Solicitud obtenerConHistorial(Long id) {
        return solicitudRepository.findByIdConHistorial(id)
                .orElseThrow(() -> new NotFoundException("No existe la solicitud con id " + id));
    }

    /** Crea una solicitud en estado PENDIENTE y registra el evento de creación (RN-01, RN-07). */
    public SolicitudResponse crear(SolicitudRequest req) {
        Categoria categoria = resolverCategoria(req.category());
        Instant ahora = Instant.now();

        Solicitud solicitud = Solicitud.builder()
                .title(req.title())
                .description(req.description())
                .requester(req.requester())
                .categoria(categoria)
                .priority(req.priority())
                .status(Status.PENDIENTE)
                .creationDate(ahora)
                .lastChangeDate(ahora)
                .build();

        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.CREACION)
                .estadoDestino(Status.PENDIENTE)
                .autor(autorOPorDefecto(req.autor()))
                .fecha(ahora)
                .build());

        return SolicitudResponse.detalle(solicitudRepository.save(solicitud));
    }

    /** Edita los campos permitidos; no toca el estado (RN-05) y actualiza lastChangeDate (RN-10). */
    public SolicitudResponse editar(Long id, SolicitudRequest req) {
        Solicitud solicitud = obtener(id);
        Categoria categoria = resolverCategoria(req.category());
        Instant ahora = Instant.now();

        solicitud.setTitle(req.title());
        solicitud.setDescription(req.description());
        solicitud.setRequester(req.requester());
        solicitud.setCategoria(categoria);
        solicitud.setPriority(req.priority());
        solicitud.setLastChangeDate(ahora);

        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.EDICION)
                .estadoOrigen(solicitud.getStatus())
                .estadoDestino(solicitud.getStatus())
                .autor(autorOPorDefecto(req.autor()))
                .fecha(ahora)
                .build());

        return SolicitudResponse.detalle(solicitud);
    }

    /**
     * Cambia el estado validando la transición contra la máquina de estados
     * (RN-05) y exigiendo comentario cuando corresponde (RN-06).
     */
    public SolicitudResponse cambiarEstado(Long id, CambioEstadoRequest req) {
        Solicitud solicitud = obtener(id);
        Status origen = solicitud.getStatus();
        Status destino = req.status();

        if (origen == destino) {
            throw new TransicionInvalidaException(
                    "La solicitud ya está en estado '" + destino.wire() + "'");
        }

        Transicion transicion = MaquinaEstados.transicion(origen, destino)
                .orElseThrow(() -> new TransicionInvalidaException(
                        "Transición inválida: de '" + origen.wire() + "' a '" + destino.wire() + "'"));

        String comentario = normalizar(req.comentario());
        if (transicion.requiereComentario() && comentario == null) {
            throw new TransicionInvalidaException(
                    "La acción '" + transicion.accion() + "' exige un comentario de justificación");
        }

        return SolicitudResponse.detalle(aplicarCambioEstado(solicitud, destino, comentario, req.autor()));
    }

    /** Cambia solo la prioridad sin alterar el resto (RN-09) y actualiza lastChangeDate (RN-10). */
    public SolicitudResponse cambiarPrioridad(Long id, CambioPrioridadRequest req) {
        Solicitud solicitud = obtener(id);
        Instant ahora = Instant.now();

        solicitud.setPriority(req.priority());
        solicitud.setLastChangeDate(ahora);

        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.EDICION)
                .estadoOrigen(solicitud.getStatus())
                .estadoDestino(solicitud.getStatus())
                .autor(autorOPorDefecto(req.autor()))
                .comentario("Cambio de prioridad a " + req.priority().wire())
                .fecha(ahora)
                .build());

        return SolicitudResponse.detalle(solicitud);
    }

    /**
     * Borrado lógico (RN-08, ADR-003): marca la solicitud como CERRADA en lugar
     * de eliminarla. Idempotente: si ya está cerrada, no hace nada.
     */
    public SolicitudResponse cerrar(Long id, String autor) {
        Solicitud solicitud = obtenerConHistorial(id);
        if (solicitud.getStatus() == Status.CERRADA) {
            return SolicitudResponse.detalle(solicitud);
        }
        return SolicitudResponse.detalle(aplicarCambioEstado(solicitud, Status.CERRADA, "Cierre (borrado lógico)", autor));
    }

    private Solicitud aplicarCambioEstado(Solicitud solicitud, Status destino, String comentario, String autor) {
        Status origen = solicitud.getStatus();
        Instant ahora = Instant.now();

        solicitud.setStatus(destino);
        solicitud.setLastChangeDate(ahora);
        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.CAMBIO_ESTADO)
                .estadoOrigen(origen)
                .estadoDestino(destino)
                .autor(autorOPorDefecto(autor))
                .comentario(comentario)
                .fecha(ahora)
                .build());
        return solicitud;
    }

    private Categoria resolverCategoria(String codigo) {
        return categoriaRepository.findByCodigo(codigo)
                .orElseThrow(() -> new NotFoundException("No existe la categoría '" + codigo + "'"));
    }

    private static String autorOPorDefecto(String autor) {
        String limpio = normalizar(autor);
        return limpio != null ? limpio : AUTOR_POR_DEFECTO;
    }

    private static String normalizar(String valor) {
        if (valor == null) {
            return null;
        }
        String limpio = valor.trim();
        return limpio.isEmpty() ? null : limpio;
    }
}
