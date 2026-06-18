package com.renzo.solicitudes.solicitud;

import com.renzo.solicitudes.solicitud.dto.ConteoEstado;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Acceso a datos de solicitudes. {@link JpaSpecificationExecutor} habilita los
 * filtros dinámicos (status, priority, category, búsqueda) vía Specifications
 * (ADR-011).
 */
public interface SolicitudRepository
        extends JpaRepository<Solicitud, Long>, JpaSpecificationExecutor<Solicitud> {

    @Query("SELECT s FROM Solicitud s LEFT JOIN FETCH s.historial WHERE s.id = :id")
    Optional<Solicitud> findByIdConHistorial(@Param("id") Long id);

    /** Conteo global por estado para los badges del sidebar (sin filtros ni paginación). */
    @Query("SELECT new com.renzo.solicitudes.solicitud.dto.ConteoEstado(s.status, COUNT(s)) "
            + "FROM Solicitud s GROUP BY s.status")
    List<ConteoEstado> contarPorEstado();
}
