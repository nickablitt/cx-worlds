# Ostend 2027 UCI Cyclo-cross World Championships — Unofficial Spectator PWA

An unofficial, mobile-first Progressive Web App for spectators attending the **2027 UCI Cyclo-cross World Championships** at **Wellington Hippodrome & North Sea Beach, Ostend, Belgium** on **29–31 January 2027**.

> **Disclaimer:** This is an unofficial, fan-built spectator guide and is not affiliated with the UCI, Flanders Classics, Belgian Cycling, or the City of Ostend.

## Features

- **3-Day Championship Schedule**: Full CET timetable across Friday 29 Jan (Mixed Team Relay & side events), Saturday 30 Jan (Women Junior, Men U23, Women Elite), and Sunday 31 Jan (Men Junior, Women U23, Men Elite), with live countdown, day switcher, and filterable views.
- **Riders & Contenders**: Defending 2026 Hulst World Champions across all 6 individual categories plus Women's Elite and Men's Elite contenders in national team kits and rainbow jerseys.
- **Interactive GPS Course Map**: Georeferenced Wellington Hippodrome & North Sea Beach course overlay on top of OpenStreetMap/Mapbox, with opacity blending, live GPS dot + accuracy ring, toggleable POI pins (entrances, iconic 21% bridge, beach sand loop, pits, Kusttram stops), and fine-tune alignment controls.
- **Ostend Travel Planner**:
  - **Getting There**: Multi-day leave-by calculator from GPS, Station Oostende, Bruges, Ghent, or Brussels-Midi, plus De Lijn Kusttram, NMBS rail, cycling, and Park & Ride guidance.
  - **Heading Home**: Fastest routes to Station Oostende, Oostende Koninginnelaan, Oostende Renbaan, Bruges, and Brussels-Midi.
- **Spectator Guide**: Presale vs. race-day ticket pricing, cashless venue info, North Sea winter packing tips, Belgian Worlds food & drink directory, accessibility, and official links (`ostend2027.com`, `uci.org`, `delijn.be`, `belgiantrain.be`).
- **Offline PWA**: Installable to iOS/Android home screens with Workbox caching of the app shell, course map, and viewed map tiles.

## Local Development

```bash
npm install
npm run dev
```

## Updating Event Details

All 3-day schedule timings, map POIs, travel hubs, ticket prices, food vendors, and course overlay bounds live in `src/data/eventData.ts`. Rider lists and defending champions live in `src/data/ridersData.ts`.
