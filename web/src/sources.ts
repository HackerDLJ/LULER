/* Sources behind LULER's sites, and the hardware already on the Moon.

   SURFACE is NASA's own list: NSSDCA "Table of Anthropogenic Impacts and Spacecraft on the Moon"
   (https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html, last updated 13 Aug 2025),
   copied row for row by a script. Rows marked imaged=true were located in Lunar Reconnaissance
   Orbiter images; the others are approximate. Anything that reached the Moon after Aug 2025 is not listed. */

export const SURFACE_SOURCE = { name: 'NASA NSSDCA, Table of Anthropogenic Impacts and Spacecraft on the Moon', url: 'https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html', updated: '13 Aug 2025' };

/** [name, landed | impact, date, lat (°N), lon (°E), located in LRO images, link] */
export type SurfaceRow = [string, 'landed' | 'impact', string, number, number, boolean, string];
export const SURFACE: SurfaceRow[] = [
  ["Luna 2", 'impact', '13 September 1959', 30.0, 0.0, false, ""],
  ["Ranger 4", 'impact', '26 April 1962', -15.5, -130.7, false, ""],
  ["Ranger 6", 'impact', '2 February 1964', 9.3864, 21.4806, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Ranger%206/feature_highlights"],
  ["Ranger 7", 'impact', '31 July 1964', -10.634, -20.677, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Ranger%207/feature_highlights"],
  ["Ranger 8", 'impact', '20 February 1965', 2.6376, 24.7881, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Ranger%208/feature_highlights"],
  ["Ranger 9", 'impact', '24 March 1965', -12.8281, -2.3884, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Ranger%209/feature_highlights"],
  ["Luna 5", 'impact', '12 May 1965', -1.35, -25.48, false, ""],
  ["Luna 7", 'impact', '7 October 1965', 9.0, -49.0, false, ""],
  ["Luna 8", 'impact', '6 December 1965', 9.1, -63.3, false, ""],
  ["Luna 9", 'landed', '3 February 1966', 7.13, -64.37, false, ""],
  ["Surveyor 1", 'landed', '2 June 1966', -2.4745, -43.3398, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Surveyor%201/feature_highlights"],
  ["Surveyor 2", 'impact', '22 September 1966', 5.5, -12.0, false, ""],
  ["Lunar Orbiter 1", 'impact', '29 October 1966', 6.35, 160.71, false, ""],
  ["Luna 13", 'landed', '24 December 1966', 18.87, -62.05, false, ""],
  ["Surveyor 3", 'landed', '20 April 1967', -3.0162, -23.418, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Surveyor%203/feature_highlights"],
  ["Surveyor 5", 'landed', '11 September 1967', 1.4551, 23.1943, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Surveyor%205/feature_highlights"],
  ["Lunar Orbiter 3", 'impact', '9 October 1967', 14.3, -92.7, false, ""],
  ["Lunar Orbiter 2", 'impact', '11 October 1967', 3.0, 119.1, false, ""],
  ["Surveyor 6", 'landed', '10 November 1967', 0.4742, -1.4275, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Surveyor%206/feature_highlights"],
  ["Surveyor 7", 'landed', '10 January 1968', -40.9812, -11.5127, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Surveyor%207/feature_highlights"],
  ["Lunar Orbiter 5", 'impact', '31 January 1968', -2.79, -83.04, false, ""],
  ["Apollo 11 LM descent stage", 'landed', '20 July 1969', 0.67416, 23.4731, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2011/feature_highlights"],
  ["Luna 15", 'impact', '21 July 1969', 17.0, 60.0, false, ""],
  ["Apollo 12 LM descent stage", 'landed', '19 November 1969', -3.0128, -23.4219, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2012/feature_highlights"],
  ["Apollo 12 LM ascent stage", 'impact', '20 November 1969', -3.94, -21.2, false, ""],
  ["Apollo 13 S-IVB", 'impact', '15 April 1970', -2.555, -27.8875, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2013%20S-IVB/feature_highlights"],
  ["Luna 16", 'landed', '20 September 1970', -0.5137, 56.3638, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2016/feature_highlights"],
  ["Luna 17", 'landed', '17 November 1970', 38.23764, -35.0016, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2017/feature_highlights"],
  ["Lunokhod 1", 'landed', '17 November 1970', 38.315, -35.0081, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Lunokhod%201/feature_highlights"],
  ["Apollo 14 S-IVB", 'impact', '4 February 1971', -8.181, -26.0305, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2014%20S-IVB/feature_highlights"],
  ["Apollo 14 LM descent stage", 'landed', '5 February 1971', -3.64589, -17.4719, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2014/feature_highlights"],
  ["Apollo 14 LM ascent stage", 'impact', '7 February 1971', -3.42, -19.67, false, ""],
  ["Apollo 15 S-IVB", 'impact', '29 July 1971', -1.2897, -11.8245, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2015%20S-IVB/feature_highlights"],
  ["Apollo 15 LM descent stage", 'landed', '30 July 1971', 26.13239, 3.6333, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2015/feature_highlights"],
  ["Apollo 15 LM ascent stage", 'impact', '3 August 1971', 26.36, 0.25, false, ""],
  ["Luna 18", 'impact', '11 September 1971', 3.76, 56.66, false, "https://nssdc.gsfc.nasa.gov/planetary/image/luna_18_unconfirmed_M119482862R.png"],
  ["Luna 20", 'landed', '21 February 1972', 3.7863, 56.6242, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2020/feature_highlights"],
  ["Apollo 16 S-IVB", 'impact', '19 April 1972', 1.921, -24.623, true, "https://lroc.sese.asu.edu/posts/894"],
  ["Apollo 16 LM descent stage", 'landed', '21 April 1972', -8.9734, 15.5011, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2016/feature_highlights"],
  ["Apollo 16 subsatellite", 'impact', '29 May 1972', 10.16, 111.9, false, ""],
  ["Apollo 17 S-IVB", 'impact', '10 December 1972', -4.1681, -12.3307, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2017%20S-IVB/feature_highlights"],
  ["Apollo 17 LM descent stage", 'landed', '11 December 1972', 20.1911, 30.7723, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Apollo%2017/feature_highlights"],
  ["Apollo 17 LM ascent stage", 'impact', '15 December 1972', 19.97, 30.49, false, ""],
  ["Luna 21", 'landed', '15 January 1973', 25.9994, 30.4076, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2021/feature_highlights"],
  ["Lunokhod 2", 'landed', '15 January 1973', 25.8323, 30.9222, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Lunokhod%202/feature_highlights"],
  ["Luna 23", 'landed', '6 November 1974', 12.6667, 62.1511, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2023/feature_highlights"],
  ["Luna 24", 'landed', '18 August 1976', 12.7142, 62.2129, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Luna%2024/feature_highlights"],
  ["Hiten", 'impact', '10 April 1993', -34.0, 55.3, false, ""],
  ["Lunar Prospector", 'impact', '31 July 1999', -87.7, 42.0, false, ""],
  ["SMART-1", 'impact', '3 September 2006', -34.4, -46.2, false, ""],
  ["Chandraya'an 1 MIP", 'impact', '14 November 2008', -89.0, -30.0, false, ""],
  ["Okina", 'impact', '12 February 2009', 28.213, -159.033, false, ""],
  ["Chang'e 1", 'impact', '1 March 2009', -1.5, 52.36, false, ""],
  ["Kaguya", 'impact', '10 June 2009', -65.5, 80.4, false, ""],
  ["LCROSS Centaur", 'impact', '9 October 2009', -84.6796, -48.7093, false, ""],
  ["LCROSS spacecraft", 'impact', '9 October 2009', -84.719, -49.61, false, ""],
  ["GRAIL A", 'impact', '17 December 2012', 75.6088, -26.594, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/GRAIL%20A/feature_highlights"],
  ["GRAIL B", 'impact', '17 December 2012', 75.6508, -26.8341, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/GRAIL%20B/feature_highlights"],
  ["Chang'e 3", 'landed', '14 December 2013', 44.1214, -19.5117, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Chang'e%203%20Landing%20Site/feature_highlights"],
  ["Yutu Rover", 'landed', '14 December 2013', 44.1208, -19.5122, true, "https://www.lroc.asu.edu/featured_sites/lroc_features/Chang'e%203%20Landing%20Site/feature_highlights"],
  ["LADEE", 'impact', '18 April 2014', 11.8494, -93.2494, true, "https://lroc.sese.asu.edu/posts/822"],
  ["Chang'e 4", 'landed', '3 January 2019', -45.4561, 177.5885, true, "https://lroc.sese.asu.edu/posts/1090"],
  ["Yutu 2", 'landed', '3 January 2019', -45.46, 177.59, true, "https://lroc.sese.asu.edu/posts/1109"],
  ["Beresheet", 'impact', '11 April 2019', 32.5956, 19.3496, true, "https://lroc.sese.asu.edu/posts/1101"],
  ["Longjiang 2", 'impact', '31 July 2019', 16.6956, 159.517, true, "https://lroc.sese.asu.edu/posts/1132"],
  ["Vikram", 'impact', '6 September 2019', -70.881, 22.784, true, "https://lroc.sese.asu.edu/posts/1131"],
  ["Chang'e 5", 'landed', '1 December 2020', 43.0576, -51.9161, true, "https://lroc.sese.asu.edu/posts/1172"],
  ["Chang'e 5 Ascent Craft", 'impact', '7 December 2020', -30.0, 0.0, false, ""],
  ["Chang'e 5-T1 Booster", 'impact', '4 March 2022', 5.226, -125.514, true, "https://lroc.sese.asu.edu/posts/1261"],
  ["Hakuto-R Mission 1", 'impact', '25 April 2023', 47.581, 44.094, true, "https://lroc.sese.asu.edu/posts/1302"],
  ["Luna 25", 'impact', '19 August 2023', -57.865, 61.36, true, "https://www.nasa.gov/feature/goddard/2023/lro-luna-25-impact"],
  ["Chandrayaan 3", 'landed', '23 August 2023', -69.3741, 32.32, true, "https://www.lroc.asu.edu/posts/1314"],
  ["SLIM", 'landed', '19 January 2024', -13.316, 25.251, true, "https://www.lroc.asu.edu/posts/1358"],
  ["Odysseus (IM-1)", 'landed', '22 February 2024', -80.13, 1.44, true, "https://www.lroc.asu.edu/posts/1360"],
  ["Chang'e 6", 'landed', '1 June 2024', -41.6385, -153.9852, true, "https://www.lroc.asu.edu/images/1374"],
  ["Blue Ghost 1", 'landed', '2 March 2025', 18.562, 61.81, true, "https://www.lroc.asu.edu/images/1406"],
  ["Intuitive Machines 2", 'landed', '6 March 2025', -84.7906, 29.1957, true, "https://www.lroc.asu.edu/images/1408"],
  ["Hakuto-R Mission 2", 'impact', '5 June 2025', 60.4445, -4.588, true, "https://lroc.im-ldi.com/images/1456"],
];

/* NASA's 2011 guidelines for visiting U.S. heritage sites (sections A1-3 and A2-3):
   keep descent and touchdown at least 2.0 km from a landed spacecraft and 0.5 km from an impact site. */
export const KEEP_OUT = { landedKm: 2.0, impactKm: 0.5, name: "NASA's Recommendations to Space-Faring Entities (2011)", url: 'https://www.nasa.gov/pdf/617743main_NASA-USG_LUNAR_HISTORIC_SITES_RevA-508.pdf' };
/* Apollo 12 set down about 155 m from Surveyor 3; parts of Surveyor 3 brought home were pitted by blown lunar soil. */
export const PLUME_FACT = { text: 'Apollo 12 landed about 155 m from Surveyor 3. Parts of Surveyor 3 brought back to Earth were pitted by lunar soil thrown by the landing engine.',
  links: [['NASA: LRO looks at the Apollo 12 and Surveyor 3 sites', 'https://www.nasa.gov/missions/lunar-reconnaissance-orbiter-looks-at-apollo-12-surveyor-3-landing-sites/'],
          ['Immer et al. 2011, Icarus 211: Apollo 12 exhaust plume impingement on Surveyor III', 'https://ui.adsabs.harvard.edu/abs/2011Icar..211.1089I']] as [string, string][] };

const KM = 1737.4;
/** Great-circle distance on the Moon, km. */
export function moonKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/* Where each LULER site comes from. */
const A22 = { name: 'NASA (2022): 13 candidate Artemis III regions', url: 'https://www.nasa.gov/news-release/nasa-identifies-candidate-regions-for-landing-next-americans-on-Moon/' };
const A24 = { name: 'NASA (2024): 9 updated Artemis III regions', url: 'https://www.nasa.gov/news-release/nasa-provides-update-on-artemis-iii-moon-landing-regions/' };
const CLPS = { name: 'NASA Science: CLPS deliveries', url: 'https://science.nasa.gov/lunar-science/deliveries' };
const POINT_NOTE = 'NASA names regions about 15 × 15 km, not single points. LULER uses the best safe spot it found within 3 km of its earlier provisional point: 20 m slope under 8°, then the highest LULER score over 2027–2028 (sunlight, Earth in view, longest night, slope, nearby steep ground, relief). Other spots in the region will differ.';

export interface SiteSource { kind: 'artemis' | 'study' | 'landed' | 'planned'; status: string; links: { name: string; url: string }[]; surfaceName?: string; note?: string }
export const SITE_SOURCES: Record<string, SiteSource> = {
  'connecting-ridge': { kind: 'artemis', status: 'In NASA\'s 2022 Artemis III list; not in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 367 m from 89.4632°S 137.4900°W (sunlight 46% → 88%, slope 3.3° → 1.8°).' },
  'peak-near-shackleton': { kind: 'artemis', status: 'In NASA\'s 2022 Artemis III list; not in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 71 m from 88.8110°S 123.6901°E (sunlight 65% → 87%, slope 5.5° → 2.8°).' },
  'de-gerlache-rim': { kind: 'artemis', status: 'NASA listed de Gerlache Rim 1 and Rim 2 in 2022; Rim 2 is still in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 2.95 km from 88.6834°S 67.9321°W (sunlight 60% → 83%, slope 1.9° → 1.4°).' },
  'nobile-rim-1': { kind: 'artemis', status: 'In NASA\'s 2022 Artemis III list and still in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 2.61 km from 85.4381°S 37.3667°E (sunlight 31% → 57%, slope 16.2° → 1.6°).' },
  'leibnitz-beta-plateau': { kind: 'artemis', status: 'In NASA\'s 2022 Artemis III list; not in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 453 m from 85.4266°S 31.7428°E (sunlight 20% → 79%, slope 9.1° → 2.6°).' },
  'malapert-massif': { kind: 'artemis', status: 'In NASA\'s 2022 Artemis III list and still in the 2024 shortlist of nine.', links: [A22, A24], note: POINT_NOTE + ' Moved on 30 Nov 2026 by 1.07 km from 85.9948°S 0.2358°W (sunlight 21% → 54%, slope 6.2° → 1.6°).' },
  'shackleton-rim': { kind: 'study', status: 'Not an Artemis III region. The best-lit point on the crest of Shackleton crater\'s rim, found by LULER on NASA LOLA 20 m terrain. It agrees within about 20 m with the Shackleton rim site published by Gläser et al. (Planetary and Space Science, 2018).', links: [{ name: 'IAU Gazetteer of Planetary Nomenclature: Shackleton', url: 'https://planetarynames.wr.usgs.gov/Feature/5450' }, { name: 'Gläser et al. 2018 (NASA NTRS)', url: 'https://ntrs.nasa.gov/citations/20170007365' }], note: 'Moved on 30 Nov 2026 from 89.767°S 171.870°W, which was on the steep inner wall of the crater (32.6° slope).' },
  'apollo-11': { kind: 'landed', status: 'Landed 20 Jul 1969.', links: [], surfaceName: 'Apollo 11 LM descent stage' },
  'apollo-12': { kind: 'landed', status: 'Landed 19 Nov 1969.', links: [], surfaceName: 'Apollo 12 LM descent stage' },
  'apollo-14': { kind: 'landed', status: 'Landed 5 Feb 1971.', links: [], surfaceName: 'Apollo 14 LM descent stage' },
  'apollo-15': { kind: 'landed', status: 'Landed 30 Jul 1971.', links: [], surfaceName: 'Apollo 15 LM descent stage' },
  'apollo-16': { kind: 'landed', status: 'Landed 21 Apr 1972.', links: [], surfaceName: 'Apollo 16 LM descent stage' },
  'apollo-17': { kind: 'landed', status: 'Landed 11 Dec 1972.', links: [], surfaceName: 'Apollo 17 LM descent stage' },
  'im-1-odysseus': { kind: 'landed', status: 'Landed 22 Feb 2024.', links: [], surfaceName: 'Odysseus (IM-1)' },
  'im-2-athena': { kind: 'landed', status: 'Landed 6 Mar 2025.', links: [], surfaceName: 'Intuitive Machines 2' },
  'blue-ghost-1': { kind: 'landed', status: 'Landed 2 Mar 2025.', links: [], surfaceName: 'Blue Ghost 1' },
  'chandrayaan-3': { kind: 'landed', status: 'Landed 23 Aug 2023.', links: [], surfaceName: 'Chandrayaan 3' },
  slim: { kind: 'landed', status: 'Landed 19 Jan 2024.', links: [], surfaceName: 'SLIM' },
  'change-3': { kind: 'landed', status: 'Landed 14 Dec 2013.', links: [], surfaceName: "Chang'e 3" },
  'change-4': { kind: 'landed', status: 'Landed 3 Jan 2019.', links: [], surfaceName: "Chang'e 4" },
  'change-5': { kind: 'landed', status: 'Landed 1 Dec 2020.', links: [], surfaceName: "Chang'e 5" },
  'change-6': { kind: 'landed', status: 'Landed 1 Jun 2024.', links: [], surfaceName: "Chang'e 6" },
  'reiner-gamma': { kind: 'planned', status: 'NASA CLPS task order CP-11: Intuitive Machines Nova-C to Reiner Gamma.', links: [CLPS], note: 'Approximate region centre; NASA has not published an exact landing point.' },
  'gruithuisen-domes': { kind: 'planned', status: 'NASA CLPS task order CP-21: Firefly Blue Ghost 3 to the Gruithuisen Domes.', links: [CLPS], note: 'Approximate region centre; NASA has not published an exact landing point.' },
  'schrodinger-basin': { kind: 'planned', status: 'NASA CLPS task order CS-11: lander to be determined, to Schrödinger Basin.', links: [CLPS], note: 'Approximate region centre; NASA has not published an exact landing point.' },
};
