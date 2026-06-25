import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (m) => m.PagePlaceholder,
      ),
    data: {
      title: 'Tasks',
      description: 'Work tracking connected to employees and projects.',
    },
  },
];
