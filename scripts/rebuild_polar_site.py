"""Rebuild the sky and horizon files of ONE south-pole site, exactly as build_data.py does,
without touching any other site. Used to move a site point after checking it against NASA terrain.

  python3 scripts/rebuild_polar_site.py SITE_ID LAT LON [--check] [--out DIR]

--check  rebuild into a temp folder and compare with the files the website ships (no changes).
"""
import argparse, base64, json, os, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data as B
from engine import ephem, terrain
from engine.horizon import site_height


def build(site_id, lat, lon, out):
    ephem.load_kernels(B.RAW)
    et = ephem.et_range(B.START, B.STOP, B.STEP_S)
    mm80, mm20 = terrain.memmap(B.RAW, "80m"), terrain.memmap(B.RAW, "20m")
    w80 = terrain.load_window(mm80, "80m", lat, lon, 110.0)
    w20 = terrain.load_window(mm20, "20m", lat, lon, 60.0)
    win, px, cx, cy = w80
    h_site = float(site_height(win, px, cx, cy, 1.0, 0.0, lat, lon))
    hz = np.zeros((len(B.MASTS), len(B.OFFSETS), B.N_AZ), dtype=np.int16)
    edge = 0.0
    for mi, mast in enumerate(B.MASTS):
        for oi, (dx, dy) in enumerate(B.OFFSETS):
            la, lo = B.shift(lat, lon, dx, dy)
            h, e = B.horizon_composite(w80, w20, la, lo, mast)
            if np.isnan(h).any():
                raise RuntimeError("NaN horizon")
            hz[mi, oi] = np.round(h * 100.0).astype(np.int16)
            edge = max(edge, e)
    sky = ephem.sky_series(lat, lon, 2.0, et)
    B.OUT = out
    B.write_blob(site_id + ".sky", np.round(sky["sun_az"] * 100).astype("<u2").tobytes() + sky["sun_el"].astype("<f4").tobytes()
                 + np.round(sky["earth_az"] * 100).astype("<u2").tobytes() + sky["earth_el"].astype("<f4").tobytes())
    B.write_blob(site_id + ".hz", hz.astype("<i2").tobytes())
    return dict(height_m=round(h_site, 1), max_horizon_deg=float(hz[1, 0].max() / 100.0), edge_hit_pct_80m=round(edge, 1))


def blob(path):
    return base64.b64decode(json.load(open(path))["b64"])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("site_id"); ap.add_argument("lat", type=float); ap.add_argument("lon", type=float)
    ap.add_argument("--check", action="store_true"); ap.add_argument("--out", default=B.OUT)
    a = ap.parse_args()
    out = tempfile.mkdtemp() if a.check else a.out
    info = build(a.site_id, a.lat, a.lon, out)
    print(json.dumps(info))
    if a.check:
        for kind in ("sky", "hz"):
            new, old = blob(os.path.join(out, a.site_id + "." + kind + ".json")), blob(os.path.join(B.OUT, a.site_id + "." + kind + ".json"))
            print(kind, "identical" if new == old else "DIFFERENT (%d vs %d bytes, %d differing bytes)" % (len(new), len(old), sum(x != y for x, y in zip(new, old))))
