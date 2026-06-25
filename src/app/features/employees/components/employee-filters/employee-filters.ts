import { Component, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { EmployeeQuery } from '../../interfaces/employee-query.interface';
import { EmployeeStatus, EmploymentType } from '../../models/employee.model';

type EmployeeFiltersForm = {
  search: FormControl<string>;
  status: FormControl<EmployeeStatus | 'all'>;
  employmentType: FormControl<EmploymentType | 'all'>;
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

      <div class="filter-actions">
        <button type="button" class="button button--secondary" (click)="resetFilters()">Reset</button>
        <button type="submit" class="button button--primary">Apply</button>
      </div>
    </form>
  `,
  styles: [`
    .filters {
      display: grid;
      grid-template-columns: minmax(260px, 1fr) 180px 180px auto;
      align-items: end;
      gap: 0.85rem;
      border: 1px solid #e4e7ec;
      border-radius: 12px;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.94);
      box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
    }

    .field {
      display: grid;
      gap: 0.4rem;
    }

    label {
      color: #344054;
      font-size: 0.78rem;
      font-weight: 750;
    }

    input,
    select {
      width: 100%;
      min-height: 38px;
      border: 1px solid #d0d5dd;
      border-radius: 8px;
      padding: 0 0.75rem;
      background: #ffffff;
      color: #101828;
      font: inherit;
      font-size: 0.9rem;
      outline: none;
    }

    input:focus,
    select:focus {
      border-color: #14b8a6;
      box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.12);
    }

    .filter-actions {
      display: flex;
      gap: 0.5rem;
    }

    .button {
      min-height: 38px;
      border-radius: 8px;
      padding: 0 0.85rem;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 750;
      cursor: pointer;
    }

    .button--primary {
      border: 1px solid #101828;
      background: #101828;
      color: #ffffff;
    }

    .button--secondary {
      border: 1px solid #d0d5dd;
      background: #ffffff;
      color: #344054;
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
export class EmployeeFilters {
  readonly filtersChanged = output<EmployeeQuery>();

  protected readonly filtersForm = new FormGroup<EmployeeFiltersForm>({
    search: new FormControl('', { nonNullable: true }),
    status: new FormControl<EmployeeStatus | 'all'>('all', { nonNullable: true }),
    employmentType: new FormControl<EmploymentType | 'all'>('all', { nonNullable: true }),
  });

  protected applyFilters(): void {
    const formValue = this.filtersForm.getRawValue();

    this.filtersChanged.emit({
      search: formValue.search.trim() || undefined,
      status: formValue.status === 'all' ? undefined : formValue.status,
      employmentType: formValue.employmentType === 'all' ? undefined : formValue.employmentType,
      page: 1,
      pageSize: 50,
      sortBy: 'name',
      sortDirection: 'asc',
    });
  }

  protected resetFilters(): void {
    this.filtersForm.reset({
      search: '',
      status: 'all',
      employmentType: 'all',
    });

    this.applyFilters();
  }
}
