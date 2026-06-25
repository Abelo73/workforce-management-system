import { Component, OnInit, effect, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { EmployeeStatus, EmploymentType } from '../../models/employee.model';
import { EmployeesStateService } from '../../services/employees-state.service';

type EmployeeEditForm = {
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  jobTitle: FormControl<string>;
  status: FormControl<EmployeeStatus>;
  employmentType: FormControl<EmploymentType>;
  location: FormControl<string>;
};

@Component({
  selector: 'app-employee-edit-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="edit-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Employee profile</p>
          <h1>Edit employee</h1>
        </div>
        <button type="button" class="button button--secondary" routerLink="/employees">Back to list</button>
      </header>

      @if (employeeState.loading()) {
        <div class="panel state-message">Loading employee...</div>
      } @else if (employeeState.selectedEmployee(); as employee) {
        <form class="panel form" [formGroup]="employeeForm" (ngSubmit)="saveEmployee(employee.id)">
          @if (employeeState.error()) {
            <div class="form-error">{{ employeeState.error() }}</div>
          }

          <div class="form-grid">
            <label><span>First name</span><input type="text" formControlName="firstName" /></label>
            <label><span>Last name</span><input type="text" formControlName="lastName" /></label>
            <label><span>Email</span><input type="email" formControlName="email" /></label>
            <label><span>Phone</span><input type="tel" formControlName="phone" /></label>
            <label><span>Job title</span><input type="text" formControlName="jobTitle" /></label>
            <label><span>Location</span><input type="text" formControlName="location" /></label>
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
            <button type="button" class="button button--secondary" [routerLink]="['/employees', employee.id]">Cancel</button>
            <button type="submit" class="button button--primary" [disabled]="employeeForm.invalid || employeeState.saving()">
              {{ employeeState.saving() ? 'Saving...' : 'Save changes' }}
            </button>
          </footer>
        </form>
      } @else if (employeeState.error()) {
        <div class="panel state-message state-message--error">{{ employeeState.error() }}</div>
      }
    </section>
  `,
  styles: [`
    .edit-page { display: grid; gap: 1rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .eyebrow { margin: 0 0 .35rem; color: #667085; font-size: .78rem; font-weight: 800; text-transform: uppercase; }
    h1, p { margin: 0; }
    h1 { color: #101828; font-size: clamp(2rem, 4vw, 3rem); line-height: 1; }
    .panel { border: 1px solid #e4e7ec; border-radius: 12px; background: rgba(255,255,255,.94); box-shadow: 0 1px 2px rgba(16,24,40,.04); }
    .form { display: grid; gap: 1rem; padding: 1rem; }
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
    .state-message { padding: 2rem; color: #475467; text-align: center; }
    .state-message--error, .form-error, .validation-message { color: #b42318; }
    .form-error { border: 1px solid #fecaca; border-radius: 8px; padding: .75rem; background: #fef2f2; }
    .validation-message { font-size: .9rem; }
    @media (max-width: 760px) { .page-header, .form-actions { align-items: stretch; flex-direction: column; } .form-grid { grid-template-columns: 1fr; } }
  `],
})
export class EmployeeEditPage implements OnInit {
  protected readonly employeeState = inject(EmployeesStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private employeeId: string | null = null;

  protected readonly employeeForm = new FormGroup<EmployeeEditForm>({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    jobTitle: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    status: new FormControl<EmployeeStatus>('active', { nonNullable: true, validators: [Validators.required] }),
    employmentType: new FormControl<EmploymentType>('full_time', { nonNullable: true, validators: [Validators.required] }),
    location: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      const employee = this.employeeState.selectedEmployee();

      if (employee && employee.id === this.employeeId) {
        this.employeeForm.patchValue({
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          phone: employee.phone,
          jobTitle: employee.jobTitle,
          status: employee.status,
          employmentType: employee.employmentType,
          location: employee.location,
        });
      }
    });
  }

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id');

    if (this.employeeId) {
      this.employeeState.loadEmployeeById(this.employeeId);
    }
  }

  protected saveEmployee(employeeId: string): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const formValue = this.employeeForm.getRawValue();
    const fullName = formValue.firstName + ' ' + formValue.lastName;

    this.employeeState
      .updateEmployee(employeeId, {
        ...formValue,
        name: fullName,
      })
      .subscribe({
        next: () => this.router.navigate(['/employees', employeeId]),
      });
  }
}
