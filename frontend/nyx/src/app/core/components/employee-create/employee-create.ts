import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';
import { ToastService, Toast } from '../../services/toast.service';
import { Observable } from 'rxjs';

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
  toasts$: Observable<Toast[]>;

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private toastService: ToastService
  ) {
    this.toasts$ = this.toastService.getToasts();
  }

  checkPasswordMatch(): void {
    this.passwordsMatch = this.password === this.confirmPassword && this.password.length > 0;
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

  getEmailInputClass(): string {
    if (this.email.length === 0) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors outline-none';
    }
    if (this.isEmailValid()) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-green-500 rounded-lg focus:ring-2 focus:ring-green-500 transition-colors outline-none';
    }
    return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-red-500 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors outline-none';
  }

  getPasswordInputClass(): string {
    if (!this.confirmPassword) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors outline-none';
    }
    if (this.passwordsMatch) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-green-500 rounded-lg focus:ring-2 focus:ring-green-500 transition-colors outline-none';
    }
    return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-red-500 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors outline-none';
  }

  onSubmit(): void {
    // Double vérification des validations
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
        console.log('✅ Employé créé avec succès:', employee);
        this.toastService.showSuccess(`Employé ${employee.firstname} ${employee.lastname} créé avec succès!`);
        // Redirection après 1.5 secondes pour laisser voir le toast
        setTimeout(() => {
          this.router.navigate(['/employees']);
        }, 1500);
      },
      error: (error) => {
        console.error('❌ Erreur lors de la création de l\'employé:', error);
        const errorMessage = error.error?.message || 'Une erreur est survenue lors de la création de l\'employé.';
        this.toastService.showDanger(errorMessage);
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/employees']);
  }

  dismissToast(id: number): void {
    this.toastService.dismissToast(id);
  }
}
