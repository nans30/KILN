import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { CartEntry, Garment, ReservationConfirmation } from '../types';
import { LazyImage } from './LazyImage';

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  garments: Garment[];
  confirmation: ReservationConfirmation | null;
  onClose: () => void;
  onIncrement: (garmentId: string, size: string) => void;
  onDecrement: (garmentId: string, size: string) => void;
  onRemove: (garmentId: string, size: string) => void;
  onSubmitReservation: (email: string, city: string) => void;
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
}

export function CartDrawer({
  open,
  items,
  garments,
  confirmation,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onSubmitReservation
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [emailError, setEmailError] = useState('');
  const [cityError, setCityError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);

  const requestAnimatedClose = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || closing) {
      onClose();
      return;
    }
    setClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setClosing(false);
      onClose();
    }, 190);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setClosing(false);
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('.dialog-close-btn')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const subtotal = items.reduce((sum, entry) => {
    const g = garments.find((item) => item.id === entry.garmentId);
    return sum + (g ? g.price * entry.qty : 0);
  }, 0);

  const validateEmail = (val: string): boolean => {
    const trimmed = val.trim();
    if (!trimmed) {
      setEmailError('Enter an email address so we can hold your selected lot.');
      return false;
    }
    if (!isValidEmail(trimmed)) {
      setEmailError('Enter a valid email format such as name@domain.com.');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validateCity = (val: string): boolean => {
    if (val.trim().length < 2) {
      setCityError('Enter your destination city for shipping estimate.');
      return false;
    }
    setCityError('');
    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const okEmail = validateEmail(email);
    const okCity = validateCity(city);
    if (!okEmail) {
      emailRef.current?.focus();
      return;
    }
    if (!okCity) {
      cityRef.current?.focus();
      return;
    }
    setSubmitting(true);
    const emailVal = email.trim();
    const cityVal = city.trim();
    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setSubmitting(false);
      onSubmitReservation(emailVal, cityVal);
      setEmail('');
      setCity('');
    }, 300);
  };

  return (
    <dialog
      ref={dialogRef}
      id="bag-dialog"
      className={`kiln-dialog kiln-drawer${closing ? ' is-closing' : ''}`}
      aria-labelledby="bag-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        requestAnimatedClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) requestAnimatedClose();
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-head">
          <h2 id="bag-dialog-title">Archive Cart</h2>
          <button
            type="button"
            className="dialog-close-btn"
            aria-label="Close archive cart"
            onClick={requestAnimatedClose}
          >
            Close
          </button>
        </div>

        <div className="dialog-body">
          {confirmation ? (
            <>
              <div className="form-feedback form-feedback--ok" role="status">
                Reservation request logged for {confirmation.email} ({confirmation.city}). Prototype confirmation code:{' '}
                {confirmation.ref}.
              </div>
              <p style={{ marginTop: 16 }}>
                No payment was charged in this local storefront prototype. You can close this drawer or continue
                browsing the archive.
              </p>
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', marginTop: 12 }}
                onClick={requestAnimatedClose}
              >
                Return to archive
              </button>
            </>
          ) : items.length === 0 ? (
            <div className="catalog-status-panel" style={{ padding: '24px 12px' }}>
              <h3>Your archive cart is empty</h3>
              <p>Select any lot from the studio floor or catalog to inspect measurements and reserve your size.</p>
              <a className="btn-primary" href="#drops" onClick={requestAnimatedClose}>
                Browse current drop
              </a>
            </div>
          ) : (
            <>
              <ul className="bag-list">
                {items.map((entry) => {
                  const g = garments.find((item) => item.id === entry.garmentId);
                  if (!g) return null;
                  return (
                    <li key={`${g.id}-${entry.size}`} className="bag-item">
                      <LazyImage src={g.image} alt={g.name} width={g.width} height={g.height} />
                      <div>
                        <div className="drop-header-line">
                          <strong>{g.name}</strong>
                          <span className="mono-code">${g.price * entry.qty}</span>
                        </div>
                        <div className="mono-code">
                          {g.lot} · Size {entry.size}
                        </div>
                        <div className="bag-qty-row">
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Decrease quantity of ${g.name}`}
                            onClick={() => onDecrement(g.id, entry.size)}
                          >
                            −
                          </button>
                          <span className="mono-code" aria-label={`Quantity ${entry.qty}`}>
                            {entry.qty}
                          </span>
                          <button
                            type="button"
                            className="qty-btn"
                            aria-label={`Increase quantity of ${g.name}`}
                            onClick={() => onIncrement(g.id, entry.size)}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => onRemove(g.id, entry.size)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="bag-summary-box">
                <div className="bag-total-row">
                  <span>Subtotal</span>
                  <span>${subtotal}</span>
                </div>
                <p className="mono-code" style={{ margin: '6px 0 0', color: 'var(--ink-muted)' }}>
                  Prototype reservation request · No card collected
                </p>
              </div>

              <form id="reserve-form" className="reserve-form" noValidate onSubmit={handleSubmit}>
                <div className="field-group">
                  <label className="field-label" htmlFor="reserve-email">
                    Email for lot hold notice
                  </label>
                  <input
                    ref={emailRef}
                    id="reserve-email"
                    className="text-input"
                    name="email"
                    type="email"
                    value={email}
                    placeholder="email@example.com"
                    autoComplete="email"
                    required
                    aria-invalid={emailError ? 'true' : undefined}
                    aria-describedby="reserve-email-error"
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) validateEmail(e.target.value);
                    }}
                    onBlur={() => validateEmail(email)}
                  />
                  {emailError && (
                    <p id="reserve-email-error" className="field-error" role="alert">
                      {emailError}
                    </p>
                  )}
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="reserve-city">
                    Shipping city
                  </label>
                  <input
                    ref={cityRef}
                    id="reserve-city"
                    className="text-input"
                    name="city"
                    type="text"
                    value={city}
                    placeholder="Your city"
                    autoComplete="address-level2"
                    required
                    aria-invalid={cityError ? 'true' : undefined}
                    aria-describedby="reserve-city-error"
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (cityError) validateCity(e.target.value);
                    }}
                    onBlur={() => validateCity(city)}
                  />
                  {cityError && (
                    <p id="reserve-city-error" className="field-error" role="alert">
                      {cityError}
                    </p>
                  )}
                </div>

                <button type="submit" className="btn-primary" id="reserve-submit-btn" disabled={submitting}>
                  {submitting ? 'Recording reservation...' : `Reserve pieces ($${subtotal})`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
