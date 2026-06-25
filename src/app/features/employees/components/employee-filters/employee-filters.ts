import { Component, DestroyRef, OnInit, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Department } from '../../../departments/models/department.model';
import { EmployeeQuery } from '../../interfaces/employee-query.interface';
import { EmployeeStatus, EmploymentType } from '../../models/employee.model';

type EmployeeFiltersForm = {
  search: FormControl<string>;
  status: FormControl<EmployeeStatus | 'all'>;
  employmentType: FormControl<EmploymentType | 'all'>;
  departmentId: FormControl<string>;
};

@Component({
  selector: 'app-employee-filters',
  imports: [ReactiveFormsModule],
  template: `
    <form class="filters" [formGroup]="filtersForm" (ngSubmit)="applyFilters()">
      <div class="field field--search">
        <label for="employeeSearch">Search</label>
        <input
          id="employeeSearch"
          type="search"
          placeholder="Search name, email, role..."
          formControlName="search"
        />
      </div>

      <div class="field">
        <label for="employeeStatus">Status</label>
        <select id="employeeStatus" formControlName="status">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="on_leave">On leave</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div class="field">
        <label for="employmentType">Type</label>
        <select id="employmentType" formControlName="employmentType">
          <option value="all">All types</option>
          <option value="full_time">Full time</option>
          <option value="contractor">Contractor</option>
        </select>
      </div>

      <div class="field">
        <label for="departmentId">Department</label>
        <select id="departmentId" formControlName="departmentId">
          <option value="all">All departments</option>
          @for (department of departments(); track department.id) {
            <option [value]="department.id">{{ department.name }}</option>
          }
        </select>
      </div>

      <div class="filter-actions">
        <button type="button" class="button button--secondary" (click)="resetFilters()">Reset</button>
        <button type="submit" class="button button--primary">Apply</button>
      </div>
    </form>
  `,
  styles: [`
    .filters {
      display: grid;
      grid-template-columns: minmax(260px, 1fr) 160px 160px 190px auto;
      align-items: end;
      gap: 0.75rem;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-panel);
      padding: 0.85rem;
      background: var(--wf-canvas);
      box-shadow: var(--wf-shadow-soft);
    }

    .field {
      display: grid;
      gap: 0.38rem;
    }

    label {
      color: var(--wf-muted);
      font-size: var(--wf-meta-size);
      font-weight: 800;
    }

    input,
    select {
      width: 100%;
      min-height: 38px;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-control);
      padding: 0 0.75rem;
      background: color-mix(in srgb, var(--wf-canvas) 76%, white);
      color: var(--wf-ink);
      font: inherit;
      font-size: var(--wf-body-size);
      outline: none;
    }

    input:focus,
    select:focus {
      border-color: var(--wf-moss);
      box-shadow: 0 0 0 3px var(--wf-focus);
    }

    .filter-actions {
      display: flex;
      gap: 0.5rem;
    }

    .button {
      min-height: 38px;
      border-radius: var(--wf-radius-control);
      padding: 0 0.85rem;
      font: inherit;
      font-size: 0.86rem;
      font-weight: 800;
      cursor: pointer;
    }

    .button--primary {
      border: 1px solid var(--wf-moss);
      background: var(--wf-moss);
      color: var(--wf-canvas);
    }

    .button--secondary {
      border: 1px solid var(--wf-line);
      background: var(--wf-canvas);
      color: var(--wf-ink);
    }

    .button:hover {
      filter: brightness(0.98);
    }

    @media (max-width: 980px) {
      .filters {
        grid-template-columns: 1fr 1fr;
      }

      .field--search,
      .filter-actions {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 560px) {
      .filters {
        grid-template-columns: 1fr;
      }

      .field--search,
      .filter-actions {
        grid-column: auto;
      }

      .filter-actions {
        flex-direction: column;
      }
    }
  `],
})
export class EmployeeFilters implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly departments = input<Department[]>([]);
  readonly filtersChanged = output<EmployeeQuery>();

  protected readonly filtersForm = new FormGroup<EmployeeFiltersForm>({
    search: new FormControl('', { nonNullable: true }),
    status: new FormControl<EmployeeStatus | 'all'>('all', { nonNullable: true }),
    employmentType: new FormControl<EmploymentType | 'all'>('all', { nonNullable: true }),
    departmentId: new FormControl('all', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.filtersForm.controls.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());

    this.filtersForm.controls.status.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
    this.filtersForm.controls.employmentType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
    this.filtersForm.controls.departmentId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
  }

  protected applyFilters(): void {
    const formValue = this.filtersForm.getRawValue();

    this.filtersChanged.emit({
      search: formValue.search.trim() || undefined,
      status: formValue.status === 'all' ? undefined : formValue.status,
      employmentType: formValue.employmentType === 'all' ? undefined : formValue.employmentType,
      departmentId: formValue.departmentId === 'all' ? undefined : formValue.departmentId,
      page: 1,
      pageSize: 50,
      sortBy: 'name',
      sortDirection: 'asc',
    });
  }

  protected resetFilters(): void {
    this.filtersForm.reset(
      {
        search: '',
        status: 'all',
        employmentType: 'all',
        departmentId: 'all',
      },
      { emitEvent: false },
    );

    this.applyFilters();
  }
}
