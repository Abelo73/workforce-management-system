import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import { TableLoading } from '../../../../shared/components/table-loading/table-loading';
import { Employee } from '../../../employees/models/employee.model';
import { DepartmentStatusBadge } from '../department-status-badge/department-status-badge';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-department-list',
  imports: [CurrencyPipe, DatePipe, TableLoading, DepartmentStatusBadge],
  template: `
    <section class="department-list">
      <div class="department-list__toolbar">
        <div>
          <h2>Department directory</h2>
          <p>{{ totalItems() }} departments loaded from the workforce backend.</p>
        </div>

        <button type="button" class="button button--secondary" [disabled]="loading()" (click)="refreshRequested.emit()">
          {{ loading() ? 'Refreshing...' : 'Refresh' }}
        </button>
      </div>

      @if (error()) {
        <div class="state-message">{{ error() }}</div>
      }

      <div class="table-region" [class.table-region--busy]="loading()">
        @if (loading()) {
          <div class="loading-bar" aria-label="Refreshing department table"></div>
        }

        @if (loading() && totalItems() === 0) {
          <app-table-loading [rows]="pageSize()" [columns]="7" />
        } @else {
          <div class="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Manager</th>
                  <th>Status</th>
                  <th>Headcount</th>
                  <th>Budget</th>
                  <th>Updated</th>
                  <th class="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (department of paginatedDepartments(); track department.id) {
                  <tr>
                    <td>
                      <div class="department-cell">
                        <span class="department-mark">{{ department.code.slice(0, 2) }}</span>
                        <div>
                          <strong>{{ department.name }}</strong>
                          <span>{{ department.email }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong class="manager-title">{{ managerName(department.managerEmployeeId) }}</strong>
                      <span class="muted">{{ department.code }}</span>
                    </td>
                    <td><app-department-status-badge [status]="department.status" /></td>
                    <td>{{ department.headcountTarget }}</td>
                    <td>{{ department.budgetAnnual | currency: 'USD' : 'symbol' : '1.0-0' }}</td>
                    <td>{{ department.updatedAt | date: 'mediumDate' }}</td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="button button--ghost" (click)="viewRequested.emit(department)">View</button>
                        <button type="button" class="button button--ghost" (click)="editRequested.emit(department)">Edit</button>
                        <button type="button" class="button button--danger" (click)="deactivateRequested.emit(department)">Deactivate</button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="empty-cell">No departments found.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <footer class="pagination-bar">
        <p>Showing <strong>{{ rangeStart() }}</strong> to <strong>{{ rangeEnd() }}</strong> of <strong>{{ totalItems() }}</strong></p>
        <div class="pagination-actions">
          <button type="button" class="button button--secondary" [disabled]="page() === 1 || loading()" (click)="previousPage()">Previous</button>
          <span>Page {{ page() }} of {{ totalPages() }}</span>
          <button type="button" class="button button--secondary" [disabled]="page() === totalPages() || loading()" (click)="nextPage()">Next</button>
        </div>
      </footer>
    </section>
  `,
  styles: [`
    .department-list { overflow: hidden; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); }
    .department-list__toolbar, .pagination-bar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.95rem 1rem; }
    .department-list__toolbar { border-bottom: 1px solid var(--wf-line); }
    h2, p { margin: 0; }
    h2 { color: var(--wf-ink); font-family: var(--wf-font-display); font-size: 1.08rem; font-weight: 700; }
    p, .muted { color: var(--wf-muted); font-size: var(--wf-meta-size); }
    .button { min-height: 34px; border-radius: var(--wf-radius-control); padding: 0 0.72rem; font: inherit; font-size: 0.82rem; font-weight: 800; cursor: pointer; }
    .button:disabled { cursor: not-allowed; opacity: 0.45; }
    .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); }
    .button--ghost, .button--danger { min-height: 30px; border: 1px solid transparent; background: transparent; }
    .button--ghost { color: var(--wf-muted); }
    .button--danger { color: var(--wf-clay); }
    .button--ghost:hover, .button--danger:hover, .button--secondary:hover:not(:disabled) { background: var(--wf-oat); }
    .state-message { padding: 0.85rem 1rem; border-bottom: 1px solid color-mix(in srgb, var(--wf-clay) 30%, white); background: var(--wf-clay-50); color: var(--wf-clay); font-size: 0.9rem; }
    .table-region { position: relative; }
    .table-region--busy .table-shell { opacity: 0.72; }
    .loading-bar { position: absolute; top: 0; right: 0; left: 0; z-index: 1; height: 3px; overflow: hidden; background: var(--wf-olive-50); }
    .loading-bar::after { position: absolute; top: 0; bottom: 0; left: -35%; width: 35%; background: var(--wf-moss); content: ''; animation: loading-slide 1s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) { .loading-bar::after { animation: none; left: 0; width: 100%; } }
    @keyframes loading-slide { from { transform: translateX(0); } to { transform: translateX(390%); } }
    .table-shell { overflow-x: auto; transition: opacity 160ms ease; }
    table { width: 100%; min-width: 1040px; border-collapse: collapse; }
    th, td { border-bottom: 1px solid color-mix(in srgb, var(--wf-line) 72%, white); padding: 0.78rem 1rem; text-align: left; vertical-align: middle; }
    th { color: var(--wf-muted); background: color-mix(in srgb, var(--wf-oat) 58%, var(--wf-canvas)); font-size: var(--wf-table-header-size); font-weight: 900; text-transform: uppercase; }
    tbody tr:hover { background: color-mix(in srgb, var(--wf-oat) 55%, var(--wf-canvas)); box-shadow: inset 4px 0 0 var(--wf-moss); }
    td { color: var(--wf-ink); font-size: var(--wf-body-size); }
    td strong, td span { display: block; }
    .department-cell { display: flex; align-items: center; gap: 0.78rem; }
    .department-mark { display: grid; place-items: center; width: 42px; height: 42px; border: 1px solid var(--wf-line); border-radius: 12px; background: var(--wf-olive-50); color: var(--wf-moss); font-weight: 900; }
    .department-cell strong { color: var(--wf-ink); font-size: var(--wf-name-size); font-weight: 800; }
    .department-cell span:not(.department-mark), .muted { margin-top: 0.12rem; color: var(--wf-muted); font-size: var(--wf-meta-size); }
    .manager-title { color: var(--wf-ink); font-size: var(--wf-role-size); font-weight: 750; }
    .actions-column { width: 220px; }
    .row-actions, .pagination-actions { display: flex; align-items: center; gap: 0.35rem; }
    .pagination-bar { border-top: 1px solid var(--wf-line); background: color-mix(in srgb, var(--wf-oat) 42%, var(--wf-canvas)); }
    .pagination-actions span { color: var(--wf-muted); font-size: var(--wf-meta-size); font-weight: 800; white-space: nowrap; }
    .empty-cell { padding: 2rem; color: var(--wf-muted); text-align: center; }
    @media (max-width: 760px) { .department-list__toolbar, .pagination-bar, .pagination-actions { align-items: stretch; flex-direction: column; } }
  `],
})
export class DepartmentList {
  readonly departments = input.required<Department[]>();
  readonly employees = input<Employee[]>([]);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly page = input(1);
  readonly pageSize = input(5);

  readonly pageChanged = output<number>();
  readonly refreshRequested = output<void>();
  readonly viewRequested = output<Department>();
  readonly editRequested = output<Department>();
  readonly deactivateRequested = output<Department>();

  protected readonly totalItems = computed(() => this.departments().length);
  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));
  protected readonly rangeStart = computed(() => (this.totalItems() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1));
  protected readonly rangeEnd = computed(() => Math.min(this.page() * this.pageSize(), this.totalItems()));
  protected readonly paginatedDepartments = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.departments().slice(start, start + this.pageSize());
  });

  protected managerName(employeeId: string | null): string {
    if (!employeeId) {
      return 'No manager assigned';
    }

    return this.employees().find((employee) => employee.id === employeeId)?.name ?? employeeId;
  }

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
