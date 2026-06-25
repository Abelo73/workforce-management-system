# Enterprise Workforce Management Mock Backend

This folder contains a complete JSON Server mock backend for the Angular Enterprise Workforce Management System.

The goal is to make frontend development feel like a real production application while we learn Angular professionally feature by feature.

## What This Backend Provides

Data source:

```text
mock-backend/db.json
```

Generated records:

| Resource | Count | Purpose |
| --- | ---: | --- |
| roles | 5 | Authorization roles and permissions |
| users | 10 | Login/account identities linked to employees |
| departments | 10 | Business departments |
| employees | 50 | Employee directory and employee CRUD data |
| projects | 20 | Project portfolio |
| tasks | 300 | Project work items assigned to employees |
| attendanceRecords | 200 | Daily attendance data |
| leaveRequests | 100 | Employee leave workflow data |
| notifications | 40 | User and employee notification feed |
| authSessions | 6 | Mock login/logout session records |
| auditLogs | 30 | Security and business audit events |
| appSettings | 1 | Organization and security settings |

## Install JSON Server

If it is not installed yet:

```bash
npm install -D json-server
```

## Run The Mock API

From the Angular project root:

```bash
npm run mock:api
```

Or directly:

```bash
npx json-server --watch mock-backend/db.json --port 3000
```

Base URL:

```text
http://localhost:3000
```

If port 3000 is already busy, use:

```bash
npm run mock:api:3001
```

Fallback base URL:

```text
http://localhost:3001
```

## Important Security Note

JSON Server is not a real authentication server.

It supports REST-style CRUD for resources, but it does not validate passwords, issue real JWTs, protect routes, hash passwords, refresh tokens, or perform secure logout.

For learning, this database includes:

- `users`: mock application accounts
- `roles`: role-based access data
- `authSessions`: fake session/token previews
- `auditLogs`: login/logout and business audit records
- `appSettings.security`: security policy settings we can read from the UI

Later, when we build the Angular Auth feature, we can use this data to learn:

- login form with Reactive Forms
- AuthService
- route guards
- HTTP interceptors
- role-based navigation
- local session state with Signals
- how this would differ with a real Spring Boot backend

Never use this mock auth model in production.

## Entity Relationships

### Employee belongs to Department

`employees.departmentId -> departments.id`

Example:

```http
GET /employees?departmentId=dep-001
```

### Department has manager Employee

`departments.managerEmployeeId -> employees.id`

### User belongs to Employee and Role

`users.employeeId -> employees.id`

`users.roleId -> roles.id`

### Project belongs to Department

`projects.departmentId -> departments.id`

### Project has owner Employee

`projects.ownerEmployeeId -> employees.id`

### Task belongs to Project

`tasks.projectId -> projects.id`

### Task assigned to Employee

`tasks.assignedEmployeeId -> employees.id`

### Task reported by Employee

`tasks.reporterEmployeeId -> employees.id`

### Attendance belongs to Employee

`attendanceRecords.employeeId -> employees.id`

### Leave Request belongs to Employee

`leaveRequests.employeeId -> employees.id`

### Leave Request approved by Employee

`leaveRequests.approverEmployeeId -> employees.id`

### Notification belongs to User and Employee

`notifications.userId -> users.id`

`notifications.employeeId -> employees.id`

### Auth Session belongs to User and Employee

`authSessions.userId -> users.id`

`authSessions.employeeId -> employees.id`

### Audit Log belongs to User and Employee

`auditLogs.userId -> users.id`

`auditLogs.employeeId -> employees.id`

## JSON Server REST Endpoints

JSON Server automatically supports these operations for every top-level collection.

For each resource below:

- `GET /resource`
- `GET /resource/:id`
- `POST /resource`
- `PUT /resource/:id`
- `PATCH /resource/:id`
- `DELETE /resource/:id`

Resources:

- `/roles`
- `/users`
- `/departments`
- `/employees`
- `/projects`
- `/tasks`
- `/attendanceRecords`
- `/leaveRequests`
- `/notifications`
- `/authSessions`
- `/auditLogs`
- `/appSettings`

## Useful Query Examples

### Pagination

```http
GET /employees?_page=1&_per_page=10
GET /tasks?_page=2&_per_page=25
```

### Filtering

```http
GET /employees?status=active
GET /employees?departmentId=dep-002
GET /tasks?projectId=prj-001
GET /tasks?assignedEmployeeId=emp-010
GET /leaveRequests?employeeId=emp-005
GET /attendanceRecords?employeeId=emp-005
GET /notifications?userId=usr-001&status=unread
```

### Sorting

```http
GET /employees?_sort=lastName
GET /tasks?_sort=dueDate
GET /leaveRequests?_sort=createdAt
```

For descending order in JSON Server v1, use a leading minus:

```http
GET /tasks?_sort=-createdAt
```

### Search

```http
GET /employees?q=engineer
GET /projects?q=attendance
GET /tasks?q=approval
```

### Embedding And Expanding Relationships

JSON Server can work with relationships when resource names and foreign keys line up. Because this backend uses enterprise-style keys such as `departmentId`, the most reliable learning path is to query related data explicitly in Angular services.

Example service flow:

1. `GET /employees/emp-001`
2. Read `departmentId`
3. `GET /departments/dep-001`

This keeps the frontend architecture clear and mirrors how many Spring Boot APIs expose related resources.

## Auth And Security Mock Flow

### Mock Login Lookup

JSON Server cannot securely login a user. For mock UI development only, you can simulate account lookup:

```http
GET /users?email=ava.anderson@workforcepro.example
```

Then the Angular `AuthService` can create a frontend-only session from the returned user.

### Mock Session Create

```http
POST /authSessions
```

Body example:

```json
{
  "userId": "usr-001",
  "employeeId": "emp-001",
  "status": "active",
  "loginAt": "2026-06-25T09:00:00.000Z"
}
```

### Mock Logout

Option 1: patch the session:

```http
PATCH /authSessions/ses-001
```

Body:

```json
{
  "status": "expired",
  "logoutAt": "2026-06-25T17:00:00.000Z"
}
```

Option 2: delete the session:

```http
DELETE /authSessions/ses-001
```

### Audit Login Or Logout

```http
POST /auditLogs
```

Body example:

```json
{
  "action": "LOGIN",
  "entityType": "auth",
  "userId": "usr-001",
  "employeeId": "emp-001",
  "status": "recorded"
}
```

## Enterprise Feature Mapping

### Authentication

Uses:

- `users`
- `roles`
- `authSessions`
- `auditLogs`
- `appSettings`

### Dashboard

Uses summary data from:

- `employees`
- `departments`
- `projects`
- `tasks`
- `attendanceRecords`
- `leaveRequests`

### Employee CRUD

Uses:

- `employees`
- `departments`
- `users`

### Departments

Uses:

- `departments`
- `employees`

### Projects

Uses:

- `projects`
- `tasks`
- `employees`
- `departments`

### Tasks

Uses:

- `tasks`
- `projects`
- `employees`

### Attendance

Uses:

- `attendanceRecords`
- `employees`
- `departments`

### Leave Requests

Uses:

- `leaveRequests`
- `employees`

### Reports

Reads all major resources and builds aggregate views in Angular services.

### Notifications

Uses:

- `notifications`
- `users`
- `employees`

### Profile

Uses:

- `users`
- `employees`
- `roles`

### Settings And Admin

Uses:

- `appSettings`
- `roles`
- `users`
- `auditLogs`

## Suggested Angular Environment Value

Later we can add:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
};
```

Then Angular services should never hard-code URLs in components.
