import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';

import { TableLoading } from '../../../../shared/components/table-loading/table-loading';
import { DashboardStateService } from '../../services/dashboard-state.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [DatePipe, TableLoading],
  template: `
    <section class="dashboard-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Workforce overview</p>
          <h1>Dashboard</h1>
          <p class="description">Track people operations, staffing signals, and work that needs attention.</p>
        </div>
        <button type="button" class="primary-action" [disabled]="dashboardState.loading()" (click)="dashboardState.loadDashboard()">
          {{ dashboardState.loading() ? 'Refreshing...' : 'Refresh dashboard' }}
        </button>
      </header>

      @if (dashboardState.error()) {
        <div class="error-panel">{{ dashboardState.error() }}</div>
      }

      <div class="metrics-grid" aria-label="Dashboard summary">
        @for (metric of dashboardState.metrics(); track metric.label) {
          <article class="metric-card" [class]="'metric-card metric-card--' + metric.tone">
            <span>{{ metric.label }}</span>
            <strong>{{ metric.value }}</strong>
            <p>{{ metric.detail }}</p>
          </article>
        }
      </div>

      <div class="dashboard-grid">
        <section class="panel panel--wide">
          <div class="panel-header">
            <div>
              <h2>{{ dashboardState.workloadLineChart().title }}</h2>
              <p>{{ dashboardState.workloadLineChart().description }}</p>
            </div>
            <span class="chart-range">Last 3 months</span>
          </div>

          <div class="line-chart" aria-label="Workload trend line chart">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img">
              <line class="grid-line" x1="0" y1="18" x2="100" y2="18" />
              <line class="grid-line" x1="0" y1="42" x2="100" y2="42" />
              <line class="grid-line" x1="0" y1="66" x2="100" y2="66" />
              <line class="grid-line" x1="0" y1="90" x2="100" y2="90" />
              @for (series of dashboardState.workloadLineChart().series; track series.id) {
                <path [attr.d]="series.areaPath" [class]="'line-area line-area--' + series.tone" />
              }
              @for (series of dashboardState.workloadLineChart().series; track series.id) {
                <path [attr.d]="series.path" [class]="'line-path line-path--' + series.tone" pathLength="1" />
              }
            </svg>


            <div class="line-chart__labels">
              @for (label of dashboardState.workloadLineChart().labels; track label) {
                <span>{{ label }}</span>
              }
            </div>

            <div class="line-chart__legend">
              @for (series of dashboardState.workloadLineChart().series; track series.id) {
                <span [class]="'legend-item legend-item--' + series.tone">{{ series.label }}</span>
              }
            </div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Notifications</h2>
              <p>Unread operational alerts</p>
            </div>
          </div>

          <div class="stack-list">
            @for (notification of dashboardState.unreadNotifications(); track notification.id) {
              <article class="stack-item" [class]="'stack-item stack-item--' + notification.severity">
                <strong>{{ notification.title }}</strong>
                <span>{{ notification.message }}</span>
              </article>
            } @empty {
              <p class="empty-copy">No unread notifications.</p>
            }
          </div>
        </section>
      </div>

      <section class="panel table-panel">
        <div class="panel-header">
          <div>
            <h2>Recently updated tasks</h2>
            <p>Latest work items across projects and assignees</p>
          </div>
        </div>

        @if (dashboardState.loading() && dashboardState.recentTasks().length === 0) {
          <app-table-loading [rows]="6" [columns]="5" />
        } @else {
          <div class="table-shell">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assignee</th>
                  <th>Status</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                @for (task of dashboardState.recentTasks(); track task.id) {
                  <tr>
                    <td><strong>{{ task.title }}</strong><span>{{ task.taskNumber }}</span></td>
                    <td>{{ dashboardState.projectName(task.projectId) }}</td>
                    <td>{{ dashboardState.employeeName(task.assignedEmployeeId) }}</td>
                    <td><span class="status-text">{{ task.status.replace('_', ' ') }}</span></td>
                    <td>{{ task.dueDate | date: 'mediumDate' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>

      <section class="panel">
        <div class="panel-header">
          <div>
            <h2>Needs review</h2>
            <p>Attendance and leave signals for HR follow-up</p>
          </div>
        </div>

        <div class="activity-grid">
          @for (item of dashboardState.activityItems(); track item.id) {
            <article class="activity-item" [class]="'activity-item activity-item--' + item.tone">
              <strong>{{ item.label }}</strong>
              <span>{{ item.description }}</span>
              <em>{{ item.meta }}</em>
            </article>
          } @empty {
            <p class="empty-copy">No review items right now.</p>
          }
        </div>
      </section>
    </section>
  `,
  styles: [`
    .dashboard-page { display: grid; gap: 1rem; }
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
    .eyebrow, .description, .panel-header p, .empty-copy { color: var(--wf-muted); }
    .eyebrow { margin: 0 0 0.35rem; font-size: var(--wf-section-size); font-weight: 800; text-transform: uppercase; }
    h1, h2, p { margin: 0; }
    h1 { color: var(--wf-ink); font-family: var(--wf-font-display); font-size: var(--wf-title-size); font-weight: 700; line-height: var(--wf-title-line); }
    h2 { color: var(--wf-ink); font-family: var(--wf-font-display); font-size: 1.08rem; font-weight: 700; }
    .description { margin-top: 0.55rem; max-width: 640px; font-size: var(--wf-body-size); line-height: 1.55; }
    .primary-action { min-height: 38px; border: 1px solid var(--wf-ink); border-radius: var(--wf-radius-control); padding: 0 0.95rem; background: var(--wf-ink); color: var(--wf-canvas); font: inherit; font-size: 0.9rem; font-weight: 800; cursor: pointer; }
    .primary-action:disabled { opacity: .55; cursor: not-allowed; }
    .error-panel { border: 1px solid color-mix(in srgb, var(--wf-clay) 30%, white); border-radius: var(--wf-radius-panel); padding: .85rem 1rem; background: var(--wf-clay-50); color: var(--wf-clay); }
    .metrics-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .75rem; }
    .metric-card, .panel { border: 1px solid var(--wf-line); border-radius: var(--wf-radius-panel); background: var(--wf-canvas); box-shadow: var(--wf-shadow-soft); }
    .metric-card { display: grid; gap: .48rem; min-height: 110px; padding: .95rem; }
    .metric-card span { color: var(--wf-muted); font-size: var(--wf-meta-size); font-weight: 800; }
    .metric-card strong { color: var(--wf-ink); font-size: 1.8rem; font-weight: 900; line-height: 1; }
    .metric-card p { color: var(--wf-muted); font-size: var(--wf-meta-size); }
    .metric-card--success { box-shadow: inset 3px 0 0 var(--wf-moss), var(--wf-shadow-soft); }
    .metric-card--warning { box-shadow: inset 3px 0 0 #b7791f, var(--wf-shadow-soft); }
    .metric-card--danger { box-shadow: inset 3px 0 0 var(--wf-clay), var(--wf-shadow-soft); }
    .dashboard-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(320px, .6fr); gap: 1rem; }
    .panel { overflow: hidden; }
    .panel-header { display: flex; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--wf-line); padding: .95rem 1rem; }
    .chart-range { align-self: flex-start; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-control); padding: .38rem .7rem; background: var(--wf-canvas); color: var(--wf-ink); font-size: var(--wf-meta-size); font-weight: 800; box-shadow: 0 8px 20px rgba(16, 24, 40, .05); }
    .line-chart { position: relative; display: grid; gap: .72rem; padding: 1.1rem 1.25rem 1rem; background: var(--wf-canvas); }
    .line-chart svg { width: 100%; height: clamp(220px, 29vw, 315px); overflow: visible; background: var(--wf-canvas); margin-top: .35rem; }
    .grid-line { stroke: color-mix(in srgb, var(--wf-line) 72%, transparent); stroke-width: .42; vector-effect: non-scaling-stroke; }
    .line-area { opacity: .82; }
    .line-area--primary { fill: color-mix(in srgb, var(--wf-moss) 15%, transparent); }
    .line-area--muted { fill: color-mix(in srgb, var(--wf-sage, #9caf88) 24%, transparent); }
    .line-path { fill: none; stroke-width: 1.85; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; stroke-dasharray: 1; stroke-dashoffset: 1; animation: line-draw 900ms ease-out forwards; }
    .line-path--primary { stroke: var(--wf-moss); }
    .line-path--muted { stroke: color-mix(in srgb, var(--wf-moss) 38%, var(--wf-muted)); }
    .line-chart__labels { display: grid; grid-template-columns: repeat(18, minmax(0, 1fr)); gap: .2rem; color: var(--wf-muted); font-size: .66rem; font-weight: 700; }
    .line-chart__labels span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .line-chart__legend { display: flex; flex-wrap: wrap; justify-content: center; gap: .9rem; color: var(--wf-ink); font-size: var(--wf-meta-size); font-weight: 800; }
    .legend-item { display: inline-flex; align-items: center; gap: .35rem; }
    .legend-item::before { display: block; width: .5rem; height: .5rem; border-radius: 2px; background: color-mix(in srgb, var(--wf-moss) 38%, var(--wf-muted)); content: ''; }
    .legend-item--primary::before { background: var(--wf-moss); }
    .legend-item--muted::before { background: color-mix(in srgb, var(--wf-moss) 38%, var(--wf-muted)); }
    @keyframes line-draw { to { stroke-dashoffset: 0; } }
    @keyframes dot-fade { to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .line-path { animation: none; stroke-dashoffset: 0; } }
    .stack-list, .activity-grid { display: grid; gap: .65rem; padding: 1rem; }
    .stack-item, .activity-item { display: grid; gap: .25rem; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-control); padding: .8rem; background: var(--wf-canvas); }
    .stack-item strong, .activity-item strong { color: var(--wf-ink); font-size: var(--wf-role-size); }
    .stack-item span, .activity-item span { color: var(--wf-muted); font-size: var(--wf-meta-size); line-height: 1.45; }
    .activity-item em { color: var(--wf-muted); font-size: var(--wf-meta-size); font-style: normal; font-weight: 800; text-transform: capitalize; }
    .stack-item--warning, .activity-item--warning { box-shadow: inset 3px 0 0 #b7791f; }
    .stack-item--critical, .activity-item--danger { box-shadow: inset 3px 0 0 var(--wf-clay); }
    .stack-item--success, .activity-item--success { box-shadow: inset 3px 0 0 var(--wf-moss); }
    .table-shell { overflow-x: auto; }
    table { width: 100%; min-width: 900px; border-collapse: collapse; }
    th, td { border-bottom: 1px solid color-mix(in srgb, var(--wf-line) 72%, white); padding: .78rem 1rem; text-align: left; vertical-align: middle; }
    th { color: var(--wf-muted); background: color-mix(in srgb, var(--wf-oat) 58%, var(--wf-canvas)); font-size: var(--wf-table-header-size); font-weight: 900; text-transform: uppercase; }
    td { color: var(--wf-ink); font-size: var(--wf-body-size); }
    td strong, td span { display: block; }
    td span { margin-top: .12rem; color: var(--wf-muted); font-size: var(--wf-meta-size); }
    .status-text { color: var(--wf-ink); font-weight: 800; text-transform: capitalize; }
    .empty-copy { padding: 1rem; }
    @media (max-width: 980px) { .metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .dashboard-grid { grid-template-columns: 1fr; } }
    @media (max-width: 620px) { .page-header { flex-direction: column; align-items: stretch; } .metrics-grid { grid-template-columns: 1fr; } .line-chart__labels { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  `],
})
export class DashboardPage implements OnInit {
  protected readonly dashboardState = inject(DashboardStateService);

  ngOnInit(): void {
    this.dashboardState.loadDashboard();
  }
}
