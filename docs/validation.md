# Validation log (working notes, all numbers from real runs)

## 1. Sun position: our SPICE calculation vs JPL Horizons
Site: -89.7668 lat, -171.87 E lon, height 0 m. Times: 2026-11-15 00:00-06:00 UTC, hourly (7 points).
Horizons settings: observer table, CENTER='coord@301', apparent az/el, airless.
Result: |difference| in azimuth and elevation <= 0.00001 deg at all 7 points
(example 00:00 UTC: Horizons 286.29510 / 1.62180, SPICE 286.29509 / 1.62180).
Method: SPICE spkpos, frame MOON_ME, LT+S, kernels naif0012.tls, pck00011.tpc, moon_de440_250416.tf,
moon_pa_de440_200625.bpc, de440s.bsp. (Horizons uses DE441; we use DE440s.)
TODO: widen to all sites x several dates x Earth (script to run on the Mac).

## 2. Terrain map orientation (LOLA LDEM_80S_80M, south polar stereographic)
Label: pole at pixel 3799.5 (line and sample), 80 m/px, true scale at pole, frame "Mean Earth/Polar Axis of DE421".
Tested 8 orientations; (lon_sign=+1, lon_rot=0) is the only one where Malapert (+4791 m) and
Nobile rim 1 (+5942 m) are both high. Deepest points found near known craters:
Faustini -3365 m at (-87.242, 76.70E) vs crater (-87.3, 77.0E); Haworth -4021 m at (-87.493, -12.30E);
Shoemaker -4246 m at (-88.460, 58.09E); Shackleton -2842 m at (-89.734, 122.04E).
Caveat: terrain frame is DE421-based, ephemeris frame is DE440-based; expected offset is small but not yet quantified.

## 3. Horizon engine unit tests (synthetic ring ridge, exact analytic answer)
5 tests pass: horizon angle within 0.01 deg of analytic value, rotational symmetry, mast height lowers horizon,
edge-of-map flag, Sun disc visible-fraction formula.

## 4. Position sensitivity (real DEM, 20 m, 1 year, 2 m mast) -- supports the uncertainty feature
Peak near Shackleton (-88.8110, 123.6901E; site is 4 m below local max within 1 km):
sunlit 64.6% at the region centre; 49.9-83.0% for shifts of 100 m; 46.5-76.1% for shifts of 200 m.
Earth visibility unchanged (43.8%).

## 5. Sun AND Earth vs JPL Horizons, two sites, four dates (2026-11-15)
Horizons API, observer = coord@301 (geodetic), QUANTITIES=4 (apparent az/el, airless), compared with the
values shipped in web/public/data/<site>.sky.json (az stored at 0.01 deg resolution).
Connecting ridge (-89.4632, -137.49 E, 1943 m):
  Earth 2027-01-21 00:00  Horizons 135.921280 /  3.842962   LULER 135.92 /  3.8433
  Earth 2027-01-28 12:00  Horizons 144.795637 / -6.966813   LULER 144.80 / -6.9665
  Earth 2027-02-03 23:00  Horizons 138.177815 / -4.608282   LULER 138.18 / -4.6080
  Earth 2027-06-15 06:00  Horizons 143.253893 / -7.351062   LULER 143.25 / -7.3508
  Sun   (same times)      Horizons 157.238639/0.062005, 66.241252/0.524549, 347.618324/0.691340, 186.579903/-1.726107
                          LULER    157.24/0.0620, 66.24/0.5245, 347.62/0.6913, 186.58/-1.7261
Apollo 11 (0.67416, 23.47314 E, -1926 m):
  Earth Horizons 258.078079/64.302298, 289.539674/72.882598, 278.589304/66.930110, 289.196872/71.301407
        LULER    258.08/64.3022,    289.54/72.8825,    278.59/66.9300,    289.20/71.3013
  Sun   Horizons 251.712350/86.076034, 269.745754/-4.729388, 274.321999/-83.324993, 88.648516/64.382824
        LULER    251.71/86.0760,    269.75/-4.7294,    274.32/-83.3250,    88.65/64.3828
Result: elevation differences <= 0.0004 deg for the Earth and <= 0.0001 deg for the Sun; azimuths agree to the
0.01 deg storage resolution. Earth motion (libration) is as accurate as the Sun's. No correction needed.

