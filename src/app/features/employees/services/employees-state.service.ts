import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, tap, throwError } from 'rxjs';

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
    pageSize: 50,
    sortBy: 'name',
    sortDirection: 'asc',
  });
  readonly loading = signal(false);
  readonly saving = signal(false);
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

  createEmployee(employee: Employee) {
    this.saving.set(true);
    this.error.set(null);

    return this.employeesApi.createEmployee(employee).pipe(
      tap((createdEmployee) => {
        this.selectedEmployee.set(createdEmployee);
        this.employees.update((employees) => [createdEmployee, ...employees]);
      }),
      catchError((error: unknown) => {
        this.error.set('Unable to create employee. Please check the form and try again.');
        return throwError(() => error);
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  updateEmployee(id: string, changes: Partial<Employee>) {
    this.saving.set(true);
    this.error.set(null);

    return this.employeesApi.patchEmployee(id, {
      ...changes,
      updatedAt: new Date().toISOString(),
    }).pipe(
      tap((updatedEmployee) => {
        this.selectedEmployee.set(updatedEmployee);
        this.employees.update((employees) =>
          employees.map((employee) => (employee.id === updatedEmployee.id ? updatedEmployee : employee)),
        );
      }),
      catchError((error: unknown) => {
        this.error.set('Unable to update employee. Please check the form and try again.');
        return throwError(() => error);
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  deactivateEmployee(employee: Employee) {
    this.saving.set(true);
    this.error.set(null);

    return this.employeesApi.patchEmployee(employee.id, {
      status: 'inactive',
      updatedAt: new Date().toISOString(),
    }).pipe(
      tap((updatedEmployee) => {
        this.selectedEmployee.set(updatedEmployee);
        this.employees.update((employees) =>
          employees.map((item) => (item.id === updatedEmployee.id ? updatedEmployee : item)),
        );
      }),
      catchError((error: unknown) => {
        this.error.set('Unable to deactivate employee. Please try again.');
        return throwError(() => error);
      }),
      finalize(() => this.saving.set(false)),
    );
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
