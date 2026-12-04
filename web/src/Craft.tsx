import { realStars } from './stars';
import { pixelCap } from './settings';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { makeFitView } from './fitView';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Site } from './data';
import { decodeB64 } from './data';
import { FACTS } from './events';
import ModelViewer from './rb/ModelViewer.jsx';
// .glb models shown in the React Bits ModelViewer; the Lunar Module, LRO, Orion (STL) and the Apollo stack keep the custom viewer
const MV = new Set<string>(['llcd', 'vikram', 'chandrayaan2', 'sls', 'saturnv', 'rocks']);

interface Props { site: Site; base: string; chrome?: ReactNode }
type Which = 'lm' | 'lro' | 'llcd' | 'orion' | 'stack' | 'vikram' | 'chandrayaan2' | 'sls' | 'saturnv' | 'rocks';
const MODEL: Record<string, { title: string; credit: string; text: string }> = {
  lm: { title: 'Apollo Lunar Module', credit: 'NASA 3D Resources: Apollo Lunar Module', text: 'The two-stage lander flown on every Apollo landing. The gold descent stage stayed on the Moon; the ascent stage carried the two astronauts back to orbit.' },
  lro: { title: 'Lunar Reconnaissance Orbiter', credit: 'NASA 3D Resources: Lunar Reconnaissance Orbiter', text: 'In lunar orbit since 2009. Its LOLA laser altimeter measured the terrain and its cameras took the imagery that this whole application is built on.' },
};

