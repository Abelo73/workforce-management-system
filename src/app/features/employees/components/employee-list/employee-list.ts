import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import { EmployeeStatusBadge } from '../employee-status-badge/employee-status-badge';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-list',
  imports: [DatePipe, EmployeeStatusBadge],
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
              @if (loading() && totalItems() === 0) {
                <tr>
                  <td colspan="7" class="empty-cell">Loading employees...</td>
                </tr>
              } @else {
                @for (employee of paginatedEmployees(); track employee.id) {
                  <tr>
                    <td>
                      <div class="employee-cell">
                        <img [src]="employee.profileImageUrl" [alt]="employee.name" />
                        <div>
                          <strong>{{ employee.name }}</strong>
                          <span>{{ employee.email }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{{ employee.jobTitle }}</strong>
                      <span class="muted">{{ employee.employeeNumber }}</span>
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
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="empty-cell">No employees found.</td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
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
      border: 1px solid #e4e7ec;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.94);
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    }

    .employee-list__toolbar,
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem;
    }

    .employee-list__toolbar {
      border-bottom: 1px solid #e4e7ec;
    }

    h2,
    p {
      margin: 0;
    }

    h2 {
      color: #101828;
      font-size: 1rem;
      font-weight: 750;
    }

    p,
    .muted {
      color: #667085;
      font-size: 0.86rem;
    }

    .button {
      min-height: 36px;
      border-radius: 8px;
      padding: 0 0.8rem;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 700;
      cursor: pointer;
    }

    .button:disabled {
      cursor: not-allowed;
      opacity: 0.45;
    }

    .button--secondary {
      border: 1px solid #d0d5dd;
      background: #ffffff;
      color: #344054;
    }

    .button--ghost {
      border: 1px solid transparent;
      background: transparent;
      color: #475467;
    }

    .button--danger {
      border: 1px solid transparent;
      background: transparent;
      color: #b42318;
    }

    .button--ghost:hover,
    .button--danger:hover,
    .button--secondary:hover:not(:disabled) {
      background: #f8fafc;
    }

    .state-message {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid #fecaca;
      background: #fef2f2;
      color: #b42318;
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
      background: #ccfbf1;
    }

    .loading-bar::after {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -35%;
      width: 35%;
      background: #14b8a6;
      content: '';
      animation: loading-slide 1s ease-in-out infinite;
    }

    @keyframes loading-slide {
      from {
        transform: translateX(0);
      }

      to {
        transform: translateX(390%);
      }
    }

    .table-shell {
      overflow-x: auto;
      transition: opacity 160ms ease;
    }

    table {
      width: 100%;
      min-width: 980px;
      border-collapse: collapse;
    }

    th,
    td {
      border-bottom: 1px solid #eef2f6;
      padding: 0.85rem 1rem;
      text-align: left;
      vertical-align: middle;
    }

    th {
      color: #667085;
      background: #fcfcfd;
      font-size: 0.74rem;
      font-weight: 800;
      text-transform: uppercase;
    }

    tbody tr:hover {
      background: #fcfcfd;
    }

    td {
      color: #344054;
      font-size: 0.9rem;
    }

    td strong,
    td span {
      display: block;
    }

    .employee-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .employee-cell img {
      width: 38px;
      height: 38px;
      border: 1px solid #e4e7ec;
      border-radius: 999px;
      background: #f8fafc;
    }

    .employee-cell span,
    .muted {
      margin-top: 0.15rem;
      font-size: 0.82rem;
    }

    .actions-column {
      width: 150px;
    }

    .row-actions,
    .pagination-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .pagination-bar {
      border-top: 1px solid #e4e7ec;
      background: #fcfcfd;
    }

    .pagination-actions span {
      color: #475467;
      font-size: 0.86rem;
      font-weight: 650;
      white-space: nowrap;
    }

    .empty-cell {
      padding: 2rem;
      color: #667085;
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
}
