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

      <app-employee-filters (filtersChanged)="applyFilters($event)" />

      <app-employee-list
        [employees]="employeesState.employees()"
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
      gap: 1.25rem;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .eyebrow,
    .description {
      color: #667085;
    }

    .eyebrow {
      margin: 0 0 0.35rem;
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    h1,
    p {
      margin: 0;
    }

    h1 {
      color: #101828;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1;
    }

    .description {
      margin-top: 0.65rem;
      max-width: 640px;
      line-height: 1.6;
    }

    .primary-action {
      min-height: 38px;
      border: 1px solid #101828;
      border-radius: 8px;
      padding: 0 0.9rem;
      background: #101828;
      color: #ffffff;
      font: inherit;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.85rem;
    }

    .stat-card {
      display: grid;
      gap: 0.5rem;
      border: 1px solid #e4e7ec;
      border-radius: 12px;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.92);
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    }

    .stat-card span {
      color: #667085;
      font-size: 0.82rem;
      font-weight: 650;
    }

    .stat-card strong {
      color: #101828;
      font-size: 1.7rem;
      line-height: 1;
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
