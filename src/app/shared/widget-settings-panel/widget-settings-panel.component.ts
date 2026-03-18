import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardWidget } from '../../core/models/widget.model';

@Component({
  selector: 'app-widget-settings-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <aside class="settings-panel">
      <div class="panel-header">
        <h3>Widget Settings</h3>
        <button class="close-btn" (click)="close.emit()">✕</button>
      </div>

      <div class="settings-body">
        <!-- Common Settings -->
        <div class="setting-group">
          <label class="setting-label">Widget Name</label>
          <input
            class="setting-input"
            [(ngModel)]="title"
            placeholder="Widget title"
          />
        </div>

        <!-- Widget-Specific Settings -->
        @switch (widget.type) {
          @case ('weather') {
            <div class="setting-group">
              <label class="setting-label">City</label>
              <input
                class="setting-input"
                [(ngModel)]="configCity"
                placeholder="e.g. Mumbai"
              />
            </div>
          }
          @case ('chart') {
            <div class="setting-group">
              <label class="setting-label">Default Chart Type</label>
              <select class="setting-select" [(ngModel)]="configChartType">
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="doughnut">Doughnut</option>
              </select>
            </div>
          }
        }

        <!-- Size Info -->
        <div class="setting-group info-group">
          <span class="info-label">Position</span>
          <span class="info-value">Col {{ widget.grid.x }}, Row {{ widget.grid.y }}</span>
        </div>
        <div class="setting-group info-group">
          <span class="info-label">Size</span>
          <span class="info-value">{{ widget.grid.cols }} × {{ widget.grid.rows }}</span>
        </div>

        <button class="save-btn" (click)="save()">Apply Changes</button>
      </div>
    </aside>
  `,
  styles: [`
    .settings-panel {
      width: 260px; background: var(--surface, #fff);
      border-left: 1px solid var(--border, #e2e6ef);
      display: flex; flex-direction: column; flex-shrink: 0;
    }
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px; border-bottom: 1px solid var(--border, #e2e6ef);
    }
    h3 { margin: 0; font-size: 0.95rem; }
    .close-btn {
      width: 28px; height: 28px; border-radius: 7px; border: none;
      background: var(--bg, #f0f2f7); cursor: pointer; color: var(--text-muted, #6b7280);
    }

    .settings-body { padding: 16px; display: flex; flex-direction: column; gap: 16px; }

    .setting-group { display: flex; flex-direction: column; gap: 6px; }
    .setting-label { font-size: 0.75rem; font-weight: 600; color: var(--text-muted, #6b7280); text-transform: uppercase; letter-spacing: 0.05em; }

    .setting-input, .setting-select {
      padding: 8px 10px; border-radius: 8px;
      border: 1px solid var(--border, #e2e6ef);
      background: var(--bg, #f0f2f7); color: var(--text, #1a1d2e);
      font-size: 0.875rem; outline: none; width: 100%; box-sizing: border-box;
    }
    .setting-input:focus, .setting-select:focus { border-color: var(--accent, #6366f1); }

    .info-group { flex-direction: row; justify-content: space-between; align-items: center; }
    .info-label { font-size: 0.78rem; color: var(--text-muted, #6b7280); }
    .info-value { font-size: 0.78rem; font-weight: 600; font-variant-numeric: tabular-nums; }

    .save-btn {
      padding: 10px; border-radius: 10px; border: none;
      background: var(--accent, #6366f1); color: #fff;
      cursor: pointer; font-size: 0.875rem; font-weight: 600;
      transition: background 0.2s;
    }
    .save-btn:hover { background: var(--accent-hover, #4f46e5); }
  `]
})
export class WidgetSettingsPanelComponent implements OnInit {
  @Input() widget!: DashboardWidget;
  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<DashboardWidget>();

  title = '';
  configCity = '';
  configChartType = 'bar';

  ngOnInit() {
    this.title = this.widget.title;
    this.configCity = this.widget.config?.['city'] || 'Mumbai';
    this.configChartType = this.widget.config?.['chartType'] || 'bar';
  }

  save() {
    const updated: DashboardWidget = {
      ...this.widget,
      title: this.title,
      config: {
        ...this.widget.config,
        city: this.configCity,
        chartType: this.configChartType,
      }
    };
    this.update.emit(updated);
  }
}
