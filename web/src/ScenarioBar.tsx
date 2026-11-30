import { useState } from 'react';
import { downloadCsv, openReport, shareScenario, type Scenario } from './report';

/** Share, export and print the exact scenario on screen. */
export default function ScenarioBar({ sc }: { sc: Scenario }) {
  const [msg, setMsg] = useState('');
  const say = (t: string) => { setMsg(t); window.setTimeout(() => setMsg(''), 2600); };
  return (
    <section className="scbar" aria-label="Share or export this scenario">
      <div className="scbar-t"><b>{sc.site.name}</b><span>{sc.days}-day stay from {sc.startIso} · score {sc.score.total}</span></div>
      <div className="scbar-b">
        <button type="button" onClick={async () => { const r = await shareScenario(`LULER · ${sc.site.name}`); say(r === 'copied' ? 'Link copied' : r === 'failed' ? 'Could not copy the link' : ''); }}>Share link</button>
        <button type="button" onClick={() => { downloadCsv(sc); say('CSV downloaded'); }}>Hourly data (CSV)</button>
        <button type="button" onClick={() => { if (!openReport(sc)) say('Allow pop-ups to open the report'); }}>Mission report (PDF)</button>
      </div>
      <span className="scbar-msg" role="status" aria-live="polite">{msg}</span>
    </section>
  );
}
