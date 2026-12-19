import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets';
import type { StageAngle } from '../types';
import { LazyImage } from './LazyImage';

interface CraftStageProps {
  angles: StageAngle[];
  motionPaused: boolean;
  onToggleMotion: () => void;
  onInspectShell: (triggerEl: HTMLElement | null, sourceImgEl: HTMLImageElement | null) => void;
}

const VIEW_LABELS = [
  'FRONT FLAT-LAY · 0°',
  'OPEN PLACKET · HARDWARE',
  'REAR ACTION-BACK · 180°'
];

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
  const [stageNear, setStageNear] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const topTypeRef = useRef<HTMLSpanElement>(null);
  const bottomTypeRef = useRef<HTMLSpanElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const frontImgRef = useRef<HTMLImageElement>(null);
  const openImgRef = useRef<HTMLImageElement>(null);
  const backImgRef = useRef<HTMLImageElement>(null);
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
    const toOpen = smoothstep(0.18, 0.42, p);
    const turnToBack = smoothstep(0.58, 0.86, p);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${Math.max(0.06, p).toFixed(4)})`;
    }

    const frontEl = frontImgRef.current;
    const openEl = openImgRef.current;
    const backEl = backImgRef.current;

    if (isStatic) {
      const idx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (topTypeRef.current) topTypeRef.current.style.transform = 'translate3d(0, 0, 0)';
      if (bottomTypeRef.current) bottomTypeRef.current.style.transform = 'translate3d(0, 0, 0)';
      if (rigRef.current) {
        rigRef.current.style.transform = 'none';
        rigRef.current.style.filter = 'drop-shadow(0 28px 34px rgba(2, 6, 18, 0.58))';
      }
      if (frontEl) {
        frontEl.style.opacity = idx === 0 ? '1' : '0';
        frontEl.style.transform = 'none';
      }
      if (openEl) {
        openEl.style.opacity = idx === 1 ? '1' : '0';
        openEl.style.transform = 'none';
      }
      if (backEl) {
        backEl.style.opacity = idx === 2 ? '1' : '0';
        backEl.style.transform = 'none';
      }
      if (loupeRef.current) {
        loupeRef.current.style.opacity = idx === 1 ? '1' : '0';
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

    // Beat 1 (Front) -> Beat 2 (Open Placket Hardware zoom) -> Beat 3 (3D 180deg flip to Rear Action-Back)
    const baseScale = lerp(lerp(0.96, 1.13, toOpen), 1.02, turnToBack);
    const tx = lerp(lerp(-2.5, 1.5, toOpen), -0.5, turnToBack);
    const ty = lerp(lerp(1.5, 3, toOpen), 0.5, turnToBack);
    const rotZ = lerp(lerp(-4.5, 1.5, toOpen), 2.8, turnToBack);
    const shadowX = lerp(-24, 24, p);
    const shadowY = lerp(30, 22, toOpen);

    // 3D Y-axis flip curve across Beat 2 -> Beat 3:
    // turnToBack 0 -> 0.5 turns open jacket 0deg -> 86deg; 0.5 -> 1.0 turns back jacket -86deg -> 0deg
    const frontPhaseRotY = lerp(-10, 4, toOpen);
    const openTurnOutRotY = lerp(4, 86, clamp01(turnToBack * 2));
    const backTurnInRotY = lerp(-86, 0, clamp01((turnToBack - 0.5) * 2));

    // Clean opacities so front dissolves smoothly into open placket, then flips edge-on into rear view
    const frontOpacity = 1 - smoothstep(0.22, 0.4, p);
    const openIn = smoothstep(0.2, 0.38, p);
    const openOut = 1 - smoothstep(0.45, 0.54, turnToBack);
    const openOpacity = Math.max(0, Math.min(1, openIn * openOut));
    const backOpacity = smoothstep(0.47, 0.56, turnToBack);

    if (rigRef.current) {
      rigRef.current.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) rotateZ(${rotZ.toFixed(2)}deg) scale(${baseScale.toFixed(3)})`;
      rigRef.current.style.filter = `drop-shadow(${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 34px rgba(2, 6, 18, 0.65))`;
    }

    if (frontEl) {
      const fScale = lerp(1, 1.03, toOpen);
      frontEl.style.opacity = frontOpacity.toFixed(3);
      frontEl.style.transform = `perspective(1200px) rotateY(${frontPhaseRotY.toFixed(1)}deg) scale(${fScale.toFixed(3)})`;
    }

    if (openEl) {
      const oRotY = turnToBack > 0.001 ? openTurnOutRotY : lerp(-12, 4, toOpen);
      openEl.style.opacity = openOpacity.toFixed(3);
      openEl.style.transform = `perspective(1200px) rotateY(${oRotY.toFixed(1)}deg)`;
    }

    if (backEl) {
      const bScale = lerp(0.95, 1.02, clamp01((turnToBack - 0.5) * 2));
      backEl.style.opacity = backOpacity.toFixed(3);
      backEl.style.transform = `perspective(1200px) rotateY(${backTurnInRotY.toFixed(1)}deg) scale(${bScale.toFixed(3)})`;
    }

    // Macro fabric detail loupe glides smoothly during Hardware beat
    const loupeIn = smoothstep(0.24, 0.42, p);
    const loupeOut = 1 - smoothstep(0.58, 0.72, p);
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

  // Lazy-prefetch & decode the open-placket and rear jacket cutouts only once user scrolls near #craft
  useEffect(() => {
    const track = trackRef.current;
    if (!track || stageNear || !('IntersectionObserver' in window)) {
      if (!('IntersectionObserver' in window)) setStageNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStageNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '420px 0px' }
    );
    io.observe(track);
    return () => io.disconnect();
  }, [stageNear]);

  const jumpToBeat = (idx: number) => {
    const targets = [0.06, 0.5, 0.94];
    animRef.current.manualLock = true;
    animRef.current.velocity = 0;
    animRef.current.target = targets[idx] ?? 0;
    setActiveIndex(idx);
    wakeLoop();
  };

  const getActiveImgEl = (): HTMLImageElement | null => {
    if (activeIndex === 1) return openImgRef.current;
    if (activeIndex === 2) return backImgRef.current;
    return frontImgRef.current;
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
                aria-label="Interactive garment construction preview. Drag horizontally to rotate between front, open placket, and rear action-back views, or click to inspect."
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
                    onInspectShell(e.currentTarget, getActiveImgEl());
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
                    ref={frontImgRef}
                    className="craft-angle-img craft-angle-front"
                    src={ASSETS.garmentShell}
                    alt="Cobalt Waxed Field Shell front closed flat-lay view"
                    width={720}
                    height={909}
                    loading={stageNear ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                  />
                  <img
                    ref={openImgRef}
                    className="craft-angle-img craft-angle-overlay"
                    src={ASSETS.garmentShellOpen}
                    alt="Cobalt Waxed Field Shell unzipped placket showing blackened storm snaps and navy interior seam binding"
                    width={885}
                    height={990}
                    loading={stageNear ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                  />
                  <img
                    ref={backImgRef}
                    className="craft-angle-img craft-angle-overlay"
                    src={ASSETS.garmentShellBack}
                    alt="Cobalt Waxed Field Shell rear view showing gusseted action-back shoulders and felled center seam"
                    width={879}
                    height={1003}
                    loading={stageNear ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable={false}
                  />
                </div>

                <div ref={loupeRef} className="craft-macro-loupe" aria-hidden="true">
                  <LazyImage src={ASSETS.swatchWaxed} alt="" width={112} height={112} eager={stageNear} />
                  <span className="mono-code">15 MM OXIDE SNAP</span>
                </div>

                <div className="craft-view-telemetry mono-code" aria-live="polite">
                  <span className="craft-view-dot" aria-hidden="true" />
                  <span>{VIEW_LABELS[activeIndex]}</span>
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
                            {a.index === 0 ? 'Weave · Front' : a.index === 1 ? 'Hardware · Open' : 'Silhouette · Back'}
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
                    onClick={(e) => onInspectShell(e.currentTarget, getActiveImgEl())}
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
