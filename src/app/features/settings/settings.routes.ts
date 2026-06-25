import { Routes } from '@angular/router';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (m) => m.PagePlaceholder,
      ),
    data: {
      title: 'Settings',
      description: 'Organization-level configuration and app preferences.',
    },
  },
];
