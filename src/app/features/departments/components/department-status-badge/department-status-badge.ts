import { Component, computed, input } from '@angular/core';

import { DepartmentStatus } from '../../models/department.model';

@Component({
  selector: 'app-department-status-badge',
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
    }

    .status-marker--active { --status-color: var(--wf-moss); }
    .status-marker--restructuring { --status-color: #b7791f; }
    .status-marker--inactive { --status-color: var(--wf-clay); }
  `],
})
export class DepartmentStatusBadge {
  readonly status = input.required<DepartmentStatus>();

  protected readonly label = computed(() => this.status().replace('_', ' '));
  protected readonly markerClass = computed(() => `status-marker status-marker--${this.status()}`);
}
