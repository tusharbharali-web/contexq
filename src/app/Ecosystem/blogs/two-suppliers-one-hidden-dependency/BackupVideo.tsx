'use client';

/**
 * The 18-second "Illusion of a Backup Supplier" explainer: an animated SVG, not a video file.
 * Every frame is a pure function of time t, so play, pause, scrub and replay stay in sync.
 * The static parts of the drawing are JSX; the moving parts (network, supplier cards, feed
 * lines) are created by the effect below and removed again when the component unmounts.
 */
import { useEffect, useRef } from 'react';

const DUR = 18;

const SCENES = [
  { a: 0, b: 4, c: 'A carmaker qualifies two separate motor suppliers, both glowing green on every report.' },
  { a: 4, b: 8, c: 'When a sudden export restriction hits, the primary stalls, and within days, the backup goes silent too.' },
  { a: 8, b: 12, c: 'One step deeper, both suppliers sourced their magnets from the exact same upstream plant.' },
  { a: 12, b: 14, c: 'On every Tier-1 scorecard, both still looked healthy. So why didn’t a single report warn them?' },
];

const PLAY = 'M6 4l14 8-14 8z';
const PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z';

export default function BackupVideo() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const boxEl = boxRef.current;
    if (!boxEl) return;
    const box: HTMLDivElement = boxEl;
    const NS = 'http://www.w3.org/2000/svg';
    const RECOVER = 12.6;
    const q = <T extends Element = SVGElement>(sel: string) => box.querySelector(`[data-v="${sel}"]`) as unknown as T;
    const cl = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
    const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
    const ease = (x: number) => 1 - Math.pow(1 - x, 4);
    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
    const created: Element[] = [];
    function mk(name: string, attrs: Record<string, string | number>, parent: Element) {
      const e = document.createElementNS(NS, name);
      for (const k in attrs) e.setAttribute(k, String(attrs[k]));
      parent.appendChild(e);
      created.push(e);
      return e;
    }
    const set = (e: Element, k: string, v: string | number) => e.setAttribute(k, String(v));

    // Ambient constellation
    const net = q('net');
    const pts: { bx: number; by: number; x: number; y: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const bx = ((i * 389) % 1180) + 50, by = ((i * 233) % 640) + 40;
      pts.push({ bx, by, x: bx, y: by });
    }
    const links: { a: number; b: number; el: Element }[] = [];
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        if (Math.hypot(pts[i].bx - pts[j].bx, pts[i].by - pts[j].by) < 300)
          links.push({ a: i, b: j, el: mk('line', { stroke: '#38BDF8', 'stroke-width': 1 }, net) });
    const dots = pts.map(() => mk('circle', { r: 3.5, fill: '#38BDF8' }, net));

    // Rings around the shared plant
    const rings = [0, 1, 2].map(() => mk('circle', { cx: 640, cy: 470, r: 44, fill: 'none', stroke: '#F59E0B', 'stroke-width': 3 }, q('rings')));

    // Suppliers
    type Sup = {
      x: number; y: number; title: string; sub: string; app: number; stall: number; l: number[]; tx: number; ty: number; ax: string;
      glow: Element; ln: Element; pulses: Element[]; snap: Element; g: Element; rect: Element; flash: Element;
      pill: Element; pt: Element; bd: Element; ck: Element; ex: Element;
    };
    const lines = q('lines'), cards = q('cards');
    const defs = [
      { x: 340, y: 274, title: 'Primary Supplier', sub: 'Region A', app: 0.7, stall: 4.6, l: [340, 209, 560, 145], tx: 340, ty: 339, ax: 'aL' },
      { x: 940, y: 274, title: 'Backup Supplier', sub: 'Region B', app: 1.0, stall: 5.8, l: [940, 209, 720, 145], tx: 940, ty: 339, ax: 'aR' },
    ].map((d) => {
      const s = d as Sup;
      s.glow = mk('line', { 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0 }, lines);
      s.ln = mk('line', { 'stroke-width': 4, 'stroke-linecap': 'round' }, lines);
      s.pulses = [0, 1, 2].map(() => mk('circle', { r: 7, fill: '#A7F3D0', opacity: 0 }, lines));
      s.snap = mk('circle', { r: 0, fill: 'none', stroke: '#EF4444', 'stroke-width': 4, opacity: 0 }, lines);
      const g = mk('g', { opacity: 0 }, cards);
      s.g = g;
      s.rect = mk('rect', { x: -160, y: -65, width: 320, height: 130, rx: 18, fill: '#0B1E42', 'stroke-width': 2 }, g);
      s.flash = mk('rect', { x: -160, y: -65, width: 320, height: 130, rx: 18, fill: '#EF4444', opacity: 0 }, g);
      mk('text', { y: -18, 'text-anchor': 'middle', fill: '#fff', 'font-size': 26, 'font-weight': 700 }, g).textContent = s.title;
      mk('text', { y: 10, 'text-anchor': 'middle', fill: '#94A3B8', 'font-size': 22 }, g).textContent = s.sub;
      s.pill = mk('rect', { x: -66, y: 26, width: 132, height: 30, rx: 15, 'stroke-width': 1.5 }, g);
      s.pt = mk('text', { y: 47, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600 }, g);
      s.bd = mk('circle', { cx: 140, cy: -65, r: 22, stroke: '#06132B', 'stroke-width': 3 }, g);
      s.ck = mk('path', { d: 'M-9 0 L-2 7 L10 -7', fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(140 -65) scale(1.45)' }, g);
      s.ex = mk('text', { x: 140, y: -55, 'text-anchor': 'middle', fill: '#fff', 'font-size': 28, 'font-weight': 700 }, g);
      s.ex.textContent = '!';
      return s;
    });

    const vcap = box.querySelector('.vcap') as HTMLElement;
    const scrub = box.querySelector('.vscrub') as HTMLInputElement;
    const big = box.querySelector('.vplay') as HTMLButtonElement;
    const pp = box.querySelector('[data-v="pp"]') as HTMLButtonElement;
    const ppi = q('ppi');
    const rep = box.querySelector('[data-v="rep"]') as HTMLButtonElement;
    const cam = q('cam'), root = q('root'), gAuto = q('gAuto'), autoR = q('autoR'), autoS = q('autoS');
    const t2 = q('t2'), aT = q('aT'), node = q('node'), tagL = q('tagL'), tagR = q('tagR');
    const alertG = q('alert'), shock = q('shock'), edge = q('edge'), scan = q('scan');
    let curScene = -1, dragging = false;

    const burst = (t: number, s: number, len: number) => Math.sin(Math.PI * seg(t, s, s + len));

    function render(T: number) {
      const t = (T * 14) / 18; // storyboard runs on a 14-unit clock, stretched to 18s
      const g = 1 - seg(t, 13.6, 14);
      set(root, 'opacity', g);

      pts.forEach((p, n) => {
        p.x = p.bx + Math.sin(t * 0.35 + n * 1.7) * 10;
        p.y = p.by + Math.cos(t * 0.3 + n * 2.3) * 8;
        set(dots[n], 'cx', p.x); set(dots[n], 'cy', p.y);
      });
      links.forEach((l) => {
        set(l.el, 'x1', pts[l.a].x); set(l.el, 'y1', pts[l.a].y);
        set(l.el, 'x2', pts[l.b].x); set(l.el, 'y2', pts[l.b].y);
      });

      const k = ease(seg(t, 8, 9)) - ease(seg(t, 12, 13));
      set(cam, 'transform', `translate(640 360) scale(${1 - 0.05 * k}) translate(-640 -360)`);

      const a0 = ease(seg(t, 0.1, 0.8)), bothDown = t >= defs[1].stall && t < RECOVER;
      set(gAuto, 'transform', `translate(640 ${100 + (1 - a0) * 20})`);
      set(gAuto, 'opacity', a0);
      set(autoR, 'stroke', bothDown ? '#64748B' : '#38BDF8');
      set(autoR, 'filter', bothDown ? 'none' : 'url(#sciGlowC)');
      autoS.textContent = bothDown ? 'No inbound supply' : 'EV Assembly';
      set(autoS, 'fill', bothDown ? '#FCA5A5' : '#94A3B8');

      defs.forEach((s) => {
        const a = ease(seg(t, s.app, s.app + 0.7)), stalled = t >= s.stall && t < RECOVER;
        const since = t - s.stall, shake = since >= 0 && since < 0.5 ? Math.sin(since * 60) * 6 * (1 - since / 0.5) : 0;
        set(s.g, 'transform', `translate(${s.x + shake} ${s.y + (1 - a) * 24})`);
        set(s.g, 'opacity', a);
        const c = stalled ? '#EF4444' : '#10B981';
        set(s.rect, 'stroke', stalled ? '#EF4444' : '#38BDF8');
        set(s.rect, 'filter', stalled ? 'url(#sciGlowR)' : 'url(#sciGlowC)');
        set(s.pill, 'fill', stalled ? 'rgba(239,68,68,.16)' : 'rgba(16,185,129,.16)');
        set(s.pill, 'stroke', c);
        set(s.pt, 'fill', stalled ? '#FCA5A5' : '#6EE7B7');
        s.pt.textContent = stalled ? 'Stalled' : 'Healthy';
        set(s.bd, 'fill', c);
        set(s.ck, 'opacity', stalled ? 0 : 1);
        set(s.ex, 'opacity', stalled ? 1 : 0);
        set(s.flash, 'opacity', since >= 0 && since < 0.7 ? 0.45 * (1 - since / 0.7) : 0);

        const L = s.l, draw = ease(seg(t, s.app + 0.5, s.app + 1.4));
        const x2 = lerp(L[0], L[2], draw), y2 = lerp(L[1], L[3], draw);
        [s.ln, s.glow].forEach((e) => { set(e, 'x1', L[0]); set(e, 'y1', L[1]); set(e, 'x2', x2); set(e, 'y2', y2); });
        if (stalled) {
          set(s.ln, 'stroke', '#64748B'); set(s.ln, 'stroke-dasharray', '8 12');
          set(s.ln, 'opacity', 0.3 + 0.7 * (1 - seg(t, s.stall, s.stall + 0.5))); set(s.glow, 'opacity', 0);
        } else {
          set(s.ln, 'stroke', '#34D399'); set(s.ln, 'stroke-dasharray', 'none');
          set(s.ln, 'opacity', t >= RECOVER ? 0.6 : 1);
          set(s.glow, 'stroke', '#34D399'); set(s.glow, 'opacity', 0.22 * draw);
        }
        s.pulses.forEach((p, n) => {
          const on = !stalled && draw >= 1, ph = (t * 0.5 + n / 3) % 1;
          set(p, 'cx', lerp(L[0], L[2], ph)); set(p, 'cy', lerp(L[1], L[3], ph));
          set(p, 'opacity', on ? Math.sin(Math.PI * ph) * (t >= RECOVER ? 0.6 : 1) : 0);
        });
        const sk = seg(t, s.stall, s.stall + 0.8), live = since >= 0 && sk < 1;
        set(s.snap, 'cx', (L[0] + L[2]) / 2); set(s.snap, 'cy', (L[1] + L[3]) / 2);
        set(s.snap, 'r', 8 + 40 * sk); set(s.snap, 'opacity', live ? 1 - sk : 0);

        const ak = ease(seg(t, 8.7, 9.6)), el = q(s.ax);
        set(el, 'x2', lerp(640, s.tx, ak)); set(el, 'y2', lerp(470, s.ty, ak));
      });

      set(alertG, 'opacity', ease(seg(t, 4, 4.5)) * (1 - seg(t, 7.4, 8)));
      const sh = seg(t, 4, 5.2);
      set(shock, 'r', lerp(20, 640, ease(sh)));
      set(shock, 'opacity', t >= 4 && sh < 1 ? 0.6 * (1 - sh) : 0);
      set(edge, 'opacity', Math.max(0.5 * burst(t, 4, 0.9), 0.35 * burst(t, 5.8, 0.7)));

      set(t2, 'opacity', ease(seg(t, 8.1, 9.0)) * (1 - 0.65 * seg(t, 12, 12.8)));
      set(node, 'r', 44 + 3 * Math.sin(t * 6));
      const ek = ease(seg(t, 9.4, 10.1));
      set(aT, 'x1', 640 - 140 * ek); set(aT, 'x2', 640 + 140 * ek);
      const tg = ease(seg(t, 9.0, 9.7)) * (1 - seg(t, 12, 12.8));
      set(tagL, 'opacity', tg); set(tagR, 'opacity', tg);
      rings.forEach((r, n) => {
        const ph = (t * 0.6 + n / 3) % 1;
        set(r, 'r', 44 + ph * 46); set(r, 'opacity', t >= 8.4 ? (1 - ph) * 0.6 : 0);
      });

      const sc = seg(t, 12.7, 13.9);
      set(scan, 'transform', `translate(${lerp(120, 1160, sc)} 0)`);
      set(scan, 'opacity', sc > 0 && sc < 1 ? 1 : 0);

      const idx = t < 4 ? 0 : t < 8 ? 1 : t < 12 ? 2 : 3, sd = SCENES[idx];
      if (idx !== curScene) { curScene = idx; vcap.textContent = sd.c; }
      const o = ease(seg(t, sd.a, sd.a + 0.5)) * (idx < 3 ? 1 - seg(t, sd.b - 0.4, sd.b) : 1) * g;
      vcap.style.opacity = String(o);
      vcap.style.transform = `translateX(-50%) translateY(${(1 - o) * 10}px)`;
      if (!dragging) { scrub.value = String(T); scrub.style.setProperty('--p', `${(T / DUR) * 100}%`); }
    }

    // Transport
    let t = 3.4, playing = false, fresh = true, last = 0, raf = 0;
    function frame(ts: number) {
      if (!playing) return;
      t += Math.min(0.1, (ts - last) / 1000); last = ts;
      if (t >= DUR) t -= DUR;
      render(t);
      raf = requestAnimationFrame(frame);
    }
    function setPlaying(on: boolean) {
      playing = on;
      cancelAnimationFrame(raf);
      big.classList.toggle('gone', on);
      big.setAttribute('aria-label', on ? 'Pause video' : 'Play video');
      set(ppi, 'd', on ? PAUSE : PLAY); pp.setAttribute('aria-label', on ? 'Pause' : 'Play');
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    function uncover() { big.classList.remove('cover'); box.classList.remove('covered'); big.setAttribute('aria-label', 'Play video'); }
    function start() { if (fresh) { t = 0; fresh = false; render(t); uncover(); } setPlaying(true); }
    const toggle = () => (playing ? setPlaying(false) : start());
    const replay = () => { t = 0; fresh = false; render(t); uncover(); setPlaying(true); };
    const onScrub = () => { dragging = true; fresh = false; uncover(); t = parseFloat(scrub.value); render(t); scrub.style.setProperty('--p', `${(t / DUR) * 100}%`); };
    const onScrubEnd = () => { dragging = false; };
    big.addEventListener('click', toggle);
    pp.addEventListener('click', toggle);
    rep.addEventListener('click', replay);
    scrub.addEventListener('input', onScrub);
    scrub.addEventListener('change', onScrubEnd);

    // Autoplay once, 2s after the video is mostly in view (not for reduced-motion users)
    let wait = 0;
    let vo: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      vo = new IntersectionObserver((es) => {
        window.clearTimeout(wait);
        if (es[0].isIntersecting) wait = window.setTimeout(() => { if (fresh) { start(); vo?.disconnect(); } }, 2000);
      }, { threshold: 0.6 });
      vo.observe(box);
    }
    render(t); // poster frame

    return () => {
      playing = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(wait);
      vo?.disconnect();
      big.removeEventListener('click', toggle);
      pp.removeEventListener('click', toggle);
      rep.removeEventListener('click', replay);
      scrub.removeEventListener('input', onScrub);
      scrub.removeEventListener('change', onScrubEnd);
      created.forEach((e) => e.remove());
    };
  }, []);

  return (
    <figure className="video">
      <div className="vbox covered" ref={boxRef}>
        <div className="stage">
          <svg
            viewBox="0 0 1280 720"
            role="img"
            aria-label="Animated diagram: an automaker with a primary and a backup supplier, both healthy; an export restriction stalls both; a hidden shared Tier-2 magnet plant is revealed; both suppliers look healthy again on Tier-1 scorecards."
          >
            <defs>
              <radialGradient id="sciVbg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#0D2859" /><stop offset="1" stopColor="#06132B" /></radialGradient>
              <linearGradient id="sciVscan" x1="0" x2="1"><stop offset="0" stopColor="#38BDF8" stopOpacity="0" /><stop offset="1" stopColor="#38BDF8" stopOpacity=".4" /></linearGradient>
              <filter id="sciGlowC" x="-30%" y="-40%" width="160%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#38BDF8" floodOpacity=".35" /></filter>
              <filter id="sciGlowR" x="-30%" y="-40%" width="160%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#EF4444" floodOpacity=".5" /></filter>
              <filter id="sciGlowA" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="0" stdDeviation="12" floodColor="#F59E0B" floodOpacity=".7" /></filter>
            </defs>
            <rect width="1280" height="720" fill="url(#sciVbg)" />
            <g data-v="net" opacity=".12" />
            <g data-v="root">
              <g data-v="cam">
                <g data-v="t2" opacity="0">
                  <line data-v="aL" x1="640" y1="470" x2="640" y2="470" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13" />
                  <line data-v="aR" x1="640" y1="470" x2="640" y2="470" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13" />
                  <line data-v="aT" x1="640" y1="274" x2="640" y2="274" stroke="#F59E0B" strokeWidth="4" strokeDasharray="12 9" opacity=".8" />
                  <g data-v="rings" />
                  <circle data-v="node" cx="640" cy="470" r="44" fill="#2A1B05" stroke="#F59E0B" strokeWidth="4" filter="url(#sciGlowA)" />
                  <path d="M620 586 V566 L632 558 V566 L644 558 V566 L656 558 V586 Z" transform="translate(0 -100)" fill="none" stroke="#FCD34D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  <text x="640" y="533" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="700">Shared Upstream Magnet Plant</text>
                  <g data-v="tagL" transform="translate(275 389)"><rect x="-110" y="-22" width="220" height="44" rx="12" fill="#0B1E42" stroke="#38BDF8" filter="url(#sciGlowC)" /><text y="8" textAnchor="middle" fill="#E2E8F0" fontSize="22" fontWeight="600">Nordmag Ltd.</text></g>
                  <g data-v="tagR" transform="translate(1005 389)"><rect x="-110" y="-22" width="220" height="44" rx="12" fill="#0B1E42" stroke="#38BDF8" filter="url(#sciGlowC)" /><text y="8" textAnchor="middle" fill="#E2E8F0" fontSize="22" fontWeight="600">NM Magnetics Co.</text></g>
                </g>
                <g data-v="lines" />
                <g data-v="cards">
                  <g data-v="gAuto" opacity="0">
                    <rect data-v="autoR" x="-170" y="-45" width="340" height="90" rx="16" fill="#0B1E42" stroke="#38BDF8" strokeWidth="2" filter="url(#sciGlowC)" />
                    <text y="-6" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="700">Automaker</text>
                    <text data-v="autoS" y="26" textAnchor="middle" fill="#94A3B8" fontSize="22">EV Assembly</text>
                  </g>
                </g>
                <g data-v="alert" opacity="0" transform="translate(640 274)">
                  <rect x="-130" y="-24" width="260" height="48" rx="24" fill="#2A1B05" stroke="#F59E0B" strokeWidth="2" />
                  <text y="8" textAnchor="middle" fill="#FCD34D" fontSize="22" fontWeight="600">Export restriction</text>
                </g>
                <circle data-v="shock" cx="640" cy="274" r="0" fill="none" stroke="#F59E0B" strokeWidth="4" opacity="0" />
                <g data-v="scan" opacity="0">
                  <rect x="-140" y="195" width="140" height="160" fill="url(#sciVscan)" />
                  <rect x="-3" y="195" width="4" height="160" rx="2" fill="#38BDF8" />
                </g>
              </g>
              <rect data-v="edge" x="8" y="8" width="1264" height="704" rx="6" fill="none" stroke="#EF4444" strokeWidth="16" opacity="0" />
            </g>
            <g transform="translate(1252 40)">
              <text textAnchor="end" fill="#fff" fontSize="24" fontWeight="700" letterSpacing="3">CONTEXQ</text>
              <g transform="translate(-158 -9)" fill="none" strokeWidth="5">
                <circle r="13" stroke="#EF4444" pathLength={100} strokeDasharray="46 54" transform="rotate(-100)" />
                <circle r="13" stroke="#F59E0B" pathLength={100} strokeDasharray="46 54" strokeDashoffset="-50" transform="rotate(-100)" />
                <path d="M8 8 L17 17" stroke="#fff" strokeLinecap="round" />
              </g>
            </g>
          </svg>
          <button className="vplay cover" type="button" aria-label="Play the 18-second explainer video: The Illusion of a Backup Supplier">
            <span className="ctitle">
              <span className="ck">ContexQ Explainer</span>
              <span className="ch">The <em>Illusion</em> of a Backup Supplier</span>
            </span>
            <span className="cplay">
              <span className="disc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={PLAY} /></svg></span>
              <span className="vdur">Watch &middot; 0:18</span>
            </span>
          </button>
          <div className="vctl">
            <button className="vb" data-v="pp" type="button" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path data-v="ppi" d={PLAY} /></svg></button>
            <button className="vb" data-v="rep" type="button" aria-label="Replay from start"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6.5 12 11V8a5 5 0 1 1-5 5H5a7 7 0 1 0 7-8z" /></svg></button>
          </div>
          <input className="vscrub" type="range" min="0" max={DUR} step="0.05" defaultValue="0" aria-label="Seek video" />
        </div>
        <div className="vcap" aria-hidden="true" />
      </div>
      <ol className="sr">
        {SCENES.map((s) => <li key={s.a}>{s.c}</li>)}
      </ol>
      <figcaption className="cap">Watch how one hidden Tier-2 magnet plant stalled both a primary and backup automaker supplier within days.</figcaption>
    </figure>
  );
}
