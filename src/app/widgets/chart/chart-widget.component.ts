import { Component, Input, OnInit, AfterViewInit, ElementRef, ViewChild, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const MOCK_DATA = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: {
    revenue: [42000, 55000, 48000, 67000, 72000, 89000],
    users: [1200, 1900, 1700, 2300, 2800, 3400],
    tasks: [34, 52, 41, 68, 73, 91],
  }
};

@Component({
  selector: 'app-chart-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chart-widget">
      <div class="chart-controls">
        <select class="ctrl-select" [(ngModel)]="chartType" (change)="updateChart()">
          <option value="bar">Bar</option>
          <option value="line">Line</option>
          <option value="doughnut">Doughnut</option>
        </select>
        <select class="ctrl-select" [(ngModel)]="dataset" (change)="updateChart()">
          <option value="revenue">Revenue</option>
          <option value="users">Users</option>
          <option value="tasks">Tasks</option>
        </select>
      </div>
      <div class="chart-container">
        <canvas #chartCanvas></canvas>
      </div>
    </div>
  `,
  styles: [`
    .chart-widget { display: flex; flex-direction: column; gap: 10px; height: 100%; }
    .chart-controls { display: flex; gap: 8px; }
    .ctrl-select {
      flex: 1; padding: 5px 8px; border-radius: 7px;
      border: 1px solid var(--border, #e2e6ef);
      background: var(--bg, #f0f2f7); color: var(--text, #1a1d2e);
      font-size: 0.8rem; cursor: pointer; outline: none;
    }
    .chart-container { flex: 1; position: relative; min-height: 0; }
    canvas { width: 100% !important; height: 100% !important; }
  `]
})
export class ChartWidgetComponent implements OnInit, AfterViewInit {
  @Input() config?: Record<string, any>;
  @ViewChild('chartCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  chartType: 'bar' | 'line' | 'doughnut' = 'bar';
  dataset: keyof typeof MOCK_DATA.datasets = 'revenue';
  private chart?: Chart;

  ngOnInit() {
    if (this.config?.['chartType']) this.chartType = this.config['chartType'];
  }

  ngAfterViewInit() {
    this.buildChart();
  }

  buildChart() {
    if (this.chart) { this.chart.destroy(); }
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const isDark = document.body.classList.contains('dark');
    const textColor = isDark ? '#e8eaf6' : '#1a1d2e';
    const gridColor = isDark ? '#2d3148' : '#e2e6ef';

    const data = MOCK_DATA.datasets[this.dataset];
    const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

    this.chart = new Chart(ctx, {
      type: this.chartType,
      data: {
        labels: this.chartType === 'doughnut' ? MOCK_DATA.labels : MOCK_DATA.labels,
        datasets: [{
          label: this.dataset,
          data,
          backgroundColor: this.chartType === 'doughnut' ? colors : '#6366f188',
          borderColor: this.chartType === 'doughnut' ? colors : '#6366f1',
          borderWidth: 2,
          borderRadius: this.chartType === 'bar' ? 6 : 0,
          tension: 0.4,
          fill: this.chartType === 'line',
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: this.chartType === 'doughnut', labels: { color: textColor, font: { size: 11 } } },
        },
        scales: this.chartType === 'doughnut' ? {} : {
          x: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
          y: { ticks: { color: textColor, font: { size: 11 } }, grid: { color: gridColor } },
        },
      }
    });
  }

  updateChart() { this.buildChart(); }
}
