package com.renzo.solicitudes.common.exception;

/**
 * Transición de estado no permitida por la máquina de estados, o falta el
 * comentario obligatorio (RN-05, RN-06) -> 409 Conflict.
 */
public class TransicionInvalidaException extends RuntimeException {

    public TransicionInvalidaException(String message) {
        super(message);
    }
}
