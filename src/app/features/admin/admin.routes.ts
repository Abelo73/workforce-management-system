import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (m) => m.PagePlaceholder,
      ),
    data: {
      title: 'Admin',
      description: 'Administrative controls, permissions, and system governance.',
    },
  },
];
