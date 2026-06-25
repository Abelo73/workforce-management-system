import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, tap, throwError } from 'rxjs';

import { EmployeesApiService } from '../../employees/services/employees-api.service';
import { Employee } from '../../employees/models/employee.model';
import { DepartmentQuery } from '../interfaces/department-query.interface';
import { Department } from '../models/department.model';
import { DepartmentsApiService } from './departments-api.service';

@Injectable({
  providedIn: 'root',
})
export class DepartmentsStateService {
  private readonly departmentsApi = inject(DepartmentsApiService);
  private readonly employeesApi = inject(EmployeesApiService);

  readonly departments = signal<Department[]>([]);
  readonly employees = signal<Employee[]>([]);
  readonly selectedDepartment = signal<Department | null>(null);
  readonly query = signal<DepartmentQuery>({
    page: 1,
    pageSize: 50,
    sortBy: 'name',
    sortDirection: 'asc',
  });
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly totalDepartments = computed(() => this.departments().length);
  readonly activeDepartments = computed(() =>
    this.departments().filter((department) => department.status === 'active').length,
  );
  readonly restructuringDepartments = computed(() =>
    this.departments().filter((department) => department.status === 'restructuring').length,
  );
  readonly inactiveDepartments = computed(() =>
    this.departments().filter((department) => department.status === 'inactive').length,
  );

  loadDepartments(query: DepartmentQuery = this.query()): void {
    this.loading.set(true);
    this.error.set(null);
    this.query.set(query);

    this.departmentsApi
      .getDepartments(query)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (departments) => this.departments.set(departments),
        error: () => this.error.set('Unable to load departments. Please try again.'),
      });
  }

  loadEmployees(): void {
    this.employeesApi.getEmployees({ pageSize: 100, sortBy: 'name', sortDirection: 'asc' }).subscribe({
      next: (employees) => this.employees.set(employees),
      error: () => this.error.set('Unable to load department managers.'),
    });
  }

  loadDepartmentById(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.selectedDepartment.set(null);

    this.departmentsApi
      .getDepartmentById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (department) => this.selectedDepartment.set(department),
        error: () => this.error.set('Unable to load the selected department.'),
      });
  }

  createDepartment(department: Department) {
    this.saving.set(true);
    this.error.set(null);

    return this.departmentsApi.createDepartment(department).pipe(
      tap((createdDepartment) => {
        this.selectedDepartment.set(createdDepartment);
        this.departments.update((departments) => [createdDepartment, ...departments]);
      }),
      catchError((error: unknown) => {
        this.error.set('Unable to create department. Please check the form and try again.');
        return throwError(() => error);
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  updateDepartment(id: string, changes: Partial<Department>) {
    this.saving.set(true);
    this.error.set(null);

    return this.departmentsApi.patchDepartment(id, {
      ...changes,
      updatedAt: new Date().toISOString(),
    }).pipe(
      tap((updatedDepartment) => {
        this.selectedDepartment.set(updatedDepartment);
        this.departments.update((departments) =>
          departments.map((department) =>
            department.id === updatedDepartment.id ? updatedDepartment : department,
          ),
        );
      }),
      catchError((error: unknown) => {
        this.error.set('Unable to update department. Please check the form and try again.');
        return throwError(() => error);
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  deactivateDepartment(department: Department) {
    return this.updateDepartment(department.id, { status: 'inactive' });
  }

  managerName(employeeId: string | null): string {
    if (!employeeId) {
      return 'No manager assigned';
    }

    return this.employees().find((employee) => employee.id === employeeId)?.name ?? employeeId;
  }

  clearSelectedDepartment(): void {
    this.selectedDepartment.set(null);
  }
}
