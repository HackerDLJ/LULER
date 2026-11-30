import type { Stats } from './metrics';

/** One plain-language sentence about a stay. Same wording everywhere (site page, planner, reports). */
export function plainStay(st: Stats) {
  const sun = st.sunUpPct >= 70 ? 'Lots of sunlight' : st.sunUpPct >= 40 ? 'Sunlight about half the time' : st.sunUpPct > 0 ? 'Mostly dark' : 'No sunlight';
  const earth = st.earthUpPct >= 80 ? 'Earth almost always in view' : st.earthUpPct >= 40 ? 'Earth in view part of the time' : st.earthUpPct > 0 ? 'Earth rarely in view, so a relay satellite would help' : 'Earth never in view, so a relay satellite is needed';
  const h = Math.round(st.longestDarkH);
  const night = h < 1 ? 'no night at all' : h < 48 ? `the longest night lasts ${h} hour${h === 1 ? '' : 's'}` : `the longest night lasts ${(h / 24).toFixed(1)} days`;
  return `${sun}, ${earth}, and ${night}.`;
}
