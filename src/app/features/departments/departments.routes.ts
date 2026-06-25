import { Routes } from '@angular/router';

export const DEPARTMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (m) => m.PagePlaceholder,
      ),
    data: {
      title: 'Departments',
      description: 'Department structure, managers, and employee assignments.',
    },
  },
];
