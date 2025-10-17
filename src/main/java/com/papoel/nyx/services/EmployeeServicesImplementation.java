package com.papoel.nyx.services;

import com.papoel.nyx.exception.EmployeeException;
import com.papoel.nyx.model.Employee;
import com.papoel.nyx.repository.EmployeeRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.stereotype.Service;

@Data
@Service
@AllArgsConstructor
public class EmployeeServicesImplementation implements EmployeeServices {

    // 📝 CONSTANTES
    private static final String EMPLOYEE_DELETED_MESSAGE = "L'employé '%s' a été supprimé avec succès";

    private final EmployeeRepository employeeRepository;

    @Override
    public Employee create(Employee employee) {
        return employeeRepository.save(employee);
    }

    @Override
    public Iterable<Employee> list() {
        return employeeRepository.findAll();
    }

    @Override
    public Employee getEmployee(Long id) {
        return employeeRepository.findById(id)
            .orElseThrow(() -> new EmployeeException(id));
    }

    @Override
    public Employee update(Long id, Employee employee) {
        return employeeRepository.findById(id)
            .map(e -> {
                e.setFirstname(employee.getFirstname());
                e.setLastname(employee.getLastname());
                e.setEmail(employee.getEmail());
                e.setPassword(employee.getPassword());

                return employeeRepository.save(e);
            }).orElseThrow(() -> new EmployeeException(id));
    }

    @Override
    public String delete(Long id) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new EmployeeException(id));
        String fullname = employee.getFirstname() + " " + employee.getLastname();
        employeeRepository.deleteById(id);

        return String.format(EMPLOYEE_DELETED_MESSAGE, fullname);
    }
}
