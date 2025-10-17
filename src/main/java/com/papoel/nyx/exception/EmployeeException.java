package com.papoel.nyx.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value = HttpStatus.NOT_FOUND)
public class EmployeeException extends RuntimeException {

    public EmployeeException(String message) {
        super(message);
    }

    public EmployeeException(String message, Throwable cause) {
        super(message, cause);
    }

    // Constructeur permettant d'éviter l'appel à la méthode "String.format" dans le service.
    public EmployeeException(Long employeeId) {
        super("Employé non trouvé avec l'id: " + employeeId);
    }

}
