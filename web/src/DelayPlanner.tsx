import { useMemo, useState } from 'react';
import type { Site } from './data';
import { windowStats, type SeriesCache, type Stats } from './metrics';
import { scoreSite } from './score';
import { N_DAYS, dateToDay, fmtDay } from './format';
import { plainStay } from './plain';
import { KEEP_OUT, SITE_SOURCES, SURFACE, moonKm } from './sources';

interface Props { sites: Site[]; cache: SeriesCache; mast: number; earth: number; len: number; site: number; day: number; onOpen: (site: number, day: number) => void }
interface Opt { i: number; d: number; total: number; grade: string; st: Stats }

/** Hardware inside NASA's keep-out distance of a site (its own historic lander counts too). */
function blocked(s: Site) {
  return SURFACE.filter((r) => moonKm(s.lat, s.lon, r[3], r[4]) < (r[1] === 'landed' ? KEEP_OUT.landedKm : KEEP_OUT.impactKm)).map((r) => r[0]);
}
/** Public plans for a site, only where LULER has a verified source. */
function plans(id: string) {
  const src = SITE_SOURCES[id];
  if (!src) return '';
  if (src.kind === 'planned') return src.status.replace(/^NASA CLPS task order /, 'CLPS ').replace(/\.$/, '');
  if (src.kind === 'artemis' && /list and still in the 2024 shortlist/.test(src.status)) return 'In NASA\'s 2024 Artemis III shortlist';
  if (src.kind === 'artemis') return 'NASA Artemis III region (2022 list)';
  return '';
}

const WAITS = [3, 7, 14, 30];
const pct = (v: number) => `${v.toFixed(0)}%`;
const days = (h: number) => `${(h / 24).toFixed(1)} d`;

/** "The launch slipped: where and when should we land now?" Ranks every site on every day the
    lander could still arrive, with LULER's own score, against the original plan. */
