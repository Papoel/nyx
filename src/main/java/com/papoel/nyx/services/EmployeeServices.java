package com.papoel.nyx.services;

import com.papoel.nyx.model.Employee;

public interface EmployeeServices {

    Employee create(Employee employee); // Création d'un employé.

    Iterable<Employee> list(); // Lister tous les employés.

    Employee getEmployee(Long id); // Obtenir un employé par son ID.

    Employee update(Long id, Employee employee); // Mettre à jour les données d'un employé.

    String delete(Long id); // Effacer de la base de données un employé.
}
