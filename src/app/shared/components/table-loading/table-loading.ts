import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-table-loading',
  template: `
    <div class="table-loading" aria-live="polite" aria-busy="true">
      <div class="loading-bar" aria-hidden="true"></div>

      <table>
        <thead>
          <tr>
            @for (column of columnItems(); track column) {
              <th><span></span></th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rowItems(); track row) {
            <tr>
              @for (column of columnItems(); track column) {
                <td>
                  <span class="skeleton" [class.skeleton--wide]="column === 1"></span>
                  @if (column === 1) {
                    <span class="skeleton skeleton--short"></span>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-loading {
      position: relative;
      overflow-x: auto;
      background: var(--wf-canvas);
    }

    .loading-bar {
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      z-index: 1;
      height: 3px;
      overflow: hidden;
      background: var(--wf-olive-50);
    }

    .loading-bar::after {
      position: absolute;
      top: 0;
      bottom: 0;
      left: -35%;
      width: 35%;
      background: var(--wf-moss);
      content: '';
      animation: loading-slide 1s ease-in-out infinite;
    }

    table {
      width: 100%;
      min-width: 1040px;
      border-collapse: collapse;
    }

    th,
    td {
      border-bottom: 1px solid color-mix(in srgb, var(--wf-line) 72%, white);
      padding: 0.78rem 1rem;
      text-align: left;
      vertical-align: middle;
    }

    th {
      background: color-mix(in srgb, var(--wf-oat) 58%, var(--wf-canvas));
    }

    th span,
    .skeleton {
      display: block;
      height: 0.74rem;
      border-radius: 999px;
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--wf-line) 68%, white) 0%,
        color-mix(in srgb, var(--wf-oat) 72%, white) 45%,
        color-mix(in srgb, var(--wf-line) 68%, white) 100%
      );
      background-size: 220% 100%;
      animation: skeleton-shimmer 1.25s ease-in-out infinite;
    }

    th span {
      width: 58%;
    }

    .skeleton {
      width: 72%;
      height: 0.86rem;
    }

    .skeleton--wide {
      width: 88%;
    }

    .skeleton--short {
      width: 46%;
      height: 0.68rem;
      margin-top: 0.44rem;
      opacity: 0.78;
    }

    @keyframes loading-slide {
      from { transform: translateX(0); }
      to { transform: translateX(390%); }
    }

    @keyframes skeleton-shimmer {
      from { background-position: 160% 0; }
      to { background-position: -60% 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .loading-bar::after,
      th span,
      .skeleton {
        animation: none;
      }

      .loading-bar::after {
        left: 0;
        width: 100%;
      }
    }
  `],
})
export class TableLoading {
  readonly rows = input(5);
  readonly columns = input(7);

  protected readonly rowItems = computed(() =>
    Array.from({ length: Math.max(1, this.rows()) }, (_, index) => index + 1),
  );
  protected readonly columnItems = computed(() =>
    Array.from({ length: Math.max(1, this.columns()) }, (_, index) => index + 1),
  );
}
