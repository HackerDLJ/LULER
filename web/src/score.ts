import type { Site } from './data';
import type { Stats } from './metrics';

/** Transparent, rule-based safety score (0-100). Every point is traceable to one measured input. */
export interface Factor { key: string; label: string; value: string; points: number; max: number; why: string }
export interface Score { total: number; grade: 'Good' | 'Fair' | 'Poor'; factors: Factor[]; summary: string }

const lin = (v: number, good: number, bad: number) => Math.max(0, Math.min(1, (bad - v) / (bad - good)));

/** The scoring rules, in one place. The site score and the "How it works" page both read this table. */
export interface Rule { key: string; label: string; max: number; good?: number; bad?: number; unit: string; input: string; why: string }
export const RULES: Rule[] = [
  { key: 'slope', label: 'Slope at touchdown', max: 30, good: 2, bad: 12, unit: '°', input: 'Slope at the exact point. NASA PGDA 5 m LOLA terrain where it exists; otherwise the LOLA polar 20 m grid or the global 474 m grid',
    why: 'Landers tip over on steep ground. Full marks under 2°, none above 12° (Apollo LM limit was about 12°).' },
  { key: 'hazard', label: 'Steepest ground nearby', max: 10, good: 8, bad: 25, unit: '°', input: 'Steepest slope within 50 m on the 5 m terrain; otherwise across the terrain patch (±1 km polar, ±4.7 km elsewhere)',
    why: 'Crater walls and ridges near the target leave less room for error.' },
  { key: 'sun', label: 'Sunlight', max: 25, unit: '% of hours', input: 'Share of hours the centre of the Sun is above the real terrain horizon',
    why: 'Solar power. Share of hours the Sun clears the real terrain horizon.' },
  { key: 'earth', label: 'Direct link to Earth', max: 20, unit: '% of hours', input: 'Share of hours the centre of Earth is above the terrain horizon (and the flat horizon) plus your antenna minimum',
    why: 'Radio contact without a relay. Share of hours Earth clears the horizon.' },
  { key: 'night', label: 'Longest night', max: 10, good: 48, bad: 340, unit: 'h', input: 'Longest unbroken stretch with less than 1% of the Sun\'s disc visible',
    why: 'Batteries and heaters must survive the longest stretch with no sunlight.' },
  { key: 'relief', label: 'Terrain relief', max: 5, good: 40, bad: 600, unit: 'm', input: 'Highest minus lowest point of the LOLA terrain patch (±1 km polar, ±4.7 km elsewhere)',
    why: 'Rough ground (big height range) makes navigation and roving harder.' },
];
export const GRADES = { good: 70, fair: 50 };
const R = Object.fromEntries(RULES.map((r) => [r.key, r])) as Record<string, Rule>;
const scaled = (k: string, v: number) => lin(v, R[k].good as number, R[k].bad as number);

export function scoreSite(site: Site, st: Stats): Score {
  const info = (site as unknown as { info?: { slope_deg?: number; slope_max_deg?: number; relief_m?: number; fine?: { slope_center_deg: number; slope_max_50m_deg: number } } }).info;
  const slope = info?.fine?.slope_center_deg ?? info?.slope_deg ?? NaN;
  const steep = info?.fine?.slope_max_50m_deg ?? info?.slope_max_deg ?? NaN;
  const relief = info?.relief_m ?? NaN;
  const f: Factor[] = [];
  const add = (key: string, value: string, frac: number) =>
    f.push({ key, label: R[key].label, value, points: Math.round((Number.isFinite(frac) ? frac : 0.5) * R[key].max), max: R[key].max, why: R[key].why });
  add('slope', Number.isFinite(slope) ? `${slope.toFixed(1)}°` : 'n/a', scaled('slope', slope));
  add('hazard', Number.isFinite(steep) ? `${steep.toFixed(1)}°` : 'n/a', scaled('hazard', steep));
  add('sun', `${st.sunUpPct.toFixed(0)}% of hours`, st.sunUpPct / 100);
  add('earth', `${st.earthUpPct.toFixed(0)}% of hours`, st.earthUpPct / 100);
  add('night', `${(st.longestDarkH / 24).toFixed(1)} days`, scaled('night', st.longestDarkH));
  add('relief', Number.isFinite(relief) ? `${relief.toFixed(0)} m` : 'n/a', scaled('relief', relief));
  const total = f.reduce((a, b) => a + b.points, 0);
  const grade = total >= GRADES.good ? 'Good' : total >= GRADES.fair ? 'Fair' : 'Poor';
  const best = [...f].sort((a, b) => b.points / b.max - a.points / a.max)[0];
  const worst = [...f].sort((a, b) => a.points / a.max - b.points / b.max)[0];
  return { total, grade, factors: f, summary: `Strongest: ${best.label.toLowerCase()} (${best.value}). Weakest: ${worst.label.toLowerCase()} (${worst.value}).` };
}
