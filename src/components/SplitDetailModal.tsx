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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (garment) {
      setSelectedSize(garment.sizes[1] ?? garment.sizes[0] ?? 'M');
      setPhotoMode('cutout');
      setZoomed(false);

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
      className="split-detail-dialog"
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {garment && (
        <div className="split-detail-layout">
          <div className="split-detail-media">
            <button type="button" className="detail-back-btn" onClick={onClose}>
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
                  setPhotoMode('macro');
                  setZoomed(false);
                }}
              >
                <img src={garment.detailCrop} alt="" width={48} height={48} />
              </button>
            </div>

            <div className={`detail-stage-frame${zoomed ? ' is-zoomed' : ''}`}>
              <img
                ref={mainImgRef}
                id="detail-main-img"
                src={showingMacro ? garment.detailCrop : garment.image}
                alt={showingMacro ? `Macro fabric weave of ${garment.name}` : garment.name}
                width={showingMacro ? 512 : garment.width}
                height={showingMacro ? 512 : garment.height}
                style={zoomed ? { transform: 'scale(1.75)' } : undefined}
              />
            </div>

            <button
              type="button"
              className="detail-zoom-btn"
              id="detail-zoom-btn"
              aria-pressed={zoomed}
              aria-label="Toggle 1.75x fabric zoom"
              onClick={() => setZoomed((prev) => !prev)}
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
                            <td>{m.chest}</td>
                            <td>{m.length}</td>
                            <td>{m.shoulder}</td>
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
