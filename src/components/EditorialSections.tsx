import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ASSETS } from '../assets';
import type { InspectionCheck } from '../types';
import { LazyImage } from './LazyImage';

interface EditorialSectionsProps {
  checks: InspectionCheck[];
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
}

export function EditorialSections({ checks }: EditorialSectionsProps) {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  const validate = (val: string): boolean => {
    const trimmed = val.trim();
    if (!trimmed) {
      setErrorMsg('Enter your email address before joining the Batch 05 dispatch list.');
      setOkMsg('');
      return false;
    }
    if (!isValidEmail(trimmed)) {
      setErrorMsg('That email address looks incomplete. Use a format like name@domain.com.');
      setOkMsg('');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate(email)) {
      inputRef.current?.focus();
      return;
    }
    setSubmitting(true);
    const saved = email.trim();
    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setSubmitting(false);
      setOkMsg(`${saved} added to Batch 05 dispatch notifications (prototype confirmation).`);
      setEmail('');
    }, 280);
  };

  return (
    <>
      <section className="section-breather" data-od-id="manifesto-breather" aria-labelledby="breather-heading">
        <div className="breather-inner">
          <span className="mono-code">Built For Repetition</span>
          <h2 id="breather-heading" className="breather-statement">
            Archival.
            <br />
            Daily.
          </h2>
          <p className="breather-sub">
            Eight catalogued utilitarian pieces made in small batches so nothing sits unworn in a closet.
          </p>
          <div className="breather-thumbs" aria-hidden="true">
            <LazyImage src={ASSETS.garmentTee} alt="" width={84} height={70} />
            <LazyImage src={ASSETS.garmentDenim} alt="" width={84} height={86} />
            <LazyImage src={ASSETS.garmentShell} alt="" width={76} height={96} />
            <LazyImage src={ASSETS.garmentFlight} alt="" width={84} height={83} />
            <LazyImage src={ASSETS.garmentIceDenim} alt="" width={60} height={94} />
            <LazyImage src={ASSETS.garmentChore} alt="" width={84} height={74} />
          </div>
        </div>
      </section>

      <section id="about" className="section-blueprint" data-od-id="why-archive" aria-labelledby="about-heading">
        <div className="container">
          <span className="mono-code">Batch 04 Standard</span>
          <h2 id="about-heading" className="blueprint-heading">
            Why The Archive
          </h2>
          <div className="blueprint-pillars">
            <article className="blueprint-pillar">
              <h3>Honest fabric weight</h3>
              <p>
                Every garment lists its real fabric mass in ounces or grams per square meter, the mill town where it
                was woven, and how much it shrinks after a cold wash.
              </p>
            </article>
            <article className="blueprint-pillar">
              <h3>No seasonal markdowns</h3>
              <p>
                Each batch is cut from deadstock or small-run shuttle rolls. When a roll runs out, the lot closes
                cleanly rather than being recut in thinner cloth.
              </p>
            </article>
            <article className="blueprint-pillar">
              <h3>Repairable seams</h3>
              <p>
                Felled seams, solid snaps, and unbleached cotton pocket bags are chosen so any neighborhood tailor can
                patch or restitch them years later.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section-inspection" data-od-id="inspection-log" aria-labelledby="inspection-heading">
        <div className="container">
          <div className="inspection-header">
            <div>
              <span className="mono-code">Bench Verification</span>
              <h2 id="inspection-heading" className="section-title-display">
                The Patina Inside The Weave
              </h2>
            </div>
            <p>
              Four physical checks completed on every lot before numbering. No paid endorsements, only measurable
              construction details.
            </p>
          </div>

          <div className="inspection-grid">
            <div className="inspection-lead-tile">
              <span className="mono-code">KILN Quality Bench</span>
              <h3>Bench Checked.</h3>
              <p>Every garment is measured flat and logged by hand prior to dispatch.</p>
            </div>

            {checks.map((check) => (
              <article key={check.code} className="inspection-card">
                <LazyImage src={check.image} alt={check.alt} width={512} height={512} />
                <div>
                  <span className="mono-code">{check.code}</span>
                  <h3>{check.title}</h3>
                  <p>{check.note}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="footer-shell" data-od-id="site-footer">
        <footer className="site-footer">
          <div className="container">
            <div className="footer-top-grid">
              <div>
                <p className="footer-statement">
                  Catalogued heavy garments built to hold creases, repairs, and daily wear.
                </p>
                <p className="footer-meta">KILN Archive Prototype · Small-batch utilitarian apparel catalog.</p>
              </div>

              <nav aria-label="Footer navigation">
                <ul className="footer-links-list">
                  <li>
                    <a href="#home">Studio floor</a>
                  </li>
                  <li>
                    <a href="#drops">Archival lots</a>
                  </li>
                  <li>
                    <a href="#craft">Construction</a>
                  </li>
                  <li>
                    <a href="#materials">Materials</a>
                  </li>
                  <li>
                    <a href="#timeline">Wear timeline</a>
                  </li>
                  <li>
                    <a href="#about">Why the archive</a>
                  </li>
                </ul>
              </nav>

              <form id="dispatch-form" className="dispatch-form" noValidate onSubmit={handleSubmit}>
                <label htmlFor="dispatch-email">Batch 05 dispatch list (email notice only)</label>
                <div className="dispatch-row">
                  <input
                    ref={inputRef}
                    id="dispatch-email"
                    name="email"
                    type="email"
                    value={email}
                    placeholder="email@example.com"
                    autoComplete="email"
                    aria-invalid={errorMsg ? 'true' : undefined}
                    aria-describedby="dispatch-feedback"
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) validate(e.target.value);
                    }}
                    onBlur={() => {
                      if (email.trim().length > 0) validate(email);
                    }}
                  />
                  <button type="submit" className="dispatch-submit" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Join dispatch'}
                  </button>
                </div>
                {(errorMsg || okMsg) && (
                  <p
                    id="dispatch-feedback"
                    className={`form-feedback ${errorMsg ? 'form-feedback--error' : 'form-feedback--ok'}`}
                    role={errorMsg ? 'alert' : 'status'}
                  >
                    {errorMsg || okMsg}
                  </p>
                )}
              </form>
            </div>

            <p className="footer-wordmark" aria-hidden="true">
              KILN
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
