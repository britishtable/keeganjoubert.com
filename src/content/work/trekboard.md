---
name: "TrekBoard"
color: "var(--trek)"
icon: "/icons/trekboard.svg"
summary: "A map-first travel companion: plan a trip on a map, day by day, and keep it with you offline."
links:
  - { label: "Open TrekBoard", url: "https://britishtable.github.io/TrekBoard/" }
  - { label: "Code on GitHub", url: "https://github.com/britishtable/TrekBoard" }
---

## The problem

I wanted one place to plan a trip, record it while travelling, and look back on it afterwards. My plans ended up spread
across tabs, notes and screenshots, with no sense of where anything actually was.

## What already existed, and where it fell short

Apps like Wanderlog inspired it, but I wanted something pared down to the parts that matter day to day, with nothing
to sign up for.

## What I built

A map-first travel planner that runs in the browser as a Progressive Web App:

- **Drop pins** for the places you want to go, and organise them **by category and by day**.
- **See the whole trip** laid out on the map.
- **Works offline**, and installs like a normal app on a laptop or phone.
- **No account, nothing to configure:** it's built on a free stack with no API keys, and everything is saved on your
  device.

It's React and TypeScript, with MapLibre for the map.

## Decisions

- **The map comes first.** Lists are how other planners start; I wanted to see where everything was.
- **No sign-up.** A travel companion should open instantly, including somewhere with no signal.
- **Pared down.** It started as a tool for a trip of my own, so it keeps only the parts that matter day to day.

## Result

Live and free to use at britishtable.github.io/TrekBoard.
