# Changelog

All notable versions of LULER. Releases are tagged in git (`vX.Y.Z`).

> **Versions 1 to 6** were built before the project was under version control, so their source code was not saved separately. Each of them is preserved as the **actual compiled website from that milestone**, with its real build date, on the [`history`](../../tree/history) branch, tagged `v1.0.0` to `v6.0.0`. To run one: `git checkout v3.0.0 && python3 -m http.server 8080`. The source code for every feature is on `main` from v7.0.0 on, where every change is its own commit and every release its own tag.

## v7.43.2 · 2026-12-04
- **Orion capsule on the 3D globe orbits closer to the Moon** (1.42 Moon radii instead of 1.9), so it reads as orbiting the Moon. The orbiting craft are shown larger than true scale so they stay visible.

## v7.43.1 · 2026-12-04
- **Larger Moon at start-up:** the 3D globe now fills the free space between the tabs and the info panel (about a third bigger on desktop, a little bigger on phones).

## v7.43.0 · 2026-12-04
- **3D views no longer hide behind the info panel.** The 3D globe, the site terrain, the launch-to-landing mission and the spacecraft catalogue now centre and size the model in the free space between the top bar and the panel at the bottom, on desktop, laptop and phone. Models load into that space instead of the middle of the screen.
- **Spacecraft catalogue:** the button row stays on one line and scrolls sideways; Chandrayaan-2 key facts and the Moon-rock stories open from small "Key facts" and "Story" buttons; the Apollo site details show only with the Apollo Lunar Module.
- **Team page on phones:** the ID card hangs in the top half and the names sit below it, so they no longer overlap.
- **Rover inside LULER on phones:** its menu hints are hidden so they don't run into the credit line below.

## v7.42.0 · 2026-12-04
- **Chandrayaan-2 key facts** in the Spacecraft catalogue: launch, masses, lunar orbit, the 7 September 2019 landing attempt, the orbiter's eight instruments and its main findings (argon-40 in the thin lunar atmosphere, a 1,416 m fault scarp, solar flares at solar minimum, the first fully-polarimetric radar of permanently shadowed regions), with links to ISRO and eoPortal.

## v7.41.0 · 2026-12-04
- **Moon rocks from here:** at every Apollo landing site, the Spacecraft catalogue now shows the real rocks brought back from that site as 3D models: 20 lunar samples scanned by NASA's Astromaterials 3D project (Apollo 11: 3, Apollo 12: 2, Apollo 14: 3, Apollo 15: 2, Apollo 16: 4, Apollo 17: 6). Each shows its rock type, where it was picked up, NASA's short story of the rock and a link to its NASA page. Models are simplified and compressed (about 1.4 MB each) and load only when opened.

## v7.40.0 · 2026-12-04
- **SLS Block 1 in the Spacecraft catalogue now uses NASA's own model** (NASA 3D Resources, Space Launch System (SLS) Block 1 printable model). NASA's printable file has no colours, so LULER colours it by part: orange core stage, white side boosters, grey stage adapter, white Orion and escape tower, dark engines. The Sketchfab SLS has been removed.

## v7.39.0 · 2026-12-04
- **Saturn V in the Spacecraft catalogue now uses NASA's own model** (NASA 3D Resources, by NASA/Michael D. Carbajal), the same model as the launch simulation. The Sketchfab Saturn V has been removed.
- **"Apollo stack ▸ disassemble" is rebuilt from the real NASA Saturn V**, cut into its stages (S-IC, S-II, S-IVB, the four adapter panels, Command and Service Module, launch escape tower) plus the NASA Apollo Lunar Module. Each part is labelled as it comes apart. On wide screens the stack lies on its side so every stage fits; on phones it stays upright.

## v7.38.4 · 2026-12-04
- **Credits:** the rover's main menu now shows "Built on the REGOLITH engine by winch (MIT licence)". The credits strip now also lists the four Sketchfab spacecraft models with their authors and licences (Vikram by akareactor, Chandrayaan-2 by tashtego, SLS Block 1 by Clarence365, all CC-BY 4.0; Saturn V by Stanley Creative, CC-BY-ND 4.0, unmodified).

