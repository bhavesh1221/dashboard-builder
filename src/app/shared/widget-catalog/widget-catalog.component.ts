import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WIDGET_DEFINITIONS, WidgetType } from '../../core/models/widget.model';

@Component({
  selector: 'app-widget-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Widget Catalog</h2>
          <button class="close-btn" (click)="close.emit()">✕</button>
        </div>
        <p class="modal-sub">Choose a widget to add to your dashboard</p>
        <div class="catalog-grid">
          @for (def of widgets; track def.type) {
            <button class="catalog-card" (click)="add.emit(def.type)">
              <span class="catalog-icon">{{ def.icon }}</span>
              <span class="catalog-label">{{ def.label }}</span>
              <span class="catalog-desc">{{ def.description }}</span>
            </button>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.5);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; backdrop-filter: blur(4px);
    }
    .modal {
      background: var(--surface, #fff); border-radius: 16px;
      padding: 28px; width: min(500px, 90vw);
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;
    }
    h2 { font-size: 1.25rem; margin: 0; }
    .close-btn {
      width: 30px; height: 30px; border-radius: 8px; border: none;
      background: var(--bg, #f0f2f7); cursor: pointer; color: var(--text-muted, #6b7280);
    }
    .modal-sub { color: var(--text-muted, #6b7280); font-size: 0.85rem; margin: 0 0 20px; }

    .catalog-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .catalog-card {
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      padding: 20px 16px; border-radius: 12px;
      border: 2px solid var(--border, #e2e6ef);
      background: var(--bg, #f0f2f7); cursor: pointer;
      transition: all 0.2s; text-align: center;
    }
    .catalog-card:hover {
      border-color: var(--accent, #6366f1);
      background: var(--surface, #fff);
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(99, 102, 241, 0.15);
    }
    .catalog-icon { font-size: 2rem; }
    .catalog-label { font-weight: 600; font-size: 0.9rem; color: var(--text, #1a1d2e); }
    .catalog-desc { font-size: 0.75rem; color: var(--text-muted, #6b7280); line-height: 1.4; }
  `]
})
export class WidgetCatalogComponent {
  @Output() add = new EventEmitter<WidgetType>();
  @Output() close = new EventEmitter<void>();

  widgets = WIDGET_DEFINITIONS;
}
