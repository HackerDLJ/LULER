import { useEffect, useRef, useState } from 'react';
import type { HeatMetric } from './heat';
import { fmtDay } from './format';

interface Props {
  names: string[];
  values: number[][];
  metric: HeatMetric;
  lenDays: number;
  startDay: number;
  selected: number[]; // site indices to outline
  onPick: (siteIdx: number, day: number) => void;
}

const CSS_W = 900;
const ML = 150;
const ROW = 28;
const TOP = 6;
const AXIS = 24;
const STOPS: [number, [number, number, number]][] = [
  [0, [15, 22, 38]],
  [0.25, [29, 59, 100]],
  [0.5, [31, 138, 138]],
  [0.75, [156, 207, 90]],
  [1, [255, 210, 63]],
];

function ramp(t: number): string {
  const x = Math.min(1, Math.max(0, t));
  for (let i = 1; i < STOPS.length; i++) {
    if (x <= STOPS[i][0]) {
      const [t0, c0] = STOPS[i - 1];
      const [t1, c1] = STOPS[i];
      const f = (x - t0) / (t1 - t0);
      return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * f)).join(',')})`;
    }
  }
  return 'rgb(255,210,63)';
}

export default function Heatmap({ names, values, metric, lenDays, startDay, selected, onPick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const nDays = values[0]?.length ?? 0;
  const cssH = TOP + values.length * ROW + AXIS;
  const maxH = lenDays * 24;
  // Fixed scale, so a colour always means the same number: 0-100 % of hours, or for nights
  // 0 h (brightest) to the whole stay in darkness (darkest).
  const frac = (v: number) => (metric === 'night' ? 1 - v / maxH : v / 100);
  const [hover, setHover] = useState<{ s: number; d: number } | null>(null);
  const cell = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const sx = CSS_W / r.width;
    const x = (e.clientX - r.left) * sx;
    const y = (e.clientY - r.top) * sx;
    const d = Math.floor((x - ML) / ((CSS_W - ML - 8) / nDays));
    const si = Math.floor((y - TOP) / ROW);
    return d >= 0 && d < nDays && si >= 0 && si < values.length ? { s: si, d } : null;
  };
  const what = metric === 'night' ? 'longest night' : metric === 'both' ? 'of hours with Sun and Earth together' : metric === 'earth' ? 'of hours with Earth in view' : 'average share of the Sun visible';
  const say = (h: { s: number; d: number } | null) => {
    if (!h) return 'Hover over the chart (or tap it) to read the exact value.';
    const v = values[h.s][h.d];
    if (Number.isNaN(v)) return `${names[h.s]} · ${fmtDay(h.d)}: the stay would run past the end of 2028.`;
    return `${names[h.s]} · stay starting ${fmtDay(h.d)}: ${metric === 'night' ? `${what} ${v.toFixed(0)} h (${(v / 24).toFixed(1)} days)` : `${v.toFixed(0)}% ${what}`}`;
  };
  const ticks = metric === 'night' ? [maxH, maxH * 0.75, maxH / 2, maxH / 4, 0] : [0, 25, 50, 75, 100];

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = CSS_W * dpr;
    c.height = cssH * dpr;
    const g = c.getContext('2d')!;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, CSS_W, cssH);
    const cw = (CSS_W - ML - 8) / nDays;
    g.font = '12px system-ui, sans-serif';
    values.forEach((row, r) => {
      g.fillStyle = '#c9d2e3';
      g.textAlign = 'right';
      let label = names[r];
      for (let n = label.length; n > 4 && g.measureText(label).width > ML - 14; n--) label = names[r].slice(0, n).trimEnd() + '…';
      g.fillText(label, ML - 8, TOP + r * ROW + ROW / 2 + 4);
      row.forEach((v, d) => {
        g.fillStyle = Number.isNaN(v) ? '#161b27' : ramp(frac(v));
        g.fillRect(ML + d * cw, TOP + r * ROW + 2, Math.ceil(cw) + 0.5, ROW - 4);
      });
    });
    // month ticks
    g.fillStyle = '#8b97ad';
    g.textAlign = 'left';
    for (let d = 0; d < nDays; d++) {
      const dt = fmtDay(d);
      if (!dt.endsWith('-01')) continue;
      g.fillStyle = 'rgba(0,0,0,0.55)'; // month gridline through every row
      g.fillRect(ML + d * cw - 0.5, TOP, 1, values.length * ROW);
      g.fillStyle = '#8b97ad';
      g.fillRect(ML + d * cw, TOP + values.length * ROW, 1, 4);
      if (Number(dt.slice(5, 7)) % 3 === 1) {
        g.fillRect(ML + d * cw, TOP + values.length * ROW, 1, 7);
        g.fillText(dt.slice(0, 7), ML + d * cw + 3, TOP + values.length * ROW + 18);
      }
    }
    // selected window
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.5;
    g.strokeRect(ML + startDay * cw, TOP, Math.max(2, lenDays * cw), values.length * ROW);
    g.setLineDash([4, 3]);
    selected.forEach((si) => g.strokeRect(ML + startDay * cw, TOP + si * ROW + 1, Math.max(2, lenDays * cw), ROW - 2));
  }, [values, metric, lenDays, startDay, selected, names, nDays, cssH]); // eslint-disable-line react-hooks/exhaustive-deps

  const click = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setHover(cell(e));
    const r = e.currentTarget.getBoundingClientRect();
    const sx = CSS_W / r.width;
    const x = (e.clientX - r.left) * sx;
    const y = (e.clientY - r.top) * sx;
    const cw = (CSS_W - ML - 8) / nDays;
    const d = Math.floor((x - ML) / cw);
    const s = Math.floor((y - TOP) / ROW);
    if (d >= 0 && d < nDays && s >= 0 && s < values.length) onPick(s, Math.min(d, Math.max(0, nDays - lenDays)));
  };

  return (
    <div className="hmap">
    <canvas
      ref={ref}
      style={{ width: '100%', aspectRatio: `${CSS_W} / ${cssH}`, cursor: 'pointer' }}
      onClick={click}
      onMouseMove={(e) => setHover(cell(e))}
      onMouseLeave={() => setHover(null)}
      role="img"
      aria-label={`Heatmap of the best start dates for a ${lenDays}-day stay at each site. Click to choose a start date.`}
    />
    <p className="hmap-read" aria-live="polite">{say(hover)}</p>
    <div className="hmap-key" aria-hidden="true">
      <span className="hmap-cap">{metric === 'night' ? 'Longest night' : metric === 'power' ? 'Share of the Sun visible' : metric === 'earth' ? 'Hours with Earth in view' : 'Hours with Sun and Earth together'}</span>
      <div className="hmap-bar" style={{ background: `linear-gradient(90deg, ${STOPS.map(([t, c]) => `rgb(${c.join(',')}) ${t * 100}%`).join(', ')})` }} />
      <div className="hmap-ticks">{ticks.map((t, k) => <span key={k}>{metric === 'night' ? `${(t / 24).toFixed(t % 24 ? 1 : 0)} d` : `${t}%`}</span>)}</div>
    </div>
    </div>
  );
}
