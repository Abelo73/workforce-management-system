import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (m) => m.PagePlaceholder,
      ),
    data: {
      title: 'Dashboard',
      description: 'The executive overview for workforce metrics, activity, and operational alerts.',
    },
  },
];
