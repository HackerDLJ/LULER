import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { loadDataset, type Dataset, type Manifest } from './data';
import { Preloader } from './fx';
import FuzzyText from './rb/FuzzyText.jsx';
import Intro from './Intro';
import { getSettings } from './settings';

/* The app itself loads in its own chunk, so the intro shows without waiting for it. */
const loadNav = () => import('./Navigator');
const Navigator = lazy(loadNav);
const BASE = import.meta.env.BASE_URL + 'data/';
const idle = (f: () => void, ms: number) => {
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const t = setTimeout(() => (ric ? ric(f, { timeout: 4000 }) : f()), ms);
  return () => clearTimeout(t);
};

export default function App() {
  const direct = useRef(window.location.hash.length > 1 || !getSettings().showIntro).current;
  const [started, setStarted] = useState(direct);
  const [meta, setMeta] = useState<{ sites: number; landings: number } | null>(null);
  const [ds, setDs] = useState<Dataset | null>(null);
  const [err, setErr] = useState('');
  const asked = useRef(false);
  const fetchAll = () => {
    if (asked.current) return;
    asked.current = true;
    loadNav().catch(() => {});
    loadDataset(BASE).then(setDs).catch((e) => setErr(String(e)));
  };
  useEffect(() => {
    if (direct) { fetchAll(); return; }
    fetch(BASE + 'manifest.json').then((r) => r.json()).then((m: Manifest) => setMeta({ sites: m.sites.length, landings: m.sites.filter((s) => s.year !== null).length })).catch((e) => setErr(String(e)));
    // Fetch the heavy data once the visitor starts using the intro (or after 15 s),
    // so the first screen comes up fast and nobody downloads data they never use.
    const evs = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'];
    let stop = () => {};
    const go = () => { off(); stop = idle(fetchAll, 300); };
    const off = () => evs.forEach((e) => window.removeEventListener(e, go, true));
    evs.forEach((e) => window.addEventListener(e, go, { capture: true, passive: true }));
    const t = setTimeout(go, 15000);
    return () => { off(); clearTimeout(t); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (started) fetchAll(); }, [started]); // eslint-disable-line react-hooks/exhaustive-deps
  const wait = <Preloader key="wait" done={false} />;
  return (
    <div className={`app${getSettings().reduceMotion ? ' reduce-motion' : ''}`}>
      {err && <div className="splash error"><FuzzyText fontSize="clamp(2.4rem,8vw,6rem)" fontFamily="ui-monospace, Menlo, monospace" fontWeight={700} color="#6fa8ff" baseIntensity={0.25} hoverIntensity={0.6} glitchMode intro>SIGNAL LOST</FuzzyText><span>Could not load the data: {err}</span></div>}
      <Preloader key="first" done={(direct ? !!ds : !!meta) || !!err} />
      {meta && !started && <Intro onStart={() => setStarted(true)} sites={meta.sites} landings={meta.landings} />}
      {started && !direct && !ds && !err && wait}
      {ds && started && (
        <Suspense fallback={wait}>
          <Navigator ds={ds} onHome={() => { try { history.replaceState(null, '', location.pathname); } catch { /* ignore */ } setMeta((m) => m ?? { sites: ds.sites.length, landings: ds.sites.filter((s) => s.year !== null).length }); setStarted(false); }} />
        </Suspense>
      )}
    </div>
  );
}