## Open items
- Region-centre coordinates are provisional (from NASA's 2025 Lunar Surface Data Book as quoted by a public repo).
- "Shackleton rim" centre: 0% Earth, 9% sunlit, horizon mean 12 deg: on an inner slope. Check against official site list.
- Compare annual illumination with a published NASA/LOLA illumination product.

## 6. Shackleton rim point moved to the rim crest (2026-11-30)
The old point (-89.7668, -171.87) had a 32.6 deg slope and a 32.8 deg horizon: it sits on the inner crater wall.
scripts/find_rim_point.py traced the rim crest (highest point on each bearing, 0.7-1.4 crater radii from the
IAU centre 89.67 S 129.78 E, diameter 21 km) on LOLA LDEM_85S_20M and measured each crest point 2 m above
ground over 2027-2028 (results: data/validation/shackleton_rim_scan.json). Refined at 0.5 deg / 10 m steps, hourly:
  best point -89.68676, -162.68243 (bearing 126 deg, 10.85 km from centre), elevation 1730 m,
  Sun above horizon 88.0 %, Earth 48.6 %, longest night 67 h, max horizon 1.33 deg, 5 m slope 2.8 deg.
Independent check, Glaser et al. 2018 (Planet. Space Sci., NASA NTRS 20170007365), Table 2, 2 m above ground,
20-year average: Shackleton S at -89.6866, 197.19 E (= -162.81 E), solar visibility 89.4 %, max time in shadow 66 h.
Distance between the two points: about 21 m. Rebuilt with scripts/rebuild_polar_site.py and
scripts/rebuild_polar_terrain.py, both of which reproduce the previously shipped files byte for byte at the old point.

## 7. Other south-pole points moved to the best safe spot nearby (2026-11-30)
The six other south-pole points were provisional region centres from a secondary source. scripts/optimize_region_point.py
searched every point within 3 km on a 250 m grid, then 50 m around the best five, skipped any point with a 20 m slope of
8 deg or more, and ranked the rest with LULER's own score rules over 2027-2028 at 2 m above ground (screening with the
Sun and Earth from the old point every 6 h; final ranking with exact positions every hour). Results:
data/validation/region_points/<id>.json. Rebuilt with rebuild_polar_site.py / rebuild_polar_terrain.py (both verified
byte-identical at the old points for connecting-ridge, malapert-massif and nobile-rim-1 first).

| site | old point | new point | moved | Sun above terrain | Earth in view | 20 m slope |
|---|---|---|---|---|---|---|
| connecting-ridge | -89.4632, -137.49 | -89.45157, -137.14019 | 367 m | 45.9 -> 88.1 % | 42.2 -> 48.2 % | 3.3 -> 1.8 deg |
| peak-near-shackleton | -88.811, 123.6901 | -88.80935, 123.76945 | 71 m | 64.7 -> 87.1 % | 46.8 -> 46.8 % | 5.5 -> 2.8 deg |
| de-gerlache-rim | -88.6834, -67.9321 | -88.58612, -67.9321 | 2950 m | 59.6 -> 82.6 % | 52.4 -> 52.6 % | 1.9 -> 1.4 deg |
| nobile-rim-1 | -85.4381, 37.36667 | -85.52216, 37.5993 | 2609 m | 31.0 -> 57.0 % | 35.5 -> 61.1 % | 16.2 -> 1.6 deg |
| leibnitz-beta-plateau | -85.4266, 31.74276 | -85.41176, 31.72215 | 453 m | 19.9 -> 78.8 % | 38.2 -> 65.5 % | 9.1 -> 2.6 deg |
| malapert-massif | -85.9948, -0.23578 | -85.98798, -0.73046 | 1069 m | 21.1 -> 53.8 % | 49.3 -> 69.8 % | 6.2 -> 1.6 deg |

Independent check where a published value exists: Glaser et al. 2018 (Table 2, 2 m above ground, 20-year average)
give Connecting Ridge C1 at -89.4398, 222.83 E with 88.0 % average illumination; LULER's new Connecting ridge point is
about 360 m from it with the Sun above the terrain 88.1 % of 2027-2028.
