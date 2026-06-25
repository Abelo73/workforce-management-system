import { Address, EntityMetadata } from '../../employees/models/employee.model';

export type ProjectStatus = 'planning' | 'active' | 'at_risk' | 'completed';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'blocked' | 'done';
export type AttendanceStatus = 'present' | 'late' | 'absent' | 'remote';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type NotificationStatus = 'read' | 'unread';

export interface DashboardProject {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
  departmentId: string;
  ownerEmployeeId: string;
  budget: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  updatedAt: string;
}

export interface DashboardTask {
  id: string;
  taskNumber: string;
  title: string;
  status: TaskStatus;
  projectId: string;
  assignedEmployeeId: string;
  departmentId: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  updatedAt: string;
}

export interface DashboardAttendanceRecord {
  id: string;
  name: string;
  status: AttendanceStatus;
  employeeId: string;
  departmentId: string;
  workDate: string;
  totalHours: number;
  approvalStatus: 'approved' | 'needs_review';
}

export interface DashboardLeaveRequest {
  id: string;
  name: string;
  status: LeaveStatus;
  employeeId: string;
  departmentId: string;
  leaveType: string;
  totalDays: number;
  startDate: string;
  updatedAt: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  message: string;
  status: NotificationStatus;
  severity: 'info' | 'success' | 'warning' | 'critical';
  createdAt: string;
}

export interface DashboardChartPoint {
  label: string;
  value: number;
}

export interface DashboardChartSeries {
  id: string;
  label: string;
  tone: 'primary' | 'muted';
  points: DashboardChartPoint[];
}

export interface DashboardChart {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  unit: string;
  range: string;
  series: DashboardChartSeries[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardLinePoint extends DashboardChartPoint {
  x: number;
  y: number;
}

export interface DashboardLineSeries {
  id: string;
  label: string;
  tone: 'primary' | 'muted';
  path: string;
  areaPath: string;
  points: DashboardLinePoint[];
}

export interface DashboardLineTooltipItem {
  label: string;
  tone: 'primary' | 'muted';
  value: number;
}

export interface DashboardLineTooltip {
  label: string;
  x: number;
  items: DashboardLineTooltipItem[];
}

export interface DashboardLineChartView {
  title: string;
  description: string;
  labels: string[];
  series: DashboardLineSeries[];
  tooltip: DashboardLineTooltip | null;
}

export interface DashboardMetric {
  label: string;
  value: number | string;
  detail: string;
  tone: 'neutral' | 'success' | 'warning' | 'danger';
}

export interface DashboardActivityItem {
  id: string;
  label: string;
  description: string;
  meta: string;
  tone: 'neutral' | 'success' | 'warning' | 'danger';
}

export interface DashboardDataset {
  projects: DashboardProject[];
  tasks: DashboardTask[];
  attendanceRecords: DashboardAttendanceRecord[];
  leaveRequests: DashboardLeaveRequest[];
  notifications: DashboardNotification[];
}

export interface DashboardAddressedEntity {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: Address;
  profileImageUrl: string;
  createdAt: string;
  updatedAt: string;
  metadata: EntityMetadata;
}
