import { EmployeeStatus, EmploymentType } from '../models/employee.model';

export type EmployeeSortField = 'name' | 'email' | 'jobTitle' | 'hireDate' | 'createdAt';

export type SortDirection = 'asc' | 'desc';

export interface EmployeeQuery {
  search?: string;
  status?: EmployeeStatus;
  departmentId?: string;
  employmentType?: EmploymentType;
  page?: number;
  pageSize?: number;
  sortBy?: EmployeeSortField;
  sortDirection?: SortDirection;
}
