"""Candidate site list. PROVISIONAL until replaced by the official list from the challenge page.
Coordinates: region centres from NASA's 2025 Lunar Surface Data Book, as quoted by a public student repo
(planetocentric latitude, east longitude)."""
SITES = [
    # moved 367 m from (-89.4632, -137.49) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="connecting-ridge", name="Connecting ridge", lat=-89.45157, lon=-137.14019),
    # Shackleton rim: best-lit point on the rim crest, found by scripts/find_rim_point.py on NASA LOLA 20 m terrain
    # (was -89.7668, -171.87, which lies on the inner crater wall). Agrees with Glaser et al. 2018, Table 2, within ~20 m.
    dict(id="shackleton-rim", name="Shackleton rim", lat=-89.68676, lon=-162.68243),
    # moved 71 m from (-88.811, 123.6901) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="peak-near-shackleton", name="Peak near Shackleton", lat=-88.80935, lon=123.76945),
    # moved 2950 m from (-88.6834, -67.9321) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="de-gerlache-rim", name="de Gerlache rim", lat=-88.58612, lon=-67.9321),
    # moved 2609 m from (-85.4381, 37.36667) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="nobile-rim-1", name="Nobile rim 1", lat=-85.52216, lon=37.5993),
    # moved 453 m from (-85.4266, 31.74276) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="leibnitz-beta-plateau", name="Leibnitz beta plateau", lat=-85.41176, lon=31.72215),
    # moved 1069 m from (-85.9948, -0.23578) to the best safe point within 3 km: scripts/optimize_region_point.py
    dict(id="malapert-massif", name="Malapert massif", lat=-85.98798, lon=-0.73046),
]
