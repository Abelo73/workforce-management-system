import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { DepartmentQuery } from '../interfaces/department-query.interface';
import { Department } from '../models/department.model';

@Injectable({
  providedIn: 'root',
})
export class DepartmentsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001';
  private readonly resourceUrl = `${this.apiUrl}/departments`;

  getDepartments(query: DepartmentQuery = {}): Observable<Department[]> {
    return this.http.get<Department[]>(this.resourceUrl, {
      params: this.buildDepartmentParams(query),
    });
  }

  getDepartmentById(id: string): Observable<Department> {
    return this.http.get<Department>(`${this.resourceUrl}/${id}`);
  }

  createDepartment(department: Department): Observable<Department> {
    return this.http.post<Department>(this.resourceUrl, department);
  }

  patchDepartment(id: string, department: Partial<Department>): Observable<Department> {
    return this.http.patch<Department>(`${this.resourceUrl}/${id}`, department);
  }

  deleteDepartment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${id}`);
  }

  private buildDepartmentParams(query: DepartmentQuery): HttpParams {
    let params = new HttpParams();

    if (query.search) {
      params = params.set('q', query.search);
    }

    if (query.status) {
      params = params.set('status', query.status);
    }

    if (query.page) {
      params = params.set('_page', query.page);
    }

    if (query.pageSize) {
      params = params.set('_per_page', query.pageSize);
    }

    if (query.sortBy) {
      params = params.set('_sort', query.sortDirection === 'desc' ? `-${query.sortBy}` : query.sortBy);
    }

    return params;
  }
}
