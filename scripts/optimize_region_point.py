"""Find the best safe landing point inside a south-pole region, near LULER's current point.

Search: every point within RADIUS_KM of the current point on a 250 m grid, then a 50 m grid around the
best few. Points with a 20 m-grid slope of SLOPE_MAX deg or more are skipped (unsafe to land).
Each remaining point is scored with LULER's own score rules (web/src/score.ts RULES) applied to
2027-2028: slope, steepest ground within ~50 m, Sun above the terrain, Earth above the terrain,
longest night, terrain relief. Terrain: NASA LOLA LDEM_85S_20M + LDEM_80S_80M; Sun and Earth: NAIF
SPICE DE440s; 2 m above ground (LULER's default array height).

  python3 scripts/optimize_region_point.py SITE_ID     -> data/validation/region_points/<id>.json
"""
import json, math, os, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
from engine import ephem, terrain
from engine.horizon import horizon_profile, site_height
from engine.metrics import site_metrics
import rebuild_polar_terrain as RT  # gives the exact _sample / slope_relief used for terrain.json

RADIUS_KM, SLOPE_MAX, R = 3.0, 8.0, 1737.4
lin = lambda v, good, bad: max(0.0, min(1.0, (bad - v) / (bad - good)))


def dest(lat, lon, az, km):
    p1, l1, a, d = math.radians(lat), math.radians(lon), math.radians(az), km / R
    p2 = math.asin(math.sin(p1) * math.cos(d) + math.cos(p1) * math.sin(d) * math.cos(a))
    l2 = l1 + math.atan2(math.sin(a) * math.sin(d) * math.cos(p1), math.cos(d) - math.sin(p1) * math.sin(p2))
    return math.degrees(p2), (math.degrees(l2) + 540) % 360 - 180


class Site:
    def __init__(self):
        ephem.load_kernels("data/raw")
        self.mm80, self.mm20 = terrain.memmap("data/raw", "80m"), terrain.memmap("data/raw", "20m")

    def ground(self, lat, lon):
        """Slope at the point (two-cell 40 m baseline), steepest slope within ~60 m, relief over +-1 km."""
        h = RT.T["_sample"](self.mm20, "20m", lat, lon, 1000.0, 101, 400); sp = 20.0
        if np.isnan(h).any():
            h = RT.T["_sample"](self.mm80, "80m", lat, lon, 4000.0, 101, 200); sp = 80.0
        s0, _, _, relief = RT.T["slope_relief"](h, sp)
        c = 50; k = 3 if sp == 20 else 1
        gy, gx = np.gradient(h[c - k - 1:c + k + 2, c - k - 1:c + k + 2], sp)
        steep = float(np.degrees(np.arctan(np.hypot(gx, gy))).max())
        return s0, steep, relief, sp

    def horizon(self, lat, lon):
        w80 = terrain.load_window(self.mm80, "80m", lat, lon, 110.0)
        w20 = terrain.load_window(self.mm20, "20m", lat, lon, 60.0)
        h80, _ = horizon_profile(*w80, 1.0, 0.0, lat, lon, 2.0, 720, w80[1], 100000.0)
        h20, _ = horizon_profile(*w20, 1.0, 0.0, lat, lon, 2.0, 720, w20[1], 60000.0)
        return np.maximum(h80, np.where(np.isnan(h20), -90.0, h20))

    def score(self, lat, lon, sky, dt):
        s0, steep, relief, sp = self.ground(lat, lon)
        if s0 >= SLOPE_MAX:
            return None
        m = site_metrics(sky, self.horizon(lat, lon), dt)
        pts = (30 * lin(s0, 2, 12) + 10 * lin(steep, 8, 25) + 25 * m["sun_up_pct"] / 100 + 20 * m["earth_up_pct"] / 100
               + 10 * lin(m["longest_dark_h"], 48, 340) + 5 * lin(relief, 40, 600))
        return dict(lat=round(lat, 5), lon=round(lon, 5), score=round(pts, 2), slope_deg=round(s0, 2), steep_deg=round(steep, 2), relief_m=round(relief),
                    grid_m=sp, **{k: round(v, 2) for k, v in m.items()})


