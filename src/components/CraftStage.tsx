import { useEffect, useRef, useState } from 'react';
import type { StageAngle } from '../types';

interface CraftStageProps {
  angles: StageAngle[];
  motionPaused: boolean;
  onToggleMotion: () => void;
  onInspectShell: (triggerEl: HTMLElement | null, sourceImgEl: HTMLImageElement | null) => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function CraftStage({ angles, motionPaused, onToggleMotion, onInspectShell }: CraftStageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const topTypeRef = useRef<HTMLSpanElement>(null);
  const bottomTypeRef = useRef<HTMLSpanElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const animRef = useRef({
    target: 0,
    current: 0,
    velocity: 0,
    manualLock: false,
    dragging: false,
    startX: 0,
    lastX: 0,
    travel: 0,
    startTarget: 0,
    rafId: 0
  });

  const applyVisualFrame = (p: number, isStatic: boolean) => {
    const toHardware = smoothstep(0.16, 0.5, p);
    const toSilhouette = smoothstep(0.56, 0.9, p);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${Math.max(0.06, p).toFixed(4)})`;
    }

    if (isStatic) {
      if (topTypeRef.current) topTypeRef.current.style.transform = 'translate3d(0, 0, 0)';
      if (bottomTypeRef.current) bottomTypeRef.current.style.transform = 'translate3d(0, 0, 0)';
      if (rigRef.current) {
        rigRef.current.style.transform = 'none';
        rigRef.current.style.filter = 'drop-shadow(0 28px 34px rgba(2, 6, 18, 0.58))';
      }
      if (loupeRef.current) {
        const showLoupe = p >= 0.34 && p < 0.68;
        loupeRef.current.style.opacity = showLoupe ? '1' : '0';
        loupeRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    // Opposite-direction kinetic background typography
    const topX = lerp(-12, 10, p);
    const botX = lerp(10, -14, p);
    if (topTypeRef.current) {
      topTypeRef.current.style.transform = `translate3d(${topX.toFixed(2)}%, 0, 0)`;
    }
    if (bottomTypeRef.current) {
      bottomTypeRef.current.style.transform = `translate3d(${botX.toFixed(2)}%, 0, 0)`;
    }

    // Continuous smooth arc: angled entry -> 1.18x hardware inspect -> crisp silhouette pullback
    const scale = lerp(lerp(0.95, 1.18, toHardware), 1.02, toSilhouette);
    const tx = lerp(lerp(-3, 2, toHardware), -1, toSilhouette);
    const ty = lerp(lerp(2, 4, toHardware), 1, toSilhouette);
    const rotZ = lerp(lerp(-6.5, 2.2, toHardware), 5.2, toSilhouette);
    const rotY = lerp(lerp(-13, 3.5, toHardware), 13, toSilhouette);
    const shadowX = lerp(-24, 24, p);
    const shadowY = lerp(32, 22, toHardware);

    if (rigRef.current) {
      rigRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) perspective(1100px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      rigRef.current.style.filter = `drop-shadow(${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 36px rgba(2, 6, 18, 0.65))`;
    }

    // Macro fabric detail loupe glides smoothly during Hardware beat
    const loupeIn = smoothstep(0.24, 0.44, p);
    const loupeOut = 1 - smoothstep(0.62, 0.8, p);
    const loupeAlpha = Math.max(0, Math.min(1, loupeIn * loupeOut));
    const loupeY = lerp(20, 0, loupeIn) + lerp(0, -14, 1 - loupeOut);
    if (loupeRef.current) {
      loupeRef.current.style.opacity = loupeAlpha.toFixed(3);
      loupeRef.current.style.transform = `translate3d(0, ${loupeY.toFixed(1)}px, 0) scale(${lerp(0.93, 1, loupeAlpha).toFixed(3)})`;
    }
  };

  const wakeLoop = () => {
    const a = animRef.current;
    if (a.rafId) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isStatic = reduced || motionPaused;

    const tick = () => {
      a.rafId = 0;
      if (!a.dragging && Math.abs(a.velocity) > 0.0002) {
        a.target = clamp01(a.target + a.velocity);
        a.velocity *= 0.88;
      }

      const diff = a.target - a.current;
      if (isStatic || (Math.abs(diff) < 0.0004 && Math.abs(a.velocity) <= 0.0002)) {
        a.current = a.target;
        a.velocity = 0;
      } else {
        // Silky cinema damping for fluid scroll & drag follow-through
        a.current += diff * 0.085;
      }

      applyVisualFrame(a.current, isStatic);

      const nextIdx = a.current < 0.34 ? 0 : a.current < 0.68 ? 1 : 2;
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));

      if (!isStatic && (Math.abs(a.target - a.current) >= 0.0004 || Math.abs(a.velocity) > 0.0002)) {
        a.rafId = requestAnimationFrame(tick);
      }
    };

    a.rafId = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const onScroll = () => {
      const track = trackRef.current;
      if (!track || window.innerWidth < 1024 || animRef.current.dragging) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        animRef.current.manualLock = false;
        animRef.current.velocity = 0;
        animRef.current.target = clamp01(-rect.top / scrollable);
        wakeLoop();
      } else if (rect.top > 0 && !animRef.current.manualLock) {
        animRef.current.target = 0;
        wakeLoop();
      } else if (rect.bottom < window.innerHeight && !animRef.current.manualLock) {
        animRef.current.target = 1;
        wakeLoop();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    wakeLoop();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (animRef.current.rafId) cancelAnimationFrame(animRef.current.rafId);
    };
  }, [motionPaused]);

  const jumpToBeat = (idx: number) => {
    const targets = [0.06, 0.5, 0.94];
    animRef.current.manualLock = true;
    animRef.current.velocity = 0;
    animRef.current.target = targets[idx] ?? 0;
    setActiveIndex(idx);
    wakeLoop();
  };

  const active = angles[activeIndex] ?? angles[0];

  return (
    <section
      id="craft"
      className="section-navy is-scroll-active"
      data-od-id="craft-stage"
      aria-labelledby="craft-heading"
    >
      <div ref={trackRef} className="stage-scroll-track" id="stage-scroll-track">
        <div className="stage-sticky-frame">
          <div className="craft-backdrop-type" aria-hidden="true">
            <span ref={topTypeRef}>HEAVY WEIGHT · 12 OZ</span>
            <span ref={bottomTypeRef}>COBALT DRY WAXED</span>
          </div>

          <div className="container craft-editorial-shell">
            <div className="craft-top-rail">
              <div className="craft-title-cluster">
                <span className="mono-code craft-kicker">LOT-014 · Construction Study</span>
                <h2 id="craft-heading" className="craft-compact-title">
                  A New Angle Of Wear
                </h2>
              </div>

              <button
                type="button"
                className="craft-motion-toggle"
                id="motion-toggle-btn"
                aria-pressed={motionPaused}
                onClick={onToggleMotion}
              >
                {motionPaused ? 'Motion: Paused' : 'Motion: Active'}
              </button>
            </div>

            <div className="craft-stage-grid">
              <div
                className="craft-garment-column"
                aria-label="Interactive garment construction preview. Drag horizontally to scrub angles or click jacket to inspect."
                onPointerDown={(e) => {
                  if (motionPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  animRef.current.dragging = true;
                  animRef.current.manualLock = true;
                  animRef.current.startX = e.clientX;
                  animRef.current.lastX = e.clientX;
                  animRef.current.travel = 0;
                  animRef.current.velocity = 0;
                  animRef.current.startTarget = animRef.current.current;
                }}
                onPointerMove={(e) => {
                  if (!animRef.current.dragging) return;
                  const stepDx = e.clientX - animRef.current.lastX;
                  animRef.current.lastX = e.clientX;
                  animRef.current.travel += Math.abs(stepDx);
                  const totalDx = e.clientX - animRef.current.startX;
                  animRef.current.target = clamp01(animRef.current.startTarget + totalDx / 380);
                  animRef.current.velocity = stepDx / 1100;
                  wakeLoop();
                }}
                onPointerUp={(e) => {
                  const wasClick = animRef.current.travel < 6;
                  animRef.current.dragging = false;
                  if (wasClick) {
                    onInspectShell(e.currentTarget, imgRef.current);
                  } else {
                    wakeLoop();
                  }
                }}
                onPointerCancel={() => {
                  animRef.current.dragging = false;
                }}
              >
                <div ref={rigRef} className="craft-garment-rig" id="stage-garment-rig">
                  <img
                    ref={imgRef}
                    src="assets/garment-shell.png"
                    alt="Cobalt Waxed Field Shell moving through three construction studies"
                    width={720}
                    height={909}
                    loading="lazy"
                    draggable={false}
                  />
                </div>

                <div ref={loupeRef} className="craft-macro-loupe" aria-hidden="true">
                  <img src="assets/swatch-waxed.jpg" alt="" width={112} height={112} loading="lazy" />
                  <span className="mono-code">15 MM OXIDE SNAP</span>
                </div>
              </div>

              <div className="craft-dossier-column">
                <div className="craft-chapter-rail">
                  <div className="craft-vertical-track" aria-hidden="true">
                    <div ref={progressBarRef} className="craft-vertical-fill" />
                  </div>

                  <div className="craft-chapter-list" role="tablist" aria-label="Garment construction angles">
                    {angles.map((a) => {
                      const isCurrent = activeIndex === a.index;
                      return (
                        <button
                          key={a.index}
                          type="button"
                          role="tab"
                          className={`craft-chapter-btn${isCurrent ? ' is-current' : ''}`}
                          aria-selected={isCurrent}
                          onClick={() => jumpToBeat(a.index)}
                        >
                          <span className="mono-code">0{a.index + 1}</span>
                          <span>
                            {a.index === 0 ? 'Weave' : a.index === 1 ? 'Hardware' : 'Silhouette'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div key={active.code} className="craft-copy-block anim-editorial-glide" aria-live="polite">
                  <p className="mono-code craft-active-code">{active.code}</p>
                  <h3 className="craft-angle-heading">{active.title}</h3>
                  <p className="craft-angle-body">{active.body}</p>
                  <p className="mono-code craft-angle-spec">{active.spec}</p>
                </div>

                <div className="craft-cta-wrap">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={(e) => onInspectShell(e.currentTarget, imgRef.current)}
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
