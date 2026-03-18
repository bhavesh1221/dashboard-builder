import { GridsterItem } from 'angular-gridster2';

export type WidgetType = 'todo' | 'weather' | 'chart' | 'notes';

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  grid: GridsterItem;
  config?: Record<string, any>;
}

export interface WidgetDefinition {
  type: WidgetType;
  label: string;
  icon: string;
  description: string;
  defaultGrid: GridsterItem;
  defaultConfig?: Record<string, any>;
}

export const WIDGET_DEFINITIONS: WidgetDefinition[] = [
  {
    type: 'todo',
    label: 'To-Do List',
    icon: '✅',
    description: 'Manage tasks with CRUD operations',
    defaultGrid: { cols: 4, rows: 4, x: 0, y: 0 },
  },
  {
    type: 'weather',
    label: 'Weather',
    icon: '🌤️',
    description: 'Live weather for any city',
    defaultGrid: { cols: 3, rows: 3, x: 4, y: 0 },
    defaultConfig: { city: 'Mumbai' },
  },
  {
    type: 'chart',
    label: 'Chart',
    icon: '📊',
    description: 'Visualize metrics with bar/line charts',
    defaultGrid: { cols: 5, rows: 4, x: 7, y: 0 },
    defaultConfig: { chartType: 'bar', title: 'Monthly Metrics' },
  },
  {
    type: 'notes',
    label: 'Notes',
    icon: '📝',
    description: 'Sticky note with autosave',
    defaultGrid: { cols: 3, rows: 3, x: 0, y: 4 },
  },
];
