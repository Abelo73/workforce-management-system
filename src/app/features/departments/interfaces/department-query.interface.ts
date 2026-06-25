import { DepartmentStatus } from '../models/department.model';

export type DepartmentSortField = 'name' | 'code' | 'status' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface DepartmentQuery {
  search?: string;
  status?: DepartmentStatus;
  page?: number;
  pageSize?: number;
  sortBy?: DepartmentSortField;
  sortDirection?: SortDirection;
}
