import { Component, Input, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

@Component({
  selector: 'app-todo-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="todo-widget" (mousedown)="$event.stopPropagation()">
      <!-- Add Task -->
      <div class="add-row">
        <input
          class="task-input"
          [(ngModel)]="newTask"
          placeholder="Add a task..."
          (keyup.enter)="addTask()"
        />
        <button class="add-btn" (click)="addTask()">＋</button>
      </div>

      <!-- Filter Tabs -->
      <div class="filter-tabs">
        @for (f of ['all', 'active', 'done']; track f) {
          <button
            class="tab"
            [class.active]="filter() === f"
            (click)="setFilter(f)"
          >{{ f | titlecase }}</button>
        }
        <span class="count">{{ remaining() }} left</span>
      </div>

      <!-- Task List -->
      <ul class="task-list">
        @for (task of filteredTasks(); track task.id) {
          <li class="task-item" [class.done]="task.done">
            <input
              type="checkbox"
              [checked]="task.done"
              (change)="toggleTask(task.id)"
              class="check"
            />
            @if (editingId() === task.id) {
              <input
                class="edit-input"
                [value]="task.text"
                (blur)="saveEdit($event, task.id)"
                (keyup.enter)="saveEdit($event, task.id)"
                (keyup.escape)="editingId.set(null)"
                #editInput
                autofocus
              />
            } @else {
              <span class="task-text" (dblclick)="editingId.set(task.id)">{{ task.text }}</span>
            }
            <button class="del-btn" (click)="deleteTask(task.id)">✕</button>
          </li>
        }
        @empty {
          <li class="empty-msg">No tasks here 🎉</li>
        }
      </ul>

      @if (doneTasks().length > 0) {
        <button class="clear-btn" (click)="clearDone()">Clear completed</button>
      }
    </div>
  `,
  styles: [`
    .todo-widget { display: flex; flex-direction: column; gap: 10px; height: 100%; }

    .add-row { display: flex; gap: 6px; }
    .task-input {
      flex: 1; padding: 7px 10px; border-radius: 8px;
      border: 1px solid var(--border, #e2e6ef); background: var(--bg, #f0f2f7);
      color: var(--text, #1a1d2e); font-size: 0.85rem; outline: none;
    }
    .task-input:focus { border-color: var(--accent, #6366f1); }
    .add-btn {
      padding: 7px 12px; border-radius: 8px; border: none;
      background: var(--accent, #6366f1); color: #fff; cursor: pointer; font-size: 1rem;
    }

    .filter-tabs { display: flex; gap: 4px; align-items: center; }
    .tab {
      padding: 4px 10px; border-radius: 6px; border: 1px solid var(--border, #e2e6ef);
      background: transparent; color: var(--text-muted, #6b7280); cursor: pointer; font-size: 0.75rem;
    }
    .tab.active { background: var(--accent, #6366f1); color: #fff; border-color: transparent; }
    .count { margin-left: auto; font-size: 0.75rem; color: var(--text-muted, #6b7280); }

    .task-list { list-style: none; margin: 0; padding: 0; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 4px; }

    .task-item {
      display: flex; align-items: center; gap: 8px; padding: 6px 8px;
      border-radius: 8px; border: 1px solid var(--border, #e2e6ef);
      transition: background 0.15s;
    }
    .task-item:hover { background: var(--bg, #f0f2f7); }
    .task-item.done .task-text { text-decoration: line-through; opacity: 0.5; }

    .check { width: 16px; height: 16px; accent-color: var(--accent, #6366f1); cursor: pointer; }
    .task-text { flex: 1; font-size: 0.85rem; }
    .edit-input {
      flex: 1; padding: 2px 6px; border-radius: 4px;
      border: 1px solid var(--accent, #6366f1); background: transparent;
      color: var(--text, #1a1d2e); font-size: 0.85rem; outline: none;
    }
    .del-btn {
      width: 22px; height: 22px; border-radius: 5px; border: none;
      background: transparent; color: var(--text-muted, #6b7280); cursor: pointer; font-size: 0.7rem;
      opacity: 0; transition: opacity 0.15s;
    }
    .task-item:hover .del-btn { opacity: 1; }
    .del-btn:hover { color: var(--danger, #ef4444); background: #fef2f2; }

    .empty-msg { text-align: center; padding: 20px; color: var(--text-muted, #6b7280); font-size: 0.85rem; }

    .clear-btn {
      font-size: 0.75rem; color: var(--text-muted, #6b7280); background: transparent;
      border: none; cursor: pointer; text-decoration: underline; text-align: left;
    }
  `]
})
export class TodoWidgetComponent implements OnInit {
  @Input() widgetId!: string;

  newTask = '';
  todos = signal<TodoItem[]>([]);
  filter = signal<string>('all');
  editingId = signal<string | null>(null);

  filteredTasks = computed(() => {
    const f = this.filter();
    return this.todos().filter(t =>
      f === 'all' ? true : f === 'done' ? t.done : !t.done
    );
  });

  remaining = computed(() => this.todos().filter(t => !t.done).length);
  doneTasks = computed(() => this.todos().filter(t => t.done));

  private get storageKey() { return `widget_${this.widgetId}_todos`; }

  ngOnInit() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) this.todos.set(JSON.parse(saved));
  }

  private save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.todos()));
  }

  addTask() {
    const text = this.newTask.trim();
    if (!text) return;
    this.todos.update(ts => [...ts, { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() }]);
    this.newTask = '';
    this.save();
  }

  toggleTask(id: string) {
    this.todos.update(ts => ts.map(t => t.id === id ? { ...t, done: !t.done } : t));
    this.save();
  }

  deleteTask(id: string) {
    this.todos.update(ts => ts.filter(t => t.id !== id));
    this.save();
  }

  clearDone() {
    this.todos.update(ts => ts.filter(t => !t.done));
    this.save();
  }

  setFilter(f: string) { this.filter.set(f); }

  saveEdit(event: Event, id: string) {
    const text = (event.target as HTMLInputElement).value.trim();
    if (text) {
      this.todos.update(ts => ts.map(t => t.id === id ? { ...t, text } : t));
      this.save();
    }
    this.editingId.set(null);
  }
}
