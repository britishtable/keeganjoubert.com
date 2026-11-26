# keeganjoubert.com

My personal site: the apps I've built and the mountains I spend my weekends in.

One route line runs down the home page, through each project's problem, approach and result, and ends on the
mountains around Cape Town. The hero terrain is drawn from real elevation data (Copernicus GLO-30), and each project
has a small hands-on demo.

## Stack

[Astro](https://astro.build) (static), TypeScript, Geist, d3-contour and geotiff at build time. Hosted on Cloudflare
Pages.

## Working on it

```sh
npm install
npm run dev          # local site
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright, uses the installed Edge)
npm run prelaunch    # build, and fail if anything marked TODO would ship
npm run lighthouse   # Lighthouse CI against the build
npm run terrain      # regenerate the hero terrain from elevation data
```

## Credits

Map data © OpenStreetMap contributors. Elevation: Copernicus DEM (GLO-30).
