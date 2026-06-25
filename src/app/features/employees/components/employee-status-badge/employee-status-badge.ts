import { Component, computed, input } from '@angular/core';

import { EmployeeStatus } from '../../models/employee.model';

@Component({
  selector: 'app-employee-status-badge',
  template: `
    <span class="status-badge" [class]="badgeClass()">
      {{ label() }}
    </span>
  `,
  styles: [`
    .status-badge {
      display: inline-flex;
      width: fit-content;
      border-radius: 999px;
      padding: 0.2rem 0.55rem;
      font-size: 0.78rem;
      font-weight: 750;
      text-transform: capitalize;
    }

    .status-badge--active {
      background: #ecfdf3;
      color: #027a48;
    }

    .status-badge--inactive {
      background: #f2f4f7;
      color: #475467;
    }

    .status-badge--on-leave {
      background: #fffaeb;
      color: #b54708;
    }
  `],
})
export class EmployeeStatusBadge {
  readonly status = input.required<EmployeeStatus>();

  protected readonly label = computed(() => this.status().replace('_', ' '));

  protected readonly badgeClass = computed(() => {
    const modifier = this.status().replace('_', '-');

    return `status-badge status-badge--${modifier}`;
  });
}
