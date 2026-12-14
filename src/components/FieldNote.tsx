import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './FieldNote.css';

const THREAD = 'M64 64 C25 113 95 145 162 106 S282 76 264 133 S134 209 157 161 S284 130 268 197 S64 183 62 234 S161 302 177 253 S63 222 98 268 S106 339 175 311 S298 293 248 348';
const SECTIONS = [
  { selector: '.hero', label: 'Hello' },
  { selector: '#approach', label: 'What I do' },
  { selector: '#experience', label: 'About me' },
  { selector: '#projects', label: 'Side projects' },
  { selector: '#games', label: 'A quick break' },
  { selector: '#contact', label: 'Get in touch' },
];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const ease = (value: number) => value * value * (3 - 2 * value);

const FieldNote = () => {
  const homeRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<SVGPathElement>(null);
  const overlayRef = useRef<SVGSVGElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const dockInnerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const home = homeRef.current;
    const source = sourceRef.current;
    const overlay = overlayRef.current;
    const trail = trailRef.current;
    const drawn = drawnRef.current;
    const dot = dotRef.current;
    const dock = dockRef.current;
    const dockInner = dockInnerRef.current;
    const progressElement = progressRef.current;
    const percent = percentRef.current;
    const label = labelRef.current;
    if (!home || !source || !overlay || !trail || !drawn || !dot || !dock || !dockInner || !progressElement || !percent || !label) return;

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const originalLength = source.getTotalLength();
    // Sample the curve once; each scroll frame reshapes these points from
    // the note's coordinates into the top rail's coordinates.
    const samples = Array.from({ length: 181 }, (_, index) => {
      const point = source.getPointAtLength((index / 180) * originalLength);
      return { x: point.x, y: point.y };
    });
    let frame = 0;
    let lastPercent = -1;
    let lastSection = '';
    let lastDocked: boolean | undefined;
    let geometry = { top: 0, left: 0, width: 0, height: 0, maxScroll: 1, railLeft: 0, railRight: 0 };
    let sections: { top: number; label: string }[] = [];

    const measure = () => {
      const rect = home.getBoundingClientRect();
      const rail = dockInner.getBoundingClientRect();
      const small = window.innerWidth <= 600;
      geometry = {
        top: rect.top + window.scrollY,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        maxScroll: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
        railLeft: rail.left + (small ? 24 : 126),
        railRight: rail.right - (small ? 24 : 78),
      };
      sections = SECTIONS.flatMap((section) => {
        const element = document.querySelector(section.selector);
        return element ? [{ top: element.getBoundingClientRect().top + window.scrollY, label: section.label }] : [];
      });
    };

    const paint = () => {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      const pageProgress = clamp(scroll / geometry.maxScroll);
      // Start lifting while the sketch is still in view, and finish before
      // it passes the top edge. Layout stays untouched throughout.
      const liftStart = Math.max(0, geometry.top - 190);
      const liftEnd = Math.max(liftStart + 1, geometry.top - 35);
      const lift = ease(clamp((scroll - liftStart) / (liftEnd - liftStart)));
      const reducedMotion = motionPreference.matches;
      const morph = reducedMotion ? 0 : lift;
      const scale = Math.min(geometry.width / 320, geometry.height / 390);
      const offsetX = geometry.left + (geometry.width - 320 * scale) / 2;
      const offsetY = geometry.top - scroll + (geometry.height - 390 * scale) / 2;
      const railY = window.innerWidth <= 600 ? 18 : 30;
      const points = samples.map((point) => ({
        x: mix(offsetX + point.x * scale, mix(geometry.railLeft, geometry.railRight, (point.y - 64) / 284), morph),
        y: mix(offsetY + point.y * scale, railY - ((point.x - 156) / 106) * 10, morph),
      }));
      const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
      trail.setAttribute('d', path);
      drawn.setAttribute('d', path);
      drawn.style.strokeDashoffset = String(reducedMotion ? 1 : 1 - pageProgress);
      // Nonuniform scaling changes the arc length. Use the displayed path's
      // distances so the dot stays exactly at the end of the darker stroke.
      const lengths = points.slice(1).map((point, index) => Math.hypot(point.x - points[index].x, point.y - points[index].y));
      let distance = lengths.reduce((total, length) => total + length, 0) * (reducedMotion ? 0 : pageProgress);
      let segment = 0;
      while (segment < lengths.length - 1 && distance > lengths[segment]) {
        distance -= lengths[segment];
        segment += 1;
      }
      const before = points[segment];
      const after = points[segment + 1];
      const amount = lengths[segment] ? clamp(distance / lengths[segment]) : 0;
      dot.setAttribute('cx', String(mix(before.x, after.x, amount)));
      dot.setAttribute('cy', String(mix(before.y, after.y, amount)));
      dot.setAttribute('r', String(mix(6, 4.5, morph)));
      overlay.style.visibility = reducedMotion && lift === 1 ? 'hidden' : 'visible';
      overlay.dataset.moving = lift > 0 && lift < 1 ? 'true' : 'false';
      home.style.setProperty('--thread-lift', String(lift));
      const dockOpacity = reducedMotion ? (lift === 1 ? 1 : 0) : ease(clamp((lift - 0.25) / 0.75));
      dock.style.opacity = String(dockOpacity);
      dock.style.setProperty('--page-progress', String(pageProgress));
      dock.dataset.reducedMotion = String(reducedMotion);
      const docked = lift === 1;
      if (docked !== lastDocked) {
        dock.inert = !docked;
        dock.setAttribute('aria-hidden', String(!docked));
        dock.dataset.docked = String(docked);
        lastDocked = docked;
      }
      const rounded = Math.round(pageProgress * 100);
      if (rounded !== lastPercent) {
        percent.textContent = `${rounded}%`;
        progressElement.setAttribute('aria-valuenow', String(rounded));
        lastPercent = rounded;
      }
      let activeSection = sections[0]?.label ?? 'Hello';
      for (const section of sections) {
        if (scroll + window.innerHeight * 0.35 >= section.top) activeSection = section.label;
      }
      if (geometry.maxScroll - scroll < 2) activeSection = sections.at(-1)?.label ?? activeSection;
      if (activeSection !== lastSection) {
        label.textContent = activeSection;
        lastSection = activeSection;
      }
    };

    const schedulePaint = () => { if (!frame) frame = window.requestAnimationFrame(paint); };
    const refresh = () => { measure(); schedulePaint(); };
    measure();
    paint();
    const resizeObserver = new ResizeObserver(refresh);
    resizeObserver.observe(document.body);
    resizeObserver.observe(home);
    window.addEventListener('scroll', schedulePaint, { passive: true });
    window.addEventListener('resize', refresh);
    motionPreference.addEventListener('change', refresh);
    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', schedulePaint);
      window.removeEventListener('resize', refresh);
      motionPreference.removeEventListener('change', refresh);
    };
  }, []);

  return (
    <>
      <aside className="field-note" aria-label="A sketch that follows your scroll">
        <div className="note-topline"><span>FIELD NOTES</span><span>FIG. 01</span></div>
        <p className="note-caption">Rarely a straight line.</p>
        <div className="thread-home" ref={homeRef} aria-hidden="true">
          <svg viewBox="0 0 320 390" className="thread-original">
            <path ref={sourceRef} d={THREAD} className="thread-ghost" />
            <text x="85" y="49">start here</text>
            <text x="102" y="375">keep going</text>
            <path className="thread-pencil" d="m199 53 21 9m-16-21 8 31" />
          </svg>
        </div>
        <p className="note-scroll">Follow the dot as you scroll<span aria-hidden="true">↓</span></p>
      </aside>
      {createPortal(
        <>
          <div ref={dockRef} className="thread-dock" aria-hidden="true" inert>
            <div ref={dockInnerRef} className="thread-dock-inner site-container">
              <span ref={labelRef} className="thread-section">Hello</span>
              <div ref={progressRef} className="thread-progress" role="progressbar" aria-label="Page scroll progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
                <div className="thread-reduced-track"><span /></div>
              </div>
              <a href="#top" className="thread-back" aria-label="Back to top"><span ref={percentRef} aria-hidden="true">0%</span><span aria-hidden="true">↑</span></a>
            </div>
          </div>
          <svg ref={overlayRef} className="thread-overlay" aria-hidden="true">
            <path ref={trailRef} className="thread-trail" />
            <path ref={drawnRef} className="thread-drawn" pathLength="1" />
            <circle ref={dotRef} className="thread-dot" r="6" />
          </svg>
        </>,
        document.body,
      )}
    </>
  );
};

export default FieldNote;
