package com.papoel.nyx.controller;

import com.papoel.nyx.model.Employee;
import com.papoel.nyx.services.EmployeeServices;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("${com.papoel.nyx.api.prefix}/employees") // prefix="api/v1/"
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeServices employeeServices;

    /**
     * 📜 Liste de tous les employés
     */
    @GetMapping
    public ResponseEntity<Iterable<Employee>> listEmployees() {
        Iterable<Employee> employees = employeeServices.list();
        return ResponseEntity.ok(employees);
    }

    /**
     * 👀 Récupération d’un employé par ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployee(@PathVariable Long id) {
        log.info("Requête GET /employees/{}", id);
        Employee employee = employeeServices.getEmployee(id);
        return ResponseEntity.ok(employee);
    }

    /**
     * ➕ Création d’un nouvel employé
     */
    @PostMapping
    public ResponseEntity<Employee> createEmployee(@RequestBody Employee employee) {
        log.info("Requête POST /employees : création d’un employé {}", employee.getEmail());
        Employee createdEmployee = employeeServices.create(employee);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdEmployee);
    }

    /**
     * 🔄 Mise à jour d’un employé existant
     */
    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(@PathVariable Long id, @RequestBody Employee employee) {
        log.info("Requête PUT /employees/{}", id);
        Employee updatedEmployee = employeeServices.update(id, employee);
        return ResponseEntity.ok(updatedEmployee);
    }

    /**
     * ❌ Suppression d’un employé
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {
        log.info("Requête DELETE /employees/{}", id);
        String message = employeeServices.delete(id);
        return ResponseEntity.ok(message);
    }
}
