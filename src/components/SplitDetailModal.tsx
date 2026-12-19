import { useEffect, useRef, useState } from 'react';
import type { Garment } from '../types';

interface SplitDetailModalProps {
  garment: Garment | null;
  sourceRect: DOMRect | null;
  sourceImgRef: HTMLImageElement | null;
  motionPaused: boolean;
  onClose: () => void;
  onAddToCart: (garmentId: string, size: string) => void;
}

type DetailPhase = 'idle' | 'center' | 'headline' | 'split' | 'closing';

export function SplitDetailModal({
  garment,
  sourceRect,
  sourceImgRef,
  motionPaused,
  onClose,
  onAddToCart
}: SplitDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mainImgRef = useRef<HTMLImageElement>(null);
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelTitleRef = useRef<HTMLHeadingElement>(null);
  const timersRef = useRef<number[]>([]);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<'cutout' | 'macro'>('cutout');
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [phase, setPhase] = useState<DetailPhase>('idle');
  const [swapTick, setSwapTick] = useState(0);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  const formatMeasure = (raw: string): string => {
    if (unit === 'cm') return raw;
    return raw.replace(/(\d+(?:\.\d+)?)\s*cm/gi, (_, num: string) => {
      const inches = (parseFloat(num) / 2.54).toFixed(1);
      return `${inches} in`;
    });
  };

  const requestAnimatedClose = () => {
    clearTimers();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || motionPaused || phase === 'closing') {
      setPhase('idle');
      onClose();
      return;
    }

    setZoomed(false);
    setPhase('closing');

    const destImg = mainImgRef.current;
    const targetRect =
      sourceImgRef && document.contains(sourceImgRef)
        ? sourceImgRef.getBoundingClientRect()
        : sourceRect;

    if (destImg && targetRect && targetRect.width > 0 && photoMode === 'cutout') {
      const curRect = destImg.getBoundingClientRect();
      if (curRect.width > 0) {
        const dx = targetRect.left + targetRect.width / 2 - (curRect.left + curRect.width / 2);
        const dy = targetRect.top + targetRect.height / 2 - (curRect.top + curRect.height / 2);
        const scale = Math.max(0.32, Math.min(1.25, targetRect.width / curRect.width));

        destImg.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease';
        destImg.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
        destImg.style.opacity = '0.18';
      }
    }

    const closeId = window.setTimeout(() => {
      setPhase('idle');
      onClose();
    }, 390);
    timersRef.current.push(closeId);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    clearTimers();

    if (garment) {
      setSelectedSize(garment.sizes[1] ?? garment.sizes[0] ?? 'M');
      setPhotoMode('cutout');
      setZoomed(false);
      setZoomOrigin('50% 50%');
      setSwapTick(0);

      if (!dialog.open) {
        dialog.showModal();
      }

      // Warm macro fabric swatch in background once modal opens so view switch is instant
      const macroPreload = new Image();
      macroPreload.decoding = 'async';
      macroPreload.src = garment.detailCrop;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isDesktop = window.innerWidth >= 1024;
      const shouldChoreograph = isDesktop && !reduced && !motionPaused;
      const destImg = mainImgRef.current;
      const heroTitle = heroTitleRef.current;

      if (heroTitle) {
        heroTitle.style.transition = 'none';
        heroTitle.style.transform = 'translate3d(0, 0, 0) scale(1)';
        heroTitle.style.opacity = '';
      }

      if (!shouldChoreograph) {
        if (destImg) {
          destImg.style.transition = '';
          destImg.style.transform = '';
          destImg.style.opacity = '1';
        }
        setPhase('split');
        dialog.querySelector<HTMLButtonElement>('.detail-back-btn')?.focus();
        return;
      }

      setPhase('center');

      // ACT 1: Glide clicked garment smoothly from origin into dead center of viewport
      const raf1 = requestAnimationFrame(() => {
        if (!destImg) return;
        const finalRect = destImg.getBoundingClientRect();
        if (finalRect.width <= 0) return;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const centerDx = vw / 2 - (finalRect.left + finalRect.width / 2);
        const centerDy = vh / 2 - (finalRect.top + finalRect.height / 2);
        const centerScale = 0.78;

        if (sourceRect && sourceRect.width > 0) {
          const startDx = sourceRect.left + sourceRect.width / 2 - (finalRect.left + finalRect.width / 2);
          const startDy = sourceRect.top + sourceRect.height / 2 - (finalRect.top + finalRect.height / 2);
          const startScale = Math.max(0.32, Math.min(1.22, sourceRect.width / finalRect.width));

          destImg.style.transition = 'none';
          destImg.style.transform = `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`;
          destImg.style.opacity = '1';
          destImg.getBoundingClientRect();
        } else {
          destImg.style.transition = 'none';
          destImg.style.transform = `translate3d(${centerDx}px, ${centerDy + 32}px, 0) scale(0.68)`;
          destImg.style.opacity = '0';
          destImg.getBoundingClientRect();
        }

        requestAnimationFrame(() => {
          destImg.style.transition = 'transform 430ms cubic-bezier(0.19, 1, 0.22, 1), opacity 260ms ease';
          destImg.style.transform = `translate3d(${centerDx}px, ${centerDy}px, 0) scale(${centerScale})`;
          destImg.style.opacity = '1';
        });
      });

      // ACT 2: Mask-reveal monumental 3-line editorial title BEHIND the centered garment
      const tHeadline = window.setTimeout(() => {
        setPhase('headline');
      }, 110);
      timersRef.current.push(tHeadline);

      // ACT 3: Simultaneous split morph: garment sweeps left & scales up, white sheet slides in,
      // and the centered title FLIP-glides smoothly into the right-hand sheet heading
      const tSplit = window.setTimeout(() => {
        const heroEl = heroTitleRef.current;
        const panelEl = panelRef.current;
        const titleEl = panelTitleRef.current;

        if (heroEl && panelEl && titleEl) {
          const heroRect = heroEl.getBoundingClientRect();
          const panelRect = panelEl.getBoundingClientRect();
          const titleRect = titleEl.getBoundingClientRect();

          if (heroRect.height > 0 && titleRect.height > 0) {
            // Panel currently sits translated +100% off to the right; compute its resting X
            const panelRestingDeltaX = panelRect.left >= window.innerWidth - 4 ? panelRect.width : 0;
            const destCenterX = titleRect.left - panelRestingDeltaX + titleRect.width / 2;
            const destCenterY = titleRect.top + titleRect.height / 2;
            const heroCenterX = heroRect.left + heroRect.width / 2;
            const heroCenterY = heroRect.top + heroRect.height / 2;

            const dx = destCenterX - heroCenterX;
            const dy = destCenterY - heroCenterY;
            const scale = Math.max(0.32, Math.min(0.85, titleRect.height / heroRect.height));

            heroEl.style.transition =
              'transform 700ms cubic-bezier(0.19, 1, 0.22, 1), opacity 200ms ease 500ms';
            heroEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          }
        }

        if (destImg) {
          destImg.style.transition = 'transform 720ms cubic-bezier(0.19, 1, 0.22, 1)';
          destImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
        }

        setPhase('split');
        dialog.querySelector<HTMLButtonElement>('.detail-back-btn')?.focus();
      }, 690);
      timersRef.current.push(tSplit);

      // Release inline transform once FLIP split completes so 1.85x zoom operates cleanly
      const tSettle = window.setTimeout(() => {
        if (mainImgRef.current) {
          mainImgRef.current.style.transition = '';
          mainImgRef.current.style.transform = '';
        }
      }, 1440);
      timersRef.current.push(tSettle);

      return () => {
        cancelAnimationFrame(raf1);
        clearTimers();
      };
    } else if (dialog.open) {
      setPhase('idle');
      dialog.close();
    }
  }, [garment, sourceRect, sourceImgRef, motionPaused]);

  const showingMacro = photoMode === 'macro';

  return (
    <dialog
      ref={dialogRef}
      id="inspector-dialog"
      className={`split-detail-dialog${phase === 'closing' ? ' is-closing' : ''}`}
      data-phase={phase}
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        requestAnimatedClose();
      }}
    >
      {garment && (
        <>
          {/* Monumental 3-line editorial title that rises behind the centered garment,
              then FLIP-glides into the right-hand panel during split reveal */}
          <div className="detail-hero-backdrop" aria-hidden="true">
            <div ref={heroTitleRef} className="detail-hero-backdrop-title">
              <span className="detail-hero-line">
                <span className="detail-hero-line-inner detail-hero-line-1">{garment.titleLines[0]}</span>
              </span>
              <span className="detail-hero-line">
                <span className="detail-hero-line-inner detail-hero-line-2">{garment.titleLines[1]}</span>
              </span>
              <span className="detail-hero-line">
                <span className="detail-hero-line-inner detail-hero-line-3 detail-batch-cobalt">
                  {garment.batchLabel}
                </span>
              </span>
            </div>
          </div>

          <div className="split-detail-layout">
            <div className={`split-detail-media${zoomed ? ' is-zoom-active' : ''}`}>
              <button type="button" className="detail-back-btn detail-chrome-fade" onClick={requestAnimatedClose}>
                back
              </button>

              <div className="detail-thumb-rail detail-chrome-fade" role="group" aria-label="Switch garment photo view">
                <button
                  type="button"
                  className="detail-thumb-btn"
                  data-detail-view="cutout"
                  aria-pressed={!showingMacro}
                  aria-label="Full garment view"
                  onClick={() => {
                    if (photoMode !== 'cutout') setSwapTick((n) => n + 1);
                    setPhotoMode('cutout');
                    setZoomed(false);
                  }}
                >
                  <img src={garment.image} alt="" width={48} height={48} loading="lazy" decoding="async" />
                </button>
                <button
                  type="button"
                  className="detail-thumb-btn"
                  data-detail-view="macro"
                  aria-pressed={showingMacro}
                  aria-label="Macro fabric weave view"
                  onClick={() => {
                    if (photoMode !== 'macro') setSwapTick((n) => n + 1);
                    setPhotoMode('macro');
                    setZoomed(false);
                  }}
                >
                  <img src={garment.detailCrop} alt="" width={48} height={48} loading="lazy" decoding="async" />
                </button>
              </div>

              <div
                className={`detail-stage-frame${zoomed ? ' is-zoomed' : ''}`}
                onPointerMove={(e) => {
                  if (!zoomed) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
                  const py = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
                  setZoomOrigin(`${px.toFixed(1)}% ${py.toFixed(1)}%`);
                }}
                onPointerLeave={() => {
                  if (zoomed) setZoomOrigin('50% 50%');
                }}
              >
                <img
                  key={`${garment.id}-${photoMode}-${swapTick}`}
                  ref={mainImgRef}
                  id="detail-main-img"
                  className={swapTick > 0 ? 'is-swapping' : undefined}
                  src={showingMacro ? garment.detailCrop : garment.image}
                  alt={showingMacro ? `Macro fabric weave of ${garment.name}` : garment.name}
                  width={showingMacro ? 512 : garment.width}
                  height={showingMacro ? 512 : garment.height}
                  style={
                    zoomed
                      ? { transform: 'scale(1.85)', transformOrigin: zoomOrigin }
                      : { transformOrigin: '50% 50%' }
                  }
                />
              </div>

              <button
                type="button"
                className="detail-zoom-btn detail-chrome-fade"
                id="detail-zoom-btn"
                aria-pressed={zoomed}
                aria-label="Toggle 1.85x fabric zoom"
                onClick={() => {
                  setZoomOrigin('50% 50%');
                  setZoomed((prev) => !prev);
                }}
              >
                {zoomed ? '−' : '+'}
              </button>
            </div>

            <div ref={panelRef} className="split-detail-panel">
              <div className="detail-panel-title-wrap">
                <h2 ref={panelTitleRef} id="detail-title" className="detail-title-stack">
                  {garment.titleLines[0]}
                  <br />
                  {garment.titleLines[1]}
                  <span className="detail-batch-cobalt">{garment.batchLabel}</span>
                </h2>
              </div>

              <p className="detail-story-line detail-stagger detail-stagger-2">&ldquo;{garment.storyLine}&rdquo;</p>

              <dl className="detail-spec-grid detail-stagger detail-stagger-3">
                <div className="detail-spec-row">
                  <dt>Lot</dt>
                  <dd>{garment.lot}</dd>
                </div>
                <div className="detail-spec-row">
                  <dt>Batch</dt>
                  <dd>{garment.era}</dd>
                </div>
                <div className="detail-spec-row">
                  <dt>Origin</dt>
                  <dd>{garment.origin}</dd>
                </div>
                <div className="detail-spec-row">
                  <dt>Color</dt>
                  <dd>{garment.color}</dd>
                </div>
                <div className="detail-spec-row">
                  <dt>Material</dt>
                  <dd>{garment.fabric}</dd>
                </div>
                <div className="detail-spec-row">
                  <dt>Condition</dt>
                  <dd>{garment.condition}</dd>
                </div>
              </dl>

              <div className="detail-stagger detail-stagger-4">
                <p className="field-label" style={{ margin: '0 0 8px' }}>
                  Select size
                </p>
                <div className="size-selector" style={{ margin: 0 }} role="group" aria-label="Choose garment size">
                  {garment.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className="size-btn"
                      data-select-size={sz}
                      aria-pressed={selectedSize === sz}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="detail-accordions detail-stagger detail-stagger-4">
                <details className="detail-accordion">
                  <summary>CONDITION</summary>
                  <div className="detail-accordion-content">{garment.summary}</div>
                </details>
                <details className="detail-accordion">
                  <summary>MEASUREMENTS</summary>
                  <div className="detail-accordion-content">
                    <div className="unit-toggle-row">
                      <span className="mono-code">Flat garment spec</span>
                      <div className="unit-toggle-group" role="group" aria-label="Measurement unit">
                        <button
                          type="button"
                          className="unit-toggle-btn"
                          aria-pressed={unit === 'cm'}
                          onClick={() => setUnit('cm')}
                        >
                          cm
                        </button>
                        <button
                          type="button"
                          className="unit-toggle-btn"
                          aria-pressed={unit === 'in'}
                          onClick={() => setUnit('in')}
                        >
                          in
                        </button>
                      </div>
                    </div>
                    <div className="measurements-wrap" style={{ margin: 0 }}>
                      <table className="measurements-table">
                        <thead>
                          <tr>
                            <th scope="col">Size</th>
                            <th scope="col">Width / Waist</th>
                            <th scope="col">Length / Inseam</th>
                            <th scope="col">Shoulder / Hem</th>
                          </tr>
                        </thead>
                        <tbody>
                          {garment.measurements.map((m) => (
                            <tr key={m.size}>
                              <td>{m.size}</td>
                              <td>{formatMeasure(m.chest)}</td>
                              <td>{formatMeasure(m.length)}</td>
                              <td>{formatMeasure(m.shoulder)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </details>
                <details className="detail-accordion">
                  <summary>CARE PROTOCOL</summary>
                  <div className="detail-accordion-content">{garment.careNote}</div>
                </details>
              </div>

              <div className="detail-cta-row detail-stagger detail-stagger-5">
                <button
                  type="button"
                  className="detail-add-btn"
                  id="inspector-add-btn"
                  onClick={() => onAddToCart(garment.id, selectedSize)}
                >
                  Add size {selectedSize} to cart (${garment.price})
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
