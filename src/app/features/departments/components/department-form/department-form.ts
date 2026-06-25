import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Employee } from '../../../employees/models/employee.model';
import { DepartmentFormValue } from '../../interfaces/department-form.interface';
import { Department, DepartmentStatus } from '../../models/department.model';

type DepartmentFormControls = {
  name: FormControl<string>;
  code: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  status: FormControl<DepartmentStatus>;
  managerEmployeeId: FormControl<string>;
  budgetAnnual: FormControl<number>;
  headcountTarget: FormControl<number>;
  city: FormControl<string>;
  state: FormControl<string>;
};

@Component({
  selector: 'app-department-form',
  imports: [ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="departmentForm" (ngSubmit)="submitForm()">
      <div class="form-grid">
        <label><span>Name</span><input type="text" formControlName="name" /></label>
        <label><span>Code</span><input type="text" formControlName="code" /></label>
        <label><span>Email</span><input type="email" formControlName="email" /></label>
        <label><span>Phone</span><input type="tel" formControlName="phone" /></label>
        <label>
          <span>Status</span>
          <select formControlName="status">
            <option value="active">Active</option>
            <option value="restructuring">Restructuring</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label>
          <span>Manager</span>
          <select formControlName="managerEmployeeId">
            <option value="">No manager assigned</option>
            @for (employee of employees(); track employee.id) {
              <option [value]="employee.id">{{ employee.name }}</option>
            }
          </select>
        </label>
        <label><span>Annual budget</span><input type="number" formControlName="budgetAnnual" /></label>
        <label><span>Headcount target</span><input type="number" formControlName="headcountTarget" /></label>
        <label><span>City</span><input type="text" formControlName="city" /></label>
        <label><span>State</span><input type="text" formControlName="state" /></label>
      </div>

      @if (departmentForm.invalid && departmentForm.touched) {
        <p class="validation-message">Please complete all required fields with valid values.</p>
      }

      <footer class="form-actions">
        <button type="button" class="button button--secondary" (click)="cancelled.emit()">Cancel</button>
        <button type="submit" class="button button--primary" [disabled]="departmentForm.invalid || saving()">
          {{ saving() ? 'Saving...' : submitLabel() }}
        </button>
      </footer>
    </form>
  `,
  styles: [`
    .form { display: grid; gap: 1rem; }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    label { display: grid; gap: .4rem; }
    label span { color: var(--wf-muted); font-size: var(--wf-meta-size); font-weight: 800; }
    input, select { width: 100%; min-height: 40px; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-control); padding: 0 .75rem; background: var(--wf-canvas); color: var(--wf-ink); font: inherit; outline: none; }
    input:focus, select:focus { border-color: var(--wf-moss); box-shadow: 0 0 0 3px var(--wf-focus); }
    .button { min-height: 38px; border-radius: var(--wf-radius-control); padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 800; cursor: pointer; }
    .button:disabled { cursor: not-allowed; opacity: .55; }
    .button--primary { border: 1px solid var(--wf-moss); background: var(--wf-moss); color: var(--wf-canvas); }
    .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); }
    .form-actions { display: flex; justify-content: flex-end; gap: .75rem; border-top: 1px solid var(--wf-line); padding-top: 1rem; }
    .validation-message { margin: 0; color: var(--wf-clay); font-size: .9rem; }
    @media (max-width: 760px) { .form-actions { align-items: stretch; flex-direction: column; } .form-grid { grid-template-columns: 1fr; } }
  `],
})
export class DepartmentForm {
  readonly department = input<Department | null>(null);
  readonly employees = input<Employee[]>([]);
  readonly saving = input(false);
  readonly submitLabel = input('Save department');

  readonly formSubmitted = output<DepartmentFormValue>();
  readonly cancelled = output<void>();

  protected readonly departmentForm = new FormGroup<DepartmentFormControls>({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    code: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    status: new FormControl<DepartmentStatus>('active', { nonNullable: true, validators: [Validators.required] }),
    managerEmployeeId: new FormControl('', { nonNullable: true }),
    budgetAnnual: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
    headcountTarget: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    state: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      const department = this.department();

      if (department) {
        this.departmentForm.patchValue({
          name: department.name,
          code: department.code,
          email: department.email,
          phone: department.phone,
          status: department.status,
          managerEmployeeId: department.managerEmployeeId ?? '',
          budgetAnnual: department.budgetAnnual,
          headcountTarget: department.headcountTarget,
          city: department.address.city,
          state: department.address.state,
        });
      }
    });
  }

  protected submitForm(): void {
    if (this.departmentForm.invalid) {
      this.departmentForm.markAllAsTouched();
      return;
    }

    this.formSubmitted.emit(this.departmentForm.getRawValue());
  }
}
