import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { DepartmentForm } from '../../components/department-form/department-form';
import { DepartmentFormValue } from '../../interfaces/department-form.interface';
import { Department } from '../../models/department.model';
import { DepartmentsStateService } from '../../services/departments-state.service';

@Component({
  selector: 'app-department-create-page',
  imports: [RouterLink, DepartmentForm],
  template: `
    <section class="form-page">
      <header class="page-header"><div><p class="eyebrow">Organization design</p><h1>Add department</h1></div><button type="button" class="button button--secondary" routerLink="/departments">Back to list</button></header>
      <section class="panel form-panel">
        @if (departmentsState.error()) { <div class="form-error">{{ departmentsState.error() }}</div> }
        <app-department-form [employees]="departmentsState.employees()" [saving]="departmentsState.saving()" submitLabel="Create department" (formSubmitted)="createDepartment($event)" (cancelled)="openList()" />
      </section>
    </section>
  `,
  styles: [`
    .form-page { display: grid; gap: 1rem; } .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; } .eyebrow { margin: 0 0 .35rem; color: var(--wf-muted); font-size: .78rem; font-weight: 800; text-transform: uppercase; } h1 { margin: 0; color: var(--wf-ink); font-family: var(--wf-font-display); font-size: var(--wf-title-size); line-height: var(--wf-title-line); } .panel { border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); } .form-panel { display: grid; gap: 1rem; padding: 1rem; } .button { min-height: 38px; border-radius: var(--wf-radius-control); padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 800; cursor: pointer; } .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); } .form-error { border: 1px solid color-mix(in srgb, var(--wf-clay) 30%, white); border-radius: 8px; padding: .75rem; background: var(--wf-clay-50); color: var(--wf-clay); } @media (max-width: 760px) { .page-header { align-items: stretch; flex-direction: column; } }
  `],
})
export class DepartmentCreatePage implements OnInit {
  protected readonly departmentsState = inject(DepartmentsStateService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.departmentsState.loadEmployees();
  }

  protected createDepartment(formValue: DepartmentFormValue): void {
    const department = this.buildDepartment(formValue);
    this.departmentsState.createDepartment(department).subscribe({
      next: (createdDepartment) => this.router.navigate(['/departments', createdDepartment.id]),
    });
  }

  protected openList(): void {
    this.router.navigate(['/departments']);
  }

  private buildDepartment(formValue: DepartmentFormValue): Department {
    const timestamp = Date.now();
    const now = new Date().toISOString();
    const id = 'dep-' + timestamp;

    return {
      id,
      name: formValue.name,
      code: formValue.code.toUpperCase(),
      email: formValue.email,
      phone: formValue.phone,
      status: formValue.status,
      managerEmployeeId: formValue.managerEmployeeId || null,
      budgetAnnual: formValue.budgetAnnual,
      headcountTarget: formValue.headcountTarget,
      address: { line1: 'Address pending', line2: null, city: formValue.city, state: formValue.state, postalCode: '00000', country: 'United States' },
      profileImageUrl: 'https://api.dicebear.com/8.x/initials/svg?seed=' + encodeURIComponent(formValue.name) + '&backgroundType=gradientLinear',
      createdAt: now,
      updatedAt: now,
      metadata: { source: 'angular-ui', environment: 'development', createdBy: 'usr-001', updatedBy: 'usr-001', version: 1, tags: ['enterprise', 'created-from-ui'] },
    };
  }
}
