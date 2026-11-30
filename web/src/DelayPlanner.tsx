import { useMemo, useState } from 'react';
import type { Site } from './data';
import { windowStats, type SeriesCache, type Stats } from './metrics';
import { scoreSite } from './score';
import { N_DAYS, dateToDay, fmtDay } from './format';

interface Props { sites: Site[]; cache: SeriesCache; mast: number; earth: number; len: number; site: number; day: number; onOpen: (site: number, day: number) => void }
interface Opt { i: number; d: number; total: number; grade: string; st: Stats }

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
    const pool = sites.map((s, i) => ({ s, i })).filter(({ s }) => !polar || s.group === 'Polar candidate regions');
    const all: Opt[] = [];
    for (const { i } of pool) for (let d = newDay; d <= Math.min(newDay + wait, last); d++) all.push(score(i, d));
    // best day per site, then best sites
    const bySite = new Map<number, Opt>();
    for (const o of all) { const b = bySite.get(o.i); if (!b || o.total > b.total || (o.total === b.total && o.d < b.d)) bySite.set(o.i, o); }
    const best = [...bySite.values()].sort((a, b) => b.total - a.total || a.d - b.d).slice(0, 6);
    const sameBest = bySite.get(plan) ?? same;
    return { orig, same, sameBest, best, newDay, clipped: date + delay > last, checked: all.length };
  }, [sites, cache, mast, earth, len, plan, date, delay, wait, polar, last]);

  const delta = (o: Opt) => { const x = o.total - res.orig.total; return <span className={`dl-d ${x > 0 ? 'up' : x < 0 ? 'down' : ''}`}>{x > 0 ? '▲' : x < 0 ? '▼' : '='} {Math.abs(x)}</span>; };
  const card = (o: Opt, title: string, sub: string, open = true) => (
    <article className={`dl-card ${o.grade.toLowerCase()}`} key={title + o.i + o.d}>
      <header><span>{title}</span>{o !== res.orig && delta(o)}</header>
      <b className="dl-name">{sites[o.i].name}</b>
      <span className="dl-sub">{sub}</span>
      <div className="dl-score"><b>{o.total}</b><span>/ 100 · {o.grade}</span></div>
      <dl className="dl-st"><dt>Sunlight</dt><dd>{pct(o.st.sunUpPct)}</dd><dt>Earth in view</dt><dd>{pct(o.st.earthUpPct)}</dd><dt>Longest night</dt><dd>{days(o.st.longestDarkH)}</dd><dt>Longest silence</dt><dd>{days(o.st.longestCommGapH)}</dd></dl>
      {open && <button type="button" className="doc-btn" onClick={() => onOpen(o.i, o.d)}>Open this plan</button>}
    </article>
  );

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
        <p className="doc-sub">Stay length {len} days, array height and Earth antenna minimum as set in Settings. Checked {res.checked} site-and-day options.{res.clipped ? ' The new date was capped at the end of 2028.' : ''}</p>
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
    </div>
  );
}
