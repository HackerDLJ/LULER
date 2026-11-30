"""Candidate site list. PROVISIONAL until replaced by the official list from the challenge page.
Coordinates: region centres from NASA's 2025 Lunar Surface Data Book, as quoted by a public student repo
(planetocentric latitude, east longitude)."""
SITES = [
    dict(id="connecting-ridge", name="Connecting ridge", lat=-89.4632, lon=-137.49000),
    # Shackleton rim: best-lit point on the rim crest, found by scripts/find_rim_point.py on NASA LOLA 20 m terrain
    # (was -89.7668, -171.87, which lies on the inner crater wall). Agrees with Glaser et al. 2018, Table 2, within ~20 m.
    dict(id="shackleton-rim", name="Shackleton rim", lat=-89.68676, lon=-162.68243),
    dict(id="peak-near-shackleton", name="Peak near Shackleton", lat=-88.8110, lon=123.69010),
    dict(id="de-gerlache-rim", name="de Gerlache rim", lat=-88.6834, lon=-67.93210),
    dict(id="nobile-rim-1", name="Nobile rim 1", lat=-85.4381, lon=37.36667),
    dict(id="leibnitz-beta-plateau", name="Leibnitz beta plateau", lat=-85.4266, lon=31.74276),
    dict(id="malapert-massif", name="Malapert massif", lat=-85.9948, lon=-0.23578),
]
