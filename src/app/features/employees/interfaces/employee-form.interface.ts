import { EmployeeStatus, EmploymentType } from '../models/employee.model';

export interface EmployeeFormValue {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  status: EmployeeStatus;
  employmentType: EmploymentType;
  location: string;
  departmentId: string;
}
