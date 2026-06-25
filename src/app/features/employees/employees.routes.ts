import { Routes } from '@angular/router';

export const EMPLOYEES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/employees-page/employees-page').then((m) => m.EmployeesPage),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/employee-create-page/employee-create-page').then((m) => m.EmployeeCreatePage),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/employee-edit-page/employee-edit-page').then((m) => m.EmployeeEditPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/employee-details-page/employee-details-page').then(
        (m) => m.EmployeeDetailsPage,
      ),
  },
];
