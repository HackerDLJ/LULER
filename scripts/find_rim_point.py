"""Trace the crest of Shackleton crater's rim on NASA LOLA 20 m terrain and measure, for every crest
point, sunlight and Earth visibility over 2027-2028 (2 m above ground, LULER's own engine).

Crater centre and size: IAU Gazetteer of Planetary Nomenclature, Shackleton (feature 5450):
89.67 S, 129.78 E, diameter 21 km.  Writes data/validation/shackleton_rim_scan.json.
"""
import json, math, os, sys, time
import numpy as np
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from engine import ephem, terrain
from engine.horizon import site_height, horizon_profile
from engine.metrics import site_metrics

RAW = "data/raw"; R = 1737.4
C_LAT, C_LON, DIAM = -89.67, 129.78, 21.0


def dest(lat, lon, az, km):
    p1, l1, a, d = map(math.radians, (lat, lon, az, 0)); d = km / R
    p2 = math.asin(math.sin(p1) * math.cos(d) + math.cos(p1) * math.sin(d) * math.cos(a))
    l2 = l1 + math.atan2(math.sin(a) * math.sin(d) * math.cos(p1), math.cos(d) - math.sin(p1) * math.sin(p2))
    return math.degrees(p2), (math.degrees(l2) + 540) % 360 - 180


def main():
    ephem.load_kernels(RAW)
    et = ephem.et_range("2027-01-01 00:00:00 UTC", "2028-12-31 23:00:00 UTC", 3 * 3600.0)  # every 3 h for the scan
    mm80, mm20 = terrain.memmap(RAW, "80m"), terrain.memmap(RAW, "20m")
    w20 = terrain.load_window(mm20, "20m", C_LAT, C_LON, 30.0)
    hgt = lambda la, lo: float(site_height(*w20, 1.0, 0.0, la, lo))
    out = []
    t0 = time.time()
    for brg in range(0, 360, 3):
        # crest = highest point between 0.7 and 1.4 crater radii along this bearing from the centre
        best = max(((hgt(*dest(C_LAT, C_LON, brg, r)), r) for r in np.arange(0.7 * DIAM / 2, 1.4 * DIAM / 2, 0.05)), key=lambda x: x[0])
        lat, lon = dest(C_LAT, C_LON, brg, best[1])
        w80 = terrain.load_window(mm80, "80m", lat, lon, 110.0)
        w20s = terrain.load_window(mm20, "20m", lat, lon, 60.0)
        h80, _ = horizon_profile(*w80, 1.0, 0.0, lat, lon, 2.0, 720, w80[1], 100000.0)
        h20, _ = horizon_profile(*w20s, 1.0, 0.0, lat, lon, 2.0, 720, w20s[1], 60000.0)
        hz = np.maximum(h80, np.where(np.isnan(h20), -90.0, h20))
        m = site_metrics(ephem.sky_series(lat, lon, 2.0, et), hz, 3.0)
        out.append(dict(bearing=brg, crest_km=round(float(best[1]), 2), lat=round(lat, 5), lon=round(lon, 5), elev_m=round(best[0], 1),
                        max_horizon=round(float(hz.max()), 2), **{k: round(v, 2) for k, v in m.items()}))
        if brg % 30 == 0:
            print(f"{brg:3d}  {lat:.4f} {lon:9.4f}  h {best[0]:7.1f} m  sun {m['sun_up_pct']:5.1f}%  earth {m['earth_up_pct']:5.1f}%  ({time.time()-t0:.0f}s)", flush=True)
    os.makedirs("data/validation", exist_ok=True)
    json.dump(dict(source="IAU Gazetteer feature 5450 (Shackleton): centre 89.67 S 129.78 E, diameter 21 km; terrain NASA LOLA LDEM_85S_20M + LDEM_80S_80M; ephemeris NAIF SPICE DE440s; 2027-2028 every 3 h; 2 m above ground",
                   points=out), open("data/validation/shackleton_rim_scan.json", "w"), indent=0)
    top = sorted(out, key=lambda p: (-p["sun_up_pct"], -p["earth_up_pct"]))[:8]
    for p in top: print("TOP", p)


if __name__ == "__main__":
    main()