export default function DelayPlanner({ sites, cache, mast, earth, len, site, day, onOpen }: Props) {
  const [plan, setPlan] = useState(site);
  const [date, setDate] = useState(day);
  const [delay, setDelay] = useState(10);
  const [wait, setWait] = useState(7);
  const [polar, setPolar] = useState(sites[site]?.group === 'Polar candidate regions');
  const [clear, setClear] = useState(false);
  const [table, setTable] = useState(false);
  const last = N_DAYS - len;

  const res = useMemo(() => {
    const score = (i: number, d: number): Opt => {
      const st = windowStats(cache.get(i, mast, 0, earth), d * 24, (d + len) * 24);
      const sc = scoreSite(sites[i], st);
      return { i, d, total: sc.total, grade: sc.grade, st };
    };
    const orig = score(plan, Math.min(date, last));
    const newDay = Math.min(date + delay, last);
    const same = score(plan, newDay);
    const pool = sites.map((s, i) => ({ s, i })).filter(({ s }) => (!polar || s.group === 'Polar candidate regions') && (!clear || blocked(s).length === 0));
    const skipped = sites.filter((s) => (!polar || s.group === 'Polar candidate regions') && clear && blocked(s).length > 0).length;
    const all: Opt[] = [];
    for (const { i } of pool) for (let d = newDay; d <= Math.min(newDay + wait, last); d++) all.push(score(i, d));
    // best day per site, then best sites
    const bySite = new Map<number, Opt>();
    for (const o of all) { const b = bySite.get(o.i); if (!b || o.total > b.total || (o.total === b.total && o.d < b.d)) bySite.set(o.i, o); }
    const ranked = [...bySite.values()].sort((a, b) => b.total - a.total || a.d - b.d);
    const best = ranked.slice(0, 6);
    const sameBest = bySite.get(plan) ?? same;
    return { orig, same, sameBest, best, ranked, skipped, newDay, clipped: date + delay > last, checked: all.length };
  }, [sites, cache, mast, earth, len, plan, date, delay, wait, polar, clear, last]);

  const delta = (o: Opt) => { const x = o.total - res.orig.total; return <span className={`dl-d ${x > 0 ? 'up' : x < 0 ? 'down' : ''}`}>{x > 0 ? '▲' : x < 0 ? '▼' : '='} {Math.abs(x)}</span>; };
  const card = (o: Opt, title: string, sub: string, open = true) => (
    <article className={`dl-card ${o.grade.toLowerCase()}`} key={title + o.i + o.d}>
      <header><span>{title}</span>{o !== res.orig && delta(o)}</header>
      <b className="dl-name">{sites[o.i].name}</b>
      <span className="dl-sub">{sub}</span>
      <p className="dl-plain">{plainStay(o.st)}</p>
      {plans(sites[o.i].id) && <span className="dl-tag">{plans(sites[o.i].id)}</span>}
      {blocked(sites[o.i]).length > 0 && <span className="dl-tag warn">Within NASA keep-out distance of {blocked(sites[o.i]).slice(0, 2).join(', ')}</span>}
      <div className="dl-score"><b>{o.total}</b><span>/ 100 · {o.grade}</span></div>
      <dl className="dl-st"><dt>Sunlight</dt><dd>{pct(o.st.sunUpPct)}</dd><dt>Earth in view</dt><dd>{pct(o.st.earthUpPct)}</dd><dt>Longest night</dt><dd>{days(o.st.longestDarkH)}</dd><dt>Longest silence</dt><dd>{days(o.st.longestCommGapH)}</dd></dl>
      {open && <button type="button" className="doc-btn" onClick={() => onOpen(o.i, o.d)}>Open this plan</button>}
    </article>
  );

  const nightTxt = (h: number) => (h < 1 ? 'none' : h < 48 ? `${Math.round(h)} h` : `${(h / 24).toFixed(1)} d`);
  const printPlan = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
    const row = (o: Opt, label: string) => `<tr><td>${esc(label)}</td><td><b>${esc(sites[o.i].name)}</b><br><small>${esc(plainStay(o.st))}</small></td><td class="d">${fmtDay(o.d)}</td><td class="n">${o.total} · ${o.grade}</td><td class="n">${o.st.sunUpPct.toFixed(0)}%</td><td class="n">${o.st.earthUpPct.toFixed(0)}%</td><td class="n">${nightTxt(o.st.longestDarkH)}</td></tr>`;
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>LULER · launch delay plan</title><style>
body{font:14px/1.5 -apple-system,"Google Sans Flex","Segoe UI",Roboto,sans-serif;color:#111827;margin:0;padding:32px 40px;max-width:900px}h1{font-size:24px;margin:0 0 4px}
h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#334e8a;margin:22px 0 8px}.k{color:#4b5563}table{width:100%;border-collapse:collapse}
td,th{padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;color:#6b7280}.n{text-align:right;white-space:nowrap}.d{white-space:nowrap}small{color:#6b7280}
.foot{margin-top:24px;font-size:11.5px;color:#6b7280}@media print{body{padding:0}@page{margin:14mm}.np{display:none}}
.np{position:fixed;right:16px;bottom:16px;padding:8px 14px;border-radius:999px;border:0;background:#1e3a8a;color:#fff;font:inherit;cursor:pointer}</style></head><body>
<button class="np" onclick="print()">Save as PDF</button>
<div class="k">LULER · Lunar Landing Site Navigator · launch delay plan</div><h1>${esc(sites[plan].name)}: ${delay}-day delay</h1>
<div class="k">Planned landing ${fmtDay(Math.min(date, last))} · new earliest landing ${fmtDay(res.newDay)} · can wait up to ${wait} more days · ${len}-day stay${polar ? ' · south-pole sites only' : ''}${clear ? ' · keeping clear of hardware' : ''}</div>
<h2>Plan</h2><table><tr><th></th><th>Site</th><th>Land</th><th class="n">Score</th><th class="n">Sun</th><th class="n">Earth</th><th class="n">Longest night</th></tr>
${row(res.orig, 'Original')}${row(res.same, 'Same site, delayed')}${res.sameBest.d !== res.same.d ? row(res.sameBest, 'Same site, best day') : ''}</table>
<h2>Every site, best day</h2><table><tr><th>#</th><th>Site</th><th>Land</th><th class="n">Score</th><th class="n">Sun</th><th class="n">Earth</th><th class="n">Longest night</th></tr>
${res.ranked.map((o, k) => row(o, String(k + 1))).join('')}</table>
<div class="foot">Scores use LULER's site score (slope, nearby steep ground, sunlight, Earth in view, longest night, relief). Sun and Earth: NASA/NAIF SPICE DE440, checked against JPL Horizons. Terrain: NASA LRO LOLA. A planning aid, not flight-certified.<br>Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · ${esc(window.location.origin)}</div></body></html>`);
    w.document.close();
  };

  return (
    <div className="doc dl">
      <header className="doc-h">
        <span className="doc-kick">Launch delayed?</span>
        <h1>Find the best new landing</h1>
        <p>A late launch means a later landing, and near the pole a few days can change everything. Enter the original plan and the delay. LULER scores every site on every day the lander could still arrive, using the same score as the rest of the app, and shows what you gain or lose.</p>
      </header>

      <section className="doc-card dl-form">
        <label><span>Planned site</span>
          <select value={plan} onChange={(e) => setPlan(Number(e.target.value))}>{sites.map((s, i) => <option key={s.id} value={i}>{s.name}</option>)}</select></label>
        <label><span>Planned landing (UTC)</span>
          <input type="date" min="2027-01-01" max={fmtDay(last)} value={fmtDay(Math.min(date, last))} onChange={(e) => { const d = dateToDay(e.target.value); if (Number.isFinite(d) && d >= 0) setDate(Math.min(d, last)); }} /></label>
        <label className="wide"><span>Launch delay: <b>{delay} days</b></span>
          <input type="range" min={0} max={60} value={delay} onChange={(e) => setDelay(Number(e.target.value))} /></label>
        <div className="lbl"><span>Can wait up to</span>
          <div className="st-seg">{WAITS.map((w) => <button type="button" key={w} className={w === wait ? 'on' : ''} onClick={() => setWait(w)}>{w} more days</button>)}</div></div>
        <label className="chk"><input type="checkbox" checked={polar} onChange={(e) => setPolar(e.target.checked)} /> Only south-pole candidate regions</label>
        <label className="chk"><input type="checkbox" checked={clear} onChange={(e) => setClear(e.target.checked)} /> Keep clear of hardware already on the Moon ({KEEP_OUT.landedKm} km from landers, {KEEP_OUT.impactKm} km from impact sites, NASA 2011)</label>
        <p className="doc-sub">Stay length {len} days, array height and Earth antenna minimum as set in Settings. Checked {res.checked} site-and-day options.{res.skipped ? ` ${res.skipped} site${res.skipped === 1 ? '' : 's'} skipped for being too close to hardware.` : ''}{res.clipped ? ' The new date was capped at the end of 2028.' : ''}</p>
      </section>

      <div className="dl-row">
        {card(res.orig, 'Original plan', `Land ${fmtDay(Math.min(date, last))}`, false)}
        {card(res.same, 'Same site, delayed', `Land ${fmtDay(res.newDay)} (+${delay} days)`)}
        {res.sameBest.d !== res.same.d && card(res.sameBest, 'Same site, best day', `Land ${fmtDay(res.sameBest.d)} (wait ${res.sameBest.d - res.newDay} more days)`)}
      </div>

      <section className="doc-card">
        <h2>Best alternatives</h2>
        <p className="doc-sub" style={{ marginTop: 0 }}>Best day for each site between {fmtDay(res.newDay)} and {fmtDay(Math.min(res.newDay + wait, last))}, highest score first. Arrows compare with the original plan.</p>
        <div className="dl-row alt">{res.best.map((o, k) => card(o, `Option ${k + 1}`, `Land ${fmtDay(o.d)}${o.d > res.newDay ? ` (wait ${o.d - res.newDay} d)` : ''}`))}</div>
      </section>

      <section className="doc-card">
        <div className="dl-tbar">
          <h2>Every site, best day</h2>
          <div className="dl-acts">
            <button type="button" className="doc-btn" onClick={() => setTable(!table)}>{table ? 'Hide' : 'Show'} table ({res.ranked.length})</button>
            <button type="button" className="doc-btn" onClick={() => printPlan()}>Save plan (PDF)</button>
          </div>
        </div>
        {table && <div className="doc-tw"><table className="doc-t stack dl-t">
          <thead><tr><th>#</th><th>Site</th><th>Best landing</th><th className="num">Score</th><th className="num">vs plan</th><th>In short</th></tr></thead>
          <tbody>{res.ranked.map((o, k) => (
            <tr key={o.i}><td className="num">{k + 1}</td><td><b>{sites[o.i].name}</b>{plans(sites[o.i].id) && <small>{plans(sites[o.i].id)}</small>}</td>
              <td data-l="Best landing">{fmtDay(o.d)}{o.d > res.newDay ? ` (+${o.d - res.newDay} d)` : ''}</td>
              <td className="num" data-l="Score">{o.total} · {o.grade}</td><td className="num" data-l="vs plan">{o.total - res.orig.total > 0 ? '+' : ''}{o.total - res.orig.total}</td>
              <td data-l="In short">{plainStay(o.st)}</td></tr>
          ))}</tbody>
        </table></div>}
      </section>
    </div>
  );
}
