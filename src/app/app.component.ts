import { Component, OnInit, signal, computed, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridsterModule, GridsterConfig } from 'angular-gridster2';
import { WidgetType, DashboardWidget } from './core/models/widget.model';
import { DashboardService } from './core/services/dashboard.service';
import { HistoryService } from './core/services/history.service';
import { TodoWidgetComponent } from './widgets/todo/todo-widget.component';
import { WeatherWidgetComponent } from './widgets/weather/weather-widget.component';
import { ChartWidgetComponent } from './widgets/chart/chart-widget.component';
import { NotesWidgetComponent } from './widgets/notes/notes-widget.component';
import { WidgetSettingsPanelComponent } from './shared/widget-settings-panel/widget-settings-panel.component';
import { WidgetCatalogComponent } from './shared/widget-catalog/widget-catalog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    GridsterModule,
    TodoWidgetComponent,
    WeatherWidgetComponent,
    ChartWidgetComponent,
    NotesWidgetComponent,
    WidgetSettingsPanelComponent,
    WidgetCatalogComponent,
  ],
  templateUrl: './app.component.html',
  styles: [`
    :host { display: block; height: 100vh; }
    .app-shell {
      --bg: #f0f2f7; --surface: #ffffff; --border: #e2e6ef;
      --text: #1a1d2e; --text-muted: #6b7280; --accent: #6366f1;
      --accent-hover: #4f46e5; --danger: #ef4444;
      --shadow: 0 2px 12px rgba(0,0,0,0.08); --radius: 12px;
      background: var(--bg); color: var(--text); height: 100vh;
      display: flex; flex-direction: column;
      font-family: 'DM Sans', sans-serif; transition: background 0.3s, color 0.3s;
    }
    .app-shell.dark {
      --bg: #0f1117; --surface: #1a1d2e; --border: #2d3148;
      --text: #e8eaf6; --text-muted: #9196b3; --shadow: 0 2px 12px rgba(0,0,0,0.4);
    }
    .top-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 24px; height: 60px; background: var(--surface);
      border-bottom: 1px solid var(--border); z-index: 10; flex-shrink: 0; gap: 12px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.1rem; }
    .brand-icon { font-size: 1.4rem; color: var(--accent); }
    .top-actions { display: flex; align-items: center; gap: 8px; }
    .btn-group { display: flex; gap: 2px; }
    .action-btn {
      display: flex; align-items: center; gap: 6px; padding: 8px 14px;
      border-radius: 8px; background: var(--accent); color: #fff;
      border: none; cursor: pointer; font-size: 0.85rem; font-weight: 600;
      transition: background 0.2s, opacity 0.2s; white-space: nowrap;
    }
    .action-btn:hover:not(:disabled) { background: var(--accent-hover); }
    .action-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    .action-btn.ghost { background: transparent; color: var(--text); border: 1px solid var(--border); }
    .action-btn.ghost:hover:not(:disabled) { background: var(--border); }
    .action-btn.icon-only { padding: 8px 10px; }
    .file-label { cursor: pointer; }
    .theme-toggle {
      width: 38px; height: 38px; border-radius: 8px;
      border: 1px solid var(--border); background: transparent; cursor: pointer; font-size: 1.1rem;
    }
    .main-layout { display: flex; flex: 1; overflow: hidden; }
    .canvas-area { flex: 1; overflow-y: auto; padding: 16px; }
    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; height: 70vh; color: var(--text-muted); text-align: center; gap: 12px;
    }
    .empty-icon { font-size: 4rem; opacity: 0.25; }
    .empty-state h2 { font-size: 1.5rem; color: var(--text); margin: 0; }
    .empty-state p { margin: 0; font-size: 0.9rem; }
    .widget-card {
      display: flex; flex-direction: column; height: 100%;
      background: var(--surface); border-radius: var(--radius);
      border: 2px solid transparent; box-shadow: var(--shadow);
      overflow: hidden; transition: border-color 0.2s, box-shadow 0.2s;
    }
    .widget-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.12); }
    .widget-card.selected { border-color: var(--accent); }
    .widget-header {
      display: flex; align-items: center; gap: 8px;
      padding: 9px 12px; border-bottom: 1px solid var(--border);
      background: var(--surface); flex-shrink: 0; cursor: grab;
    }
    .widget-header:active { cursor: grabbing; }
    .widget-type-badge { font-size: 0.9rem; }
    .widget-title { font-weight: 600; font-size: 0.85rem; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .widget-actions { display: flex; gap: 4px; }
    .icon-btn {
      width: 26px; height: 26px; border-radius: 6px; border: none;
      background: transparent; cursor: pointer; color: var(--text-muted); font-size: 0.8rem;
      display: flex; align-items: center; justify-content: center; transition: all 0.15s;
    }
    .icon-btn:hover { background: var(--border); color: var(--text); }
    .icon-btn.danger:hover { background: #fef2f2; color: var(--danger); }
    .widget-body { flex: 1; overflow: auto; padding: 12px; min-height: 0; }
    gridster { background: transparent !important; }
    .toast {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      background: var(--text); color: var(--surface);
      padding: 10px 20px; border-radius: 10px; font-size: 0.85rem; font-weight: 500;
      z-index: 9999; pointer-events: none;
      animation: fadeInUp 0.2s ease, fadeOut 0.3s ease 1.7s forwards;
    }
    @keyframes fadeInUp { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }
    @keyframes fadeOut { to { opacity: 0; } }
    @media (max-width: 768px) {
      .top-bar { padding: 10px 12px; height: auto; flex-wrap: wrap; }
      .top-actions { gap: 6px; flex-wrap: wrap; }
    }
  `]
})
export class AppComponent implements OnInit {
  isDark = signal(false);
  showCatalog = signal(false);
  selectedWidget = signal<DashboardWidget | null>(null);
  toast = signal<string | null>(null);

