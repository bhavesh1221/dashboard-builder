import { Injectable, signal } from '@angular/core';
import { DashboardWidget, WidgetType, WIDGET_DEFINITIONS } from '../models/widget.model';
import { HistoryService } from './history.service';

const STORAGE_KEY = 'dashboard_layout';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private _widgets = signal<DashboardWidget[]>([]);
  readonly widgets = this._widgets.asReadonly();

  constructor(private history: HistoryService) {}

  loadLayout() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { this._widgets.set(JSON.parse(saved)); } catch { this._widgets.set([]); }
    }
  }

  saveLayout() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this._widgets()));
  }

  addWidget(type: WidgetType) {
    this.history.push(this._widgets());
    const def = WIDGET_DEFINITIONS.find(d => d.type === type)!;
    const usedRows = this._widgets().reduce((max, w) => Math.max(max, w.grid.y + w.grid.rows), 0);
    const widget: DashboardWidget = {
      id: crypto.randomUUID(),
      type,
      title: def.label,
      grid: { ...def.defaultGrid, x: 0, y: usedRows },
      config: def.defaultConfig ? { ...def.defaultConfig } : {},
    };
    this._widgets.update(ws => [...ws, widget]);
    this.saveLayout();
  }

  removeWidget(id: string) {
    this.history.push(this._widgets());
    this._widgets.update(ws => ws.filter(w => w.id !== id));
    localStorage.removeItem(`widget_${id}_todos`);
    localStorage.removeItem(`widget_${id}_notes`);
    this.saveLayout();
  }

  updateWidget(updated: DashboardWidget) {
    this.history.push(this._widgets());
    this._widgets.update(ws => ws.map(w => w.id === updated.id ? { ...updated } : w));
    this.saveLayout();
  }

  undo() {
    const prev = this.history.undo(this._widgets());
    if (prev) { this._widgets.set(prev); this.saveLayout(); }
  }

  redo() {
    const next = this.history.redo(this._widgets());
    if (next) { this._widgets.set(next); this.saveLayout(); }
  }

  exportConfig(): string {
    return JSON.stringify(this._widgets(), null, 2);
  }

  importConfig(json: string) {
    this.history.push(this._widgets());
    const widgets: DashboardWidget[] = JSON.parse(json);
    this._widgets.set(widgets);
    this.saveLayout();
  }
}