MODEL.stack = { title: 'Apollo stack: how the spacecraft comes apart', credit: 'NASA 3D Resources: Saturn V (NASA/Michael D. Carbajal) and Apollo Lunar Module', text: 'The real NASA Saturn V model, cut into its stages: the S-IC first stage, S-II second stage and S-IVB third stage lift the stack. The S-IVB sends it to the Moon, then the four adapter panels fold open and the Lunar Module is pulled out. The Command and Service Module flies on to orbit the Moon, and the escape tower is dropped soon after launch. Slide to take it apart, stage by stage. Drag to rotate.' };
MODEL.llcd = { title: 'Lunar Laser Communications Demonstration (LLCD)', credit: 'NASA 3D Resources: LLCD', text: 'Flown on the LADEE orbiter in 2013, LLCD sent data between the Moon and Earth with laser light instead of radio. It reached 622 megabits per second down and 20 megabits per second up, the first laser link beyond Earth orbit. Optical links like this are why future lunar bases could stream high-definition video home.' };
MODEL.orion = { title: 'Orion crew capsule', credit: 'NASA 3D Resources: Orion Capsule', text: 'The capsule that carries Artemis astronauts to lunar orbit and back. It rides on top of the SLS rocket with a service module for power and propulsion, and returns to Earth at about 40,000 km/h under a heat shield. It does not land on the Moon: a separate lander takes the crew down to the surface.' };
MODEL.vikram = { title: 'Chandrayaan-3 Vikram lander (ISRO)', credit: '"ISRO Chandrayyan-3 Mission Lander Module Vikram" by akareactor, CC-BY 4.0 (Sketchfab)', text: 'India\'s Vikram touched down near the lunar south pole on 23 August 2023, the first landing that close to the pole. The site, named Shiv Shakti point, is one of the sites in LULER.' };
MODEL.chandrayaan2 = { title: 'Chandrayaan-2 (ISRO)', credit: '"Chandrayaan-2 in flight configuration" by tashtego, CC-BY 4.0 (Sketchfab)', text: 'India\'s orbiter, lander and rover, launched together. The Vikram lander was lost during descent, but the orbiter kept working and mapping the Moon from a 100 km polar orbit.' };
const FACTS_C2 = { rows: [
  ['Launch', '22 July 2019, GSLV Mk III, Sriharikota'],
  ['Masses', 'Orbiter 2,379 kg · Vikram lander 1,471 kg · Pragyan rover 27 kg'],
  ['Moon orbit', 'Entered 20 August 2019; 100 km circular polar orbit'],
  ['Landing attempt', '7 September 2019: descent normal until about 2.1 km up, then contact lost. NASA LRO images showed a hard landing.'],
  ['Orbiter life', 'Built for 1 year; ISRO reports almost 7 years of operation'],
  ['8 instruments', 'TMC-2 (5 m terrain models), OHRC (0.32 m camera), DFSAR (radar for ice in shadowed craters), IIRS (water and minerals), CLASS (elements), XSM (solar X-rays), CHACE-2 (thin atmosphere), DFRS (ionosphere)'],
  ['Found', 'Argon-40 in the thin lunar atmosphere, first measured from a polar orbit (CHACE-2) · a 1,416 m long fault scarp between Dorsa Geike and Dorsa Mawson (TMC-2) · nine small B-class solar flares at solar minimum (XSM) · first fully-polarimetric radar of permanently shadowed regions (DFSAR)'],
], src: [['ISRO: Chandrayaan-2 science', 'https://www.isro.gov.in/Chandrayaan2_science.html'], ['eoPortal: Chandrayaan-2', 'https://www.eoportal.org/satellite-missions/chandrayaan-2']] };
MODEL.sls = { title: 'Space Launch System Block 1 (NASA)', credit: 'NASA 3D Resources: Space Launch System (SLS) Block 1, printable model (NASA Science), coloured by LULER', text: 'NASA\'s Moon rocket for Artemis. It flew Artemis I in November 2022 and carries Orion and its crew toward the Moon.' };
MODEL.saturnv = { title: 'Saturn V (NASA)', credit: 'NASA 3D Resources: Saturn V (NASA/Michael D. Carbajal)', text: 'The rocket that launched every Apollo Moon landing, 110.6 m tall. It is still one of the most powerful rockets ever flown.' };
const SKETCHFAB = new Set(['vikram', 'chandrayaan2']);
MODEL.rocks = { title: 'Moon rocks from this landing site', credit: 'NASA/Astromaterials 3D, NASA Acquisition & Curation Office (public domain)', text: '' };
interface Rock { id: string; name: string; site: string; type: string; where: string; story: string; url: string }
/** The Saturn V that launched each Apollo landing (NASA SP-4206 Appendix C; NASA Apollo/Saturn flight summary). All from Kennedy Launch Complex 39A. */
const LAUNCH: Record<string, string> = {
  'apollo-11': 'Saturn V SA-506, 16 July 1969',
  'apollo-12': 'Saturn V SA-507, 14 November 1969',
  'apollo-14': 'Saturn V SA-509, 31 January 1971',
  'apollo-15': 'Saturn V SA-510, 26 July 1971',
  'apollo-16': 'Saturn V SA-511, 16 April 1972',
  'apollo-17': 'Saturn V SA-512, 7 December 1972',
};

export async function loadGlb(url: string): Promise<THREE.Group> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`model missing (${r.status})`);
  const j = (await r.json()) as { b64: string };
  return new Promise((res, rej) => new GLTFLoader().parse(decodeB64(j.b64), '', (g) => res(g.scene), (e) => rej(e)));
}

