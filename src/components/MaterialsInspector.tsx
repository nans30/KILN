import { useState } from 'react';
import type { MaterialDossier } from '../types';
import { LazyImage } from './LazyImage';

interface MaterialsInspectorProps {
  materials: MaterialDossier[];
}

export function MaterialsInspector({ materials }: MaterialsInspectorProps) {
  const [activeId, setActiveId] = useState(materials[0]?.id ?? '');
  const active = materials.find((m) => m.id === activeId) ?? materials[0];

  return (
    <section
      id="materials"
      className="section-materials"
      data-od-id="materials-inspector"
      aria-labelledby="materials-heading"
    >
      <div className="container">
        <div className="materials-header">
          <div>
            <span className="mono-code">Material Breakdown</span>
            <h2 id="materials-heading" className="section-title-display">
              What&apos;s Inside?
            </h2>
          </div>
          <p>Select any weave or hardware macro below to read mill origin, fabric weight, and long-term care notes.</p>
        </div>

        <div id="swatch-grid" className="swatch-grid" role="group" aria-label="Material macro swatches">
          {materials.map((mat) => {
            const isActive = mat.id === active.id;
            return (
              <button
                key={mat.id}
                type="button"
                className="swatch-card"
                aria-pressed={isActive}
                onClick={() => setActiveId(mat.id)}
              >
                <LazyImage src={mat.image} alt={mat.name} width={512} height={512} />
                <div className="swatch-card-footer">
                  <div>
                    <div className="swatch-card-title">{mat.name}</div>
                    <div className="mono-code">{mat.short}</div>
                  </div>
                  <span className="swatch-plus" aria-hidden="true">
                    {isActive ? '−' : '+'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {active && (
          <div key={active.id} id="material-dossier" className="material-dossier anim-content-shift" aria-live="polite">
            <div>
              <span className="mono-code">Material Dossier · {active.short}</span>
              <h3 className="drop-name">{active.name}</h3>
              <p className="drop-summary">{active.detail}</p>
            </div>
            <dl className="material-dossier-specs">
              <div className="spec-pair">
                <dt>Mill Origin</dt>
                <dd>{active.origin}</dd>
              </div>
              <div className="spec-pair">
                <dt>Weight / Alloy</dt>
                <dd>{active.weight}</dd>
              </div>
              <div className="spec-pair">
                <dt>Care Protocol</dt>
                <dd>{active.care}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
