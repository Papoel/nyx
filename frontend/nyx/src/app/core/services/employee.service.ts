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
	 * Récupère la liste des employées.
	 */
	getEmployees(): Observable<Employee[]> {
		return this.httpClient.get<Employee[]>(
			`${environment.apiUrl}/${environment.prefix}/employees`
		);
	}

	/**
	 * Création d'un nouvel employé.
	 */
	createEmployee(employee: Employee): Observable<Employee> {
		return this.httpClient.post<Employee>(
			`${environment.apiUrl}/${environment.prefix}/employees`, employee
		);
	}

	/**
	 * Récupérer un employé par son ID.
	 */
	getEmployee(employeeId: number): Observable<Employee> {
		return this.httpClient.get<Employee>(
			`${environment.apiUrl}/${environment.prefix}/employees/${employeeId}`
		);
	}

	/**
	 * Mise à jour d'un employé.
	 */
	updateEmployee(employee: Employee): Observable<Employee> {
		return this.httpClient.put<Employee>(
			`${environment.apiUrl}/${environment.prefix}/employees/${employee.id}`, employee
		);
	}

	/**
	 * Suppression d'un employé.
	 */
	deleteEmployee(employeeId: number): Observable<any> {
		return this.httpClient.delete(
			`${environment.apiUrl}/${environment.prefix}/employees/${employeeId}`,
			{ responseType: 'text' }
		);
	}
}
