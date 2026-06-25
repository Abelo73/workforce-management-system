import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Department } from '../../../departments/models/department.model';
import { EmployeeFormValue } from '../../interfaces/employee-form.interface';
import { Employee, EmployeeStatus, EmploymentType } from '../../models/employee.model';

type EmployeeFormControls = {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  jobTitle: FormControl<string>;
  status: FormControl<EmployeeStatus>;
  employmentType: FormControl<EmploymentType>;
  location: FormControl<string>;
  departmentId: FormControl<string>;
};

@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="employeeForm" (ngSubmit)="submitForm()">
      <div class="form-grid">
        <label><span>First name</span><input type="text" formControlName="firstName" /></label>
        <label><span>Last name</span><input type="text" formControlName="lastName" /></label>
        <label><span>Email</span><input type="email" formControlName="email" /></label>
        <label><span>Phone</span><input type="tel" formControlName="phone" /></label>
        <label><span>Job title</span><input type="text" formControlName="jobTitle" /></label>
        <label><span>Location</span><input type="text" formControlName="location" /></label>
        <label>
          <span>Department</span>
          <select formControlName="departmentId">
            @for (department of departments(); track department.id) {
              <option [value]="department.id">{{ department.name }}</option>
            }
          </select>
        </label>
        <label>
          <span>Status</span>
          <select formControlName="status">
            <option value="active">Active</option>
            <option value="on_leave">On leave</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label>
          <span>Employment type</span>
          <select formControlName="employmentType">
            <option value="full_time">Full time</option>
            <option value="contractor">Contractor</option>
          </select>
        </label>
      </div>

      @if (employeeForm.invalid && employeeForm.touched) {
        <p class="validation-message">Please complete all required fields with valid values.</p>
      }

      <footer class="form-actions">
        <button type="button" class="button button--secondary" (click)="cancelled.emit()">Cancel</button>
        <button type="submit" class="button button--primary" [disabled]="employeeForm.invalid || saving()">
          {{ saving() ? 'Saving...' : submitLabel() }}
        </button>
      </footer>
    </form>
  `,
  styles: [`
    .form { display: grid; gap: 1rem; }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    label { display: grid; gap: .4rem; }
    label span { color: #344054; font-size: .78rem; font-weight: 750; }
    input, select { width: 100%; min-height: 40px; border: 1px solid #d0d5dd; border-radius: 8px; padding: 0 .75rem; background: #fff; color: #101828; font: inherit; outline: none; }
    input:focus, select:focus { border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20,184,166,.12); }
    .button { min-height: 38px; border-radius: 8px; padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 750; cursor: pointer; }
    .button:disabled { cursor: not-allowed; opacity: .55; }
    .button--primary { border: 1px solid #101828; background: #101828; color: #fff; }
    .button--secondary { border: 1px solid #d0d5dd; background: #fff; color: #344054; }
    .form-actions { display: flex; justify-content: flex-end; gap: .75rem; border-top: 1px solid #e4e7ec; padding-top: 1rem; }
    .validation-message { margin: 0; color: #b42318; font-size: .9rem; }
    @media (max-width: 760px) { .form-actions { align-items: stretch; flex-direction: column; } .form-grid { grid-template-columns: 1fr; } }
  `],
})
export class EmployeeForm {
  readonly employee = input<Employee | null>(null);
  readonly departments = input<Department[]>([]);
  readonly saving = input(false);
  readonly submitLabel = input('Save employee');

  readonly formSubmitted = output<EmployeeFormValue>();
  readonly cancelled = output<void>();

  protected readonly employeeForm = new FormGroup<EmployeeFormControls>({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    jobTitle: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    status: new FormControl<EmployeeStatus>('active', { nonNullable: true, validators: [Validators.required] }),
    employmentType: new FormControl<EmploymentType>('full_time', { nonNullable: true, validators: [Validators.required] }),
    location: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    departmentId: new FormControl('dep-001', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      const employee = this.employee();

      if (employee) {
        this.employeeForm.patchValue({
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          phone: employee.phone,
          jobTitle: employee.jobTitle,
          status: employee.status,
          employmentType: employee.employmentType,
          location: employee.location,
          departmentId: employee.departmentId,
        });
      }
    });
  }

  protected submitForm(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.formSubmitted.emit(this.employeeForm.getRawValue());
  }
}
