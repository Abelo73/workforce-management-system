import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { Department } from '../../departments/models/department.model';
import { Employee } from '../../employees/models/employee.model';
import {
  DashboardActivityItem,
  DashboardChart,
  DashboardDataset,
  DashboardLineChartView,
  DashboardMetric,
  DashboardNotification,
  DashboardTask,
} from '../models/dashboard.model';
import { DashboardApiService } from './dashboard-api.service';

@Injectable({
  providedIn: 'root',
})
export class DashboardStateService {
  private readonly dashboardApi = inject(DashboardApiService);

  readonly employees = signal<Employee[]>([]);
  readonly departments = signal<Department[]>([]);
  readonly dataset = signal<DashboardDataset>({
    projects: [],
    tasks: [],
    attendanceRecords: [],
    leaveRequests: [],
    notifications: [],
  });
  readonly workloadChart = signal<DashboardChart | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly metrics = computed<DashboardMetric[]>(() => {
    const employees = this.employees();
    const departments = this.departments();
    const dataset = this.dataset();
    const activeEmployees = employees.filter((employee) => employee.status === 'active').length;
    const blockedTasks = dataset.tasks.filter((task) => task.status === 'blocked').length;
    const pendingLeave = dataset.leaveRequests.filter((leave) => leave.status === 'pending').length;
    const attendanceReview = dataset.attendanceRecords.filter(
      (record) => record.approvalStatus === 'needs_review',
    ).length;

    return [
      {
        label: 'Active employees',
        value: activeEmployees,
        detail: `${employees.length} total profiles`,
        tone: 'success',
      },
      {
        label: 'Departments',
        value: departments.length,
        detail: `${departments.filter((department) => department.status === 'restructuring').length} restructuring`,
        tone: 'neutral',
      },
      {
        label: 'Blocked tasks',
        value: blockedTasks,
        detail: `${dataset.tasks.length} tracked work items`,
        tone: blockedTasks > 0 ? 'warning' : 'success',
      },
      {
        label: 'Needs HR review',
        value: attendanceReview + pendingLeave,
        detail: `${pendingLeave} leave, ${attendanceReview} attendance`,
        tone: attendanceReview + pendingLeave > 0 ? 'danger' : 'success',
      },
    ];
  });

  readonly projectHealth = computed(() => {
    const projects = this.dataset().projects;
    const active = projects.filter((project) => project.status === 'active').length;
    const atRisk = projects.filter((project) => project.status === 'at_risk').length;
    const completed = projects.filter((project) => project.status === 'completed').length;

    return { active, atRisk, completed, total: projects.length };
  });


  readonly workloadLineChart = computed<DashboardLineChartView>(() => {
    const chart = this.workloadChart();

    if (!chart) {
      return {
        title: 'Workload trend',
        description: 'Loading weekly people-operations activity',
        labels: [],
        series: [],
        tooltip: null,
      };
    }

    const values = chart.series.flatMap((series) => series.points.map((point) => point.value));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = Math.max(max - min, 1);
    const width = 100;
    const height = 100;

    const labels = chart.series[0]?.points.map((point) => point.label).filter(Boolean) ?? [];

    const buildSmoothPath = (points: { x: number; y: number }[]) => {
      if (points.length === 0) {
        return '';
      }

      return points.slice(1).reduce((path, point, index) => {
        const previous = points[index];
        const controlX = (previous.x + point.x) / 2;

        return path
          + ' C ' + controlX.toFixed(2) + ' ' + previous.y.toFixed(2)
          + ' ' + controlX.toFixed(2) + ' ' + point.y.toFixed(2)
          + ' ' + point.x.toFixed(2) + ' ' + point.y.toFixed(2);
      }, 'M ' + points[0].x.toFixed(2) + ' ' + points[0].y.toFixed(2));
    };

    const series = chart.series.map((series) => {
      const divisor = Math.max(series.points.length - 1, 1);
      const points = series.points.map((point, index) => ({
        ...point,
        x: (index / divisor) * width,
        y: height - ((point.value - min) / range) * 78 - 10,
      }));
      const path = buildSmoothPath(points);
      const firstPoint = points[0];
      const lastPoint = points[points.length - 1];
      const areaPath = firstPoint && lastPoint
        ? path + ' L ' + lastPoint.x.toFixed(2) + ' 94 L ' + firstPoint.x.toFixed(2) + ' 94 Z'
        : '';

      return {
        id: series.id,
        label: series.label,
        tone: series.tone,
        points,
        path,
        areaPath,
      };
    });

    return {
      title: chart.name,
      description: chart.description,
      labels,
      series,
      tooltip: null,
    };
  });

  readonly recentTasks = computed<DashboardTask[]>(() =>
    [...this.dataset().tasks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6),
  );

  readonly unreadNotifications = computed<DashboardNotification[]>(() =>
    this.dataset()
      .notifications.filter((notification) => notification.status === 'unread')
      .slice(0, 5),
  );

  readonly activityItems = computed<DashboardActivityItem[]>(() => {
    const leaveItems = this.dataset()
      .leaveRequests.slice(0, 4)
      .map((leave) => ({
        id: leave.id,
        label: leave.name,
        description: `${leave.leaveType} leave • ${leave.totalDays} days`,
        meta: leave.status,
        tone: leave.status === 'pending' ? 'warning' : leave.status === 'approved' ? 'success' : 'neutral',
      }) satisfies DashboardActivityItem);

    const attendanceItems = this.dataset()
      .attendanceRecords.filter((record) => record.approvalStatus === 'needs_review')
      .slice(0, 3)
      .map((record) => ({
        id: record.id,
        label: record.name,
        description: `${record.status} • ${record.totalHours} hours logged`,
        meta: 'needs review',
        tone: 'danger',
      }) satisfies DashboardActivityItem);

    return [...attendanceItems, ...leaveItems].slice(0, 6);
  });

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(null);

    this.dashboardApi
      .getDashboardData()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ employees, departments, dataset, workloadChart }) => {
          this.employees.set(employees);
          this.departments.set(departments);
          this.dataset.set(dataset);
          this.workloadChart.set(workloadChart);
        },
        error: () => {
          this.error.set('Unable to load dashboard data. Please try again.');
        },
      });
  }

  employeeName(employeeId: string): string {
    return this.employees().find((employee) => employee.id === employeeId)?.name ?? employeeId;
  }

  projectName(projectId: string): string {
    return this.dataset().projects.find((project) => project.id === projectId)?.name ?? projectId;
  }
}
