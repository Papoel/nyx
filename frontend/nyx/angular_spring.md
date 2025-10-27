# 🚀 Tutoriel Complet : Angular 20 + Spring Boot 3.5

> Guide pratique pour créer une application fullstack moderne avec Angular en frontend et Spring Boot en backend.

---

## 📋 Table des matières

1. [📖 Introduction](#introduction)
2. [🏗️ Architecture du projet](#architecture-du-projet)
3. [✅ Prérequis](#prérequis)
4. [⚙️ Backend - Spring Boot](#backend---spring-boot)
5. [🅰️ Frontend - Angular](#frontend---angular)
6. [🔗 Communication Frontend-Backend](#communication-frontend-backend)
7. [🐳 Docker & Base de données](#docker--base-de-données)
8. [🚀 Démarrage du projet](#démarrage-du-projet)
9. [✨ Bonnes pratiques](#bonnes-pratiques)

---

## <a id="introduction"></a>📖 Introduction

Ce tutoriel vous guide dans la création d'une application fullstack complète utilisant :

- **Backend** : Spring Boot 3.5.6 avec Java 25
- **Frontend** : Angular 20.3
- **Base de données** : MySQL
- **Containerisation** : Docker & Docker Compose

L'exemple utilisé est une application de gestion d'employés (CRUD complet), mais les principes s'appliquent à n'importe quel domaine.

---

## <a id="architecture-du-projet"></a>🏗️ Architecture du projet

### Structure globale

```text
nyx/
├── src/                          # Backend Spring Boot
│   ├── main/
│   │   ├── java/
│   │   │   └── com/papoel/nyx/
│   │   │       ├── model/        # Entités JPA
│   │   │       ├── repository/   # Repositories (accès données)
│   │   │       ├── services/     # Logique métier
│   │   │       ├── controller/   # API REST
│   │   │       ├── config/       # Configuration
│   │   │       └── exception/    # Gestion des erreurs
│   │   └── resources/
│   │       └── application.properties
│   └── test/
├── frontend/nyx/                 # Frontend Angular
│   └── src/
│       ├── app/
│       │   ├── core/
│       │   │   ├── components/   # Composants Angular
│       │   │   ├── models/       # Interfaces TypeScript
│       │   │   └── services/     # Services HTTP
│       │   ├── environments/     # Configuration environnements
│       │   └── app.routes.ts     # Routing
│       └── index.html
├── compose.yaml                  # Docker Compose
└── pom.xml                       # Maven configuration
```

### Pattern MVC utilisé

```text
┌─────────────┐
│   Angular   │  ← Frontend (Vue)
│  Component  │
└──────┬──────┘
       │ HTTP
       ↓
┌─────────────┐
│ Controller  │  ← API REST (Contrôleur)
└──────┬──────┘
       │
       ↓
┌─────────────┐
│   Service   │  ← Logique métier
└──────┬──────┘
       │
       ↓
┌─────────────┐
│ Repository  │  ← Accès données
└──────┬──────┘
       │
       ↓
┌─────────────┐
│   MySQL     │  ← Base de données
└─────────────┘
```

---

## <a id="prérequis"></a>✅ Prérequis

### Outils nécessaires

- **Java 25** (ou version compatible)
- **Maven** 3.8+
- **Node.js** 18+ et npm
- **Angular CLI** 20
- **Docker** & **Docker Compose**
- **IDE** : IntelliJ IDEA, VSCode, ou Eclipse

### Installation Angular CLI

```bash
npm install -g @angular/cli@20
```

### Vérification des versions

```bash
java --version
mvn --version
node --version
ng version
docker --version
```

---

## <a id="backend---spring-boot"></a>⚙️ Backend - Spring Boot

### 1. Configuration Maven (pom.xml)

Créez un projet Spring Boot avec les dépendances principales :

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.5.6</version>
    </parent>
    
    <groupId>com.votrepackage</groupId>
    <artifactId>votre-app</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    
    <properties>
        <java.version>25</java.version>
    </properties>
    
    <dependencies>
        <!-- Spring Web (API REST) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        
        <!-- Spring Data JPA (ORM) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        
        <!-- MySQL Driver -->
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Lombok (réduction boilerplate) -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        
        <!-- DevTools (hot reload) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>
    </dependencies>
</project>
```

### 2. Configuration de l'application (application.properties)

```properties
# Application
spring.application.name=votre-app
server.port=8000

# API Configuration
com.votrepackage.api.prefix=/api/v1

# Database MySQL
spring.datasource.url=jdbc:mysql://127.0.0.1:3306/votre_db?serverTimezone=UTC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.username=root
spring.datasource.password=

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Logging
logging.level.root=ERROR
logging.level.com.votrepackage=INFO
```

### 3. Création de l'entité (Model)

L'entité représente une table dans la base de données.

```java
package com.votrepackage.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data                    // Génère getters, setters, toString, etc.
@Entity                  // Indique que c'est une entité JPA
@NoArgsConstructor       // Génère un constructeur sans arguments
@Table(name = "employees")
public class Employee implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstname;

    @Column(nullable = false)
    private String lastname;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Hook JPA : exécuté avant l'insertion
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Hook JPA : exécuté avant la mise à jour
    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
```

**Annotations importantes** :

- `@Data` : Lombok génère automatiquement les getters/setters
- `@Entity` : Marque la classe comme entité JPA
- `@Table` : Spécifie le nom de la table
- `@Id` : Définit la clé primaire
- `@GeneratedValue` : Auto-incrémentation de l'ID
- `@Column` : Configuration des colonnes
- `@PrePersist` / `@PreUpdate` : Hooks du cycle de vie JPA

### 4. Création du Repository

Le repository gère l'accès aux données (CRUD automatique).

```java
package com.votrepackage.repository;

import com.votrepackage.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import jakarta.transaction.Transactional;

@Repository
@Transactional
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    // JpaRepository fournit automatiquement :
    // - save()
    // - findById()
    // - findAll()
    // - deleteById()
    // - count()
    // etc.
    
    // Vous pouvez ajouter des méthodes personnalisées :
    // Optional<Employee> findByEmail(String email);
}
```

### 5. Création de l'interface Service

Définit le contrat des opérations métier.

```java
package com.votrepackage.services;

import com.votrepackage.model.Employee;

public interface EmployeeServices {
    
    Employee create(Employee employee);
    
    Iterable<Employee> list();
    
    Employee getEmployee(Long id);
    
    Employee update(Long id, Employee employee);
    
    String delete(Long id);
}
```

### 6. Implémentation du Service

Contient la logique métier de l'application.

```java
package com.votrepackage.services;

import com.votrepackage.exception.EmployeeException;
import com.votrepackage.model.Employee;
import com.votrepackage.repository.EmployeeRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import org.springframework.stereotype.Service;

@Data
@Service
@AllArgsConstructor
public class EmployeeServicesImplementation implements EmployeeServices {

    private static final String EMPLOYEE_DELETED_MESSAGE = 
        "L'employé '%s' a été supprimé avec succès";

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
```

### 7. Gestion des exceptions personnalisées

```java
package com.votrepackage.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value = HttpStatus.NOT_FOUND)
public class EmployeeException extends RuntimeException {

    public EmployeeException(String message) {
        super(message);
    }

    public EmployeeException(Long employeeId) {
        super("Employé non trouvé avec l'id: " + employeeId);
    }
}
```

### 8. Création du Controller (API REST)

Le controller expose les endpoints HTTP.

```java
package com.votrepackage.controller;

import com.votrepackage.model.Employee;
import com.votrepackage.services.EmployeeServices;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("${com.votrepackage.api.prefix}/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeServices employeeServices;

    /**
     * GET /api/v1/employees
     * Liste tous les employés
     */
    @GetMapping
    public ResponseEntity<Iterable<Employee>> listEmployees() {
        Iterable<Employee> employees = employeeServices.list();
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/v1/employees/{id}
     * Récupère un employé par ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployee(@PathVariable Long id) {
        log.info("Requête GET /employees/{}", id);
        Employee employee = employeeServices.getEmployee(id);
        return ResponseEntity.ok(employee);
    }

    /**
     * POST /api/v1/employees
     * Crée un nouvel employé
     */
    @PostMapping
    public ResponseEntity<Employee> createEmployee(@RequestBody Employee employee) {
        log.info("Requête POST /employees : création de {}", employee.getEmail());
        Employee createdEmployee = employeeServices.create(employee);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdEmployee);
    }

    /**
     * PUT /api/v1/employees/{id}
     * Met à jour un employé existant
     */
    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id, 
            @RequestBody Employee employee) {
        log.info("Requête PUT /employees/{}", id);
        Employee updatedEmployee = employeeServices.update(id, employee);
        return ResponseEntity.ok(updatedEmployee);
    }

    /**
     * DELETE /api/v1/employees/{id}
     * Supprime un employé
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {
        log.info("Requête DELETE /employees/{}", id);
        String message = employeeServices.delete(id);
        return ResponseEntity.ok(message);
    }
}
```

**Annotations du Controller** :

- `@RestController` : Combinaison de @Controller + @ResponseBody
- `@RequestMapping` : Préfixe de route
- `@GetMapping`, `@PostMapping`, etc. : Méthodes HTTP
- `@PathVariable` : Extraction de paramètres d'URL
- `@RequestBody` : Désérialisation du JSON en objet

### 9. Configuration CORS

Pour autoriser les requêtes depuis Angular.

```java
package com.votrepackage.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:4200")  // URL Angular
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600);
    }
}
```

---

## <a id="frontend---angular"></a>🅰️ Frontend - Angular

### 1. Création du projet Angular

```bash
ng new frontend-app
cd frontend-app
npm install
```

### 2. Structure des dossiers Angular

```text
src/app/
├── core/
│   ├── components/
│   │   ├── employee-list/
│   │   ├── employee-create/
│   │   └── employee-update/
│   ├── models/
│   │   └── employee.model.ts
│   └── services/
│       └── employee.service.ts
├── environments/
│   └── environment.ts
└── app.routes.ts
```

### 3. Configuration de l'environnement

```typescript
// src/app/environments/environment.ts
export const environment = {
    production: false,
    apiUrl: 'http://localhost:8000',
    prefix: 'api/v1'
}
```

### 4. Modèle TypeScript (Interface)

Crée l'interface correspondant à l'entité backend.

```typescript
// src/app/core/models/employee.model.ts
export interface Employee {
    id?: number;
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date | null;
}
```

### 5. Service HTTP (Communication API)

Le service gère toutes les requêtes HTTP vers le backend.

```typescript
// src/app/core/services/employee.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../models/employee.model';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class EmployeeService {

    constructor(private httpClient: HttpClient) { }

    /**
     * GET - Récupère la liste des employés
     */
    getEmployees(): Observable<Employee[]> {
        return this.httpClient.get<Employee[]>(
            `${environment.apiUrl}/${environment.prefix}/employees`
        );
    }

    /**
     * POST - Création d'un nouvel employé
     */
    createEmployee(employee: Employee): Observable<Employee> {
        return this.httpClient.post<Employee>(
            `${environment.apiUrl}/${environment.prefix}/employees`, 
            employee
        );
    }

    /**
     * GET - Récupérer un employé par son ID
     */
    getEmployee(employeeId: number): Observable<Employee> {
        return this.httpClient.get<Employee>(
            `${environment.apiUrl}/${environment.prefix}/employees/${employeeId}`
        );
    }

    /**
     * PUT - Mise à jour d'un employé
     */
    updateEmployee(employee: Employee): Observable<Employee> {
        return this.httpClient.put<Employee>(
            `${environment.apiUrl}/${environment.prefix}/employees/${employee.id}`, 
            employee
        );
    }

    /**
     * DELETE - Suppression d'un employé
     */
    deleteEmployee(employeeId: number): Observable<void> {
        return this.httpClient.delete<void>(
            `${environment.apiUrl}/${environment.prefix}/employees/${employeeId}`
        );
    }
}
```

### 6. Routing Angular

Configuration des routes de l'application.

```typescript
// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { EmployeeList } from './core/components/employee-list/employee-list';
import { EmployeeCreate } from './core/components/employee-create/employee-create';
import { EmployeeUpdate } from './core/components/employee-update/employee-update';

export const routes: Routes = [
    { path: '', redirectTo: 'employees', pathMatch: 'full' },
    { path: 'employees', component: EmployeeList },
    { path: 'employees/create', component: EmployeeCreate },
    { path: 'employees/edit/:id', component: EmployeeUpdate },
];
```

### 7. Composant Liste (Read)

Affiche la liste des employés.

```typescript
// src/app/core/components/employee-list/employee-list.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-employee-list',
    imports: [CommonModule, RouterModule, HttpClientModule],
    providers: [EmployeeService],
    templateUrl: './employee-list.html',
    styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {

    employees: Employee[] = [];

    constructor(
        private employeeService: EmployeeService, 
        private router: Router
    ) {}

    ngOnInit(): void {
        this.getEmployees();
    }

    getEmployees(): void {
        this.employeeService.getEmployees().subscribe({
            next: (data: Employee[]) => {
                this.employees = data;
                console.log('✅ Employees loaded:', this.employees);
            },
            error: (error) => {
                console.error('❌ Error fetching employees:', error);
            }
        });
    }

    editEmployee(id: any): void {
        this.router.navigate([`/employees/edit/${id}`]);
    }

    deleteEmployee(id: any): void {
        this.employeeService.deleteEmployee(id).subscribe(() => {
            this.getEmployees(); // Rafraîchit la liste
        });
    }
}
```

Template HTML correspondant :

```html
<!-- src/app/core/components/employee-list/employee-list.html -->
<div class="max-w-7xl mx-auto px-4 py-8">
    <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Liste des Employés</h2>
        <a routerLink="/employees/create" 
           class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Ajouter un employé
        </a>
    </div>

    <div *ngIf="employees.length > 0" class="overflow-x-auto shadow-md rounded-lg">
        <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Id</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Prénom</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Nom</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Email</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
                <tr *ngFor="let employee of employees" class="hover:bg-gray-50">
                    <td class="px-6 py-4 text-sm text-gray-600">{{ employee.id }}</td>
                    <td class="px-6 py-4 text-sm text-gray-600">{{ employee.firstname }}</td>
                    <td class="px-6 py-4 text-sm text-gray-600">{{ employee.lastname }}</td>
                    <td class="px-6 py-4 text-sm text-gray-600">{{ employee.email }}</td>
                    <td class="px-6 py-4 text-sm font-medium">
                        <button (click)="editEmployee(employee.id)" 
                                class="text-blue-600 hover:text-blue-900 mr-4">
                            Modifier
                        </button>
                        <button (click)="deleteEmployee(employee.id)" 
                                class="text-red-600 hover:text-red-900">
                            Effacer
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
```

### 8. Composant Création (Create)

Formulaire pour créer un employé.

```typescript
// src/app/core/components/employee-create/employee-create.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

@Component({
    selector: 'app-employee-create',
    imports: [CommonModule, FormsModule, HttpClientModule],
    providers: [EmployeeService],
    templateUrl: './employee-create.html',
    styleUrl: './employee-create.css'
})
export class EmployeeCreate {
    email: string = '';
    password: string = '';
    confirmPassword: string = '';
    firstname: string = '';
    lastname: string = '';
    passwordsMatch: boolean = false;

    constructor(
        private employeeService: EmployeeService,
        private router: Router
    ) {}

    checkPasswordMatch(): void {
        this.passwordsMatch = this.password === this.confirmPassword 
                           && this.password.length > 0;
    }

    isEmailValid(): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(this.email);
    }

    isFormValid(): boolean {
        return (
            this.isEmailValid() &&
            this.firstname.trim().length > 0 &&
            this.lastname.trim().length > 0 &&
            this.password.length > 0 &&
            this.passwordsMatch
        );
    }

    onSubmit(): void {
        if (!this.isFormValid()) {
            console.error('❌ Formulaire invalide');
            return;
        }

        const newEmployee: Employee = {
            email: this.email.trim(),
            password: this.password,
            firstname: this.firstname.trim(),
            lastname: this.lastname.trim(),
            createdAt: new Date(),
            updatedAt: null
        };

        this.employeeService.createEmployee(newEmployee).subscribe({
            next: (employee) => {
                console.log('✅ Employé créé:', employee);
                this.router.navigate(['/employees']);
            },
            error: (error) => {
                console.error('❌ Erreur:', error);
            }
        });
    }

    cancel(): void {
        this.router.navigate(['/employees']);
    }
}
```

---

## <a id="communication-frontend-backend"></a>🔗 Communication Frontend-Backend

### Flux de données CRUD

```text
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Angular)                        │
├─────────────────────────────────────────────────────────────┤
│  Component  →  Service  →  HttpClient                        │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP Request
                           │ (JSON)
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Spring Boot)                     │
├─────────────────────────────────────────────────────────────┤
│  Controller → Service → Repository → Database                │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP Response
                           │ (JSON)
                           ↓
                     Frontend Component
```

### Exemple de requête complète

**1. Frontend déclenche la requête** :

```typescript
// Component
this.employeeService.getEmployees().subscribe(data => {
    this.employees = data;
});
```

**2. Service Angular envoie la requête HTTP** :

```typescript
// GET http://localhost:8000/api/v1/employees
return this.httpClient.get<Employee[]>(`${apiUrl}/employees`);
```

**3. Backend Spring Boot reçoit et traite** :

```java
@GetMapping
public ResponseEntity<Iterable<Employee>> listEmployees() {
    return ResponseEntity.ok(employeeServices.list());
}
```

**4. Réponse JSON** :

```json
[
    {
        "id": 1,
        "firstname": "Bruce",
        "lastname": "Wayne",
        "email": "bruce@wayne.com",
        "password": "encrypted",
        "createdAt": "2025-01-15T10:30:00",
        "updatedAt": "2025-01-15T10:30:00"
    }
]
```

---

## <a id="docker--base-de-données"></a>🐳 Docker & Base de données

### Configuration Docker Compose

```yaml
# compose.yaml
services:
  database:
    image: mysql:latest
    platform: linux/x86_64
    container_name: db_app
    restart: always
    volumes:
      - database_data:/var/lib/mysql
    environment:
      MYSQL_DATABASE: votre_db
      MYSQL_ROOT_PASSWORD: ""
      MYSQL_ALLOW_EMPTY_PASSWORD: 'yes'
    networks:
      - database_network
    ports:
      - "3306:3306"
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10

  phpmyadmin:
    image: phpmyadmin
    container_name: phpmyadmin_app
    restart: always
    depends_on:
      - database
    ports:
      - "8085:80"
    environment:
      PMA_HOST: database
    networks:
      - database_network

volumes:
  database_data:

networks:
  database_network:
```

### Commandes Docker utiles

```bash
# Démarrer les conteneurs
docker-compose up -d

# Arrêter les conteneurs
docker-compose down

# Voir les logs
docker-compose logs -f

# Accéder à phpMyAdmin
# http://localhost:8085
```

---

## <a id="démarrage-du-projet"></a>🚀 Démarrage du projet

### 1. Démarrer la base de données

```bash
docker-compose up -d
```

Vérifiez que MySQL est accessible sur `http://localhost:8085` (phpMyAdmin).

### 2. Démarrer le backend Spring Boot

#### Option A : Avec Maven

```bash
./mvnw spring-boot:run
```

#### Option B : Avec votre IDE

Exécutez la classe principale annotée avec `@SpringBootApplication`.

Le backend sera accessible sur `http://localhost:8000`.

### 3. Démarrer le frontend Angular

```bash
cd frontend-app
npm install
ng serve
```

L'application Angular sera accessible sur `http://localhost:4200`.

### 4. Tester l'API

Utilisez Postman, cURL ou directement le frontend :

```bash
# GET - Liste des employés
curl http://localhost:8000/api/v1/employees

# POST - Créer un employé
curl -X POST http://localhost:8000/api/v1/employees \
  -H "Content-Type: application/json" \
  -d '{
    "firstname": "Bruce",
    "lastname": "Wayne",
    "email": "bruce@wayne.com",
    "password": "batman123"
  }'
```

---

## <a id="bonnes-pratiques"></a>✨ Bonnes pratiques

### Backend (Spring Boot)

1. **Séparation des responsabilités**
   - Controller : Gestion des requêtes HTTP
   - Service : Logique métier
   - Repository : Accès aux données

2. **Gestion des exceptions**
   - Créer des exceptions personnalisées
   - Utiliser `@ResponseStatus` pour les codes HTTP

3. **Validation**
   - Utiliser `@Valid` et les annotations Jakarta Validation
   - Exemple : `@NotNull`, `@Email`, `@Size`

4. **Sécurité**
   - Ne jamais stocker les mots de passe en clair
   - Utiliser Spring Security + BCrypt
   - Implémenter JWT pour l'authentification

5. **Logs**
   - Utiliser SLF4J avec `@Slf4j`
   - Loguer les actions importantes

### Frontend (Angular)

1. **Architecture modulaire**
   - Organiser par fonctionnalités (feature modules)
   - Séparer components, services, models

2. **Reactive Programming**
   - Utiliser RxJS et les Observables
   - Gérer les erreurs avec `catchError`
   - Nettoyer les subscriptions avec `takeUntil`

3. **Formulaires**
   - Utiliser Reactive Forms pour les validations complexes
   - Afficher des messages d'erreur clairs

4. **Performance**
   - Utiliser `OnPush` change detection
   - Lazy loading des modules
   - TrackBy dans les `*ngFor`

5. **Styling**
   - Utiliser TailwindCSS ou frameworks modernes
   - Composants réutilisables

### Sécurité générale

1. **CORS**
   - Configurer correctement les origines autorisées
   - Ne pas utiliser `*` en production

2. **Variables d'environnement**
   - Ne jamais commiter les secrets
   - Utiliser `.env` ou `application-{profile}.properties`

3. **HTTPS**
   - Utiliser SSL/TLS en production
   - Rediriger HTTP vers HTTPS

---

## 📚 Ressources complémentaires

### Documentation officielle

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Angular Documentation](https://angular.dev)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [RxJS Documentation](https://rxjs.dev)

### Tutoriels recommandés

- Spring Boot REST API avec JPA
- Angular Reactive Forms
- Docker pour développeurs
- Architecture Hexagonale

---

## 🎯 Récapitulatif

Vous savez maintenant :

✅ Créer un backend REST avec Spring Boot  
✅ Configurer JPA et Hibernate  
✅ Créer des entités, repositories, services et controllers  
✅ Gérer CORS pour communiquer avec Angular  
✅ Créer un frontend Angular moderne  
✅ Implémenter des services HTTP  
✅ Créer des composants CRUD complets  
✅ Orchestrer avec Docker Compose  

**Cette architecture est réutilisable pour n'importe quel projet fullstack Java/Angular !**

---

**Auteur** : Pascal BRIFFARD (@Papoel)  
**Version** : 1.0  
**Dernière mise à jour** : 26 octobre 2025
