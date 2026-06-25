import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { DepartmentFilters } from '../../components/department-filters/department-filters';
import { DepartmentList } from '../../components/department-list/department-list';
import { DepartmentQuery } from '../../interfaces/department-query.interface';
import { Department } from '../../models/department.model';
import { DepartmentsStateService } from '../../services/departments-state.service';

@Component({
  selector: 'app-departments-page',
  imports: [DepartmentFilters, DepartmentList],
  template: `
    <section class="departments-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Organization design</p>
          <h1>Departments</h1>
          <p class="description">Manage department structure, leadership, budgets, and workforce targets.</p>
        </div>
        <button type="button" class="primary-action" (click)="createDepartment()">Add department</button>
      </header>

      <div class="stats-grid" aria-label="Department summary">
        <article class="stat-card"><span>Total departments</span><strong>{{ departmentsState.totalDepartments() }}</strong></article>
        <article class="stat-card"><span>Active</span><strong>{{ departmentsState.activeDepartments() }}</strong></article>
        <article class="stat-card"><span>Restructuring</span><strong>{{ departmentsState.restructuringDepartments() }}</strong></article>
        <article class="stat-card"><span>Inactive</span><strong>{{ departmentsState.inactiveDepartments() }}</strong></article>
      </div>

      <app-department-filters (filtersChanged)="applyFilters($event)" />

      <app-department-list
        [departments]="departmentsState.departments()"
        [employees]="departmentsState.employees()"
        [loading]="departmentsState.loading()"
        [error]="departmentsState.error()"
        [page]="page()"
        [pageSize]="pageSize"
        (pageChanged)="page.set($event)"
        (refreshRequested)="refreshDepartments()"
        (viewRequested)="viewDepartment($event)"
        (editRequested)="editDepartment($event)"
        (deactivateRequested)="deactivateDepartment($event)"
      />
    </section>
  `,
  styles: [`
    .departments-page { display: grid; gap: 1rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .eyebrow, .description { color: var(--wf-muted); }
    .eyebrow { margin: 0 0 0.35rem; font-size: var(--wf-section-size); font-weight: 800; text-transform: uppercase; }
    h1, p { margin: 0; }
    h1 { color: var(--wf-ink); font-family: var(--wf-font-display); font-size: var(--wf-title-size); font-weight: 700; line-height: var(--wf-title-line); }
    .description { margin-top: 0.55rem; max-width: 640px; font-size: var(--wf-body-size); line-height: 1.55; }
    .primary-action { min-height: 38px; border: 1px solid var(--wf-ink); border-radius: var(--wf-radius-control); padding: 0 0.95rem; background: var(--wf-ink); color: var(--wf-canvas); font: inherit; font-size: 0.9rem; font-weight: 800; cursor: pointer; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; }
    .stat-card { display: grid; gap: 0.55rem; min-height: 96px; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); padding: 0.95rem; background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); }
    .stat-card span { color: var(--wf-muted); font-size: var(--wf-meta-size); font-weight: 800; }
    .stat-card strong { color: var(--wf-ink); font-size: 1.75rem; font-weight: 800; line-height: 1; }
    .stat-card:nth-child(2) { box-shadow: inset 3px 0 0 var(--wf-moss), var(--wf-shadow-soft); }
    .stat-card:nth-child(3) { box-shadow: inset 3px 0 0 #b7791f, var(--wf-shadow-soft); }
    .stat-card:nth-child(4) { box-shadow: inset 3px 0 0 var(--wf-clay), var(--wf-shadow-soft); }
    @media (max-width: 900px) { .page-header { flex-direction: column; align-items: stretch; } .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) { .stats-grid { grid-template-columns: 1fr; } }
  `],
})
export class DepartmentsPage implements OnInit {
  protected readonly departmentsState = inject(DepartmentsStateService);
  private readonly router = inject(Router);
  protected readonly page = signal(1);
  protected readonly pageSize = 5;

  ngOnInit(): void {
    this.departmentsState.loadEmployees();
    this.departmentsState.loadDepartments();
  }

  protected applyFilters(query: DepartmentQuery): void {
    this.page.set(1);
    this.departmentsState.loadDepartments(query);
  }

  protected refreshDepartments(): void {
    this.departmentsState.loadDepartments(this.departmentsState.query());
  }

  protected createDepartment(): void {
    this.router.navigate(['/departments', 'new']);
  }

  protected viewDepartment(department: Department): void {
    this.router.navigate(['/departments', department.id]);
  }

  protected editDepartment(department: Department): void {
    this.router.navigate(['/departments', department.id, 'edit']);
  }

  protected deactivateDepartment(department: Department): void {
    this.departmentsState.deactivateDepartment(department).subscribe();
  }
}
