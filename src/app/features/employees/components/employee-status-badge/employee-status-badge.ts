import { Component, computed, input } from '@angular/core';

import { EmployeeStatus } from '../../models/employee.model';

@Component({
  selector: 'app-employee-status-badge',
  template: `
    <span class="status-marker" [class]="markerClass()">
      <span aria-hidden="true"></span>
      {{ label() }}
    </span>
  `,
  styles: [`
    .status-marker {
      --status-color: var(--wf-muted);
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      width: fit-content;
      color: var(--wf-ink);
      font-size: var(--wf-meta-size);
      font-weight: 800;
      text-transform: capitalize;
      white-space: nowrap;
    }

    .status-marker span {
      display: block;
      width: 0.48rem;
      height: 1.35rem;
      border-radius: 999px;
      background: var(--status-color);
      box-shadow: inset 0 -5px 0 rgba(255, 255, 255, 0.28);
    }

    .status-marker--active {
      --status-color: var(--wf-moss);
    }

    .status-marker--inactive {
      --status-color: var(--wf-clay);
    }

    .status-marker--on-leave {
      --status-color: #c18a36;
    }
  `],
})
export class EmployeeStatusBadge {
  readonly status = input.required<EmployeeStatus>();

  protected readonly label = computed(() => this.status().replace('_', ' '));

  protected readonly markerClass = computed(() => {
    const modifier = this.status().replace('_', '-');

    return `status-marker status-marker--${modifier}`;
  });
}
