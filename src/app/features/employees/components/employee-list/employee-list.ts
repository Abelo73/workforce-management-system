import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import { TableLoading } from '../../../../shared/components/table-loading/table-loading';
import { Department } from '../../../departments/models/department.model';
import { EmployeeStatusBadge } from '../employee-status-badge/employee-status-badge';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-list',
  imports: [DatePipe, TableLoading, EmployeeStatusBadge],
  template: `
    <section class="employee-list">
      <div class="employee-list__toolbar">
        <div>
          <h2>Employee directory</h2>
          <p>{{ totalItems() }} employees loaded from the workforce backend.</p>
        </div>

        <button
          type="button"
          class="button button--secondary"
          [disabled]="loading()"
          (click)="refreshRequested.emit()"
        >
          {{ loading() ? 'Refreshing...' : 'Refresh' }}
        </button>
      </div>

      @if (error()) {
        <div class="state-message state-message--error">{{ error() }}</div>
      }

      <div class="table-region" [class.table-region--busy]="loading()">
        @if (loading()) {
          <div class="loading-bar" aria-label="Refreshing employee table"></div>
        }

        @if (loading() && totalItems() === 0) {
          <app-table-loading [rows]="pageSize()" [columns]="7" />
        } @else {
          <div class="table-shell">
            <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Role</th>
                <th>Status</th>
                <th>Type</th>
                <th>Location</th>
                <th>Hire date</th>
                <th class="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (employee of paginatedEmployees(); track employee.id) {
                  <tr>
                    <td>
                      <div class="employee-cell">
                        <span class="avatar-frame">
                          <img [src]="employee.profileImageUrl" [alt]="employee.name" />
                        </span>
                        <div>
                          <strong>{{ employee.name }}</strong>
                          <span>{{ employee.email }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong class="role-title">{{ employee.jobTitle }}</strong>
                      <span class="muted">{{ employee.employeeNumber }}</span>
                      <span class="muted">{{ departmentName(employee.departmentId) }}</span>
                    </td>
                    <td>
                      <app-employee-status-badge [status]="employee.status" />
                    </td>
                    <td>{{ employee.employmentType.replace('_', ' ') }}</td>
                    <td>{{ employee.location }}</td>
                    <td>{{ employee.hireDate | date: 'mediumDate' }}</td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="button button--ghost" (click)="viewRequested.emit(employee)">
                          View
                        </button>
                        <button type="button" class="button button--ghost" (click)="editRequested.emit(employee)">
                          Edit
                        </button>
                        <button type="button" class="button button--danger" (click)="deactivateRequested.emit(employee)">
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="empty-cell">No employees found.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        }
      </div>

      <footer class="pagination-bar">
        <p>
          Showing <strong>{{ rangeStart() }}</strong> to <strong>{{ rangeEnd() }}</strong> of
          <strong>{{ totalItems() }}</strong>
        </p>

        <div class="pagination-actions">
          <button
            type="button"
            class="button button--secondary"
            [disabled]="page() === 1 || loading()"
            (click)="previousPage()"
          >
            Previous
          </button>
          <span>Page {{ page() }} of {{ totalPages() }}</span>
          <button
            type="button"
            class="button button--secondary"
            [disabled]="page() === totalPages() || loading()"
            (click)="nextPage()"
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  `,
  styles: [`
    .employee-list {
      overflow: hidden;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-panel);
      background: var(--wf-canvas);
      box-shadow: var(--wf-shadow-soft);
    }

    .employee-list__toolbar,
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.95rem 1rem;
    }

    .employee-list__toolbar {
      border-bottom: 1px solid var(--wf-line);
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      color: var(--wf-ink);
      font-family: var(--wf-font-display);
      font-size: 1.08rem;
      font-weight: 700;
    }

    p,
    .muted {
      color: var(--wf-muted);
      font-size: var(--wf-meta-size);
    }

    .button {
      min-height: 34px;
      border-radius: var(--wf-radius-control);
      padding: 0 0.72rem;
      font: inherit;
      font-size: 0.82rem;
      font-weight: 800;
      cursor: pointer;
    }

    .button:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .button--secondary {
      border: 1px solid var(--wf-line);
      background: var(--wf-canvas);
      color: var(--wf-ink);
    }

    .button--ghost,
    .button--danger {
      min-height: 30px;
      border: 1px solid transparent;
      background: transparent;
    }

    .button--ghost {
      color: var(--wf-muted);
    }

    .button--danger {
      color: var(--wf-clay);
    }

    .button--ghost:hover,
    .button--danger:hover,
    .button--secondary:hover:not(:disabled) {
      background: var(--wf-oat);
    }

    .state-message {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid color-mix(in srgb, var(--wf-clay) 30%, white);
      background: var(--wf-clay-50);
      color: var(--wf-clay);
      font-size: 0.9rem;
    }

    .table-region {
      position: relative;
    }

    .table-region--busy .table-shell {
      opacity: 0.72;
    }

    .loading-bar {
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      z-index: 1;
      height: 3px;
      overflow: hidden;
      background: var(--wf-olive-50);
    }

    .loading-bar::after {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -35%;
      width: 35%;
      background: var(--wf-moss);
      content: '';
      animation: loading-slide 1s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .loading-bar::after {
        animation: none;
        left: 0;
        width: 100%;
      }
    }

    @keyframes loading-slide {
      from { transform: translateX(0); }
      to { transform: translateX(390%); }
    }

    .table-shell {
      overflow-x: auto;
      transition: opacity 160ms ease;
    }

    table {
      width: 100%;
      min-width: 1040px;
      border-collapse: collapse;
    }

    th,
    td {
      border-bottom: 1px solid color-mix(in srgb, var(--wf-line) 72%, white);
      padding: 0.78rem 1rem;
      text-align: left;
      vertical-align: middle;
    }

    th {
      color: var(--wf-muted);
      background: color-mix(in srgb, var(--wf-oat) 58%, var(--wf-canvas));
      font-size: var(--wf-table-header-size);
      font-weight: 900;
      text-transform: uppercase;
    }

    tbody tr {
      position: relative;
    }

    tbody tr:hover {
      background: color-mix(in srgb, var(--wf-oat) 55%, var(--wf-canvas));
      box-shadow: inset 4px 0 0 var(--wf-moss);
    }

    td {
      color: var(--wf-ink);
      font-size: var(--wf-body-size);
    }

    td strong,
    td span {
      display: block;
    }

    .employee-cell {
      display: flex;
      align-items: center;
      gap: 0.78rem;
    }

    .avatar-frame {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border: 1px solid color-mix(in srgb, var(--wf-moss) 28%, var(--wf-mist));
      border-radius: 14px;
      background: var(--wf-olive-50);
      box-shadow: 3px 3px 0 var(--wf-oat);
    }

    .avatar-frame img {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      background: var(--wf-canvas);
    }

    .employee-cell strong {
      color: var(--wf-ink);
      font-size: var(--wf-name-size);
      font-weight: 800;
    }

    .employee-cell span,
    .muted {
      margin-top: 0.12rem;
      color: var(--wf-muted);
      font-size: var(--wf-meta-size);
    }

    .role-title {
      color: var(--wf-ink);
      font-size: var(--wf-role-size);
      font-weight: 750;
    }

    .actions-column {
      width: 220px;
    }

    .row-actions,
    .pagination-actions {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .pagination-bar {
      border-top: 1px solid var(--wf-line);
      background: color-mix(in srgb, var(--wf-oat) 42%, var(--wf-canvas));
    }

    .pagination-actions span {
      color: var(--wf-muted);
      font-size: var(--wf-meta-size);
      font-weight: 800;
      white-space: nowrap;
    }

    .empty-cell {
      padding: 2rem;
      color: var(--wf-muted);
      text-align: center;
    }

    @media (max-width: 760px) {
      .employee-list__toolbar,
      .pagination-bar,
      .pagination-actions {
        align-items: stretch;
        flex-direction: column;
      }
    }
  `],
})
export class EmployeeList {
  readonly employees = input.required<Employee[]>();
  readonly departments = input<Department[]>([]);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly page = input(1);
  readonly pageSize = input(10);

  readonly pageChanged = output<number>();
  readonly refreshRequested = output<void>();
  readonly viewRequested = output<Employee>();
  readonly editRequested = output<Employee>();
  readonly deactivateRequested = output<Employee>();

  protected readonly totalItems = computed(() => this.employees().length);
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));
  protected readonly rangeStart = computed(() => {
    if (this.totalItems() === 0) {
      return 0;
    }

    return (this.page() - 1) * this.pageSize() + 1;
  });
  protected readonly rangeEnd = computed(() => Math.min(this.page() * this.pageSize(), this.totalItems()));
  protected readonly paginatedEmployees = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    const end = start + this.pageSize();

    return this.employees().slice(start, end);
  });

  protected previousPage(): void {
    if (this.page() > 1) {
      this.pageChanged.emit(this.page() - 1);
    }
  }

  protected nextPage(): void {
    if (this.page() < this.totalPages()) {
      this.pageChanged.emit(this.page() + 1);
    }
  }

  protected departmentName(departmentId: string): string {
    return this.departments().find((department) => department.id === departmentId)?.name ?? departmentId;
  }
}