## v7.38.3 · 2026-12-03
- **Search engines can read the page before its scripts run**: a short heading and description of LULER now sit in the page itself (the app replaces it as it starts). Clearer page title and alternate names in the structured data. Sitemap date updated.

## v7.38.2 · 2026-12-03
- **Site data now downloads once the visitor starts using the intro** (scroll, tap or key press), or after 15 seconds, instead of straight away. The first screen stays light, and visitors who only glance at the intro don't download the full data set. "Explore the Moon" still opens the app at any moment.

## v7.38.1 · 2026-12-03
- **Site icon added** (a small grey Moon), for browser tabs, bookmarks and phone home screens. This also removes the missing-favicon console error.

## v7.38.0 · 2026-12-02
- **Faster first load, especially on phones.** The intro now appears as soon as its own small script and the site list arrive, instead of waiting for every site's data. The main app is a separate download, and the sunlight and Earth data for all sites load quietly in the background while the intro is open, so "Explore the Moon" still opens straight away. Shared links still open the app directly.
- Mobile Lighthouse (performance): 29 → 56. First paint 5.7 s → 2.3 s; first-screen download 6.4 MB → about 0.3 MB.

## v7.37.0 · 2026-12-01
- **Intro: one bold line about the data** in place of the source list: "Built entirely on NASA data, more than most." The full source list stays on the How it works page.

## v7.36.0 · 2026-12-01
- **Intro names all 11 NASA data sources**: LRO LOLA terrain, PGDA 5 m polar DEMs, LROC colour (SVS Moon Kit), Moon Trek LRO WAC mosaic, NAIF SPICE DE440, JPL Horizons, the NSSDCA lunar hardware list, NASA 3D Resources, NASA EPIC, NASA DONKI and the NASA Image and Video Library.

## v7.35.0 · 2026-12-01
- **Intro page lists LULER's five main features** as scrolling text, right after "LULER computes both…": 3D lunar terrain, sunlight analysis, Earth visibility, landing site comparison and mission recommendation. All five were already in the app; this only names them.

## v7.34.0 · 2026-11-30
- **Launch-delay planner can keep clear of hardware already on the Moon.** A new tick box drops any site within NASA's 2011 keep-out distances (2 km from landers, 0.5 km from impact sites), using the NSSDCA list. Cards that fall inside a keep-out zone are flagged.
- **One plain sentence per option**, the same wording used on the site page (sunlight, Earth in view, longest night).
- **Public plans shown only where sourced**: CLPS task orders and NASA Artemis III regions, nothing guessed.
- **Every site, best day**: a full ranked table under the top six, with the score change versus the original plan.
- **Save plan (PDF)**: a printable plan with the original, the delayed option and the full ranking.

## v7.33.0 · 2026-11-30
- **The other six south-pole sites moved to the best safe spot in their region.** Their points were provisional region centres, often in a dip or on a slope. LULER searched within 3 km of each, skipped any ground steeper than 8°, and ranked the rest with its own score over 2027–2028:

  | Site | Moved | Sunlight | Earth in view | Slope |
  |---|---|---|---|---|
  | Connecting ridge | 367 m | 46% → 88% | 42% → 48% | 3.3° → 1.8° |
  | Peak near Shackleton | 71 m | 65% → 87% | 47% → 47% | 5.6° → 2.8° |
  | de Gerlache rim | 2.95 km | 60% → 83% | 52% → 53% | 1.9° → 1.4° |
  | Nobile rim 1 | 2.61 km | 31% → 57% | 35% → 61% | 16.2° → 1.6° |
  | Leibnitz beta plateau | 453 m | 20% → 79% | 38% → 66% | 9.1° → 2.7° |
  | Malapert massif | 1.07 km | 21% → 54% | 49% → 70% | 6.2° → 1.6° |

