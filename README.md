# VOLTGUARD

Physics-aware ICS/SCADA intrusion detection prototype. This is a **browser simulation** of an industrial security operations center. It does not connect to real PLCs, plants, or networks.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:3000`). Skip the boot sequence at any time.

## Production build

```bash
npm run build
npm run preview
```

## What is simulated

- Plant telemetry (pumps, tanks, valves, PLCs, switches, HMI, turbine)
- Rule-based physics and cyber detection (not a trained ML model)
- Safe training scenarios that only change in-app state
- Incident workflow, analytics CSV export, and learning missions

Settings and mission XP persist in `localStorage`. No secrets or live OT integrations are included.
