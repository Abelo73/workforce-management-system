import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { EmployeeForm } from '../../components/employee-form/employee-form';
import { EmployeeFormValue } from '../../interfaces/employee-form.interface';
import { EmployeesStateService } from '../../services/employees-state.service';

@Component({
  selector: 'app-employee-edit-page',
  imports: [RouterLink, EmployeeForm],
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
        <section class="panel form-panel">
          @if (employeeState.error()) {
            <div class="form-error">{{ employeeState.error() }}</div>
          }

          <app-employee-form
            [employee]="employee"
            [departments]="employeeState.departments()"
            [saving]="employeeState.saving()"
            submitLabel="Save changes"
            (formSubmitted)="saveEmployee(employee.id, $event)"
            (cancelled)="openDetails(employee.id)"
          />
        </section>
      } @else if (employeeState.error()) {
        <div class="panel state-message state-message--error">{{ employeeState.error() }}</div>
      }
    </section>
  `,
  styles: [`
    .edit-page { display: grid; gap: 1rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .eyebrow { margin: 0 0 .35rem; color: #667085; font-size: .78rem; font-weight: 800; text-transform: uppercase; }
    h1 { margin: 0; color: #101828; font-size: clamp(2rem, 4vw, 3rem); line-height: 1; }
    .panel { border: 1px solid #e4e7ec; border-radius: 12px; background: rgba(255,255,255,.94); box-shadow: 0 1px 2px rgba(16,24,40,.04); }
    .form-panel { display: grid; gap: 1rem; padding: 1rem; }
    .button { min-height: 38px; border-radius: 8px; padding: 0 .9rem; font: inherit; font-size: .9rem; font-weight: 750; cursor: pointer; }
    .button--secondary { border: 1px solid #d0d5dd; background: #fff; color: #344054; }
    .state-message { padding: 2rem; color: #475467; text-align: center; }
    .state-message--error, .form-error { color: #b42318; }
    .form-error { border: 1px solid #fecaca; border-radius: 8px; padding: .75rem; background: #fef2f2; }
    @media (max-width: 760px) { .page-header { align-items: stretch; flex-direction: column; } }
  `],
})
export class EmployeeEditPage implements OnInit {
  protected readonly employeeState = inject(EmployeesStateService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.employeeState.loadDepartments();

    const employeeId = this.route.snapshot.paramMap.get('id');

    if (employeeId) {
      this.employeeState.loadEmployeeById(employeeId);
    }
  }

  protected saveEmployee(employeeId: string, formValue: EmployeeFormValue): void {
    this.employeeState
      .updateEmployee(employeeId, {
        ...formValue,
        name: formValue.firstName + ' ' + formValue.lastName,
      })
      .subscribe({
        next: () => this.router.navigate(['/employees', employeeId]),
      });
  }

  protected openDetails(employeeId: string): void {
    this.router.navigate(['/employees', employeeId]);
  }
}
