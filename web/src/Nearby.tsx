import { useMemo, useState } from 'react';
import type { Site } from './data';
import { KEEP_OUT, PLUME_FACT, SITE_SOURCES, SURFACE, SURFACE_SOURCE, moonKm } from './sources';

const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString()} km`);

/** Hardware already on the Moon near the selected site, and NASA's keep-out distances. */
export default function Nearby({ site }: { site: Site }) {
  const [more, setMore] = useState(false);
  const self = SITE_SOURCES[site.id]?.surfaceName;
  const near = useMemo(() => SURFACE
    .filter((r) => r[0] !== self)
    .map((r) => ({ r, km: moonKm(site.lat, site.lon, r[3], r[4]) }))
    .sort((a, b) => a.km - b.km), [site.lat, site.lon, self]);
  const inside = near.filter(({ r, km }) => km < (r[1] === 'landed' ? KEEP_OUT.landedKm : KEEP_OUT.impactKm));
  const within = near.filter((n) => n.km <= 100);
  const list = more ? near.slice(0, 25) : (within.length >= 3 ? within : near.slice(0, 3)).slice(0, 8);

  return (
    <section className="live near" aria-labelledby="near-h">
      <h2 id="near-h">Already on the surface near {site.name}</h2>
      <p className="live-lede">Landers, rovers and impact sites from NASA's list of everything that has reached the Moon. Landing exhaust throws dust and small rocks, so planners keep their distance.</p>
      <div className="live-grid">
        <article className="live-card">
          <p className={`live-pill ${inside.length ? 'watch' : 'quiet'}`}>
            {inside.length
              ? `Inside a keep-out distance: ${inside.map(({ r, km }) => `${r[0]} (${fmtKm(km)})`).join(', ')}.`
              : `Clear: nothing within ${KEEP_OUT.landedKm} km of a landed spacecraft or ${KEEP_OUT.impactKm} km of an impact site.`}
          </p>
          <ul className="near-list">
            {list.map(({ r, km }) => (
              <li key={r[0]}>
                <span className={`near-dot ${r[1]}`} aria-hidden="true" />
                <span className="near-n"><b>{r[0]}</b><small>{r[1] === 'landed' ? 'Landed' : 'Impact'} · {r[2]}{r[5] ? '' : ' · position approximate'}</small></span>
                <span className="near-d">{fmtKm(km)}{r[6] && <a href={r[6]} target="_blank" rel="noreferrer" aria-label={`LRO image of ${r[0]}`}>LRO ↗</a>}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="doc-btn" onClick={() => setMore(!more)}>{more ? 'Show fewer' : 'Show the 25 nearest'}</button>
        </article>
        <article className="live-card">
          <header><b>Why distance matters</b><span>Rocket exhaust on airless ground</span></header>
          <p className="live-note big">{PLUME_FACT.text}</p>
          <p className="live-note">NASA's 2011 guidelines for visiting historic U.S. sites recommend touching down at least <b>{KEEP_OUT.landedKm} km</b> from a landed spacecraft and <b>{KEEP_OUT.impactKm} km</b> from an impact site. LULER applies the same distances to every spacecraft as a cautious rule of thumb.</p>
          <p className="live-note">Sources: <a href={KEEP_OUT.url} target="_blank" rel="noreferrer">{KEEP_OUT.name}</a>{PLUME_FACT.links.map(([n, u]) => <span key={u}> · <a href={u} target="_blank" rel="noreferrer">{n}</a></span>)} · <a href={SURFACE_SOURCE.url} target="_blank" rel="noreferrer">NASA NSSDCA list</a> (updated {SURFACE_SOURCE.updated}; later arrivals are not included).</p>
        </article>
      </div>
    </section>
  );
}
