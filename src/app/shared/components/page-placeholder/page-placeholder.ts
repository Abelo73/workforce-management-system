import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-page-placeholder',
  imports: [],
  templateUrl: './page-placeholder.html',
  styleUrl: './page-placeholder.scss',
})
export class PagePlaceholder {
  private readonly route = inject(ActivatedRoute);

  protected readonly title = signal(this.route.snapshot.data['title'] ?? 'Feature');
  protected readonly description = signal(
    this.route.snapshot.data['description'] ?? 'This feature will be implemented step by step.',
  );
}
