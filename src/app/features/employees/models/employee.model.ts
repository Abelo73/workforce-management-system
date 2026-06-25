export type EmployeeStatus = 'active' | 'inactive' | 'on_leave';

export type EmploymentType = 'full_time' | 'contractor';

export interface Address {
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface EntityMetadata {
  source: string;
  environment: string;
  createdBy: string;
  updatedBy: string;
  version: number;
  tags: string[];
}

export interface Employee {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string;
  address: Address;
  profileImageUrl: string;
  status: EmployeeStatus;
  departmentId: string;
  managerEmployeeId: string | null;
  jobTitle: string;
  employmentType: EmploymentType;
  hireDate: string;
  salary: number;
  location: string;
  emergencyContact: EmergencyContact;
  createdAt: string;
  updatedAt: string;
  metadata: EntityMetadata;
}
