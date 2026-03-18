import { Injectable, signal } from '@angular/core';
import { DashboardWidget } from '../models/widget.model';

const MAX_HISTORY = 30;

@Injectable({ providedIn: 'root' })
export class HistoryService {
  private past: DashboardWidget[][] = [];
  private future: DashboardWidget[][] = [];

  canUndo = signal(false);
  canRedo = signal(false);

  /** Call this BEFORE applying a change */
  push(snapshot: DashboardWidget[]) {
    this.past.push(JSON.parse(JSON.stringify(snapshot)));
    if (this.past.length > MAX_HISTORY) this.past.shift();
    this.future = [];
    this.sync();
  }

  undo(current: DashboardWidget[]): DashboardWidget[] | null {
    if (!this.past.length) return null;
    this.future.unshift(JSON.parse(JSON.stringify(current)));
    const prev = this.past.pop()!;
    this.sync();
    return prev;
  }

  redo(current: DashboardWidget[]): DashboardWidget[] | null {
    if (!this.future.length) return null;
    this.past.push(JSON.parse(JSON.stringify(current)));
    const next = this.future.shift()!;
    this.sync();
    return next;
  }

  private sync() {
    this.canUndo.set(this.past.length > 0);
    this.canRedo.set(this.future.length > 0);
  }
}
