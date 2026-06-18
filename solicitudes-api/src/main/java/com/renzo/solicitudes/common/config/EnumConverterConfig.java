package com.renzo.solicitudes.common.config;

import com.renzo.solicitudes.solicitud.Priority;
import com.renzo.solicitudes.solicitud.Status;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;

/**
 * Registra converters String → enum para que los @RequestParam de Status y
 * Priority acepten los valores en minúsculas que envía el front
 * (p.ej. "en_revision", "critica"). Los mismos enums usan @JsonCreator para
 * el cuerpo JSON; esto cubre los query params, donde Jackson no interviene.
 */
@Configuration
public class EnumConverterConfig {

    @Bean
    public Converter<String, Status> stringToStatus() {
        return Status::fromWire;
    }

    @Bean
    public Converter<String, Priority> stringToPriority() {
        return Priority::fromWire;
    }
}
