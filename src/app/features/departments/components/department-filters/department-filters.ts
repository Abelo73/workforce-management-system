import { Component, DestroyRef, OnInit, inject, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { DepartmentQuery } from '../../interfaces/department-query.interface';
import { DepartmentStatus } from '../../models/department.model';

type DepartmentFiltersForm = {
  search: FormControl<string>;
  status: FormControl<DepartmentStatus | 'all'>;
};

@Component({
  selector: 'app-department-filters',
  imports: [ReactiveFormsModule],
  template: `
    <form class="filters" [formGroup]="filtersForm" (ngSubmit)="applyFilters()">
      <div class="field field--search">
        <label for="departmentSearch">Search</label>
        <input
          id="departmentSearch"
          type="search"
          placeholder="Search department, code, email..."
          formControlName="search"
        />
      </div>

      <div class="field">
        <label for="departmentStatus">Status</label>
        <select id="departmentStatus" formControlName="status">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="restructuring">Restructuring</option>
          <option value="inactive">Inactive</option>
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
      grid-template-columns: minmax(260px, 1fr) 190px auto;
      align-items: end;
      gap: 0.75rem;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-panel);
      padding: 0.85rem;
      background: var(--wf-canvas);
      box-shadow: var(--wf-shadow-soft);
    }

    .field { display: grid; gap: 0.38rem; }
    label { color: var(--wf-muted); font-size: var(--wf-meta-size); font-weight: 800; }
    input, select { width: 100%; min-height: 38px; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-control); padding: 0 0.75rem; background: var(--wf-canvas); color: var(--wf-ink); font: inherit; font-size: var(--wf-body-size); outline: none; }
    input:focus, select:focus { border-color: var(--wf-moss); box-shadow: 0 0 0 3px var(--wf-focus); }
    .filter-actions { display: flex; gap: 0.5rem; }
    .button { min-height: 38px; border-radius: var(--wf-radius-control); padding: 0 0.85rem; font: inherit; font-size: 0.86rem; font-weight: 800; cursor: pointer; }
    .button--primary { border: 1px solid var(--wf-moss); background: var(--wf-moss); color: var(--wf-canvas); }
    .button--secondary { border: 1px solid var(--wf-line); background: var(--wf-canvas); color: var(--wf-ink); }
    @media (max-width: 760px) { .filters { grid-template-columns: 1fr; } .filter-actions { flex-direction: column; } }
  `],
})
export class DepartmentFilters implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly filtersChanged = output<DepartmentQuery>();

  protected readonly filtersForm = new FormGroup<DepartmentFiltersForm>({
    search: new FormControl('', { nonNullable: true }),
    status: new FormControl<DepartmentStatus | 'all'>('all', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.filtersForm.controls.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
    this.filtersForm.controls.status.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
  }

  protected applyFilters(): void {
    const formValue = this.filtersForm.getRawValue();

    this.filtersChanged.emit({
      search: formValue.search.trim() || undefined,
      status: formValue.status === 'all' ? undefined : formValue.status,
      page: 1,
      pageSize: 50,
      sortBy: 'name',
      sortDirection: 'asc',
    });
  }

  protected resetFilters(): void {
    this.filtersForm.reset({ search: '', status: 'all' }, { emitEvent: false });
    this.applyFilters();
  }
}
