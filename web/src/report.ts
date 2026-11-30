import type { Site } from './data';
import type { HourSeries, Stats } from './metrics';
import type { Score } from './score';
import { KEEP_OUT, SURFACE, SITE_SOURCES, moonKm } from './sources';

export interface Scenario {
  site: Site; series: HourSeries; stats: Stats; ranges: Record<string, { min: number; max: number }>;
  score: Score; startIso: string; days: number; mastM: number; earthMinDeg: number; startHour: number; endHour: number; nowHour: number; t0: number; stepS: number;
}

const ll = (lat: number, lon: number) => `${Math.abs(lat).toFixed(4)}°${lat < 0 ? 'S' : 'N'} ${Math.abs(lon).toFixed(4)}°${lon < 0 ? 'W' : 'E'}`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

/** Share the exact scenario: the page address already holds the site, dates and settings. */
export async function shareScenario(title: string): Promise<'shared' | 'copied' | 'failed'> {
  const url = window.location.href;
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title, url }); return 'shared'; }
    await navigator.clipboard.writeText(url); return 'copied';
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'shared';
    try { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); return 'copied'; } catch { return 'failed'; }
  }
}

/** Hour-by-hour Sun and Earth for the chosen window, from the same arrays the page draws. */
export function downloadCsv(sc: Scenario) {
  const { site, series } = sc;
  const lines = [
    `# LULER scenario: ${site.name}, ${ll(site.lat, site.lon)}, ${sc.days}-day window from ${sc.startIso} UTC`,
    `# Array height ${sc.mastM} m, Earth antenna minimum ${sc.earthMinDeg} deg. Angles in degrees; azimuth clockwise from lunar north.`,
    `# Scenario link: ${window.location.href}`,
    'utc,sun_azimuth_deg,sun_elevation_deg,sun_disc_visible_pct,sun_above_terrain,earth_azimuth_deg,earth_elevation_deg,earth_in_view',
  ];
  for (let i = sc.startHour; i < sc.endHour; i++) {
    const t = new Date((sc.t0 + i * sc.stepS) * 1000).toISOString().slice(0, 16) + 'Z';
    lines.push([t, site.sunAz[i].toFixed(2), site.sunEl[i].toFixed(4), (series.sunFrac[i] * 100).toFixed(1), series.sunUp[i], site.earthAz[i].toFixed(2), site.earthEl[i].toFixed(4), series.earthUp[i]].join(','));
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }));
  a.download = `luler-${slug(site.name)}-${sc.startIso}-${sc.days}d.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** One printable page; the browser's Print dialog saves it as a PDF. */
export function openReport(sc: Scenario) {
  const { site, stats: st, ranges: rg, score } = sc;
  const w = window.open('', '_blank');
  if (!w) return false;
  const pct = (k: string, v: number) => `${v.toFixed(0)}%<small>${rg[k] ? ` (${rg[k].min.toFixed(0)}–${rg[k].max.toFixed(0)}%)` : ''}</small>`;
  const hrs = (k: string, v: number) => `${(v / 24).toFixed(1)} days<small>${rg[k] ? ` (${(rg[k].min / 24).toFixed(1)}–${(rg[k].max / 24).toFixed(1)})` : ''}</small>`;
  const self = SITE_SOURCES[site.id]?.surfaceName;
  const near = SURFACE.filter((r) => r[0] !== self).map((r) => ({ r, km: moonKm(site.lat, site.lon, r[3], r[4]) })).sort((a, b) => a.km - b.km).slice(0, 3);
  const src = SITE_SOURCES[site.id];
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>LULER report · ${esc(site.name)} · ${sc.startIso}</title>
<style>
*{box-sizing:border-box}body{font:14px/1.5 -apple-system,"Google Sans Flex","Segoe UI",Roboto,sans-serif;color:#111827;margin:0;padding:32px 40px;max-width:820px}
h1{font-size:26px;margin:0 0 4px;font-weight:600}h2{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#334e8a;margin:22px 0 8px}
.k{color:#4b5563}.top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;border-bottom:2px solid #1e3a8a;padding-bottom:14px}
.score{text-align:right}.score b{font-size:40px;line-height:1;display:block}.score span{font-size:13px;color:#4b5563}
table{width:100%;border-collapse:collapse}td,th{padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:left;vertical-align:top}th{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#6b7280}
td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}small{color:#6b7280;font-size:11.5px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.grid div{border:1px solid #e5e7eb;border-radius:10px;padding:10px}.grid b{display:block;font-size:18px}
.foot{margin-top:26px;font-size:11.5px;color:#6b7280;border-top:1px solid #e5e7eb;padding-top:10px}a{color:#1d4ed8}
@media print{body{padding:0}@page{margin:16mm}.noprint{display:none}}
.noprint{position:fixed;right:16px;bottom:16px;box-shadow:0 6px 18px rgba(30,58,138,.35);padding:8px 14px;border-radius:999px;border:1px solid #1e3a8a;background:#1e3a8a;color:#fff;font:inherit;cursor:pointer}
</style></head><body>
<button class="noprint" onclick="print()">Save as PDF</button>
<div class="top"><div><div class="k">LULER · Lunar Landing Site Navigator · mission report</div><h1>${esc(site.name)}</h1>
<div class="k">${ll(site.lat, site.lon)} · ${sc.days}-day stay from ${sc.startIso} UTC · array ${sc.mastM} m · Earth antenna minimum ${sc.earthMinDeg}°</div></div>
<div class="score"><b>${score.total}</b><span>out of 100 · ${score.grade}</span></div></div>
<h2>Power and link</h2>
<div class="grid">
<div><span class="k">Sunlight</span><b>${pct('sunUpPct', st.sunUpPct)}</b><small>of hours with the Sun above the terrain</small></div>
<div><span class="k">Earth in view</span><b>${pct('earthUpPct', st.earthUpPct)}</b><small>of hours with a direct radio line</small></div>
<div><span class="k">Both at once</span><b>${pct('bothPct', st.bothPct)}</b><small>of hours with light and link</small></div>
<div><span class="k">Longest night</span><b>${hrs('longestDarkH', st.longestDarkH)}</b><small>under 1% of the Sun visible</small></div>
<div><span class="k">Longest silence</span><b>${hrs('longestCommGapH', st.longestCommGapH)}</b><small>without Earth in view</small></div>
<div><span class="k">Solar power</span><b>${pct('powerPct', st.powerPct)}</b><small>average share of the Sun's disc</small></div>
</div>
<p><small>Ranges in brackets are the same numbers from points 100 m away in every direction.</small></p>
<h2>Score breakdown</h2>
<table><tr><th>Factor</th><th>Measured</th><th class="n">Points</th></tr>
${score.factors.map((f) => `<tr><td>${esc(f.label)}<br><small>${esc(f.why)}</small></td><td>${esc(f.value)}</td><td class="n">${f.points} / ${f.max}</td></tr>`).join('')}
<tr><td><b>Total</b></td><td>${score.grade}</td><td class="n"><b>${score.total} / 100</b></td></tr></table>
<h2>Nearest hardware on the surface</h2>
<table>${near.map(({ r, km }) => `<tr><td>${esc(r[0])}<br><small>${r[1] === 'landed' ? 'Landed' : 'Impact'} · ${esc(r[2])}</small></td><td class="n">${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km'}${km < (r[1] === 'landed' ? KEEP_OUT.landedKm : KEEP_OUT.impactKm) ? '<br><small>inside NASA keep-out distance</small>' : ''}</td></tr>`).join('')}</table>
${src ? `<h2>Site source</h2><p>${esc(src.status)}${src.note ? ` <small>${esc(src.note)}</small>` : ''}</p>` : ''}
<div class="foot">Positions: NASA/NAIF SPICE DE440, checked against JPL Horizons. Terrain: NASA LRO LOLA. Hardware: NASA NSSDCA list. A planning aid, not flight-certified. Unofficial NASA Space Apps 2026 project.<br>
Open this scenario: <a href="${esc(window.location.href)}">${esc(window.location.href)}</a><br>Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC.</div>
</body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
  return true;
}
