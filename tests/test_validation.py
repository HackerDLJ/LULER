"""The Accuracy page must match the data the website really ships.

Re-reads every LULER value in web/public/data/validation.json straight from the
site's sky files, and checks the agreement with JPL Horizons stays within limits.
If the sky files are rebuilt, re-run scripts/validate_horizons.py.
"""
import datetime as dt, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from validate_horizons import DATA, sky  # noqa: E402

DOC = json.load(open(os.path.join(DATA, "validation.json")))
MAN = json.load(open(os.path.join(DATA, "manifest.json")))


def test_luler_values_match_shipped_files():
    t0 = dt.datetime.strptime(MAN["start_utc"], "%Y-%m-%dT%H:%M:%SZ")
    cache = {}
    for r in DOC["rows"]:
        if r["site"] not in cache:
            cache[r["site"]] = sky(r["site"], MAN["n"])
        sa, se, ea, ee = cache[r["site"]]
        i = int((dt.datetime.strptime(r["utc"], "%Y-%m-%dT%H:%MZ") - t0).total_seconds() // MAN["step_s"])
        az, el = (sa, se) if r["body"] == "Sun" else (ea, ee)
        assert abs(az[i] / 100 - r["l_az"]) < 1e-9
        assert abs(el[i] - r["l_el"]) < 1e-5


def test_agreement_with_horizons():
    assert DOC["summary"]["all"]["n"] == 2 * len(MAN["sites"]) * len(DOC["epochs"])
    assert DOC["summary"]["sun"]["max_el"] <= 0.0001
    assert DOC["summary"]["earth"]["max_el"] <= 0.002
    assert DOC["summary"]["all"]["max_az_cos"] <= 0.0051  # azimuth is stored to 0.01 deg
