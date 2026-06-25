import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { EmployeeStatusBadge } from '../../components/employee-status-badge/employee-status-badge';
import { EmployeesStateService } from '../../services/employees-state.service';

@Component({
  selector: 'app-employee-details-page',
  imports: [DatePipe, RouterLink, EmployeeStatusBadge],
  template: `
    <section class="details-page">
      <header class="page-header">
        <button type="button" class="button button--secondary" routerLink="/employees">Back</button>

        @if (employeeState.selectedEmployee(); as employee) {
          <button type="button" class="button button--primary" (click)="editEmployee(employee.id)">
            Edit employee
          </button>
        }
      </header>

      @if (employeeState.loading()) {
        <div class="panel state-message">Loading employee profile...</div>
      } @else if (employeeState.error()) {
        <div class="panel state-message state-message--error">{{ employeeState.error() }}</div>
      } @else if (employeeState.selectedEmployee(); as employee) {
        <article class="profile-panel">
          <div class="profile-hero">
            <img [src]="employee.profileImageUrl" [alt]="employee.name" />
            <div>
              <p class="eyebrow">{{ employee.employeeNumber }}</p>
              <h1>{{ employee.name }}</h1>
              <p>{{ employee.jobTitle }} · {{ employee.location }}</p>
              <app-employee-status-badge [status]="employee.status" />
            </div>
          </div>

          <div class="info-grid">
            <section class="panel">
              <h2>Contact</h2>
              <dl>
                <div><dt>Email</dt><dd>{{ employee.email }}</dd></div>
                <div><dt>Phone</dt><dd>{{ employee.phone }}</dd></div>
                <div><dt>Address</dt><dd>{{ employee.address.line1 }}, {{ employee.address.city }}, {{ employee.address.state }}</dd></div>
              </dl>
            </section>

            <section class="panel">
              <h2>Employment</h2>
              <dl>
                <div><dt>Type</dt><dd>{{ employee.employmentType.replace('_', ' ') }}</dd></div>
                <div><dt>Department</dt><dd>{{ employeeState.departmentName(employee.departmentId) }}</dd></div>
                <div><dt>Manager ID</dt><dd>{{ employee.managerEmployeeId ?? 'No manager assigned' }}</dd></div>
                <div><dt>Hire date</dt><dd>{{ employee.hireDate | date: 'mediumDate' }}</dd></div>
              </dl>
            </section>

            <section class="panel">
              <h2>Emergency contact</h2>
              <dl>
                <div><dt>Name</dt><dd>{{ employee.emergencyContact.name }}</dd></div>
                <div><dt>Relationship</dt><dd>{{ employee.emergencyContact.relationship }}</dd></div>
                <div><dt>Phone</dt><dd>{{ employee.emergencyContact.phone }}</dd></div>
              </dl>
            </section>

            <section class="panel">
              <h2>Metadata</h2>
              <dl>
                <div><dt>Created</dt><dd>{{ employee.createdAt | date: 'medium' }}</dd></div>
                <div><dt>Updated</dt><dd>{{ employee.updatedAt | date: 'medium' }}</dd></div>
                <div><dt>Version</dt><dd>{{ employee.metadata.version }}</dd></div>
              </dl>
            </section>
          </div>
        </article>
      }
    </section>
  `,
  styles: [`
    .details-page { display: grid; gap: 1rem; }
    .page-header { display: flex; justify-content: space-between; gap: 1rem; }
    .button { min-height: 38px; border-radius: 8px; padding: 0 0.9rem; font: inherit; font-size: 0.9rem; font-weight: 750; cursor: pointer; }
    .button--primary { border: 1px solid #101828; background: #101828; color: #fff; }
    .button--secondary { border: 1px solid #d0d5dd; background: #fff; color: #344054; }
    .profile-panel, .panel { border: 1px solid #e4e7ec; border-radius: 12px; background: rgba(255,255,255,.94); box-shadow: 0 1px 2px rgba(16,24,40,.04); }
    .profile-panel { display: grid; gap: 1rem; padding: 1rem; }
    .profile-hero { display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid #e4e7ec; padding-bottom: 1rem; }
    .profile-hero img { width: 88px; height: 88px; border: 1px solid #e4e7ec; border-radius: 999px; background: #f8fafc; }
    .eyebrow, p, dt { color: #667085; }
    .eyebrow { margin: 0 0 .35rem; font-size: .78rem; font-weight: 800; text-transform: uppercase; }
    h1, h2, p, dl, dd { margin: 0; }
    h1 { color: #101828; font-size: clamp(2rem, 4vw, 3rem); line-height: 1; }
    h2 { color: #101828; font-size: 1rem; }
    .info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .panel { padding: 1rem; }
    dl { display: grid; gap: .85rem; margin-top: 1rem; }
    dl div { display: grid; gap: .2rem; }
    dt { font-size: .78rem; font-weight: 750; }
    dd { color: #101828; font-weight: 650; overflow-wrap: anywhere; }
    .state-message { padding: 2rem; color: #475467; text-align: center; }
    .state-message--error { color: #b42318; }
    @media (max-width: 760px) { .profile-hero, .page-header { align-items: stretch; flex-direction: column; } .info-grid { grid-template-columns: 1fr; } }
  `],
})
export class EmployeeDetailsPage implements OnInit {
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

  protected editEmployee(employeeId: string): void {
    this.router.navigate(['/employees', employeeId, 'edit']);
  }
}
