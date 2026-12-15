# Masar | مسار - Truck Readiness Platform

CPIT-405 Internet Applications, King Abdulaziz University. Final project.

Masar is a bilingual (Arabic / English) React web app that helps logistics companies decide whether a truck is ready for its next trip. It looks at how much the truck has been used since its last periodic maintenance, its open faults, the trip distance, the road type and the weather at the destination. Then it gives one of three decisions: **Ready**, **Needs check** or **Not ready**, with the reasons and recommended actions.

**Live demo:** https://masar-405.netlify.app

---

## Team

| Name | Role |
| --- | --- |
| Mawaddah Asiri | Project lead: app architecture and React development, all pages and reusable components, trip readiness model, state management (Context API, localStorage), routing and role-based access, Arabic / English with RTL, search and filtering, accessibility, GitHub repository and Netlify deployment |
| Danah Alamri | Front-end (UI and styling), presentation |
| Dima Albaity | API integration (OSRM and Open-Meteo), documentation, presentation |

---

## Features

- **Sign-in with roles:** system admin, fleet manager and technician. Each role sees only the pages it needs.
- **Dashboard:** fleet KPIs, health score per truck, ready / needs check / not ready breakdown, alerts and recent trips.
- **Truck management:** add trucks, view details, report and resolve faults, and see each truck's maintenance history.
- **Trip readiness check:** pick a truck, a route and a road type. The app gets the real road distance and current weather from external APIs, calculates a risk score, explains the decision and draws the route on a map.
- **Trips:** start approved trips, complete them (this updates the truck's odometer) and track delays.
- **Maintenance:** technicians record periodic maintenance. This resets the truck's baseline and closes its open faults.
- **Alerts:** delayed trips (driver and vehicle safety check), critical faults, and trucks that are overdue or close to their service.
- **User management:** only the admin creates user accounts.
- **Search and filtering:** search trucks by plate or model and trips by ID, driver or plate, and filter both by status.
- **Feedback:** form validation, loading indicators while the APIs respond, and clear error and success messages.
- **Accessibility:** labelled form fields, screen-reader announcements for results and errors, and visible keyboard focus.
- **Arabic / English** with full right-to-left layout, plus a responsive design for mobile.

## Technologies

| Area | Tools |
| --- | --- |
| Front-end | React 19, Vite, React Router |
| Map | Leaflet, React-Leaflet, OpenStreetMap tiles |
| Data storage | Browser `localStorage` (demo data loads on first visit) |
| Deployment | Netlify or Vercel |

## External APIs

| API | Use | Key needed |
| --- | --- | --- |
| [OSRM](https://project-osrm.org/) (`router.project-osrm.org`) | Road distance, duration and route shape between two cities | No |
| [Open-Meteo](https://open-meteo.com/) | Current temperature, wind and rain at the destination | No |
| [OpenStreetMap](https://www.openstreetmap.org/) tiles | Map background | No |

If the routing API is unavailable, the app estimates the distance from the straight-line distance and shows a notice. This way the demo still works.

## How the readiness decision works

1. **Effective wear:** trip distance × road factor (highway 1.0, urban 1.2, mountain 1.4, desert 1.5).
2. **Projected usage:** (km since last service + effective wear) ÷ service interval.
3. **Risk score (0–100):** projected usage, truck age, open faults by severity, trip length and weather (heat ≥ 45°C, wind ≥ 45 km/h, rain).
4. **Decision:**
   - **Not ready:** a critical fault, projected usage ≥ 110%, or risk ≥ 70
   - **Needs check:** projected usage ≥ 90%, risk ≥ 45, or any open fault
   - **Ready:** everything else

The logic is in `src/utils/readiness.js`.

---

## Installation

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone <your-repo-url>
cd masar
npm install
npm run dev
```

Open http://localhost:5173.

Production build:

```bash
npm run build      # output goes to dist/
npm run preview    # serve the build locally
```

## Usage

Sign in with one of the demo accounts (you can also click them on the login page):

| Role | Email | Password |
| --- | --- | --- |
| System admin | admin@masar.sa | admin123 |
| Fleet manager | manager@masar.sa | manager123 |
| Technician | tech@masar.sa | tech123 |

Suggested demo flow:

1. Sign in as **fleet manager**. Review the dashboard and alerts.
2. Open **Trip readiness check**. Choose truck `KSA 7780`, Jeddah → Riyadh, highway. You get **Ready**. Approve the trip.
3. Check truck `JED 3409` on the same route. You get **Not ready** because of the critical fault.
4. Sign in as **technician**. Record maintenance for `JED 3409`, then check it again as the manager.
5. Sign in as **admin**. Add a user. Use **Reset demo data** to start over.

## Deployment

**Netlify:** connect the GitHub repo. Build command `npm run build`, publish directory `dist`. `public/_redirects` already handles page refreshes.

**Vercel:** import the repo. Vercel detects Vite automatically, and `vercel.json` already handles page refreshes.

## Project structure

```
src/
  main.jsx            App entry point
  App.jsx             Routes and role-based route guard
  index.css           Styles (CSS3, responsive, RTL-aware)
  context/
    store.jsx         App state with Context API: auth, trucks, trips, alerts (saved in localStorage)
    i18n.jsx          Arabic / English text and RTL switching
  utils/
    api.js            OSRM and Open-Meteo calls with timeout and fallback
    readiness.js      Health score and trip readiness model
    access.js         Which roles can open each page
    format.js         Date formatting and search helpers
  data/               Demo data and Saudi city coordinates
  components/         Layout, Badge, FilterBar (reusable)
  pages/              Login, Dashboard, Trucks, TruckDetails, TripCheck,
                      Trips, Maintenance, Alerts, Users, NotFound
```

## Limitations and future work

- Data is stored in the browser only. A full version would use a back-end (FastAPI + PostgreSQL) with hashed passwords and real authentication.
- The readiness model uses rules. The full Masar graduation project replaces it with a machine-learning model trained on real truck data.
- Trip delays are calculated from the expected duration, not live GPS tracking.
