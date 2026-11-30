"""Rebuild the terrain files of ONE south-pole site (terrain.json entry, <id>.dem.json, <id>.fine.json)
exactly as build_terrain_info.py and build_patches.py do, without touching other sites.

  python3 scripts/rebuild_polar_terrain.py SITE_ID LAT LON [--check]
"""
import argparse, base64, json, math, os, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, HERE)
from engine import terrain
import build_patches as P

# build_terrain_info.py runs main() on import, so load its helpers without the last line
src = open(os.path.join(HERE, "build_terrain_info.py")).read().rstrip()
assert src.endswith("main()")
T = {"__name__": "terrain_info", "__file__": os.path.join(HERE, "build_terrain_info.py")}
exec(compile(src[: -len("main()")], "build_terrain_info.py", "exec"), T)


def build(sid, lat, lon, out):
    mm80, mm20 = terrain.memmap("data/raw", "80m"), terrain.memmap("data/raw", "20m")
    # 3D patch (build_patches.py, polar branch)
    half, n = 20000.0, 513
    h, _ = P.patch_polar(mm80, mm20, lat, lon, half, n)
    q = np.round(h).astype("<i2")
    json.dump({"n": n, "px_m": 2 * half / (n - 1), "b64": base64.b64encode(q.tobytes()).decode()}, open(f"{out}/{sid}.dem.json", "w"))
    # terrain info (build_terrain_info.py, polar branch)
    sp, n = 20.0, 101
    h = T["_sample"](mm20, "20m", lat, lon, sp * (n - 1) / 2, n, 400)
    if np.isnan(h).any():
        sp = 80.0; h = T["_sample"](mm80, "80m", lat, lon, sp * (n - 1) / 2, n, 200)
    src = "NASA LRO LOLA polar grid LDEM_85S_20M" if sp == 20 else "NASA LRO LOLA polar grid LDEM_80S_80M"
    s0, smean, smax, relief = T["slope_relief"](h, sp)
    d = dict(elev_m=round(float(h[n // 2, n // 2]), 1), slope_deg=round(s0, 2), slope_baseline_m=round(2 * sp), slope_mean_deg=round(smean, 2), slope_max_deg=round(smax, 2),
             relief_m=round(relief), area_km=round(sp * (n - 1) / 1000, 1), source=src, resolution_m=round(sp), mesh="3D mesh: 40 km square at 78 m spacing")
    k = T["PGDA"].get(sid)
    if k:
        arr, px, x0, y0 = T["tif"](f"data/raw/lola5m/Site{k}_surf.tif")
        nf = 401; f = T["fine_grid"](arr, px, x0, y0, lat, lon, 2000.0, nf); c = nf // 2
        if np.isfinite(f).all():
            loc = f[c - 5:c + 6, c - 5:c + 6]
            gy, gx = np.gradient(T["fine_grid"](arr, px, x0, y0, lat, lon, 50.0, 21), 5.0)
            sl5 = np.degrees(np.arctan(np.hypot(gx, gy)))
            zerr = float(T["fine_grid"](T["tif"](f"data/raw/lola5m/Site{k}_toterr.tif")[0], px, x0, y0, lat, lon, 50.0, 21)[10, 10])
            d["fine"] = dict(src=f"NASA PGDA 5 m LOLA DEM, Site{k} (Barker et al. 2021)", px_m=5, slope_center_deg=round(float(sl5[10, 10]), 2), slope_mean_50m_deg=round(float(sl5.mean()), 2),
                             slope_max_50m_deg=round(float(sl5.max()), 2), relief_50m_m=round(float(loc.max() - loc.min()), 1), z_err_m=round(zerr, 2), elev_m=round(float(f[c, c]), 1),
                             patch="inner 4 km square at 10 m spacing")
            q = np.round((f - f[c, c]) * 10).astype("<i2")
            json.dump({"n": nf, "px_m": 10.0, "scale": 0.1, "b64": base64.b64encode(q.tobytes()).decode()}, open(f"{out}/{sid}.fine.json", "w"))
        else:
            print("5 m tile does not cover the whole patch here; no fine patch", file=sys.stderr)
    if "fine" not in d and os.path.exists(f"{out}/{sid}.fine.json"):
        os.remove(f"{out}/{sid}.fine.json")  # never leave a 5 m patch from an old point behind
    return d


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("sid"); ap.add_argument("lat", type=float); ap.add_argument("lon", type=float); ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    out = tempfile.mkdtemp() if a.check else "web/public/data"
    d = build(a.sid, a.lat, a.lon, out)
    print(json.dumps(d))
    if a.check:
        old = json.load(open("web/public/data/terrain.json"))[a.sid]
        print("terrain.json entry", "identical" if old == d else f"DIFFERENT\n old {old}\n new {d}")
        for kind in ("dem", "fine"):
            p_new, p_old = f"{out}/{a.sid}.{kind}.json", f"web/public/data/{a.sid}.{kind}.json"
            if os.path.exists(p_new): print(kind, "identical" if json.load(open(p_new)) == json.load(open(p_old)) else "DIFFERENT")
    else:
        tj = json.load(open("web/public/data/terrain.json")); tj[a.sid] = d
        json.dump(tj, open("web/public/data/terrain.json", "w"), indent=1)
