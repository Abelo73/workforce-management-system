import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { forkJoin } from 'rxjs';

import { Department } from '../../departments/models/department.model';
import { Employee } from '../../employees/models/employee.model';
import {
  DashboardAttendanceRecord,
  DashboardChart,
  DashboardLeaveRequest,
  DashboardNotification,
  DashboardProject,
  DashboardTask,
} from '../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001';

  getDashboardData() {
    return forkJoin({
      employees: this.http.get<Employee[]>(`${this.apiUrl}/employees`),
      departments: this.http.get<Department[]>(`${this.apiUrl}/departments`),
      workloadChart: this.http.get<DashboardChart>(`${this.apiUrl}/dashboardCharts/dashboard-workload-trend`),
      dataset: forkJoin({
        projects: this.http.get<DashboardProject[]>(`${this.apiUrl}/projects`),
        tasks: this.http.get<DashboardTask[]>(`${this.apiUrl}/tasks`),
        attendanceRecords: this.http.get<DashboardAttendanceRecord[]>(`${this.apiUrl}/attendanceRecords`),
        leaveRequests: this.http.get<DashboardLeaveRequest[]>(`${this.apiUrl}/leaveRequests`),
        notifications: this.http.get<DashboardNotification[]>(`${this.apiUrl}/notifications`),
      }),
    });
  }
}
