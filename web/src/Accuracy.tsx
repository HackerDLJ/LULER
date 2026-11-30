import { useEffect, useMemo, useState } from 'react';

interface Row { site: string; name: string; body: 'Sun' | 'Earth'; utc: string; h_az: number; h_el: number; l_az: number; l_el: number; d_el: number; d_az_cos: number }
interface Stat { n: number; max_el: number; max_az_cos: number; rms_el: number }
interface Doc { checked_utc: string; horizons: { api: string; version_line: string; settings: string }; luler: { ephemeris: string; storage: string }; sites: number; epochs: string[]; summary: { all: Stat; sun: Stat; earth: Stat }; rows: Row[] }

const GH = 'https://github.com/HackerDLJ/LULER/';
const SUN_DIAM = 0.533; // degrees, mean apparent diameter of the Sun from the Moon
const deg = (x: number) => (x < 0.0001 ? '< 0.0001°' : `${x.toFixed(4)}°`);

export default function Accuracy() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [err, setErr] = useState('');
  const [all, setAll] = useState(false);
  useEffect(() => {
    fetch(import.meta.env.BASE_URL + 'data/validation.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(setDoc).catch(() => setErr('Could not load the check results.'));
  }, []);
  const perSite = useMemo(() => {
    if (!doc) return [];
    const m = new Map<string, { name: string; sun: number; earth: number; az: number }>();
    for (const r of doc.rows) {
      const e = m.get(r.site) ?? { name: r.name, sun: 0, earth: 0, az: 0 };
      if (r.body === 'Sun') e.sun = Math.max(e.sun, Math.abs(r.d_el)); else e.earth = Math.max(e.earth, Math.abs(r.d_el));
      e.az = Math.max(e.az, Math.abs(r.d_az_cos));
      m.set(r.site, e);
    }
    return [...m.values()];
  }, [doc]);

  if (err) return <div className="doc"><p className="doc-sub">{err}</p></div>;
  if (!doc) return <div className="doc"><p className="doc-sub">Loading the check results…</p></div>;
  const s = doc.summary;
  return (
    <div className="doc">
      <header className="doc-h">
        <span className="doc-kick">Accuracy</span>
        <h1>Checked against NASA JPL Horizons</h1>
        <p>JPL Horizons is NASA's reference service for where things are in the sky. For every LULER site and {doc.epochs.length} dates across 2027–2028 we asked Horizons where the Sun and Earth are, and compared its answer with the numbers this website actually loads.</p>
      </header>

      <div className="doc-stats">
        <div><b>{s.all.n}</b><span>comparisons<br />{doc.sites} sites × {doc.epochs.length} dates × Sun and Earth</span></div>
        <div><b>{deg(s.sun.max_el)}</b><span>largest Sun height error</span></div>
        <div><b>{deg(s.earth.max_el)}</b><span>largest Earth height error<br />about 1/{Math.round(SUN_DIAM / s.earth.max_el)} of the Sun's width</span></div>
        <div><b>{deg(s.all.max_az_cos)}</b><span>largest direction error<br />set by storing directions to 0.01°</span></div>
      </div>

      <section className="doc-card">
        <h2>Per site</h2>
        <div className="doc-tw"><table className="doc-t">
          <thead><tr><th>Site</th><th className="num">Sun height</th><th className="num">Earth height</th><th className="num">Direction</th></tr></thead>
          <tbody>{perSite.map((p) => <tr key={p.name}><td>{p.name}</td><td className="num">{deg(p.sun)}</td><td className="num">{deg(p.earth)}</td><td className="num">{deg(p.az)}</td></tr>)}</tbody>
        </table></div>
        <p className="doc-sub">Largest difference at each site. Direction errors are multiplied by cos(height), the usual way to compare directions near the horizon.</p>
        <button type="button" className="doc-btn" onClick={() => setAll(!all)}>{all ? 'Hide' : 'Show'} all {s.all.n} comparisons</button>
        {all && <div className="doc-tw tall"><table className="doc-t mono">
          <thead><tr><th>Site</th><th>Body</th><th>UTC</th><th className="num">Horizons az / el</th><th className="num">LULER az / el</th><th className="num">Δ el</th></tr></thead>
          <tbody>{doc.rows.map((r, i) => <tr key={i}><td>{r.name}</td><td>{r.body}</td><td>{r.utc.replace('T', ' ').replace('Z', '')}</td><td className="num">{r.h_az.toFixed(4)} / {r.h_el.toFixed(4)}</td><td className="num">{r.l_az.toFixed(2)} / {r.l_el.toFixed(4)}</td><td className="num">{r.d_el >= 0 ? '+' : ''}{r.d_el.toFixed(5)}</td></tr>)}</tbody>
        </table></div>}
      </section>

      <section className="doc-card">
        <h2>How the check was done</h2>
        <dl className="doc-dl">
          <dt>LULER</dt><dd>{doc.luler.ephemeris}. Stored with {doc.luler.storage}.</dd>
          <dt>Horizons</dt><dd>{doc.horizons.version_line}. {doc.horizons.settings}. Each site is the same latitude, longitude and height LULER uses.</dd>
          <dt>Checked</dt><dd>{doc.checked_utc.replace('T', ' ').replace('Z', ' UTC')}. Dates: {doc.epochs.join(', ')}.</dd>
          <dt>Why tiny differences remain</dt><dd>LULER uses NASA's DE440 ephemeris; Horizons uses DE441. Directions are stored to 0.01° to keep the website small.</dd>
        </dl>
        <p className="doc-sub">Anyone can repeat it: the script, every raw Horizons reply and an automatic test are in the code. <a href={GH + 'blob/main/scripts/validate_horizons.py'} target="_blank" rel="noreferrer">Script</a> · <a href={GH + 'tree/main/data/validation/horizons'} target="_blank" rel="noreferrer">Raw Horizons replies</a> · <a href={GH + 'blob/main/tests/test_validation.py'} target="_blank" rel="noreferrer">Test</a> · <a href={import.meta.env.BASE_URL + 'data/validation.json'} target="_blank" rel="noreferrer">Results (JSON)</a></p>
      </section>

      <section className="doc-card">
        <h2>Other checks</h2>
        <ul className="doc-ul">
          <li>The horizon code matches an exact answer on synthetic terrain to within 0.01°.</li>
          <li>The terrain map orientation was confirmed with the deepest points of Shackleton, Shoemaker, Faustini and Haworth craters and the heights of Malapert and Nobile.</li>
          <li>Numbers computed in your browser match the independent Python calculation to within 0.04 percentage points.</li>
          <li>Shackleton rim: the best-lit point LULER found on the rim crest lies about 20 m from the site published by Gläser et al. (2018). Sun visible 88.0% (2027–2028) against 89.4% (their 20-year average); longest shadow 67 h against 66 h.</li>
        </ul>
        <p className="doc-sub"><a href={GH + 'blob/main/docs/validation.md'} target="_blank" rel="noreferrer">Full validation log</a></p>
      </section>
    </div>
  );
}
