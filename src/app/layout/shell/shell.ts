import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';

type NavItem = {
  label: string;
  icon: string;
  route: string;
};

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Employees', icon: 'badge', route: '/employees' },
    { label: 'Departments', icon: 'apartment', route: '/departments' },
    { label: 'Projects', icon: 'work', route: '/projects' },
    { label: 'Tasks', icon: 'task_alt', route: '/tasks' },
    { label: 'Attendance', icon: 'schedule', route: '/attendance' },
    { label: 'Leave', icon: 'event_available', route: '/leave' },
    { label: 'Reports', icon: 'analytics', route: '/reports' },
    { label: 'Profile', icon: 'account_circle', route: '/profile' },
    { label: 'Settings', icon: 'settings', route: '/settings' },
    { label: 'Admin', icon: 'admin_panel_settings', route: '/admin' },
  ];
}
