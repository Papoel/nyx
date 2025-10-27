import { provideRouter, Routes } from '@angular/router';
import { EmployeeList } from './core/components/employee-list/employee-list';
import { EmployeeCreate } from './core/components/employee-create/employee-create';
import { EmployeeUpdate } from './core/components/employee-update/employee-update';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app';

export const routes: Routes = [
	{ path: '', redirectTo: 'employees', pathMatch: 'full' },
	{ path: 'employees', component: EmployeeList },
	{ path: 'employees/create', component: EmployeeCreate },
	{ path: 'employees/edit/:id', component: EmployeeUpdate },
];

export const AppRoutes = provideRouter(routes);

bootstrapApplication(App, {
	providers: [AppRoutes]
});
