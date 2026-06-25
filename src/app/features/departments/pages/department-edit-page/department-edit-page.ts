import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { DepartmentForm } from '../../components/department-form/department-form';
import { DepartmentFormValue } from '../../interfaces/department-form.interface';
import { DepartmentsStateService } from '../../services/departments-state.service';

@Component({
  selector: 'app-department-edit-page',
  imports: [RouterLink, DepartmentForm],
  template: `
    <section class="form-page">
      <header class="page-header"><div><p class="eyebrow">Organization design</p><h1>Edit department</h1></div><button type="button" class="button button--secondary" routerLink="/departments">Back to list</button></header>
      @if (departmentsState.loading()) { <div class="panel state-message">Loading department...</div> }
      @else if (departmentsState.selectedDepartment(); as department) {
        <section class="panel form-panel">
          @if (departmentsState.error()) { <div class="form-error">{{ departmentsState.error() }}</div> }
          <app-department-form [department]="department" [employees]="departmentsState.employees()" [saving]="departmentsState.saving()" submitLabel="Save changes" (formSubmitted)="saveDepartment(department.id, $event)" (cancelled)="openDetails(department.id)" />
        </section>
      } @else if (departmentsState.error()) { <div class="panel state-message state-message--error">{{ departmentsState.error() }}</div> }
    </section>
  `,
  styles: [`
    .form-page { display: grid; gap: 1rem; } .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; } .eyebrow { margin: 0 0 .35rem; color: var(--wf-muted); font-size: .78rem; font-weight: 800; text-transform: uppercase; } h1 { margin: 0; color: var(--wf-ink); font-family: var(--wf-font-display); font-size: var(--wf-title-size); line-height: var(--wf-title-line); } .panel { border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); } .form-panel { display: grid; gap: 1rem; padding: 1rem; } .button { min-height: 38px; border-radius: var(--wf-radius-control); padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 800; cursor: pointer; } .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); } .state-message { padding: 2rem; color: var(--wf-muted); text-align: center; } .state-message--error, .form-error { color: var(--wf-clay); } .form-error { border: 1px solid color-mix(in srgb, var(--wf-clay) 30%, white); border-radius: 8px; padding: .75rem; background: var(--wf-clay-50); } @media (max-width: 760px) { .page-header { align-items: stretch; flex-direction: column; } }
  `],
})
export class DepartmentEditPage implements OnInit {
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

  protected saveDepartment(departmentId: string, formValue: DepartmentFormValue): void {
    this.departmentsState.updateDepartment(departmentId, {
      name: formValue.name,
      code: formValue.code.toUpperCase(),
      email: formValue.email,
      phone: formValue.phone,
      status: formValue.status,
      managerEmployeeId: formValue.managerEmployeeId || null,
      budgetAnnual: formValue.budgetAnnual,
      headcountTarget: formValue.headcountTarget,
      address: { line1: 'Address pending', line2: null, city: formValue.city, state: formValue.state, postalCode: '00000', country: 'United States' },
    }).subscribe({ next: () => this.router.navigate(['/departments', departmentId]) });
  }

  protected openDetails(departmentId: string): void {
    this.router.navigate(['/departments', departmentId]);
  }
}
