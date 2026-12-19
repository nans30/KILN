import { useEffect, useRef, useState } from 'react';
import type { StageAngle } from '../types';

interface CraftStageProps {
  angles: StageAngle[];
  motionPaused: boolean;
  onToggleMotion: () => void;
  onInspectShell: (triggerEl: HTMLElement | null) => void;
}

export function CraftStage({ angles, motionPaused, onToggleMotion, onInspectShell }: CraftStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState<number | null>(null);
  const [manualOrbit, setManualOrbit] = useState<{ rotY: number; rotX: number } | null>(null);
  const [orbiting, setOrbiting] = useState(false);
  const orbitRef = useRef({ active: false, startX: 0, startY: 0, baseY: 0, baseX: 0 });
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onScroll = () => {
      if (ticking || !trackRef.current || reduced.matches || motionPaused || window.innerWidth < 1024) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const track = trackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
          const p = Math.max(0, Math.min(1, -rect.top / scrollable));
          const idx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
          setActiveIndex(idx);
          setScrollProgress(p);
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [motionPaused]);

  const active = angles[activeIndex] ?? angles[0];
  const pct =
    scrollProgress !== null
      ? Math.max(8, Math.min(100, scrollProgress * 100))
      : ((activeIndex + 1) / angles.length) * 100;

  let rigTransform = 'none';
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motionPaused && !reduced) {
    if (manualOrbit) {
      rigTransform = `rotateY(${manualOrbit.rotY.toFixed(1)}deg) rotateX(${manualOrbit.rotX.toFixed(1)}deg) scale(1.04)`;
    } else if (scrollProgress !== null) {
      const rotY = -20 + scrollProgress * 42;
      const rotX = Math.sin(scrollProgress * Math.PI * 2) * 7;
      const rotZ = -5 + scrollProgress * 10;
      const scale = 0.96 + Math.sin(scrollProgress * Math.PI) * 0.12;
      const y = 10 - scrollProgress * 16;
      rigTransform = `rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)}) translateY(${y.toFixed(1)}px)`;
    } else {
      const t = active.transform;
      rigTransform = `rotateY(${t.rotateY}deg) rotateX(${t.rotateX}deg) rotateZ(${t.rotateZ}deg) scale(${t.scale}) translateY(${t.y}px)`;
    }
  }

  return (
    <section
      id="craft"
      className="section-navy is-scroll-active"
      data-od-id="craft-stage"
      aria-labelledby="craft-heading"
    >
      <div ref={trackRef} className="stage-scroll-track" id="stage-scroll-track">
        <div className="stage-sticky-frame">
          <div className="container">
            <div className="stage-header-band">
              <div>
                <span className="mono-code">LOT-014 · Construction Study</span>
                <h2 id="craft-heading" className="stage-giant-title">
                  A New Angle
                  <br />
                  Of Wear
                </h2>
              </div>
              <button
                type="button"
                className="motion-toggle-btn"
                id="motion-toggle-btn"
                aria-pressed={motionPaused}
                onClick={() => {
                  setScrollProgress(null);
                  onToggleMotion();
                }}
              >
                {motionPaused ? 'Resume scroll motion' : 'Pause scroll motion'}
              </button>
            </div>

            <div className="stage-layout">
              <div
                className={`stage-viewport${orbiting ? ' is-orbiting' : ''}`}
                onPointerDown={(e) => {
                  if (motionPaused || reduced) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  orbitRef.current = {
                    active: true,
                    startX: e.clientX,
                    startY: e.clientY,
                    baseY: manualOrbit?.rotY ?? active.transform.rotateY,
                    baseX: manualOrbit?.rotX ?? active.transform.rotateX
                  };
                  setOrbiting(true);
                }}
                onPointerMove={(e) => {
                  if (!orbitRef.current.active) return;
                  const dx = e.clientX - orbitRef.current.startX;
                  const dy = e.clientY - orbitRef.current.startY;
                  const rotY = Math.max(-34, Math.min(34, orbitRef.current.baseY + dx * 0.24));
                  const rotX = Math.max(-18, Math.min(18, orbitRef.current.baseX - dy * 0.16));
                  setManualOrbit({ rotY, rotX });
                }}
                onPointerUp={() => {
                  orbitRef.current.active = false;
                  setOrbiting(false);
                }}
                onPointerCancel={() => {
                  orbitRef.current.active = false;
                  setOrbiting(false);
                }}
              >
                <div className="stage-bg-type" aria-hidden="true">
                  <span>HEAVY WEIGHT</span>
                  <span>DRY WAXED</span>
                </div>
                <div className="stage-garment-rig" id="stage-garment-rig" style={{ transform: rigTransform }}>
                  <img
                    src="assets/garment-shell.png"
                    alt="Cobalt Waxed Field Shell rotating across three construction angles"
                    width={720}
                    height={909}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                {!motionPaused && !reduced && (
                  <span className="stage-orbit-hint mono-code" aria-hidden="true">
                    Drag jacket to tilt 3D angle
                  </span>
                )}
              </div>

              <div className="stage-story-panel">
                <div className="stage-step-tabs" role="tablist" aria-label="Garment construction angles">
                  {angles.map((a) => (
                    <button
                      key={a.index}
                      type="button"
                      className="stage-tab-btn"
                      role="tab"
                      aria-selected={activeIndex === a.index}
                      onClick={() => {
                        setActiveIndex(a.index);
                        setScrollProgress(null);
                        setManualOrbit(null);
                      }}
                    >
                      {a.code === '01 / WEAVE'
                        ? '01 / Weave'
                        : a.code === '02 / HARDWARE'
                          ? '02 / Hardware'
                          : '03 / Silhouette'}
                    </button>
                  ))}
                </div>

                <div className="stage-progress-track" aria-hidden="true">
                  <div className="stage-progress-fill" style={{ width: `${pct}%` }} />
                </div>

                <div key={active.code} className="anim-content-shift" aria-live="polite">
                  <p className="mono-code">{active.code}</p>
                  <h3 className="stage-angle-heading">{active.title}</h3>
                  <p className="stage-angle-body">{active.body}</p>
                </div>

                <p className="mono-code stage-angle-spec">{active.spec}</p>

                <div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={(e) => onInspectShell(e.currentTarget)}
                  >
                    Inspect LOT-014 sizing
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