- Independent check: the new Connecting ridge point is about 360 m from the C1 site of Gläser et al. (2018), which reports 88.0% illumination; LULER gets 88.1%.
- The rebuild scripts reproduced the old files byte for byte first. The JPL Horizons check was re-run (600 comparisons, all passing).
- Site labels now say "Best safe spot in the NASA region · point picked by LULER" instead of "Provisional region centre".
- General mode says short nights in hours ("1 hour") instead of "0.0 days".

## v7.32.0 · 2026-11-30
- **Shackleton rim moved to the rim itself.** The old point (89.767°S, 171.870°W) was on the steep inner wall of the crater (32.6° slope, 32.8° horizon), so it showed almost no sunlight and no Earth link. LULER traced the rim crest all the way round the crater on NASA LOLA 20 m terrain and measured every crest point. The best-lit one, **89.6868°S, 162.6824°W** (1,730 m), now has the Sun up 88% of the time, Earth in view 49%, a longest night of 67 h, a 2.8° slope and a score of 82.
- Independent check: it lies about 20 m from the Shackleton rim site published by Gläser et al. (Planetary and Space Science 2018), which reports 89.4% sun visibility and 66 h longest shadow.
- New scripts rebuild one south-pole site without touching the others (`rebuild_polar_site.py`, `rebuild_polar_terrain.py`); both reproduce the previously shipped files byte for byte. The JPL Horizons check was re-run (still 600 comparisons, all passing).

## v7.31.0 · 2026-11-30
- Best-dates chart is easier to read:
  - colours now use a fixed scale, so a colour always means the same number (before, they were stretched between whatever lowest and highest values were on screen)
  - a labelled colour key, and a readout of the exact value under the pointer or finger
  - a line for every month
  - a new **Earth in view** measure next to Sun and Earth together, Sunlight and Longest night
  - long site names are shortened instead of cut off

## v7.30.1 · 2026-11-30
- Detail levels renamed: **General** (was Simple) and **Expert** (was Pro).

