import { Component, OnInit } from '@angular/core';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import {Router, RouterLink, RouterModule} from '@angular/router';
import {CommonModule} from '@angular/common';
import {HttpClient, HttpClientModule} from '@angular/common/http';
import { ToastService, Toast } from '../../services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule, RouterModule, HttpClientModule],
  providers: [EmployeeService],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {

	employees: Employee[] = [];
	toasts$: Observable<Toast[]>;

	constructor(
		private employeeService: EmployeeService,
		private router: Router,
		private toastService: ToastService
	) {
		this.toasts$ = this.toastService.getToasts();
	}

	ngOnInit(): void {
        this.getEmployees();
    }

	getEmployees(): void {
		this.employeeService.getEmployees().subscribe({
			next: (data: Employee[]) => {
				this.employees = data; // Store the fetched employees
				console.log('✅ Employees loaded successfully:', this.employees);
			},
			error: (error) => {
				console.error('❌ Error fetching employees:', error);
			}
		});
	}

	editEmployee(id: any): void {
		this.router.navigate([`/employees/edit/${id}`]); // Naviguer vers le composant de mise à jour
	}

	deleteEmployee(id: any): void {
		// Trouver l'employé avant suppression pour afficher son nom
		const employee = this.employees.find(emp => emp.id === id);
		const employeeName = employee ? `${employee.firstname} ${employee.lastname}` : 'L\'employé';

		this.employeeService.deleteEmployee(id).subscribe({
			next: () => {
				console.log('✅ Employé supprimé avec succès');
				this.toastService.showSuccess(`${employeeName} a été supprimé avec succès!`);
				this.getEmployees(); // Rafraîchit la liste des employés après suppression
			},
			error: (error) => {
				console.error('❌ Erreur lors de la suppression de l\'employé:', error);
				const errorMessage = error.error?.message || 'Une erreur est survenue lors de la suppression de l\'employé.';
				this.toastService.showDanger(errorMessage);
			}
		});
	}

	dismissToast(id: number): void {
		this.toastService.dismissToast(id);
	}
}
