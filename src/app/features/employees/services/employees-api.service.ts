import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Employee } from '../models/employee.model';
import { EmployeeQuery } from '../interfaces/employee-query.interface';

@Injectable({
  providedIn: 'root',
})
export class EmployeesApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001';
  private readonly resourceUrl = `${this.apiUrl}/employees`;

  getEmployees(query: EmployeeQuery = {}): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.resourceUrl, {
      params: this.buildEmployeeParams(query),
    });
  }

  getEmployeeById(id: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.resourceUrl}/${id}`);
  }

  createEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.resourceUrl, employee);
  }

  updateEmployee(id: string, employee: Employee): Observable<Employee> {
    return this.http.put<Employee>(`${this.resourceUrl}/${id}`, employee);
  }

  patchEmployee(id: string, employee: Partial<Employee>): Observable<Employee> {
    return this.http.patch<Employee>(`${this.resourceUrl}/${id}`, employee);
  }

  deleteEmployee(id: string): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${id}`);
  }

  private buildEmployeeParams(query: EmployeeQuery): HttpParams {
    let params = new HttpParams();

    if (query.search) {
      params = params.set('q', query.search);
    }

    if (query.status) {
      params = params.set('status', query.status);
    }

    if (query.departmentId) {
      params = params.set('departmentId', query.departmentId);
    }

    if (query.employmentType) {
      params = params.set('employmentType', query.employmentType);
    }

    if (query.page) {
      params = params.set('_page', query.page);
    }

    if (query.pageSize) {
      params = params.set('_per_page', query.pageSize);
    }

    if (query.sortBy) {
      const sortValue = query.sortDirection === 'desc' ? `-${query.sortBy}` : query.sortBy;
      params = params.set('_sort', sortValue);
    }

    return params;
  }
}
