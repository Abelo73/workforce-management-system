import { DepartmentStatus } from '../models/department.model';

export interface DepartmentFormValue {
  name: string;
  code: string;
  email: string;
  phone: string;
  status: DepartmentStatus;
  managerEmployeeId: string;
  budgetAnnual: number;
  headcountTarget: number;
  city: string;
  state: string;
}
