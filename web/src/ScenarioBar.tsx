import { useState } from 'react';
import { downloadCsv, openReport, shareScenario, type Scenario } from './report';
import { setSettings, useSettings } from './settings';
import { plainStay } from './plain';

/** Share, export and print the exact scenario on screen, plus the General / Expert switch. */
export default function ScenarioBar({ sc }: { sc: Scenario }) {
  const { detail } = useSettings();
  const pro = detail === 'pro';
  const [msg, setMsg] = useState('');
  const say = (t: string) => { setMsg(t); window.setTimeout(() => setMsg(''), 2600); };
  const i = sc.nowHour, s = sc.site, se = sc.series;
  const when = new Date((sc.t0 + i * sc.stepS) * 1000).toISOString().slice(0, 16).replace('T', ' ');
  return (
    <section className="scbar" aria-label="Share or export this scenario">
      <div className="scbar-t"><b>{s.name}</b><span>{sc.days}-day stay from {sc.startIso} · score {sc.score.total}</span></div>
      <div className="st-seg scbar-mode" role="group" aria-label="Detail level">
        <button type="button" className={pro ? '' : 'on'} aria-pressed={!pro} onClick={() => setSettings({ detail: 'simple' })}>General</button>
        <button type="button" className={pro ? 'on' : ''} aria-pressed={pro} onClick={() => setSettings({ detail: 'pro' })}>Expert</button>
      </div>
      <div className="scbar-b">
        <button type="button" onClick={async () => { const r = await shareScenario(`LULER · ${s.name}`); say(r === 'copied' ? 'Link copied' : r === 'failed' ? 'Could not copy the link' : ''); }}>Share link</button>
        {pro && <button type="button" onClick={() => { downloadCsv(sc); say('CSV downloaded'); }}>Hourly data (CSV)</button>}
        <button type="button" onClick={() => { if (!openReport(sc)) say('Allow pop-ups to open the report'); }}>Mission report (PDF)</button>
      </div>
      {pro ? (
        <p className="scbar-x mono">
          <span>{when} UTC</span>
          <span>Sun az {s.sunAz[i].toFixed(2)}° · el {s.sunEl[i].toFixed(3)}° · {(se.sunFrac[i] * 100).toFixed(0)}% of disc visible</span>
          <span>Earth az {s.earthAz[i].toFixed(2)}° · el {s.earthEl[i].toFixed(3)}° · {se.earthUp[i] ? 'in view' : 'hidden'}</span>
          <span>Power {sc.stats.powerPct.toFixed(1)}% · both {sc.stats.bothPct.toFixed(1)}% · longest silence {(sc.stats.longestCommGapH / 24).toFixed(2)} d</span>
        </p>
      ) : <p className="scbar-x">{plainStay(sc.stats)}</p>}
      <span className="scbar-msg" role="status" aria-live="polite">{msg}</span>
    </section>
  );
}
