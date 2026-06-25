import { Routes } from '@angular/router';

export const DEPARTMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/departments-page/departments-page').then((m) => m.DepartmentsPage),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/department-create-page/department-create-page').then(
        (m) => m.DepartmentCreatePage,
      ),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./pages/department-edit-page/department-edit-page').then(
        (m) => m.DepartmentEditPage,
      ),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/department-details-page/department-details-page').then(
        (m) => m.DepartmentDetailsPage,
      ),
  },
];
