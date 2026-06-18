package com.renzo.solicitudes.solicitud;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Evento de trazabilidad (1:N con {@link Solicitud}, ER §7.1). Guarda los
 * estados origen/destino reales (no una descripción derivada); la frase legible
 * se construye en el front a partir de ellos.
 */
@Entity
@Table(name = "historial_evento")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HistorialEvento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitud_id", nullable = false)
    private Solicitud solicitud;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoEvento tipo;

    /** null en la creación. */
    @Enumerated(EnumType.STRING)
    @Column(name = "estado_origen", length = 20)
    private Status estadoOrigen;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_destino", length = 20)
    private Status estadoDestino;

    @Column(nullable = false, length = 120)
    private String autor;

    /** Obligatorio en rechazar / devolver (RN-06). */
    @Column(length = 1000)
    private String comentario;

    @Column(nullable = false)
    private Instant fecha;
}
