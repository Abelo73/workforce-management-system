import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { EmployeeForm } from '../../components/employee-form/employee-form';
import { EmployeeFormValue } from '../../interfaces/employee-form.interface';
import { Employee } from '../../models/employee.model';
import { EmployeesStateService } from '../../services/employees-state.service';

@Component({
  selector: 'app-employee-create-page',
  imports: [RouterLink, EmployeeForm],
  template: `
    <section class="create-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">People operations</p>
          <h1>Add employee</h1>
        </div>
        <button type="button" class="button button--secondary" routerLink="/employees">Back to list</button>
      </header>

      <section class="panel form-panel">
        @if (employeeState.error()) {
          <div class="form-error">{{ employeeState.error() }}</div>
        }

        <app-employee-form
          [departments]="employeeState.departments()"
          [saving]="employeeState.saving()"
          submitLabel="Create employee"
          (formSubmitted)="createEmployee($event)"
          (cancelled)="openList()"
        />
      </section>
    </section>
  `,
  styles: [`
    .create-page { display: grid; gap: 1rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .eyebrow { margin: 0 0 .35rem; color: #667085; font-size: .78rem; font-weight: 800; text-transform: uppercase; }
    h1 { margin: 0; color: #101828; font-size: clamp(2rem, 4vw, 3rem); line-height: 1; }
    .panel { border: 1px solid #e4e7ec; border-radius: 12px; background: rgba(255,255,255,.94); box-shadow: 0 1px 2px rgba(16,24,40,.04); }
    .form-panel { display: grid; gap: 1rem; padding: 1rem; }
    .button { min-height: 38px; border-radius: 8px; padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 750; cursor: pointer; }
    .button--secondary { border: 1px solid #d0d5dd; background: #fff; color: #344054; }
    .form-error { border: 1px solid #fecaca; border-radius: 8px; padding: .75rem; background: #fef2f2; color: #b42318; }
    @media (max-width: 760px) { .page-header { align-items: stretch; flex-direction: column; } }
  `],
})
export class EmployeeCreatePage implements OnInit {
  protected readonly employeeState = inject(EmployeesStateService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.employeeState.loadDepartments();
  }

  protected createEmployee(formValue: EmployeeFormValue): void {
    const employee = this.buildEmployee(formValue);

    this.employeeState.createEmployee(employee).subscribe({
      next: (createdEmployee) => this.router.navigate(['/employees', createdEmployee.id]),
    });
  }

  protected openList(): void {
    this.router.navigate(['/employees']);
  }

  private buildEmployee(formValue: EmployeeFormValue): Employee {
    const timestamp = Date.now();
    const id = 'emp-' + timestamp;
    const now = new Date().toISOString();

    return {
      id,
      employeeNumber: 'WMS-' + timestamp,
      ...formValue,
      name: formValue.firstName + ' ' + formValue.lastName,
      address: {
        line1: 'Address pending',
        line2: null,
        city: formValue.location.split(',')[0]?.trim() || 'Unknown',
        state: formValue.location.split(',')[1]?.trim() || 'N/A',
        postalCode: '00000',
        country: 'United States',
      },
      profileImageUrl: 'https://api.dicebear.com/8.x/initials/svg?seed=' + encodeURIComponent(formValue.firstName + ' ' + formValue.lastName) + '&backgroundType=gradientLinear',
      managerEmployeeId: 'emp-001',
      hireDate: now.slice(0, 10),
      salary: 0,
      emergencyContact: {
        name: 'Pending',
        relationship: 'Pending',
        phone: 'Pending',
      },
      createdAt: now,
      updatedAt: now,
      metadata: {
        source: 'angular-ui',
        environment: 'development',
        createdBy: 'usr-001',
        updatedBy: 'usr-001',
        version: 1,
        tags: ['enterprise', 'created-from-ui'],
      },
    };
  }
}