export default function Craft({ site, base, chrome }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const hasLm = site.group === 'Apollo';
  const [which, setWhich] = useState<Which>(hasLm ? 'lm' : 'lro');
  const [state, setState] = useState('Loading NASA 3D model…');
  const [exp, setExp] = useState(0);
  const hudRef = useRef<HTMLDivElement>(null);
  const hudH = useRef(0);
  const [hudPx, setHudPx] = useState(0);
  useEffect(() => { const e = hudRef.current; if (!e) return; const ro = new ResizeObserver(() => { hudH.current = e.offsetHeight; setHudPx(e.offsetHeight); }); ro.observe(e); return () => ro.disconnect(); }, []);
  const [rocks, setRocks] = useState<Rock[]>([]);
  const [rock, setRock] = useState(0);
  const [more, setMore] = useState(false);
  useEffect(() => { setMore(false); }, [which, rock]);
  useEffect(() => { let on = true; fetch(`${base}rocks/rocks.json`).then((r) => r.json()).then((j: Rock[]) => on && setRocks(j)).catch(() => {}); return () => { on = false; }; }, [base]);
  const here = rocks.filter((r) => r.site === site.id);
  const cur = here[Math.min(rock, Math.max(0, here.length - 1))];
  const expT = useRef(0);
  const setE = (v: number) => { expT.current = v; setExp(v); };
  useEffect(() => { setWhich(site.group === 'Apollo' ? 'lm' : 'lro'); setRock(0); }, [site.id, site.group]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const w = () => el.clientWidth || 800, h = () => el.clientHeight || 500;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelCap()));
    renderer.setSize(w(), h());
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(3 * 1500);
    const tmp = new THREE.Vector3();
    void sp; void tmp; void sg;
    scene.add(realStars(300, 1.1)); // real stars: Yale Bright Star Catalogue (NASA HEASARC)
    const key = new THREE.DirectionalLight(0xfff4e0, 4.2);
    key.position.set(5, 6, 4);
    scene.add(key, new THREE.HemisphereLight(0x9fb4d8, 0x3a332c, 1.1));
    const fill = new THREE.DirectionalLight(0x8fa8d0, 0.9);
    fill.position.set(-6, 2, -3);
    scene.add(fill);
    const cam = new THREE.PerspectiveCamera(38, w() / h(), 0.05, 2000);
    cam.position.set(6.5, 3.2, 7.5);
    const controls = new OrbitControls(cam, renderer.domElement);
    const fitView = makeFitView(renderer.domElement, 0.62);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 30;
    let live = true;
    let stackUpdate: ((u: number) => void) | null = null;
    let labelR: CSS2DRenderer | null = null;
    if (which === 'stack') {
      // The real NASA Saturn V (NASA 3D Resources), cut into its stages by height, plus the NASA Apollo Lunar Module
      const grp = new THREE.Group(); scene.add(grp);
      const wide = w() > h() * 1.1; if (wide) grp.rotation.z = -Math.PI / 2; // lie it down on wide screens, nose to the right
      const parts: { o: THREE.Object3D; y0: number; k: number }[] = [];
      const lbl = new CSS2DRenderer(); lbl.setSize(w(), h()); lbl.domElement.className = 'stk-lbls'; el.appendChild(lbl.domElement); labelR = lbl;
      const tags: HTMLDivElement[] = [];
      const tag = (o: THREE.Object3D, text: string, y: number, below = false) => { const d = document.createElement('div'); d.className = wide ? 'stk-lbl h' : 'stk-lbl'; d.textContent = text; const c = new CSS2DObject(d); c.position.set(wide ? (below ? 0.85 : -0.85) : 1.15, y, 0); if (wide) c.center.set(0.5, below ? 0 : 1); else c.center.set(0, 0.5); o.add(c); tags.push(d); };
      const mk = (y: number, k: number, name: string, ly: number, below = false) => { const pv = new THREE.Group(); pv.position.y = y; const inner = new THREE.Group(); inner.position.y = -y; pv.add(inner); grp.add(pv); parts.push({ o: pv, y0: y, k }); tag(pv, name, ly - y, below); return inner; };
      const sicI = mk(0, 0, 'S-IC first stage', 2.4), siiI = mk(4.8, 1, 'S-II second stage', 6.6), sivI = mk(8.4, 2, 'S-IVB third stage', 9.3), csmI = mk(11.0, 5.4, 'Command & Service Module', 11.5, true), lesI = mk(12.02, 6.6, 'Launch escape tower', 12.45);
      const sla = new THREE.Group(); grp.add(sla); parts.push({ o: sla, y0: 0, k: 3 }); tag(sla, 'Adapter panels (SLA)', 10.6, true);
      const panels: { piv: THREE.Group; inner: THREE.Group; phi: number }[] = [];
      for (let i = 0; i < 4; i++) { const phi = i * Math.PI / 2 + Math.PI / 4; const piv = new THREE.Group(); piv.position.set(Math.cos(phi) * 0.46, 10.2, Math.sin(phi) * 0.46); const inner = new THREE.Group(); inner.position.set(-Math.cos(phi) * 0.46, -10.2, -Math.sin(phi) * 0.46); piv.add(inner); sla.add(piv); panels.push({ piv, inner, phi }); }
      const lmHold = new THREE.Group(); lmHold.position.y = 10.6; grp.add(lmHold); parts.push({ o: lmHold, y0: 10.6, k: 4.2 }); tag(lmHold, 'Apollo Lunar Module', 0);
      loadGlb(`${base}lm.glb.json`).then((m) => { if (!live) return; const b = new THREE.Box3().setFromObject(m); const sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); const k = 0.72 / Math.max(sz.x, sz.y, sz.z); m.scale.setScalar(k); m.position.set(-c.x * k, -c.y * k, -c.z * k); lmHold.add(m); }).catch(() => {});
      const CUT: [THREE.Group, number, number][] = [[sicI, -9, 4.8], [siiI, 4.8, 8.4], [sivI, 8.4, 10.2], [csmI, 11.0, 12.02], [lesI, 12.02, 99]];
      new GLTFLoader().load(`${base}saturnv.glb`, (gl) => {
        if (!live) return;
        gl.scene.updateMatrixWorld(true);
        gl.scene.traverse((o: any) => {
          if (!o.isMesh) return;
          const g = o.geometry.clone().applyMatrix4(o.matrixWorld); g.translate(-0.018, 0, -0.74);
          const p = g.attributes.position; const idx = g.index ? Array.from(g.index.array as ArrayLike<number>) : [...Array(p.count).keys()];
          const groups = g.groups.length ? g.groups : [{ start: 0, count: idx.length, materialIndex: 0 }];
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m: any) => { m.side = THREE.DoubleSide; if (m.map) m.map.anisotropy = 8; });
          const buckets = new Map<THREE.Group, number[][]>();
          const put = (grp2: THREE.Group, mi: number, a: number, b: number, c: number) => { if (!buckets.has(grp2)) buckets.set(grp2, mats.map(() => [])); buckets.get(grp2)![mi].push(a, b, c); };
          for (const gr of groups) for (let k = gr.start; k < gr.start + gr.count; k += 3) {
            const a = idx[k], b = idx[k + 1], c = idx[k + 2];
            const cx = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, cy = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, cz = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
            const mi = gr.materialIndex ?? 0;
            if (cy >= 10.2 && cy < 11.0) { const q = Math.floor(((Math.atan2(cz, cx) + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 2)); put(panels[q].inner, mi, a, b, c); continue; }
            const hit = CUT.find(([, lo, hi]) => cy >= lo && cy < hi); if (hit) put(hit[0], mi, a, b, c);
          }
          buckets.forEach((lists, grp2) => lists.forEach((l, mi) => { if (!l.length) return; const ng = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) ng.setAttribute(k, g.attributes[k]); ng.setIndex(l); ng.computeBoundingSphere(); grp2.add(new THREE.Mesh(ng, mats[mi])); }));
        });
        setState('');
      }, undefined, () => live && setState('Could not load the NASA Saturn V model'));
      stackUpdate = (u) => {
        for (const pt of parts) pt.o.position.y = pt.y0 + pt.k * u * (wide ? 1 : 0.8);
        const open = Math.min(1, u * 2.2) * 1.3;
        for (const pn of panels) pn.piv.quaternion.setFromAxisAngle(new THREE.Vector3(Math.sin(pn.phi), 0, -Math.cos(pn.phi)), open);
        const op = String(Math.max(0, Math.min(1, (u - 0.2) / 0.25)));
        for (const d of tags) d.style.opacity = op;
      };
      if (wide) { cam.position.set(8.5, 1.5, 24); controls.target.set(8.5, -3.4, 0); controls.autoRotate = false; } else { cam.position.set(13, 8, 28); controls.target.set(0, 6.6, 0); } controls.minDistance = 4; controls.maxDistance = 60; cam.far = 600; cam.updateProjectionMatrix();
      setState('Loading NASA Saturn V…');
    }
    if (which !== 'stack') setState('Loading NASA 3D model…');
    const mp = MV.has(which) ? new Promise<THREE.Object3D>(() => { setState(''); }) : which === 'stack' ? new Promise<THREE.Object3D>(() => {}) : which === 'llcd' || SKETCHFAB.has(which) ? new Promise<THREE.Object3D>((res, rej) => new GLTFLoader().load(`${base}${which}.glb`, (g) => res(g.scene), undefined, rej)) : which === 'orion' ? new Promise<THREE.Object3D>((res, rej) => new STLLoader().load(`${base}orion.stl`, (geo) => { geo.computeVertexNormals(); res(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd9dde6, metalness: 0.45, roughness: 0.4 }))); }, undefined, rej)) : loadGlb(`${base}${which}.glb.json`);
    mp.then((m) => {
      if (!live) return;
      const box = new THREE.Box3().setFromObject(m);
      const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = 5.2 / Math.max(size.x, size.y, size.z);
      m.scale.setScalar(k);
      m.position.set(-c.x * k, -c.y * k + 0.4, -c.z * k);
      scene.add(m);
      setState('');
    }).catch((e) => live && setState(String(e)));
    let raf = 0;
    let ec = 0;
    const loop = () => { raf = requestAnimationFrame(loop); if (which !== 'stack') fitView(cam); if (stackUpdate) { ec += (expT.current - ec) * 0.06; stackUpdate(ec); } controls.update(); renderer.render(scene, cam); if (labelR) labelR.render(scene, cam); };
    loop();
    const ro = new ResizeObserver(() => { renderer.setSize(w(), h()); labelR?.setSize(w(), h()); cam.aspect = w() / h(); cam.updateProjectionMatrix(); });
    ro.observe(el);
    return () => { live = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement); if (labelR && labelR.domElement.parentNode === el) el.removeChild(labelR.domElement); };
  }, [which, base]);

  const f = FACTS[site.id];
  return (
    <div className="stage">
      <div ref={host} className="gl" />
      {MV.has(which) && (which !== 'rocks' || cur) && <div className="craft-mv" style={{ bottom: `min(${Math.round(hudPx * 0.9)}px, calc(100% - var(--mvTop) - 240px))` }}><ModelViewer key={which === 'rocks' ? `rock-${cur?.id}` : which} url={which === 'rocks' && cur ? `${base}rocks/${cur.id}.glb` : `${base}${which}.glb`} width="100%" height="100%" environment="studio" environmentIntensity={0.9} exposure={1.1} autoRotate autoRotateSpeed={0.35} fit={which === 'sls' || which === 'saturnv' ? 0.92 : which === 'rocks' ? 1.05 : 0.95} minZoom={0.6} maxZoom={4} hoverTilt={0.12} float={0.25} shadow={false} tilt={which === 'sls' || which === 'saturnv' ? 4 : 12} /></div>}
      {chrome}
      {state && <p className="stage-msg">{state}</p>}
      <div className="hud-bottom" ref={hudRef}>
        <div className="hud2 craft">
          <div className="simctl">
            <button type="button" className={which === 'lm' ? 'on' : ''} onClick={() => setWhich('lm')}>Apollo Lunar Module</button>
            <button type="button" className={which === 'lro' ? 'on' : ''} onClick={() => setWhich('lro')}>Lunar Reconnaissance Orbiter</button>
            <button type="button" className={which === 'llcd' ? 'on' : ''} onClick={() => setWhich('llcd')}>LLCD laser comms</button>
            <button type="button" className={which === 'orion' ? 'on' : ''} onClick={() => setWhich('orion')}>Orion capsule</button>
            <button type="button" className={which === 'stack' ? 'on' : ''} onClick={() => setWhich('stack')}>Apollo stack ▸ disassemble</button>
            <button type="button" className={which === 'saturnv' ? 'on' : ''} onClick={() => setWhich('saturnv')}>Saturn V</button>
            <button type="button" className={which === 'sls' ? 'on' : ''} onClick={() => setWhich('sls')}>SLS (Artemis)</button>
            <button type="button" className={which === 'vikram' ? 'on' : ''} onClick={() => setWhich('vikram')}>Chandrayaan-3 Vikram</button>
            <button type="button" className={which === 'chandrayaan2' ? 'on' : ''} onClick={() => setWhich('chandrayaan2')}>Chandrayaan-2</button>
            {here.length > 0 && <button type="button" className={which === 'rocks' ? 'on' : ''} onClick={() => setWhich('rocks')}>Moon rocks from here ({here.length})</button>}
          </div>
          {which === 'stack' && (<div className="simctl"><button type="button" onClick={() => setE(0)}>Assemble</button><input type="range" min={0} max={1} step={0.01} value={exp} onChange={(e) => setE(+e.target.value)} aria-label="Disassemble" style={{ flex: 1, minWidth: 160 }} /><button type="button" onClick={() => setE(1)}>Disassemble</button></div>)}
          {which === 'rocks' && here.length > 1 && (<div className="simctl">{here.map((r, i) => <button type="button" key={r.id} className={cur?.id === r.id ? 'on' : ''} onClick={() => setRock(i)}>{r.name}</button>)}</div>)}
          <h2>{which === 'rocks' && cur ? `Lunar sample ${cur.name}` : which === 'lm' && f && hasLm ? f.craft : MODEL[which].title}</h2>
          <p className="meta">3D model: {MODEL[which].credit} · drag to rotate · {MV.has(which) ? 'pinch or ⌘/Ctrl + scroll to zoom · double-click to reset' : 'scroll to zoom'}</p>
          {which === 'rocks' && cur ? (<>
            <p className="stat"><span><b>{cur.type}</b> · picked up at {cur.where}</span></p>
            <button type="button" className="more-btn" onClick={() => setMore(!more)} aria-expanded={more}>Story {more ? '▴' : '▾'}</button>
            {more && <div className="facts c2"><p>{cur.story} <a href={cur.url} target="_blank" rel="noopener noreferrer">More on this rock at NASA ↗</a></p><p className="muted">A real rock from this landing site, rebuilt in 3D by NASA's Astromaterials 3D project from many high-resolution photos.</p></div>}
          </>) : <p className="stat"><span>{MODEL[which].text}</span></p>}
          {(which === 'saturnv' || which === 'stack') && LAUNCH[site.id] && <p className="stat"><span><b>{site.name}</b> launched on {LAUNCH[site.id]}, from Kennedy Space Center Launch Complex 39A. This NASA model shows the same rocket.</span></p>}
          {which === 'chandrayaan2' && <button type="button" className="more-btn" onClick={() => setMore(!more)} aria-expanded={more}>Key facts {more ? '▴' : '▾'}</button>}
          {which === 'chandrayaan2' && more && (<div className="facts c2">
            {FACTS_C2.rows.map(([k, v]) => <p key={k}><b>{k}</b> · {v}</p>)}
            <p className="muted">Sources: {FACTS_C2.src.map(([t, u], i) => <span key={u}>{i ? ' · ' : ''}<a href={u} target="_blank" rel="noopener noreferrer">{t} ↗</a></span>)}</p>
          </div>)}
          {f && which === 'lm' && (
            <div className="facts">
              <p><b>{site.name}</b> · {f.craft}</p>
              <p>{f.when} · {f.who}</p>
              <p>{f.stay}. {f.note}</p>
              {!hasLm && <p className="muted">NASA's 3D Resources has no model of this spacecraft, so the Landing view uses a generic lander shape for {site.name}.</p>}
            </div>
          )}
          {!f && which === 'lm' && <p className="muted">{site.name} has no landed mission yet. The Landing view uses a generic lander shape here.</p>}
        </div>
      </div>
    </div>
  );
}
