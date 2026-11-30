import { GRADES, RULES, type Score } from './score';
import type { Manifest, Site } from './data';
import { SITE_SOURCES, SURFACE, SURFACE_SOURCE, moonKm } from './sources';

const GH = 'https://github.com/HackerDLJ/LULER/blob/main/';
const range = (r: (typeof RULES)[number]) =>
  r.good === undefined ? `Points = share of hours × ${r.max}` : `Full ${r.max} at ${r.good}${r.unit === '°' ? '°' : ` ${r.unit}`} or less · 0 at ${r.bad}${r.unit === '°' ? '°' : ` ${r.unit}`} or more · straight line between`;

export default function Method({ sites, manifest, site, score }: { sites: Site[]; manifest: Manifest; site: Site; score: Score }) {
  const offsets = manifest.offsets_m.length - 1;
  return (
    <div className="doc">
      <header className="doc-h">
        <span className="doc-kick">How it works</span>
        <h1>How LULER scores a landing site</h1>
        <p>Every site gets a score out of 100. It is the sum of six measured factors, nothing hidden and nothing hand-tuned per site.
          {' '}<b>{GRADES.good}+</b> is Good, <b>{GRADES.fair}–{GRADES.good - 1}</b> is Fair, below {GRADES.fair} is Poor.</p>
      </header>

      <section className="doc-card">
        <h2>The six factors</h2>
        <div className="doc-tw"><table className="doc-t stack">
          <thead><tr><th>Factor</th><th>Points</th><th>How points are given</th><th>Measured from</th></tr></thead>
          <tbody>{RULES.map((r) => (
            <tr key={r.key}><td><b>{r.label}</b><small>{r.why}</small></td><td className="num" data-l="Points">{r.max}</td><td data-l="How points are given">{range(r)}</td><td data-l="Measured from">{r.input}</td></tr>
          ))}</tbody>
          <tfoot><tr><td><b>Total</b></td><td className="num" data-l="Points">{RULES.reduce((a, r) => a + r.max, 0)}</td><td colSpan={2}>Points are rounded per factor. If a measurement is missing, that factor gets half marks.</td></tr></tfoot>
        </table></div>
      </section>

      <section className="doc-card">
        <h2>Worked example: {site.name}</h2>
        <p className="doc-sub">For the dates and settings you have picked right now.</p>
        <div className="doc-ex">{score.factors.map((f) => (
          <div key={f.key} className="doc-exr"><span>{f.label}</span><span>{f.value}</span><b>{f.points} / {f.max}</b></div>
        ))}<div className="doc-exr tot"><span>Score</span><span>{score.grade}</span><b>{score.total} / 100</b></div></div>
      </section>

      <section className="doc-card">
        <h2>What the numbers mean</h2>
        <dl className="doc-dl">
          <dt>Sunlight</dt><dd>The Sun's centre is above the real terrain horizon around the site. For power, the Sun is treated as a disc: a ridge covering half of it counts as half the light.</dd>
          <dt>Earth in view</dt><dd>Earth's centre is above the terrain horizon, the flat horizon, and the antenna minimum you set in Settings. This is line-of-sight only.</dd>
          <dt>Longest night</dt><dd>The longest unbroken stretch with less than 1% of the Sun's disc visible.</dd>
          <dt>Ranges (±)</dt><dd>Each site is also computed {offsets} more times, from points 100 m away in every direction. The spread shows how sensitive a site is to landing a little off target.</dd>
          <dt>Time</dt><dd>Hourly, every hour from {manifest.start_utc.slice(0, 10)} for {(manifest.n / 24 / 365.25).toFixed(1)} years ({manifest.n.toLocaleString()} hours).</dd>
        </dl>
      </section>

      <section className="doc-card">
        <h2>Limits you should know</h2>
        <ul className="doc-ul">
          <li>Each south-pole site is one point: the best safe spot LULER found inside a NASA region of about 15 × 15 km (within 3 km of an earlier provisional point, slope under 8°). Other spots in the region can be very different. Near the pole the Sun skims the horizon, so 100 m can change sunlight a lot. That is why ranges are shown.</li>
          <li>Terrain is NASA LOLA: 5 m where NASA has published it for a site, 20 m around the pole, about 474 m elsewhere. Boulders and small craters are not resolved.</li>
          <li>Earth in view is geometry only. It does not include ground-station schedules, antenna size or relay satellites.</li>
          <li>Power is geometry only. Dust, temperature and batteries are not modelled.</li>
          <li>The terrain maps use the Moon frame of the DE421 ephemeris; positions use DE440. The difference is small but not yet measured.</li>
          <li>Data covers 2027–2028 only.</li>
          <li>A planning aid for comparing sites, not flight-certified. An unofficial NASA Space Apps 2026 project, not a NASA product.</li>
        </ul>
      </section>

      <section className="doc-card">
        <h2>Where every site comes from</h2>
        <p className="doc-sub">Landed spacecraft are checked against {SURFACE_SOURCE.name} (<a href={SURFACE_SOURCE.url} target="_blank" rel="noreferrer">NASA NSSDCA</a>, updated {SURFACE_SOURCE.updated}), which uses Lunar Reconnaissance Orbiter positions.</p>
        <div className="doc-tw"><table className="doc-t src stack">
          <thead><tr><th>Site</th><th>LULER point</th><th>Status and source</th></tr></thead>
          <tbody>{sites.filter((s) => SITE_SOURCES[s.id]).map((s) => {
            const src = SITE_SOURCES[s.id];
            const ref = src.surfaceName ? SURFACE.find((r) => r[0] === src.surfaceName) : undefined;
            const off = ref ? moonKm(s.lat, s.lon, ref[3], ref[4]) * 1000 : NaN;
            return (
              <tr key={s.id}>
                <td><b>{s.name}</b><small>{src.kind === 'artemis' ? 'Artemis III region' : src.kind === 'landed' ? 'Landed spacecraft' : src.kind === 'planned' ? 'Planned NASA delivery' : 'Study site'}</small></td>
                <td className="num" data-l="LULER point">{Math.abs(s.lat).toFixed(3)}°{s.lat < 0 ? 'S' : 'N'} {Math.abs(s.lon).toFixed(3)}°{s.lon < 0 ? 'W' : 'E'}</td>
                <td data-l="Status and source">{src.status}
                  {ref && <> NASA position {Math.abs(ref[3]).toFixed(4)}°{ref[3] < 0 ? 'S' : 'N'} {Math.abs(ref[4]).toFixed(4)}°{ref[4] < 0 ? 'W' : 'E'}; LULER is {off < 1 ? 'on it' : `${off.toFixed(0)} m away`}{ref[6] && <> · <a href={ref[6]} target="_blank" rel="noreferrer">LRO image</a></>}.</>}
                  {src.links.map((l) => <span key={l.url}> · <a href={l.url} target="_blank" rel="noreferrer">{l.name}</a></span>)}
                  {src.note && <small>{src.note}</small>}
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </section>

      <p className="doc-foot">The rules on this page are read from the same code that scores the sites (<a href={GH + 'web/src/score.ts'} target="_blank" rel="noreferrer">score.ts</a>), so they cannot drift apart.</p>
    </div>
  );
}
