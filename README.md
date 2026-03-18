# WorkSpace — Dynamic Dashboard Builder

A customizable, drag-and-drop dashboard builder built with **Angular 17**, **TypeScript**, and **angular-gridster2**.

---

## Features

### Core
- **Drag & Drop Grid** — Move widgets freely using angular-gridster2
- **Resizable Widgets** — Resize from any corner/edge
- **4 Widget Types** — To-Do, Weather, Chart, Notes
- **Persistent Layout** — Full state saved to localStorage (layout + widget data)
- **Widget Settings Panel** — Rename widgets, configure per-widget options
- **Responsive** — Works on desktop, laptop, and tablet

### Bonus
- **Export / Import** dashboard config as JSON
- **Light / Dark Theme** with persistence
- **Undo / Redo** (Ctrl+Z / Ctrl+Y) with 30-step history
- **Toast Notifications** for all user actions
- **Keyboard Shortcuts** — Escape to close panels

---

## Architecture

```
src/app/
├── app.component.ts              # Root shell: header, grid canvas, layout orchestration
├── app.config.ts                 # Angular application config (providers)
│
├── core/
│   ├── models/
│   │   └── widget.model.ts       # WidgetType, DashboardWidget, WidgetDefinition interfaces
│   └── services/
│       ├── dashboard.service.ts  # Signal-based state + localStorage persistence
│       └── history.service.ts    # Undo/redo stack (30-step history)
│
├── widgets/
│   ├── todo/
│   │   └── todo-widget.component.ts     # CRUD tasks + filter tabs + inline editing
│   ├── weather/
│   │   └── weather-widget.component.ts  # Mock weather API (real API stub included)
│   ├── chart/
│   │   └── chart-widget.component.ts    # Chart.js bar / line / doughnut
│   └── notes/
│       └── notes-widget.component.ts    # Textarea with 800ms debounced autosave
│
└── shared/
    ├── widget-catalog/
    │   └── widget-catalog.component.ts      # Add-widget modal
    └── widget-settings-panel/
        └── widget-settings-panel.component.ts  # Settings sidebar
```

---

## 🔧 Tech Stack

| Concern | Technology |
|---|---|
| Framework | Angular 17 (standalone components) |
| Language | TypeScript (strict mode) |
| State | Angular Signals (`signal`, `computed`, `effect`) |
| Grid | angular-gridster2 |
| Charts | Chart.js |
| Styling | SCSS + CSS variables |
| Persistence | localStorage / IndexedDB-ready |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Angular CLI 17+

### Install
```bash
# Clone the repo
git clone https://github.com/your-username/dashboard-builder.git
cd dashboard-builder

# Install dependencies
npm install
```

### Run
```bash
ng serve
# Open http://localhost:4200
```

### Build
```bash
ng build --configuration production
```

---

## 🎮 Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Z` | Undo |
| `Ctrl + Y` / `Ctrl + Shift + Z` | Redo |
| `Escape` | Close settings panel / catalog |

---

## 🌦️ Real Weather API

The weather widget uses a mock by default. To use real data:

1. Get a free API key from [openweathermap.org](https://openweathermap.org/api)
2. In `weather-widget.component.ts`, replace the `getMockWeather()` call with:

```typescript
this.http.get(
  `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=YOUR_KEY&units=metric`
).subscribe((data: any) => {
  this.weather.set({
    city: data.name,
    temp: Math.round(data.main.temp),
    condition: data.weather[0].main,
    icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6),
    feelsLike: Math.round(data.main.feels_like),
  });
  this.loading.set(false);
});
```

---

## 📦 Widget Data Persistence

Each widget stores its data independently in localStorage:

| Widget | Storage Key |
|---|---|
| To-Do | `widget_{id}_todos` |
| Notes | `widget_{id}_notes` |
| Dashboard layout | `dashboard_layout` |
| Theme preference | `theme` |

When a widget is removed, its data is automatically cleaned up.
