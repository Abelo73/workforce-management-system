import { Address, EntityMetadata } from '../../employees/models/employee.model';

export type DepartmentStatus = 'active' | 'restructuring' | 'inactive';

export interface Department {
  id: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  address: Address;
  profileImageUrl: string;
  status: DepartmentStatus;
  managerEmployeeId: string | null;
  budgetAnnual: number;
  headcountTarget: number;
  createdAt: string;
  updatedAt: string;
  metadata: EntityMetadata;
}
