import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { FilterCategory, Garment } from '../types';
import { LazyImage } from './LazyImage';

interface StudioFloorProps {
  garments: Garment[];
  activeInspectId: string | null;
  onInspectGarment: (garmentId: string, triggerEl: HTMLElement | null, sourceImgEl: HTMLImageElement | null) => void;
}

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'All', label: 'All (8)' },
  { value: 'Outerwear', label: 'Outerwear (4)' },
  { value: 'Denim', label: 'Denim (2)' },
  { value: 'Jersey', label: 'Jersey (2)' }
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function StudioFloor({ garments, activeInspectId, onInspectGarment }: StudioFloorProps) {
  const [canvasFilter, setCanvasFilter] = useState<FilterCategory>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [entering, setEntering] = useState(true);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntering(false));
    return () => cancelAnimationFrame(raf);
  }, []);

  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cursorBadgeRef = useRef<HTMLDivElement>(null);
  const cursorPhysicsRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    initialized: false,
    rafId: 0
  });

  const physicsRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    dragging: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    travel: 0,
    rafId: 0
  });

  const minX = -820;
  const maxX = 820;
  const minY = -860;
  const maxY = 560;

  const wakeLoop = () => {
    const p = physicsRef.current;
    if (p.rafId || window.innerWidth < 1024) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      p.rafId = 0;
      if (window.innerWidth < 1024) {
        if (worldRef.current) worldRef.current.style.transform = '';
        return;
      }
      if (!p.dragging && (Math.abs(p.vx) > 0.08 || Math.abs(p.vy) > 0.08)) {
        p.targetX = clamp(p.targetX + p.vx, minX, maxX);
        p.targetY = clamp(p.targetY + p.vy, minY, maxY);
        p.vx *= 0.935;
        p.vy *= 0.935;
      }
      const ease = reduced ? 1 : 0.095;
      p.x += (p.targetX - p.x) * ease;
      p.y += (p.targetY - p.y) * ease;

      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
      }
      const rx = Math.round(-p.x);
      const ry = Math.round(-p.y);
      setCoords((prev) => (Math.abs(prev.x - rx) >= 4 || Math.abs(prev.y - ry) >= 4 ? { x: rx, y: ry } : prev));

      const moving =
        p.dragging ||
        Math.abs(p.targetX - p.x) > 0.18 ||
        Math.abs(p.targetY - p.y) > 0.18 ||
        Math.abs(p.vx) > 0.08 ||
        Math.abs(p.vy) > 0.08;

      if (moving) {
        p.rafId = requestAnimationFrame(tick);
      }
    };

    p.rafId = requestAnimationFrame(tick);
  };

  const panTo = (worldX: number, worldY: number) => {
    const p = physicsRef.current;
    p.vx = 0;
    p.vy = 0;
    p.targetX = clamp(-worldX, minX, maxX);
    p.targetY = clamp(-worldY, minY, maxY);
    wakeLoop();
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const p = physicsRef.current;
      if (!p.dragging || e.pointerId !== p.pointerId) return;
      const dx = e.clientX - p.lastX;
      const dy = e.clientY - p.lastY;
      p.lastX = e.clientX;
      p.lastY = e.clientY;
      p.travel += Math.hypot(dx, dy);
      p.targetX = clamp(p.targetX + dx * 1.12, minX, maxX);
      p.targetY = clamp(p.targetY + dy * 1.12, minY, maxY);
      p.vx = dx * 0.9;
      p.vy = dy * 0.9;
      wakeLoop();
    };

    const endDrag = (e: PointerEvent) => {
      const p = physicsRef.current;
      if (!p.dragging || e.pointerId !== p.pointerId) return;
      p.dragging = false;
      p.pointerId = -1;
      setIsDragging(false);
      wakeLoop();
    };

    const onResize = () => {
      if (window.innerWidth < 1024 && worldRef.current) {
        worldRef.current.style.transform = '';
      }
    };

    const onGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFilterOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        setCanvasFilter('All');
        panTo(0, 0);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onGlobalKey);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onGlobalKey);
      if (physicsRef.current.rafId) cancelAnimationFrame(physicsRef.current.rafId);
      if (cursorPhysicsRef.current.rafId) cancelAnimationFrame(cursorPhysicsRef.current.rafId);
    };
  }, []);

  const wakeCursorLoop = () => {
    const c = cursorPhysicsRef.current;
    if (c.rafId || window.innerWidth < 1024) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      c.rafId = 0;
      const ease = reduced ? 1 : 0.2;
      c.x += (c.targetX - c.x) * ease;
      c.y += (c.targetY - c.y) * ease;
      if (cursorBadgeRef.current) {
        cursorBadgeRef.current.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (Math.abs(c.targetX - c.x) > 0.35 || Math.abs(c.targetY - c.y) > 0.35) {
        c.rafId = requestAnimationFrame(tick);
      }
    };
    c.rafId = requestAnimationFrame(tick);
  };

  const handleFilterSelect = (cat: FilterCategory) => {
    setCanvasFilter(cat);
    if (cat === 'All') {
      panTo(0, 0);
    } else {
      const first = garments.find((g) => g.category === cat);
      if (first) panTo(first.canvas.x * 0.55, first.canvas.y * 0.65);
    }
  };

  return (
    <section
      id="home"
      className="studio-canvas-section"
      data-od-id="hero-studio-canvas"
      aria-labelledby="hero-title"
    >
      <div
        ref={viewportRef}
        id="studio-viewport"
        className={`studio-viewport${isDragging ? ' is-dragging' : ''}${activeInspectId ? ' is-inspecting' : ''}`}
        tabIndex={0}
        aria-label="Interactive archive studio floor. Drag or use arrow keys to pan across garments, click any piece to inspect."
        onPointerMove={(e) => {
          if (window.innerWidth < 1024 || !viewportRef.current) return;
          const rect = viewportRef.current.getBoundingClientRect();
          const cx = e.clientX - rect.left;
          const cy = e.clientY - rect.top;
          const c = cursorPhysicsRef.current;
          c.targetX = cx;
          c.targetY = cy;
          if (!c.initialized) {
            c.x = cx;
            c.y = cy;
            c.initialized = true;
          }
          wakeCursorLoop();
        }}
        onPointerLeave={() => {
          setHoveredId(null);
        }}
        onPointerDown={(e) => {
          if (window.innerWidth < 1024) return;
          if ((e.target as Element).closest('.studio-hud-bottom')) return;
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          const p = physicsRef.current;
          p.dragging = true;
          p.pointerId = e.pointerId;
          p.lastX = e.clientX;
          p.lastY = e.clientY;
          p.travel = 0;
          p.vx = 0;
          p.vy = 0;
          setIsDragging(true);
          wakeLoop();
        }}
        onKeyDown={(e) => {
          if (window.innerWidth < 1024) return;
          const step = 140;
          const p = physicsRef.current;
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            p.targetX = clamp(p.targetX + step, minX, maxX);
            wakeLoop();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            p.targetX = clamp(p.targetX - step, minX, maxX);
            wakeLoop();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            p.targetY = clamp(p.targetY + step, minY, maxY);
            wakeLoop();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            p.targetY = clamp(p.targetY - step, minY, maxY);
            wakeLoop();
          }
        }}
      >
        <div ref={worldRef} id="studio-world" className="studio-world">
          <div className="studio-origin-mark">
            <div className="hero-mark" aria-hidden="true">
              <svg width="168" height="48" viewBox="0 0 180 52" fill="none">
                <path d="M6 46L26 6H44L24 46H6Z" fill="currentColor" />
                <path d="M46 46L66 6H84L64 46H46Z" fill="currentColor" />
                <path d="M86 46L106 6H124L104 46H86Z" fill="currentColor" />
                <path d="M126 46L146 6H174L162 24H146L136 46H126Z" fill="currentColor" />
                <path d="M148 30H168L160 46H140L148 30Z" fill="currentColor" />
              </svg>
            </div>
            <h1 id="hero-title" className="hero-headline">
              Worn with stories.
              <br />
              Ready for new ones.
            </h1>
            <p className="studio-drag-hint mono-code">Drag floor to pan · Click any piece</p>
          </div>

          <div
            id="studio-pieces-layer"
            className={`studio-pieces-layer${hoveredId ? ' has-piece-hover' : ''}${entering ? ' is-entering' : ''}`}
          >
            {garments.map((item, idx) => {
              const filteredOut = canvasFilter !== 'All' && item.category !== canvasFilter;
              const styleVars = {
                '--gx': `${item.canvas.x}px`,
                '--gy': `${item.canvas.y}px`,
                '--grot': `${item.canvas.rot}deg`,
                '--gw': `${item.canvas.w}px`,
                transitionDelay: entering ? `${idx * 42}ms` : '0ms'
              } as CSSProperties;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`canvas-garment${hoveredId === item.id ? ' is-hovered' : ''}${
                    filteredOut ? ' is-filtered-out' : ''
                  }`}
                  data-canvas-garment={item.id}
                  style={styleVars}
                  tabIndex={filteredOut ? -1 : 0}
                  onPointerEnter={() => !filteredOut && setHoveredId(item.id)}
                  onPointerLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                  onFocus={() => {
                    if (window.innerWidth >= 1024) {
                      panTo(item.canvas.x * 0.55, item.canvas.y * 0.65);
                    }
                  }}
                  onClick={(e) => {
                    if (filteredOut) return;
                    if (physicsRef.current.travel >= 7) {
                      physicsRef.current.travel = 0;
                      return;
                    }
                    const img = e.currentTarget.querySelector('img');
                    onInspectGarment(item.id, e.currentTarget, img);
                  }}
                >
                  <LazyImage
                    src={item.image}
                    alt={item.name}
                    width={item.width}
                    height={item.height}
                    priority={idx < 4 ? 'high' : 'lazy'}
                    draggable={false}
                  />
                  <span className="canvas-garment-label mono-code">
                    {item.lot} · {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={cursorBadgeRef}
          className={`studio-plus-cursor${hoveredId && !isDragging && !activeInspectId ? ' is-visible' : ''}`}
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2.5V13.5M2.5 8H13.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <div className="studio-hud-bottom">
          <div
            id="canvas-filter-popover"
            className="canvas-filter-popover"
            role="region"
            aria-label="Filter archive studio floor"
            hidden={!filterOpen}
          >
            <div className="canvas-filter-options" role="group" aria-label="Studio floor category filter">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="canvas-chip"
                  data-canvas-filter={opt.value}
                  aria-pressed={canvasFilter === opt.value}
                  onClick={() => handleFilterSelect(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="canvas-recenter-btn"
              id="canvas-recenter-btn"
              onClick={() => handleFilterSelect('All')}
            >
              Reset floor
            </button>
          </div>

          <div className="studio-hud-bar">
            <button
              type="button"
              className="cobalt-filter-btn"
              id="canvas-filter-trigger"
              aria-expanded={filterOpen}
              aria-controls="canvas-filter-popover"
              onClick={() => setFilterOpen((prev) => !prev)}
            >
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">
                <path
                  d="M1 2H15M3.5 6H12.5M6 10H10"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span id="canvas-filter-label">
                {canvasFilter === 'All' ? 'filter' : `filter: ${canvasFilter.toLowerCase()}`}
              </span>
              <kbd className="kbd-hint" aria-hidden="true">F</kbd>
            </button>

            <span className="floor-telemetry" aria-hidden="true">
              FLOOR X {coords.x} · Y {coords.y}
            </span>

            <a className="studio-jump-link" href="#drops">
              Scroll to archive
            </a>
          </div>
        </div>
      </div>

      {/* Deliberate Mobile & Tablet Grid Reflow (R-03) */}
      <div className="mobile-studio-grid" id="mobile-studio-grid" aria-label="Archive garments">
        {garments.map((item, idx) => {
          const filteredOut = canvasFilter !== 'All' && item.category !== canvasFilter;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-studio-card${filteredOut ? ' is-filtered-out' : ''}`}
              onClick={(e) => {
                const img = e.currentTarget.querySelector('img');
                onInspectGarment(item.id, e.currentTarget, img);
              }}
            >
              <LazyImage
                src={item.image}
                alt={item.name}
                width={item.width}
                height={item.height}
                priority={idx < 2 ? 'high' : 'lazy'}
              />
              <span>
                {item.lot} · {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
