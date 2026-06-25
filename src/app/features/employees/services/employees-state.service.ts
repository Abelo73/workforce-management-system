import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { Employee } from '../models/employee.model';
import { EmployeeQuery } from '../interfaces/employee-query.interface';
import { EmployeesApiService } from './employees-api.service';

@Injectable({
  providedIn: 'root',
})
export class EmployeesStateService {
  private readonly employeesApi = inject(EmployeesApiService);

  readonly employees = signal<Employee[]>([]);
  readonly selectedEmployee = signal<Employee | null>(null);
  readonly query = signal<EmployeeQuery>({
    page: 1,
    pageSize: 20,
    sortBy: 'name',
    sortDirection: 'asc',
  });
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly totalEmployees = computed(() => this.employees().length);
  readonly activeEmployees = computed(() =>
    this.employees().filter((employee) => employee.status === 'active').length,
  );
  readonly onLeaveEmployees = computed(() =>
    this.employees().filter((employee) => employee.status === 'on_leave').length,
  );
  readonly inactiveEmployees = computed(() =>
    this.employees().filter((employee) => employee.status === 'inactive').length,
  );

  loadEmployees(query: EmployeeQuery = this.query()): void {
    this.loading.set(true);
    this.error.set(null);
    this.query.set(query);

    this.employeesApi
      .getEmployees(query)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (employees) => {
          this.employees.set(employees);
        },
        error: () => {
          this.error.set('Unable to load employees. Please try again.');
          this.employees.set([]);
        },
      });
  }

  loadEmployeeById(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.selectedEmployee.set(null);

    this.employeesApi
      .getEmployeeById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (employee) => {
          this.selectedEmployee.set(employee);
        },
        error: () => {
          this.error.set('Unable to load the selected employee.');
        },
      });
  }

  updateQuery(partialQuery: Partial<EmployeeQuery>): void {
    const nextQuery = {
      ...this.query(),
      ...partialQuery,
    };

    this.loadEmployees(nextQuery);
  }

  clearSelectedEmployee(): void {
    this.selectedEmployee.set(null);
  }
}
