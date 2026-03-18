import { Component, Input, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-notes-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="notes-widget">
      <textarea
        (mousedown)="$event.stopPropagation()"
        class="note-area"
        [(ngModel)]="content"
        (ngModelChange)="onContentChange()"
        placeholder="Start typing your note..."
      ></textarea>
      <div class="note-footer">
        <span class="char-count">{{ content.length }} chars</span>
        <span class="save-status" [class.saving]="saving()">
          {{ saving() ? '⟳ Saving...' : '✓ Saved' }}
        </span>
      </div>
    </div>
  `,
  styles: [`
    .notes-widget { display: flex; flex-direction: column; height: 100%; gap: 6px; }

    .note-area {
      flex: 1; padding: 10px; border-radius: 8px;
      border: 1px solid var(--border, #e2e6ef);
      background: var(--bg, #f0f2f7); color: var(--text, #1a1d2e);
      font-size: 0.875rem; line-height: 1.6; resize: none;
      font-family: inherit; outline: none;
      transition: border-color 0.2s;
    }
    .note-area:focus { border-color: var(--accent, #6366f1); }

    .note-footer {
      display: flex; justify-content: space-between;
      font-size: 0.72rem; color: var(--text-muted, #6b7280); padding: 0 2px;
    }
    .save-status { color: #10b981; }
    .save-status.saving { color: var(--text-muted, #6b7280); }
  `]
})
export class NotesWidgetComponent implements OnInit {
  @Input() widgetId!: string;

  content = '';
  saving = signal(false);
  private saveTimer?: ReturnType<typeof setTimeout>;

  private get storageKey() { return `widget_${this.widgetId}_notes`; }

  ngOnInit() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) this.content = saved;
  }

  onContentChange() {
    this.saving.set(true);
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      localStorage.setItem(this.storageKey, this.content);
      this.saving.set(false);
    }, 800); // Debounce 800ms
  }
}
