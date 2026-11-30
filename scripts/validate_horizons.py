"""Compare LULER's shipped Sun and Earth positions with NASA/JPL Horizons.

For every site in web/public/data/manifest.json and a fixed set of epochs spread over
2027-2028, ask the Horizons API for the apparent (airless) azimuth and elevation of the
Sun and Earth as seen from that point on the Moon, then read the same hours out of the
exact files the website loads (<site>.sky.json). Writes:

  web/public/data/validation.json   summary + every comparison (shown on the Accuracy page)
  data/validation/horizons/*.txt    raw Horizons replies, for anyone to audit

Run:  python3 scripts/validate_horizons.py
"""
import base64, datetime as dt, json, math, os, struct, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "web", "public", "data")
RAW = os.path.join(ROOT, "data", "validation", "horizons")
API = "https://ssd.jpl.nasa.gov/api/horizons.api"

# 12 epochs, one every ~2 months across the 2-year dataset, at varied hours so the
# Sun and Earth are seen in many different parts of the sky.
EPOCH_IDX = [k * 1461 + (k * 7) % 24 for k in range(12)]


def b64(name):
    with open(os.path.join(DATA, name)) as f:
        return base64.b64decode(json.load(f)["b64"])


def sky(site_id, n):
    """Decode a site's sky file exactly as web/src/data.ts parseSky does."""
    buf = b64(site_id + ".sky.json")
    sun_az = struct.unpack_from("<%dH" % n, buf, 0)
    sun_el = struct.unpack_from("<%df" % n, buf, 2 * n)
    earth_az = struct.unpack_from("<%dH" % n, buf, 6 * n)
    earth_el = struct.unpack_from("<%df" % n, buf, 8 * n)
    return sun_az, sun_el, earth_az, earth_el


def horizons(target, lat, lon, height_m, times):
    params = {
        "format": "json",
        "COMMAND": "'%s'" % target,
        "OBJ_DATA": "'NO'",
        "MAKE_EPHEM": "'YES'",
        "EPHEM_TYPE": "'OBSERVER'",
        "CENTER": "'coord@301'",
        "COORD_TYPE": "'GEODETIC'",
        "SITE_COORD": "'%.6f,%.6f,%.6f'" % (lon % 360.0, lat, height_m / 1000.0),
        "TLIST": "'%s'" % "' '".join(times),
        "TLIST_TYPE": "'CAL'",
        "TIME_TYPE": "'UT'",
        "QUANTITIES": "'4'",
        "APPARENT": "'AIRLESS'",
        "ANG_FORMAT": "'DEG'",
        "CSV_FORMAT": "'YES'",
        "EXTRA_PREC": "'YES'",
    }
    url = API + "?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)["result"]
        except Exception as e:  # network hiccup or rate limit: wait and retry
            if attempt == 3:
                raise
            time.sleep(3 + 3 * attempt)


def parse(result):
    rows = []
    body = result.split("$$SOE")[1].split("$$EOE")[0]
    for line in body.strip().splitlines():
        p = [x.strip() for x in line.split(",")]
        rows.append((float(p[-3]), float(p[-2])))  # azimuth, elevation (deg)
    return rows


def main():
    os.makedirs(RAW, exist_ok=True)
    m = json.load(open(os.path.join(DATA, "manifest.json")))
    n = m["n"]
    t0 = dt.datetime.strptime(m["start_utc"], "%Y-%m-%dT%H:%M:%SZ")
    times = [(t0 + dt.timedelta(seconds=i * m["step_s"])) for i in EPOCH_IDX]
    tstr = [t.strftime("%Y-%m-%d %H:%M") for t in times]
    out, version = [], ""
    for s in m["sites"]:
        sa, se, ea, ee = sky(s["id"], n)
        for body, target, az, el in (("Sun", "10", sa, se), ("Earth", "399", ea, ee)):
            res = horizons(target, s["lat"], s["lon"], s["height_m"], tstr)
            with open(os.path.join(RAW, "%s.%s.txt" % (s["id"], body.lower())), "w") as f:
                f.write(res)
            if not version:
                for line in res.splitlines():
                    if line.startswith("Target body name") and "source:" in line:
                        version = "JPL Horizons, ephemeris " + line.split("source:")[1].strip(" }")
                        break
            for (h_az, h_el), i, t in zip(parse(res), EPOCH_IDX, times):
                l_az, l_el = az[i] / 100.0, float(el[i])
                d_az = (l_az - h_az + 180.0) % 360.0 - 180.0
                out.append(dict(site=s["id"], name=s["name"], body=body, utc=t.strftime("%Y-%m-%dT%H:%MZ"),
                                h_az=round(h_az, 6), h_el=round(h_el, 6), l_az=round(l_az, 2), l_el=round(l_el, 5),
                                d_el=round(l_el - h_el, 6), d_az_cos=round(d_az * math.cos(math.radians(h_el)), 6)))
            time.sleep(0.4)
        print("checked", s["name"], file=sys.stderr)

    def stats(rows):
        de = [abs(r["d_el"]) for r in rows]
        da = [abs(r["d_az_cos"]) for r in rows]
        return dict(n=len(rows), max_el=round(max(de), 6), max_az_cos=round(max(da), 6),
                    rms_el=round(math.sqrt(sum(x * x for x in de) / len(de)), 6))

    summary = dict(all=stats(out), sun=stats([r for r in out if r["body"] == "Sun"]),
                   earth=stats([r for r in out if r["body"] == "Earth"]))
    doc = dict(
        checked_utc=dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        horizons=dict(api=API, version_line=version, settings="EPHEM_TYPE=OBSERVER, CENTER=coord@301, COORD_TYPE=GEODETIC, "
                      "QUANTITIES=4 (apparent azimuth and elevation), APPARENT=AIRLESS, TIME_TYPE=UT, EXTRA_PREC=YES"),
        luler=dict(ephemeris=m["data_sources"]["ephemeris"], storage="azimuth to 0.01° and elevation as a 32-bit number"),
        sites=len(m["sites"]), epochs=tstr, summary=summary, rows=out)
    with open(os.path.join(DATA, "validation.json"), "w") as f:
        json.dump(doc, f, separators=(",", ":"))
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