def main(sid):
    man = json.load(open("web/public/data/manifest.json"))
    s0 = next(s for s in man["sites"] if s["id"] == sid)
    S = Site()
    et6 = ephem.et_range("2027-01-01 00:00:00 UTC", "2028-12-31 23:00:00 UTC", 6 * 3600.0)
    et1 = ephem.et_range("2027-01-01 00:00:00 UTC", "2028-12-31 23:00:00 UTC", 3600.0)
    sky_c = ephem.sky_series(s0["lat"], s0["lon"], 2.0, et6)  # Sun/Earth shift < 0.1 deg within 3 km: fine for screening
    t0 = time.time()
    old = S.score(s0["lat"], s0["lon"], ephem.sky_series(s0["lat"], s0["lon"], 2.0, et1), 1.0) or dict(lat=s0["lat"], lon=s0["lon"], note="slope over limit")
    if "score" not in old:
        g = S.ground(s0["lat"], s0["lon"]); m = site_metrics(ephem.sky_series(s0["lat"], s0["lon"], 2.0, et1), S.horizon(s0["lat"], s0["lon"]), 1.0)
        old.update(slope_deg=round(g[0], 2), **{k: round(v, 2) for k, v in m.items()})
    cand = []
    for e in np.arange(-RADIUS_KM, RADIUS_KM + 1e-9, 0.25):
        for n in np.arange(-RADIUS_KM, RADIUS_KM + 1e-9, 0.25):
            d = math.hypot(e, n)
            if d > RADIUS_KM: continue
            lat, lon = (s0["lat"], s0["lon"]) if d == 0 else dest(s0["lat"], s0["lon"], math.degrees(math.atan2(e, n)), d)
            r = S.score(lat, lon, sky_c, 6.0)
            if r: cand.append(r)
    cand.sort(key=lambda r: -r["score"])
    coarse_n = len(cand)
    fine = []
    for c in cand[:5]:
        for e in np.arange(-0.2, 0.2001, 0.05):
            for n in np.arange(-0.2, 0.2001, 0.05):
                d = math.hypot(e, n)
                lat, lon = (c["lat"], c["lon"]) if d == 0 else dest(c["lat"], c["lon"], math.degrees(math.atan2(e, n)), d)
                r = S.score(lat, lon, sky_c, 6.0)
                if r: fine.append(r)
    fine.sort(key=lambda r: -r["score"])
    # final: exact sky at the point, hourly
    final = []
    for c in fine[:5]:
        final.append(S.score(c["lat"], c["lon"], ephem.sky_series(c["lat"], c["lon"], 2.0, et1), 1.0))
    final = [f for f in final if f]; final.sort(key=lambda r: -r["score"])
    best = final[0]
    best["moved_m"] = round(1000 * R * 2 * math.asin(math.sqrt(math.sin(math.radians(best["lat"] - s0["lat"]) / 2) ** 2 + math.cos(math.radians(s0["lat"])) * math.cos(math.radians(best["lat"])) * math.sin(math.radians(best["lon"] - s0["lon"]) / 2) ** 2)))
    out = dict(site=sid, method=__doc__.strip().splitlines()[0], radius_km=RADIUS_KM, slope_max_deg=SLOPE_MAX, old=old, best=best, top=final, candidates_checked=coarse_n + len(fine), seconds=round(time.time() - t0))
    os.makedirs("data/validation/region_points", exist_ok=True)
    json.dump(out, open(f"data/validation/region_points/{sid}.json", "w"), indent=1)
    print(json.dumps(dict(site=sid, old={k: old.get(k) for k in ("score", "sun_up_pct", "earth_up_pct", "slope_deg")}, best={k: best[k] for k in ("lat", "lon", "score", "sun_up_pct", "earth_up_pct", "longest_dark_h", "slope_deg", "steep_deg", "moved_m")}, checked=out["candidates_checked"], s=out["seconds"])))


if __name__ == "__main__":
    main(sys.argv[1])
