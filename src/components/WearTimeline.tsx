import { useEffect, useState, type CSSProperties } from 'react';
import type { TimelineStep } from '../types';
import { LazyImage } from './LazyImage';

interface WearTimelineProps {
  steps: TimelineStep[];
  motionPaused: boolean;
}

export function WearTimeline({ steps, motionPaused }: WearTimelineProps) {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const current = steps[index] ?? steps[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Preload adjacent wear step only once user begins scrubbing so initial #home load stays minimal
  useEffect(() => {
    if (index === 0) return;
    const nextStep = steps[index + 1];
    if (!nextStep) return;
    const pre = new Image();
    pre.decoding = 'async';
    pre.src = nextStep.image;
  }, [index, steps]);

  return (
    <section id="timeline" className="section-timeline" data-od-id="wear-timeline" aria-labelledby="timeline-heading">
      <div className="container">
        <h2 id="timeline-heading" className="section-title-display timeline-heading">
          Better Over Time
        </h2>

        <div className="timeline-stage" aria-live="polite">
          <div className="timeline-day-readout" id="timeline-label">
            {current.label}
          </div>

          <div className="timeline-polaroid-stack">
            <div className="polaroid-back" aria-hidden="true" />
            <div
              key={current.id}
              className="polaroid-front anim-polaroid-swap"
              style={
                {
                  '--swap-tilt': motionPaused || reduced ? '0deg' : `${current.tilt}deg`,
                  transform: motionPaused || reduced ? 'none' : `rotate(${current.tilt}deg)`
                } as CSSProperties
              }
            >
              <LazyImage src={current.image} alt={current.alt} width={640} height={640} />
            </div>
          </div>

          <div key={`copy-${current.id}`} className="timeline-copy anim-content-shift">
            <h3 id="timeline-step-headline">{current.headline}</h3>
            <p>{current.body}</p>
          </div>
        </div>

        <div className="timeline-scrubber-box">
          <label className="field-label" htmlFor="wear-range">
            Slide through five years of garment wear
          </label>
          <input
            id="wear-range"
            className="timeline-range"
            type="range"
            min={0}
            max={steps.length - 1}
            step={1}
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
          />
          <div className="timeline-ticks" role="group" aria-label="Wear milestones">
            {steps.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                className="tick-btn"
                aria-pressed={idx === index}
                onClick={() => setIndex(idx)}
              >
                {t.shortTick}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
