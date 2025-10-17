package com.papoel.nyx.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.papoel.nyx.exception.EmployeeException;
import com.papoel.nyx.model.Employee;
import com.papoel.nyx.services.EmployeeServices;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class EmployeeControllerTest {

    @Mock
    private EmployeeServices employeeServices;

    @InjectMocks
    private EmployeeController employeeController;

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    public void setup() {
        mockMvc = MockMvcBuilders.standaloneSetup(employeeController).build();
    }

    @Test
    public void testListEmployees() throws Exception {
        Employee e1 = new Employee();
        e1.setId(1L);
        e1.setFirstname("Jean");
        e1.setLastname("Valjean");
        e1.setEmail("test@test.fr");
        e1.setPassword("pass");

        Employee e2 = new Employee();
        e2.setId(2L);
        e2.setFirstname("Cosette");
        e2.setLastname("Fauchelevent");
        e2.setEmail("cosette@test.fr");
        e2.setPassword("pass");

        when(employeeServices.list()).thenReturn(Arrays.asList(e1, e2));

        mockMvc.perform(get("/employees"))
            .andDo(print())
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].firstname").value("Jean"))
            .andExpect(jsonPath("$[1].firstname").value("Cosette"));
    }

    @Test
    public void testGetEmployee() throws Exception {
        Employee e = new Employee();
        e.setId(1L);
        e.setFirstname("Jean");
        e.setLastname("Valjean");
        e.setEmail("test@test.fr");
        e.setPassword("pass");

        when(employeeServices.getEmployee(1L)).thenReturn(e);

        mockMvc.perform(get("/employees/1"))
            .andDo(print())
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("test@test.fr"));
    }

    @Test
    public void testGetEmployeeNotFound() throws Exception {
        when(employeeServices.getEmployee(99L)).thenThrow(new EmployeeException(99L));

        mockMvc.perform(get("/employees/99"))
            .andDo(print())
            .andExpect(status().isNotFound());
    }

    @Test
    public void testCreateEmployee() throws Exception {
        Employee e = new Employee();
        e.setId(1L);
        e.setFirstname("Jean");
        e.setLastname("Valjean");
        e.setEmail("test@test.fr");
        e.setPassword("pass");

        when(employeeServices.create(any(Employee.class))).thenReturn(e);

        mockMvc.perform(post("/employees")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(e)))
            .andDo(print())
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.firstname").value("Jean"))
            .andExpect(jsonPath("$.lastname").value("Valjean"))
            .andExpect(jsonPath("$.email").value("test@test.fr"));
    }

    @Test
    public void testUpdateEmployee() throws Exception {
        Employee updated = new Employee();
        updated.setId(1L);
        updated.setFirstname("Jean");
        updated.setLastname("Valjean");
        updated.setEmail("test@test.fr");
        updated.setPassword("pass");

        when(employeeServices.update(eq(1L), any(Employee.class))).thenReturn(updated);

        mockMvc.perform(put("/employees/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updated)))
            .andDo(print())
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.firstname").value("Jean"));
    }

    @Test
    public void testDeleteEmployee() throws Exception {
        when(employeeServices.delete(1L)).thenReturn("L'employé 'Jean Valjean' a été supprimé avec succès");

        mockMvc.perform(delete("/employees/1"))
            .andDo(print())
            .andExpect(status().isOk())
            .andExpect(content().string("L'employé 'Jean Valjean' a été supprimé avec succès"));
    }
}
