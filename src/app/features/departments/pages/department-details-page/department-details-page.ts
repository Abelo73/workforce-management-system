import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { DepartmentStatusBadge } from '../../components/department-status-badge/department-status-badge';
import { DepartmentsStateService } from '../../services/departments-state.service';

@Component({
  selector: 'app-department-details-page',
  imports: [CurrencyPipe, DatePipe, RouterLink, DepartmentStatusBadge],
  template: `
    <section class="details-page">
      <header class="page-header">
        <button type="button" class="button button--secondary" routerLink="/departments">Back</button>
        @if (departmentsState.selectedDepartment(); as department) {
          <button type="button" class="button button--primary" (click)="editDepartment(department.id)">Edit department</button>
        }
      </header>

      @if (departmentsState.loading()) {
        <div class="panel state-message">Loading department...</div>
      } @else if (departmentsState.error()) {
        <div class="panel state-message state-message--error">{{ departmentsState.error() }}</div>
      } @else if (departmentsState.selectedDepartment(); as department) {
        <article class="profile-panel">
          <div class="profile-hero">
            <span class="department-mark">{{ department.code.slice(0, 2) }}</span>
            <div>
              <p class="eyebrow">{{ department.code }}</p>
              <h1>{{ department.name }}</h1>
              <p>{{ department.email }} · {{ department.address.city }}, {{ department.address.state }}</p>
              <app-department-status-badge [status]="department.status" />
            </div>
          </div>

          <div class="info-grid">
            <section class="panel"><h2>Leadership</h2><dl><div><dt>Manager</dt><dd>{{ departmentsState.managerName(department.managerEmployeeId) }}</dd></div><div><dt>Phone</dt><dd>{{ department.phone }}</dd></div></dl></section>
            <section class="panel"><h2>Planning</h2><dl><div><dt>Headcount target</dt><dd>{{ department.headcountTarget }}</dd></div><div><dt>Annual budget</dt><dd>{{ department.budgetAnnual | currency: 'USD' : 'symbol' : '1.0-0' }}</dd></div></dl></section>
            <section class="panel"><h2>Location</h2><dl><div><dt>Address</dt><dd>{{ department.address.line1 }}, {{ department.address.city }}, {{ department.address.state }}</dd></div></dl></section>
            <section class="panel"><h2>Metadata</h2><dl><div><dt>Created</dt><dd>{{ department.createdAt | date: 'medium' }}</dd></div><div><dt>Updated</dt><dd>{{ department.updatedAt | date: 'medium' }}</dd></div></dl></section>
          </div>
        </article>
      }
    </section>
  `,
  styles: [`
    .details-page { display: grid; gap: 1rem; }
    .page-header { display: flex; justify-content: space-between; gap: 1rem; }
    .button { min-height: 38px; border-radius: var(--wf-radius-control); padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 800; cursor: pointer; }
    .button--primary { border: 1px solid var(--wf-ink); background: var(--wf-ink); color: var(--wf-canvas); }
    .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); }
    .profile-panel, .panel { border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); }
    .profile-panel { display: grid; gap: 1rem; padding: 1rem; }
    .profile-hero { display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid var(--wf-line); padding-bottom: 1rem; }
    .department-mark { display: grid; place-items: center; width: 76px; height: 76px; border: 1px solid var(--wf-line); border-radius: 18px; background: var(--wf-olive-50); color: var(--wf-moss); font-size: 1.35rem; font-weight: 900; }
    .eyebrow, p, dt { color: var(--wf-muted); }
    .eyebrow { margin: 0 0 .35rem; font-size: .78rem; font-weight: 800; text-transform: uppercase; }
    h1, h2, p, dl, dd { margin: 0; }
    h1 { color: var(--wf-ink); font-family: var(--wf-font-display); font-size: var(--wf-title-size); line-height: var(--wf-title-line); }
    h2 { color: var(--wf-ink); font-size: 1rem; }
    .info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .panel { padding: 1rem; }
    dl { display: grid; gap: .85rem; margin-top: 1rem; }
    dl div { display: grid; gap: .2rem; }
    dt { font-size: .78rem; font-weight: 800; }
    dd { color: var(--wf-ink); font-weight: 700; overflow-wrap: anywhere; }
    .state-message { padding: 2rem; color: var(--wf-muted); text-align: center; }
    .state-message--error { color: var(--wf-clay); }
    @media (max-width: 760px) { .profile-hero, .page-header { align-items: stretch; flex-direction: column; } .info-grid { grid-template-columns: 1fr; } }
  `],
})
export class DepartmentDetailsPage implements OnInit {
  protected readonly departmentsState = inject(DepartmentsStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.departmentsState.loadEmployees();
    const departmentId = this.route.snapshot.paramMap.get('id');
    if (departmentId) {
      this.departmentsState.loadDepartmentById(departmentId);
    }
  }

  protected editDepartment(departmentId: string): void {
    this.router.navigate(['/departments', departmentId, 'edit']);
  }
}
