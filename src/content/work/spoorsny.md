---
name: "Spoorsny"
color: "var(--spoor)"
icon: "/icons/spoorsny.svg"
summary: "A hiking app for the Western Cape: planning, on the trail, and reports from other hikers, in one app."
links:
  - { label: "Early web preview", url: "https://spoorsny.app/" }
  - { label: "Code on GitHub", url: "https://github.com/britishtable/Spoorsny" }
app: { url: "https://spoorsny.app/", category: "TravelApplication", os: "Web" }
---

## The problem

I hike and scramble around Cape Town most weekends. Mountain Meanders is the best route knowledge in the region and
it's great for planning, but it's a wiki you read at home, not something you use halfway up a ravine.

## What already existed, and where it fell short

On the day, the options are apps like AllTrails and Gaia GPS. They lock a lot behind premium, they miss many of the
Cape's niche routes, and they don't reach what this kind of app could be. Planning happens in one place, navigating in
another, and what other hikers found that week lives nowhere at all.

## What I'm building

One app for the whole hike: planning, on the trail, and community reports.

- **Route library:** 184 routes catalogued from Mountain Meanders, with the 133 around Cape Town live in the preview.
- **A map made for hiking:** contours, hillshade and named paths, served from static files so it can work offline.
- **Route lines and elevation profiles:** I draw the lines by hand from each route's description and my own
  experience of walking it, and the elevation comes from Copernicus data.
- **Accounts**, live now with email sign-in, behind a Java API whose contract generates the app's typed client, so
  the two can't drift apart.

It's a SvelteKit app with a Spring Boot and PostGIS server, and Python tools that turn the wiki into data.

## Decisions

- **Safety is never paywalled.** Live position, reports and check-ins stay free. Premium is for extras like the route
  planner, stats and GPX export.
- **Open content stays open.** Mountain Meanders is licensed CC BY-SA, so its routes stay free and credited.
- **Privacy by default.** No public live location and no public planned hikes, ever.
- **One front end, three platforms.** The web app will be wrapped for Android and iOS instead of rewritten. I built a
  background-GPS test first to check that holds up.
- **Heavy promises last.** Releases are ordered by what they commit me to, not by effort: check-in alerts to emergency
  contacts come only once everything under them is proven.

## Status

In development. The web preview has 133 routes around Cape Town, and accounts are live. Offline maps and the phone apps
are the rest of the current release.

## What's next

Live position on a route, offline maps, structured reviews and day-by-day trail reports, then friends and planned
group hikes, conditions (wind, fire danger, tides, daylight), and check-in with escalation.
