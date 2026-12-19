import { useEffect, useRef, useState } from 'react';
import type { Garment } from '../types';

interface SplitDetailModalProps {
  garment: Garment | null;
  sourceRect: DOMRect | null;
  motionPaused: boolean;
  onClose: () => void;
  onAddToCart: (garmentId: string, size: string) => void;
}

export function SplitDetailModal({
  garment,
  sourceRect,
  motionPaused,
  onClose,
  onAddToCart
}: SplitDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mainImgRef = useRef<HTMLImageElement>(null);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [photoMode, setPhotoMode] = useState<'cutout' | 'macro'>('cutout');
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [closing, setClosing] = useState(false);
  const [swapTick, setSwapTick] = useState(0);

  const requestAnimatedClose = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || motionPaused || closing) {
      onClose();
      return;
    }
    setClosing(true);
    window.setTimeout(() => {
      setClosing(false);
      onClose();
    }, 200);
  };

  const formatMeasure = (raw: string): string => {
    if (unit === 'cm') return raw;
    return raw.replace(/(\d+(?:\.\d+)?)\s*cm/gi, (_, num: string) => {
      const inches = (parseFloat(num) / 2.54).toFixed(1);
      return `${inches} in`;
    });
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (garment) {
      setClosing(false);
      setSelectedSize(garment.sizes[1] ?? garment.sizes[0] ?? 'M');
      setPhotoMode('cutout');
      setZoomed(false);
      setSwapTick(0);

      if (!dialog.open) {
        dialog.showModal();
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const destImg = mainImgRef.current;

      if (sourceRect && destImg && !reduced && !motionPaused) {
        requestAnimationFrame(() => {
          const lastRect = destImg.getBoundingClientRect();
          if (lastRect.width > 0 && sourceRect.width > 0) {
            const dx = sourceRect.left + sourceRect.width / 2 - (lastRect.left + lastRect.width / 2);
            const dy = sourceRect.top + sourceRect.height / 2 - (lastRect.top + lastRect.height / 2);
            const scale = Math.max(0.35, Math.min(1.35, sourceRect.width / lastRect.width));

            destImg.style.transition = 'none';
            destImg.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
            destImg.getBoundingClientRect();
            requestAnimationFrame(() => {
              destImg.style.transition = 'transform 420ms cubic-bezier(0.2, 0, 0, 1)';
              destImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
            });
          }
        });
      }

      dialog.querySelector<HTMLButtonElement>('.detail-back-btn')?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [garment, sourceRect, motionPaused]);

  const showingMacro = photoMode === 'macro';

  return (
    <dialog
      ref={dialogRef}
      id="inspector-dialog"
      className={`split-detail-dialog${closing ? ' is-closing' : ''}`}
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        requestAnimatedClose();
      }}
    >
      {garment && (
        <div className="split-detail-layout">
          <div className="split-detail-media">
            <button type="button" className="detail-back-btn" onClick={requestAnimatedClose}>
              back
            </button>

            <div className="detail-thumb-rail" role="group" aria-label="Switch garment photo view">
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
                <img src={garment.image} alt="" width={48} height={48} />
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
                <img src={garment.detailCrop} alt="" width={48} height={48} />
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
              className="detail-zoom-btn"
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

          <div className="split-detail-panel">
            <div>
              <h2 id="detail-title" className="detail-title-stack">
                {garment.titleLines[0]}
                <br />
                {garment.titleLines[1]}
                <span className="detail-batch-cobalt">{garment.batchLabel}</span>
              </h2>
            </div>

            <p className="detail-story-line">&ldquo;{garment.storyLine}&rdquo;</p>

            <dl className="detail-spec-grid">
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

            <div>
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

            <div className="detail-accordions">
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

            <div className="detail-cta-row">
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
      )}
    </dialog>
  );
}
