# MPPT Solar Charge Controller Dashboard

A modern, responsive React Dashboard designed to monitor and control the Hybrid MPPT Solar Charge Controller over the internet. Built with React, Vite, TailwindCSS, and Lucide Icons.

## Features
- **Live Cloud Telemetry**: Connects directly to Supabase to fetch real-time MPPT telemetry (Voltage, Power, Current, Temperatures) pushed by the ESP32.
- **Historical Analytics**: Fetches historical data from the cloud to plot beautiful, interactive energy charts.
- **Remote Configuration**: Adjust hardware settings (Fan Temperature, Charge Limits, MPPT/PSU Mode) from the web, which are then synced to the ESP32.
- **Responsive UI**: Glassmorphism design system that works flawlessly on desktop and mobile.
- **Live Data Mode**: Instantly switches to real-time visual updates when the ESP32 broadcasts a new database row.

## Tech Stack
- **Framework**: React 18 + Vite
- **Styling**: TailwindCSS
- **Database / API**: Supabase (PostgreSQL + Realtime Subscriptions)
- **Icons**: Lucide React
- **Charts**: Recharts

## Getting Started

### Prerequisites
- Node.js (v18+)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/sishanhewa/HYBRID-MPPT-PWM-SOLAR-CHARGE-CONTROLLER-Dashboard-App.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Supabase Configuration
Create a `.env` file in the root directory and add your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Running Locally
Start the Vite development server:
```bash
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

## Database Schema
This dashboard expects a Supabase database with two primary tables:
- `telemetry_data`: Stores the live sensor readings (Watts, Volts, Amps, State).
- `device_settings`: Stores user-configurable parameters pulled by the ESP32.