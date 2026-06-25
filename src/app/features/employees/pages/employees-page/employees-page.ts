import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { EmployeeFilters } from '../../components/employee-filters/employee-filters';
import { EmployeeList } from '../../components/employee-list/employee-list';
import { EmployeeQuery } from '../../interfaces/employee-query.interface';
import { Employee } from '../../models/employee.model';
import { EmployeesStateService } from '../../services/employees-state.service';

@Component({
  selector: 'app-employees-page',
  imports: [EmployeeFilters, EmployeeList],
  template: `
    <section class="employees-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">People operations</p>
          <h1>Employees</h1>
          <p class="description">
            Manage workforce profiles, departments, employment status, and HR records.
          </p>
        </div>

        <button type="button" class="primary-action" (click)="createEmployee()">Add employee</button>
      </header>

      <div class="stats-grid" aria-label="Employee summary">
        <article class="stat-card">
          <span>Total employees</span>
          <strong>{{ employeesState.totalEmployees() }}</strong>
        </article>
        <article class="stat-card">
          <span>Active</span>
          <strong>{{ employeesState.activeEmployees() }}</strong>
        </article>
        <article class="stat-card">
          <span>On leave</span>
          <strong>{{ employeesState.onLeaveEmployees() }}</strong>
        </article>
        <article class="stat-card">
          <span>Inactive</span>
          <strong>{{ employeesState.inactiveEmployees() }}</strong>
        </article>
      </div>

      <app-employee-filters
        [departments]="employeesState.departments()"
        (filtersChanged)="applyFilters($event)"
      />

      <app-employee-list
        [employees]="employeesState.employees()"
        [departments]="employeesState.departments()"
        [loading]="employeesState.loading()"
        [error]="employeesState.error()"
        [page]="page()"
        [pageSize]="pageSize"
        (pageChanged)="page.set($event)"
        (refreshRequested)="refreshEmployees()"
        (viewRequested)="viewEmployee($event)"
        (editRequested)="editEmployee($event)"
        (deactivateRequested)="deactivateEmployee($event)"
      />
    </section>
  `,
  styles: [`
    .employees-page {
      display: grid;
      gap: 1rem;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .eyebrow,
    .description {
      color: var(--wf-muted);
    }

    .eyebrow {
      margin: 0 0 0.35rem;
      font-size: var(--wf-section-size);
      font-weight: 800;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    h1,
    p {
      margin: 0;
    }

    h1 {
      color: var(--wf-ink);
      font-family: var(--wf-font-display);
      font-size: var(--wf-title-size);
      font-weight: 700;
      line-height: var(--wf-title-line);
    }

    .description {
      margin-top: 0.55rem;
      max-width: 640px;
      font-size: var(--wf-body-size);
      line-height: 1.55;
    }

    .primary-action {
      min-height: 38px;
      border: 1px solid var(--wf-ink);
      border-radius: var(--wf-radius-control);
      padding: 0 0.95rem;
      background: var(--wf-ink);
      color: var(--wf-canvas);
      font: inherit;
      font-size: 0.9rem;
      font-weight: 800;
      cursor: pointer;
    }

    .primary-action:hover {
      background: color-mix(in srgb, var(--wf-ink) 88%, var(--wf-moss));
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.75rem;
    }

    .stat-card {
      display: grid;
      gap: 0.55rem;
      min-height: 96px;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-panel);
      padding: 0.95rem;
      background: var(--wf-canvas);
      box-shadow: var(--wf-shadow-soft);
    }

    .stat-card span {
      color: var(--wf-muted);
      font-size: var(--wf-meta-size);
      font-weight: 800;
    }

    .stat-card strong {
      color: var(--wf-ink);
      font-size: 1.75rem;
      font-weight: 800;
      line-height: 1;
    }

    .stat-card:nth-child(2) {
      box-shadow: inset 3px 0 0 var(--wf-moss), var(--wf-shadow-soft);
    }

    .stat-card:nth-child(3) {
      box-shadow: inset 3px 0 0 #c18a36, var(--wf-shadow-soft);
    }

    .stat-card:nth-child(4) {
      box-shadow: inset 3px 0 0 var(--wf-clay), var(--wf-shadow-soft);
    }

    @media (max-width: 900px) {
      .page-header {
        flex-direction: column;
        align-items: stretch;
      }

      .stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 560px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class EmployeesPage implements OnInit {
  protected readonly employeesState = inject(EmployeesStateService);
  private readonly router = inject(Router);
  protected readonly page = signal(1);
  protected readonly pageSize = 5;

  ngOnInit(): void {
    this.employeesState.loadDepartments();
    this.employeesState.loadEmployees();
  }

  protected applyFilters(query: EmployeeQuery): void {
    this.page.set(1);
    this.employeesState.loadEmployees(query);
  }

  protected refreshEmployees(): void {
    this.employeesState.loadEmployees(this.employeesState.query());
  }

  protected viewEmployee(employee: Employee): void {
    this.router.navigate(['/employees', employee.id]);
  }

  protected editEmployee(employee: Employee): void {
    this.router.navigate(['/employees', employee.id, 'edit']);
  }

  protected createEmployee(): void {
    this.router.navigate(['/employees', 'new']);
  }

  protected deactivateEmployee(employee: Employee): void {
    this.employeesState.deactivateEmployee(employee).subscribe();
  }
}