  widgets = computed(() => this.dashboardService.widgets());
  canUndo = computed(() => this.historyService.canUndo());
  canRedo = computed(() => this.historyService.canRedo());

  private readonly TYPE_ICONS: Record<string, string> = {
    todo: '✅', weather: '🌤️', chart: '📊', notes: '📝',
  };

  gridOptions: GridsterConfig = {
    draggable: { enabled: true, dragHandleClass: 'widget-header' },
    resizable: { enabled: true },
    pushItems: true,
    minCols: 12, maxCols: 12, minRows: 8, margin: 12,
    itemChangeCallback: () => this.dashboardService.saveLayout(),
    itemResizeCallback: () => this.dashboardService.saveLayout(),
  };

  constructor(private dashboardService: DashboardService, private historyService: HistoryService) {
    effect(() => { document.documentElement.classList.toggle('dark', this.isDark()); });
  }

  ngOnInit() {
    this.dashboardService.loadLayout();
    if (localStorage.getItem('theme') === 'dark') this.isDark.set(true);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); this.undo(); }
    if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); this.redo(); }
    if (e.key === 'Escape') { this.closeSettings(); this.showCatalog.set(false); }
  }

  getTypeIcon(type: string) { return this.TYPE_ICONS[type] ?? '◻'; }
  toggleTheme() { this.isDark.update(v => !v); localStorage.setItem('theme', this.isDark() ? 'dark' : 'light'); }
  toggleCatalog() { this.showCatalog.update(v => !v); }

  addWidget(type: WidgetType) { this.dashboardService.addWidget(type); this.showCatalog.set(false); this.showToast('Widget added'); }
  removeWidget(id: string) {
    if (this.selectedWidget()?.id === id) this.selectedWidget.set(null);
    this.dashboardService.removeWidget(id); this.showToast('Widget removed');
  }
  selectWidget(widget: DashboardWidget) { this.selectedWidget.set(widget); }
  closeSettings() { this.selectedWidget.set(null); }
  updateWidget(widget: DashboardWidget) { this.dashboardService.updateWidget(widget); this.selectedWidget.set(widget); this.showToast('Settings saved'); }
  undo() { this.dashboardService.undo(); this.showToast('Undone'); }
  redo() { this.dashboardService.redo(); this.showToast('Redone'); }

  exportConfig() {
    const blob = new Blob([this.dashboardService.exportConfig()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'dashboard-config.json'; a.click();
    URL.revokeObjectURL(url); this.showToast('Dashboard exported');
  }

  importConfig(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try { this.dashboardService.importConfig(e.target?.result as string); this.showToast('Dashboard imported'); }
      catch { this.showToast('Invalid config file'); }
    };
    reader.readAsText(file);
    (event.target as HTMLInputElement).value = '';
  }

  private toastTimer?: ReturnType<typeof setTimeout>;
  showToast(msg: string) {
    clearTimeout(this.toastTimer);
    this.toast.set(msg);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2000);
  }
}
