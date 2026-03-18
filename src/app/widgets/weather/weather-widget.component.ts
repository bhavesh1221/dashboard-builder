import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface WeatherData {
  city: string;
  temp: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
}

// Mock weather function (replace with OpenWeatherMap API key in real project)
function getMockWeather(city: string): WeatherData {
  const conditions = [
    { condition: 'Sunny', icon: '☀️' },
    { condition: 'Partly Cloudy', icon: '⛅' },
    { condition: 'Cloudy', icon: '☁️' },
    { condition: 'Rainy', icon: '🌧️' },
    { condition: 'Thunderstorm', icon: '⛈️' },
  ];
  const picked = conditions[Math.floor(Math.random() * conditions.length)];
  return {
    city,
    temp: Math.round(18 + Math.random() * 20),
    condition: picked.condition,
    icon: picked.icon,
    humidity: Math.round(40 + Math.random() * 50),
    windSpeed: Math.round(5 + Math.random() * 25),
    feelsLike: Math.round(16 + Math.random() * 20),
  };
}

@Component({
  selector: 'app-weather-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="weather-widget">
      @if (loading()) {
        <div class="loading">
          <span class="spinner">◌</span> Fetching weather...
        </div>
      } @else if (weather()) {
        <div class="weather-main">
          <div class="weather-icon">{{ weather()!.icon }}</div>
          <div class="temp-block">
            <span class="temp">{{ weather()!.temp }}°C</span>
            <span class="condition">{{ weather()!.condition }}</span>
          </div>
        </div>
        <div class="city-name">{{ weather()!.city }}</div>
        <div class="weather-details">
          <div class="detail">
            <span class="label">Humidity</span>
            <span class="value">{{ weather()!.humidity }}%</span>
          </div>
          <div class="detail">
            <span class="label">Wind</span>
            <span class="value">{{ weather()!.windSpeed }} km/h</span>
          </div>
          <div class="detail">
            <span class="label">Feels like</span>
            <span class="value">{{ weather()!.feelsLike }}°C</span>
          </div>
        </div>
        <button class="refresh-btn" (click)="fetchWeather()">↻ Refresh</button>
      }
    </div>
  `,
  styles: [`
    .weather-widget {
      display: flex; flex-direction: column; gap: 10px;
      height: 100%; align-items: center; text-align: center;
    }

    .loading {
      display: flex; align-items: center; gap: 8px; color: var(--text-muted, #6b7280);
      font-size: 0.85rem; margin: auto;
    }
    .spinner { animation: spin 1s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .weather-main {
      display: flex; align-items: center; justify-content: center;
      gap: 12px; margin-top: 8px;
    }
    .weather-icon { font-size: 3rem; }
    .temp-block { display: flex; flex-direction: column; align-items: flex-start; }
    .temp { font-size: 2.2rem; font-weight: 700; line-height: 1; }
    .condition { font-size: 0.85rem; color: var(--text-muted, #6b7280); }

    .city-name { font-size: 0.9rem; font-weight: 600; color: var(--text-muted, #6b7280); }

    .weather-details {
      display: flex; gap: 12px; justify-content: center;
      padding: 10px; background: var(--bg, #f0f2f7);
      border-radius: 10px; width: 100%;
    }
    .detail { display: flex; flex-direction: column; gap: 2px; }
    .label { font-size: 0.7rem; color: var(--text-muted, #6b7280); text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-size: 0.9rem; font-weight: 600; }

    .refresh-btn {
      font-size: 0.75rem; color: var(--accent, #6366f1); background: transparent;
      border: 1px solid var(--accent, #6366f1); border-radius: 6px;
      padding: 4px 12px; cursor: pointer; transition: all 0.15s;
    }
    .refresh-btn:hover { background: var(--accent, #6366f1); color: #fff; }
  `]
})
export class WeatherWidgetComponent implements OnInit {
  @Input() config?: Record<string, any>;

  weather = signal<WeatherData | null>(null);
  loading = signal(false);

  ngOnInit() { this.fetchWeather(); }

  fetchWeather() {
    const city = this.config?.['city'] || 'Mumbai';
    this.loading.set(true);
    this.weather.set(null);
    // Simulate API call delay
    setTimeout(() => {
      this.weather.set(getMockWeather(city));
      this.loading.set(false);
    }, 800);

    // --- REAL API (uncomment & add your API key) ---
    // this.http.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=YOUR_KEY&units=metric`)
    //   .subscribe({ next: (data: any) => { ... }, error: () => this.loading.set(false) });
  }
}
