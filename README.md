<div align="center">

# 📊 MPPT Solar Charge Controller Dashboard
**Next-Generation Web Interface for ESP32 MPPT Systems**

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

*A gorgeous, real-time remote monitoring dashboard built exclusively for the Cloud-Synced ESP32 Hybrid MPPT Charge Controller.*

</div>

---

## 🌟 Overview
This project replaces the laggy, memory-intensive local web server originally embedded in the MPPT ESP32 firmware. By offloading the User Interface to a dedicated React Application and using **Supabase** as the cloud broker, you can now monitor and control your Solar Charge Controller from anywhere in the world, on any device.

## ✨ Features
- ⚡ **Real-Time Telemetry**: Instantly visualizes Solar Power, Battery Voltage, Charging Current, and System Temperatures.
- 📡 **Supabase Realtime**: Utilizes PostgreSQL triggers and WebSockets to update the UI the exact millisecond the ESP32 pushes new data, completely eliminating manual page refreshes.
- 📈 **Historical Analytics**: Tracks your Total Energy Yield (kWh), Energy Savings ($), and Peak Wattage over time using beautiful Recharts area graphs.
- 🎛️ **Two-Way Remote Control**: Change the ESP32's Fan Temperature thresholds, Voltage cutoffs, or toggle between MPPT / CC-CV Power Supply modes directly from your web browser.
- 🎨 **Premium Glassmorphism UI**: A stunning dark-mode aesthetic built with TailwindCSS and Lucide React icons.

## 📸 Screenshots
*(Add your screenshots here!)*
<!-- ![Dashboard View](/path/to/screenshot1.png) -->
<!-- ![Analytics View](/path/to/screenshot2.png) -->

## 💻 Tech Stack
- **Frontend**: React 18, TypeScript, Vite
- **Styling**: TailwindCSS
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Backend/Database**: Supabase (PostgreSQL + REST API + Realtime)

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18 or higher) installed on your machine.

### 1. Clone & Install
Clone the repository and install the NPM dependencies:
```bash
git clone https://github.com/sishanhewa/HYBRID-MPPT-PWM-SOLAR-CHARGE-CONTROLLER-Dashboard-App.git
cd HYBRID-MPPT-PWM-SOLAR-CHARGE-CONTROLLER-Dashboard-App
npm install
```

### 2. Environment Variables
Create a `.env` file in the root of the project. You will need your Supabase project URL and your public anonymous API key:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Start Development Server
Run the Vite development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to view the dashboard in your browser.

## 🗄️ Database Schema Requirement
To use this dashboard, your Supabase database must contain the following tables:
1. `telemetry_data`: Stores the active sensor telemetry (id, powerInput, voltageInput, etc.)
2. `device_settings`: Stores the user-configurable thresholds (id, voltageBatteryMax, enableFan, etc.)

*(Note: The ESP32 is responsible for patching Row `id=1` in `telemetry_data` every 5 seconds, and polling `device_settings` every 10 seconds).*

## 🤝 Contributing
Feel free to submit Pull Requests to improve the UI, add new chart types, or optimize the Supabase subscription hooks!

## 📜 License
This project is licensed under the MIT License.