package com.renzo.solicitudes.common.config;

import com.renzo.solicitudes.solicitud.Categoria;
import com.renzo.solicitudes.solicitud.CategoriaRepository;
import com.renzo.solicitudes.solicitud.HistorialEvento;
import com.renzo.solicitudes.solicitud.Priority;
import com.renzo.solicitudes.solicitud.Solicitud;
import com.renzo.solicitudes.solicitud.SolicitudRepository;
import com.renzo.solicitudes.solicitud.Status;
import com.renzo.solicitudes.solicitud.TipoEvento;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Siembra datos de ejemplo al arrancar (ADR-009: seed inicial). Idempotente:
 * asegura el catálogo de categorías y solo crea solicitudes si la base está vacía.
 * Se desactiva con {@code app.seed.enabled=false}.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    /** Catálogo fijo de categorías: slug (contrato con el front) -> etiqueta legible. */
    private static final Map<String, String> CATEGORIAS = new LinkedHashMap<>();

    static {
        CATEGORIAS.put("soporte_ti", "Soporte TI");
        CATEGORIAS.put("rrhh", "Recursos Humanos");
        CATEGORIAS.put("compras", "Compras");
        CATEGORIAS.put("infraestructura", "Infraestructura");
        CATEGORIAS.put("administracion", "Administración");
    }

    private final CategoriaRepository categoriaRepository;
    private final SolicitudRepository solicitudRepository;

    public DataSeeder(CategoriaRepository categoriaRepository, SolicitudRepository solicitudRepository) {
        this.categoriaRepository = categoriaRepository;
        this.solicitudRepository = solicitudRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        sembrarCategorias();
        if (solicitudRepository.count() == 0) {
            sembrarSolicitudes();
        }
    }

    private void sembrarCategorias() {
        CATEGORIAS.forEach((codigo, nombre) -> {
            if (categoriaRepository.findByCodigo(codigo).isEmpty()) {
                categoriaRepository.save(Categoria.builder().codigo(codigo).nombre(nombre).build());
            }
        });
    }

    private void sembrarSolicitudes() {
        Instant ahora = Instant.now();

        crear("Acceso a VPN para nuevo ingreso", "Solicito habilitar acceso VPN para el colaborador que ingresa el lunes.",
                "María Pérez", "soporte_ti", Priority.ALTA, Status.PENDIENTE, ahora.minus(2, ChronoUnit.DAYS));

        crear("Compra de monitores adicionales", "Se requieren 3 monitores de 27\" para el equipo de diseño.",
                "Carlos Ruiz", "compras", Priority.MEDIA, Status.EN_REVISION, ahora.minus(5, ChronoUnit.DAYS));

        crear("Actualización de servidor de base de datos", "Migrar el servidor de BD a la nueva versión por fin de soporte.",
                "Ana Gómez", "infraestructura", Priority.CRITICA, Status.APROBADA, ahora.minus(8, ChronoUnit.DAYS));

        crear("Solicitud de vacaciones de julio", "Pido aprobación de vacaciones del 15 al 30 de julio.",
                "Luis Fernández", "rrhh", Priority.BAJA, Status.RECHAZADA, ahora.minus(10, ChronoUnit.DAYS));

        crear("Renovación de licencias de office", "Renovar 25 licencias de ofimática que vencen este mes.",
                "Sofía Castro", "administracion", Priority.MEDIA, Status.CERRADA, ahora.minus(20, ChronoUnit.DAYS));
    }

    /**
     * Crea una solicitud de ejemplo en el estado deseado, reconstruyendo un
     * historial coherente (creación + las transiciones necesarias para llegar
     * al estado objetivo). Así los datos de demo respetan la máquina de estados.
     */
    private void crear(String title, String description, String requester, String codigoCategoria,
            Priority priority, Status estadoObjetivo, Instant creacion) {
        Categoria categoria = categoriaRepository.findByCodigo(codigoCategoria).orElseThrow();

        Solicitud solicitud = Solicitud.builder()
                .title(title)
                .description(description)
                .requester(requester)
                .categoria(categoria)
                .priority(priority)
                .status(Status.PENDIENTE)
                .creationDate(creacion)
                .lastChangeDate(creacion)
                .build();

        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.CREACION)
                .estadoDestino(Status.PENDIENTE)
                .autor(requester)
                .fecha(creacion)
                .build());

        for (Status destino : rutaHacia(estadoObjetivo)) {
            avanzar(solicitud, destino, creacion);
        }

        solicitudRepository.save(solicitud);
    }

    /** Secuencia de estados (sin contar PENDIENTE) para llegar al objetivo. */
    private static List<Status> rutaHacia(Status objetivo) {
        return switch (objetivo) {
            case PENDIENTE -> List.of();
            case EN_REVISION -> List.of(Status.EN_REVISION);
            case APROBADA -> List.of(Status.EN_REVISION, Status.APROBADA);
            case RECHAZADA -> List.of(Status.RECHAZADA);
            case CERRADA -> List.of(Status.EN_REVISION, Status.APROBADA, Status.CERRADA);
        };
    }

    private void avanzar(Solicitud solicitud, Status destino, Instant base) {
        Status origen = solicitud.getStatus();
        Instant fecha = base.plus(1, ChronoUnit.HOURS);
        String comentario = destino == Status.RECHAZADA ? "No cumple los requisitos." : null;

        solicitud.setStatus(destino);
        solicitud.setLastChangeDate(fecha);
        solicitud.registrarEvento(HistorialEvento.builder()
                .tipo(TipoEvento.CAMBIO_ESTADO)
                .estadoOrigen(origen)
                .estadoDestino(destino)
                .autor("analista")
                .comentario(comentario)
                .fecha(fecha)
                .build());
    }
}