## v7.30.0 · 2026-11-30
- **Simple / Pro** detail level (on the site page's share bar and in Settings → General; remembered on this device). Simple (default) adds a plain-language summary of the stay. Pro adds the exact Sun and Earth direction and height at the current hour, the share of the Sun's disc visible, and the hourly CSV download.

## v7.29.0 · 2026-11-30
- New **Dates → Launch delayed?** planner: enter the planned site, landing date and delay, and LULER scores every site on every day the lander could still arrive (same score as the rest of the app). It shows the original plan, the same site delayed, the same site's best day, and the best alternatives with what you gain or lose. "Open this plan" jumps to it.
- Phones: the calendar now shows the whole month (it was cut after three rows), and long site names no longer push the settings button off screen.

## v7.28.0 · 2026-11-30
- New share and export bar on the site page:
  - **Share link** copies (or, on phones, shares) a link that opens the exact site, dates and settings.
  - **Hourly data (CSV)** downloads every hour of the chosen window: Sun and Earth direction and height, share of the Sun's disc visible, and whether each clears the terrain.
  - **Mission report (PDF)** opens a one-page printable report: score breakdown, power and link with ±100 m ranges, nearest hardware and the site's source.

## v7.27.0 · 2026-11-30
- New **Already on the surface** section on the site page: the nearest landers, rovers and impact sites from NASA NSSDCA's list, with distances, LRO image links, and a check against NASA's 2011 keep-out distances (2 km from landed spacecraft, 0.5 km from impact sites). Example: Apollo 12 shows Surveyor 3 at 158 m, matching NASA's "about 155 m".

## v7.26.0 · 2026-11-30
- New **Team → How it works** page: LULER's exact score (six factors, points, thresholds, Good/Fair/Poor), a worked example for the selected site, what every number means, honest limits, and the source of every site.
- New **Team → Accuracy** page: 600 comparisons with NASA JPL Horizons (25 sites × 12 dates × Sun and Earth). Sun height agrees to better than 0.0001°, Earth to 0.001°, direction to the 0.01° storage step. Script, raw Horizons replies and an automatic test are in the repo.
- Score rules now live in one table that both the score and the page read (scores unchanged, checked on 4,000 cases).
- Landed-spacecraft positions checked against NASA NSSDCA's table of spacecraft on the Moon (all within 300 m, most within 40 m).

## v7.25.1 · 2026-11-30
- Added the Google Search Console verification file so LULER can appear in Google Search.
- Added `robots.txt` and `sitemap.xml` (home page and LULER Rover).
- Link previews (Open Graph and Twitter cards) with the "Team JATABELS presents LULER" poster, and structured data (schema.org WebApplication) for Google.

## v7.25.0 · 2026-11-23
LULER Rover, game-style touch controls:
- Floating sticks: put a thumb anywhere in the lower half of either side and the stick centres under it; drag past the rim and it follows your thumb.
- Bigger sticks (136 px phones, 156 px tablets) with a dead zone and a smooth response curve for fine steering and looking.
- Round action buttons in an arc around the right thumb: a big DRILL, BRAKE beside the stick, SCAN and ARM above.
- Everything else (CAM, LAMP, ARRAY, RELAY, HUD, SHOT, MENU) sits behind a ⋯ button above the left stick; MENU gives touch players a pause button.
- Light haptic tap on Android phones.

## v7.24.0 · 2026-11-23
LULER Rover on phones:
- Right thumb: DRILL, SCAN, ARM and BRAKE in a 2×2 pad right above the LOOK stick.
- Left thumb: CAM, LAMP, ARRAY, RELAY, HUD and SHOT fold behind a MORE button above the DRIVE stick, so the ground ahead stays clear.
- Larger rounded buttons (60×46 portrait, 56×40 landscape), bigger sticks, press feedback, no tap flash or text selection.
- Landscape: both pads sit beside the sticks in the free bottom strip.

## v7.23.0 · 2026-11-23
Phones only (desktop unchanged):
- Lighter glass blur, so scrolling and dragging stay smooth.
- The 3D view fits the visible screen, so the bottom controls never hide under the browser bar.
- No tap flash or double-tap zoom delay on buttons; scroll areas no longer drag the page behind them.
- Bigger finger targets on the flat map pins; the map hint says "Pinch to zoom" on touch screens.
- The Next mission button no longer covers the spacecraft picker; mission stage titles fit on one line.

## v7.22.1 · 2026-11-21
- 3D globe: site labels that should be hidden (far side, behind the pole, or covered by the interface) no longer stack in the top-left corner. A style rule from v7.2.0 was forcing them visible.

## v7.22.0 · 2026-11-21
- Frosted glass across the interface: header controls, site picker, tabs, sub-tabs, Next mission button, view panels, AI chat box, suggestions and mission cards share one blurred, lightly grained glass with a soft top highlight.
- Squircle (curved square) corners on buttons, pills and panels where the browser supports `corner-shape`; other browsers keep ordinary rounded corners.

## v7.21.3 · 2026-11-18
- Prompt bar: the microphone is now a "Live voice" pill (mic icon and label, same height and glass as the other pills) with its own React Bits BorderGlow; it opens Gemini Live voice. On phones it shows the icon only.
- The chat box BorderGlow now plays its sweep once when the AI page opens.

## v7.21.2 · 2026-11-18
- Prompt bar tidied: the site-wide SVG rule had blown the icons up (the huge arrow); every icon now has its own size, the model name stays on one line, and the buttons share one height.
- The mic in the prompt bar starts Gemini Live voice again, with the full-screen orb.
- Next mission is now a plain button (name and ›) that opens the missions page; the clocks only run inside that page.
- Mission timeline: only the front card tilts, side cards stay flat so nothing flickers through, and tapping a side card reliably brings it to the front.

## v7.21.1 · 2026-11-18
- Prompt bar: the model, answer-length and + menus no longer close the instant they open.
- When LULER switches to another Gemini model for quota, the note now shows before the answer.
- AI start screen stays at the top so the orb is not cut off.
- Phones: the countdown chip sits under the tabs instead of over the timeline, the main tabs and sub-tabs fit the width, and the header keeps the AI and Settings buttons on screen.
- Removed a stray luler.bundle file from the repository.

## v7.21.0 · 2026-11-18
- LULER Intelligence prompt bar is now the React Bits PromptBar (MIT): grows with your text, @ inserts the selected site, the best site or the date, / runs LULER commands (/safety, /best, /dates, /compare, /goto, /explain), a model picker lists the models your key can use, an answer-length slider (Brief to Deep, Deep adds sparks), a mic that types what you say, "Talk live" for Gemini Live voice, and a Stop button that cancels the answer.
- Send is the React Bits SlingButton (MIT): tap or press Enter to send, or pull it back and let go to fling the message.
- Sub-tabs use the React Bits JellyRadio (MIT) in the same glass bar and height as the main tabs.

## v7.20.0 · 2026-11-18
- Next-mission countdown: a small chip under the LULER logo counts down (React Bits Counter, MIT) to the next Moon mission and moves on by itself when a launch window opens. Clicking it opens a full-screen page with every upcoming mission, their stated targets, places and sources, revealed with React Bits ScrollReveal (MIT). Status as of 18 Nov 2026.
- Main tabs restyled to match the sub-tabs: same blue glass bar and the same blue active pill.

## v7.19.0 · 2026-11-18
- Main tabs use the React Bits PillNav (MIT): raised pills with a rolling fill on hover and a dot under the open tab.
- Mission timeline: every mission card is a React Bits TiltedCard (MIT) that tilts toward the cursor with glare, a soft shadow and the title floating above the photo.
- The AI chat box and the AI button get the React Bits BorderGlow (MIT): a blue and purple glow follows the cursor along the edge.

## v7.18.1 · 2026-11-18
- LULER Intelligence: when a Gemini model has no free quota left, LULER tries the key's other models and keeps the first one that answers. Auto-pick now prefers stable Flash models over previews. Quota errors are shown as one short sentence.

## v7.18.0 · 2026-11-18
- Live voice now takes over the screen: the page blurs behind a large blue and purple orb with a slowly turning halo, a status line and an End button (Esc also ends). It blurs in when voice starts and blurs away when it stops.

## v7.17.2 · 2026-11-18
- LULER Intelligence: typing and Enter now send the message. With a key but no chat model chosen, LULER picks a Flash model for the key automatically instead of jumping to Settings; if something is missing it says so in the chat.
- The AI orb blurs in when it appears and blurs away when voice stops, instead of vanishing suddenly.

## v7.17.1 · 2026-11-18
- AI orb now shows on the LULER Intelligence page even before a model is connected, centred above the start card.

## v7.17.0 · 2026-11-18
- LULER Intelligence: a blue and purple light orb (React Bits Strands, MIT) appears once a model is connected and stirs while LULER thinks. In live voice it reacts to the real audio: your voice while it listens, LULER's voice while it speaks.

## v7.16.2 · 2026-11-18
- LULER Rover: the menu no longer clips the "LULER ROVER" title in shorter windows; it fits or scrolls inside the frame.

## v7.16.1 · 2026-11-18
- Surface: removed the "Walk the site · mark touchdown" mode. Surface opens the LULER Rover directly.

## v7.16.0 · 2026-11-18
- Magnifying glass on the flat map: a liquid-glass lens (React Bits FluidGlass, MIT) follows the cursor over the map and bends the real map image, including the sharper LRO tiles when zoomed. 🔍 turns it on or off. The lens magnifies 2.5× and follows the cursor with no trailing.
- Spacecraft: LLCD, Saturn V, SLS, Vikram and Chandrayaan-2 now open in the React Bits ModelViewer (MIT): studio lighting, drag with momentum, pinch or ⌘/Ctrl + scroll to zoom, double-click to reset.

## v7.15.0 · 2026-11-18
- Flat map zoom and pan: pinch, ⌘/Ctrl + scroll or the +/− buttons zoom around the cursor (up to 32×), drag pans, ⤢ shows the whole Moon. Sharper NASA Trek LRO WAC tiles load for the visible area when zoomed. Dragging no longer drops a point by accident.

## v7.14.1 · 2026-11-16 · Check-up
- Checked every page (Moon, flat map, timeline, Site, Mission, Spacecraft, Surface rover and walk, Dates, Team) on laptop and phone sizes: no script errors.
- Right-hand panels (Look at, site data, walk controls) now end above the bottom details instead of running under them; walk controls no longer overlap the sub-tabs on phones.

## v7.14.0 · 2026-11-16
- Spacecraft view: Saturn V, SLS (Artemis), Chandrayaan-3 Vikram and Chandrayaan-2 3D models, each credited.
- Controls stay visible when the 3D view is cleared.

## v7.13.0 · 2026-11-16
- Walk the site restored, with a real regolith texture (crater normal map and tone) tiled over the whole Moon near the camera: no edges, mipmapped so it does not shimmer.

## v7.12.0 · 2026-11-16
- LULER Rover missions rebuilt around LULER and real missions: site check (Apollo 11), sample return, Earth link (LULER Earth-in-view, Artemis relays), old-lander visit (Apollo 12 at Surveyor 3) and deep core (Apollo 15).

## v7.11.1 · 2026-11-16
- Surface tab is LULER Rover only (the flat grey walk mode is removed); "walk the surface" buttons after landing open LULER Rover at that site.

## v7.11.0 · 2026-11-16 · LULER Rover
- The rover simulation is now LULER Rover: drives on the real NASA LOLA elevation of the selected landing site, with LULER missions (power up, subsurface survey, relay chain, survey beacon, deep core), real lunar science notes and Team JATABELS branding. Built on the REGOLITH engine by winch (MIT licence, kept in web/public/rover/LICENSE).
- Full-screen button for the rover simulation.

## v7.10.1 · 2026-11-16
- Surface tab opens the rover simulation first; the walk mode on NASA terrain is the second sub-tab. Surface terrain detail back to the normal level (the finest level loaded slowly and looked flat grey).

## v7.10.0 · 2026-11-16 · Rover simulation
- Surface tab now has two modes: "Walk the site" on real NASA/Cesium terrain, and "Rover simulation": a full 1/6 g six-wheel rover game (REGOLITH by winch, MIT licence, credited).
- Reverted the surface micro-texture and HDR glare from v7.8.4/v7.9.0, which caused ring artefacts and blown-out white ground.

## v7.9.0 · 2026-11-16 · Surface simulation
- Jump with Space under real lunar gravity (1.62 m/s²: about 0.8 m high, 2 s in the air).
- Low-gravity walking lope (head bob and sway scaled to speed).
- HDR and bloom on the surface and during descent so the unfiltered Sun glares realistically.

## v7.8.9 · 2026-11-16
- LULER logo stays visible when overlays hide; tap-to-hide now covers every 3D page (Moon globe, Site, Surface, Mission, Spacecraft).
- Surface: Cesium Moon Terrain streams at full detail (screen-space error 1) when standing on the ground.

## v7.8.8 · 2026-11-16
- Tap or drag the 3D surface to hide every overlay and see the terrain clearly; scroll to bring them back with a blur-in animation. Bottom details restored to full size.

## v7.8.7 · 2026-11-16
- Compact bottom details (smaller site name and status lines) and a shorter side panel, so the 3D terrain stays visible; the Team tab no longer clips.

## v7.8.6 · 2026-11-16
- Flat map: switch between the LRO camera map and the 3D Moon colour map; only one is shown at a time (no overlapping layers).

## v7.8.5 · 2026-11-16
- Flat map: full-width map (whole Moon visible); the time bar sits below it.

## v7.8.4 · 2026-11-15
- Team: each member's ID card swings in the first time it is shown.
- Surface (Cesium): regolith micro-relief and tone variation close to the camera (texture only, no data changed).

## v7.8.3 · 2026-11-15
- Ananth M photo added; all six team cards complete.
- Surface view: regolith micro-texture (bump and roughness) so the ground no longer looks polished. It is a texture only and changes no measured value.

## v7.8.2 · 2026-11-15
- Photos added for Alfreda Jenilyn N, Jaziya S and Jerry Daniel P.

## v7.8.1 · 2026-11-15
- Team page fills the whole screen: the lanyard hangs from the top bar with no frame, a GridScan room sits behind it, and the member wheel fades out with a gradual blur.

## v7.8.0 · 2026-11-15 · Full team
- Team is now a tab beside Dates.
- All six JATABELS members on the option wheel; Jachin Gnanaraj I photo added.
- The ID card swings across the whole page with no frame around it.

## v7.7.1 · 2026-11-15
- AI page names Google Gemini (free) as the first option.
- Team page shows a flat ID card when 3D is unavailable.

## v7.7.0 · 2026-11-15 · Team page
- New Team page (button next to the date): a 3D hanging ID card for each member of team JATABELS, with name, role, photo and member ID; an option wheel switches between members.
- First card: Luke Jebasundar D, Team Lead.

## v7.6.2 · 2026-11-15 · Fixes
- Clicked-point and touchdown labels no longer stack on top of each other; touchdown labels are one clean line.
- Hour selector in the header no longer shows a stray box border.

## v7.6.0 · 2026-11-15 · Polish and accuracy
- Mission clock is now a 24-hour UTC hour selector (replaces the browser's AM/PM time picker), keeping the current day of the window.
- Moon labels: overlap check now uses each label's real on-screen box, so no label covers another or the interface.
- Phones: one finger scrolls the page, two fingers turn and zoom the Moon.
- Click anywhere on the site terrain to pin and read its exact latitude, longitude, elevation and slope.
- Plan several touchdowns: each double-click adds a numbered point (T1, T2, …) with its coordinates; "Clear all touchdowns" removes them.
- Welcome page accuracy figure corrected to the verified value: Sun direction within 0.00001° of JPL Horizons.

## v7.5.0 · 2026-11-15 · Time of day and Moon vs Earth
- Hour picker next to the date (hourly SPICE data), keeping the current day of the window.
- "Here vs on Earth" panel from the site's real data: longest night, sunlight share, Sun speed across the sky, horizon distance, Earth in the sky.
- README: table mapping every challenge objective to where LULER meets it.

## v7.4.0 · 2026-11-15 · No overlaps, easy scrolling
- Header never overlaps: on windows narrower than 1560 px the view tabs move to their own row under the logo and controls, side panels move down to match, and long site names are shortened with an ellipsis.
- Moon labels never cover each other or the interface: the header, tabs, side panel and site info count as occupied space, and label sizes are measured live.
- Scrolling: a plain scroll over a 3D view now scrolls the page; pinch or ⌘/Ctrl + scroll zooms the view, with a short on-screen hint.

## v7.3.0 · 2026-11-15 · Coordinate preview and mission clock
- Typing coordinates on the flat map drops a live, pulsing preview pin at that exact spot with its coordinates; click it or "Analyse this point" to analyse it.
- Header clock showing the simulated mission time (UTC and date) on every page; hover for your local time. It follows the time slider and "Next sunrise".

## v7.2.0 · 2026-11-15 · Real data everywhere, live NASA
- **Sky charts rebuilt as real graphs**: continuous Sun and Earth tracks from NAIF SPICE DE440 over the NASA LOLA horizon, solid where in view and dashed where blocked, daily date ticks, automatic range (no more "off chart"), labeled current positions, legend, data-source line, and hover tooltips with exact time, azimuth and elevation.
- **Ephemeris verified against JPL Horizons** for the Sun and the Earth at a polar and an equatorial site (Sun within 0.0001°, Earth within 0.0004° in elevation); see docs/validation.md.
- **Live from NASA** (api.nasa.gov): DONKI space weather (radiation storms, solar flares, CMEs, geomagnetic storms) with a radiation status, the latest EPIC photo of Earth from DSCOVR, and NASA Image Library photos of the selected site. The companion also sees the live space weather.
- **No invented content**: removed procedural craters and colour noise from the terrain shader, random boulders and surface grain from the backup terrain; random starfields replaced by the real Yale Bright Star Catalogue (NASA HEASARC), 6,331 stars at their true positions and colours.
- **Site pins** on the 3D Moon and the map redesigned and animated with GSAP: glowing dots (solid = landed, ring = candidate), clean labels, and a pulsing selection.

## v7.1.0 · 2026-11-15 · Free Gemini and live voice
- **Google Gemini** provider (free key from Google AI Studio), now the default: native Gemini API with function calling, so it can drive the app.
- **Live voice** through the **Gemini Live API** (`gemini-3.1-flash-live-preview` by default). Talk with the microphone, interrupt at any time, and get spoken answers; both sides are transcribed into the chat, and voice commands run app actions.
- Settings: "Free" badge, live voice model and voice selection; Fetch models lists Gemini chat and live models separately.

## v7.0.0 · 2026-11-15 · Intelligence and settings
- **LULER Intelligence**: a full-page AI companion. It works with Anthropic, OpenAI, Ollama (local) or any OpenAI-compatible URL. **Fetch models** lists the models available to a key; the companion reads live mission data and can select sites, open views and set dates.
- **Settings page** with General, 3D & graphics, Visibility, Dates & window, Sunlight & power, Earth & radio, Data & calibration, LULER Intelligence, and About & reset. Settings persist in the browser.
- The main page is decluttered: planning controls and globe layer toggles moved into Settings.
- **AI** and **⚙** buttons in the header.
- **Crater detection** from the terrain grid, shown in the Hazards layer.
- **Hazard-avoiding landing**: diverts to the nearest safe spot and explains why.
- Comparison is now "your point vs. the two nearest sites".
- Topography loading screen with a glowing LULER logo.
- Responsive layout for phones (portrait and landscape), tablets and large screens.
- Performance: capped render resolution, no live blur over 3D, lighter animations.
- SF Pro / Google Sans Flex typography; rounded blue glass UI; SpecularButton primary actions.
- Faster far-side terrain loading (no more endless "Loading…").

## v6.0.0 · 2026-11-15 · Explainable safety score
- Rule-based safety score (0–100) with "Why this score" breakdowns.
- Three-site comparison cards; terrain hazard layer; landing verdict card.

## v5.0.0 · 2026-11-15 · React Bits interface
- Preloader, depth ribbon mission timeline, drafting cursor for measuring, option wheel, credits loop, About section.
- Blue liquid-glass buttons; removal of orange accents and grain.

## v4.0.0 · 2026-11-15 · Realistic Sun lighting
- Cesium Moon terrain in every 3D tab, custom lighting shader with derivative normals.
- True Sun direction with soft shadows; NASA Trek LRO WAC imagery.

## v3.0.0 · 2026-11-15 · Mission from launch to landing
- Saturn V from NASA 3D Resources, split into stages with real separation events.
- One tab from launch to touchdown, with controllable stages, bloom and event log.

## v2.0.0 · 2026-11-15 · Cesium Moon terrain everywhere
- Cesium Moon terrain (NASA LOLA/LROC) in every 3D tab, NASA Trek LRO WAC imagery, first rocket stage-separation work.

## v1.0.0 · 2026-11-14 · First web app
- three.js Moon globe with every landing and candidate site; flat map; site terrain in 3D; surface walk mode.
- Python engine: SPICE DE440 Sun/Earth ephemeris, LOLA terrain, horizon masks, sunlight and Earth-visibility metrics.
- Data pipeline from NASA sources to compact web datasets; calendar of the best dates.
