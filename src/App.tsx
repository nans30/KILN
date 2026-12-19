import { useEffect, useRef, useState } from 'react';
import { GARMENTS, INSPECTION_LOG, MATERIALS, STAGE_ANGLES, TIMELINE_STEPS } from './data';
import type { CartEntry, ReservationConfirmation } from './types';
import { Header } from './components/Header';
import { StudioFloor } from './components/StudioFloor';
import { DropsCatalog } from './components/DropsCatalog';
import { CraftStage } from './components/CraftStage';
import { MaterialsInspector } from './components/MaterialsInspector';
import { WearTimeline } from './components/WearTimeline';
import { EditorialSections } from './components/EditorialSections';
import { SplitDetailModal } from './components/SplitDetailModal';
import { CartDrawer } from './components/CartDrawer';

const CART_STORAGE_KEY = 'kiln_archive_cart_v1';

function readCachedCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: CartEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const candidate = item as Partial<CartEntry>;
      if (typeof candidate.garmentId !== 'string' || typeof candidate.size !== 'string') continue;
      const garment = GARMENTS.find((g) => g.id === candidate.garmentId);
      if (!garment || !garment.sizes.includes(candidate.size)) continue;
      const qty = typeof candidate.qty === 'number' && Number.isFinite(candidate.qty)
        ? Math.max(1, Math.min(20, Math.floor(candidate.qty)))
        : 0;
      if (qty > 0) {
        valid.push({ garmentId: garment.id, size: candidate.size, qty });
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function App() {
  const [activeSection, setActiveSection] = useState('#home');
  const [motionPaused, setMotionPaused] = useState(false);

  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null);
  const [sourceImgEl, setSourceImgEl] = useState<HTMLImageElement | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cart, setCart] = useState<CartEntry[]>(() => readCachedCart());
  const [confirmation, setConfirmation] = useState<ReservationConfirmation | null>(null);
  const [toast, setToast] = useState('');
  const [scrollRatio, setScrollRatio] = useState(0);

  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private browsing errors cleanly
    }
  }, [cart]);

  useEffect(() => {
    const anyModalOpen = Boolean(inspectedId || cartOpen || mobileMenuOpen);
    document.documentElement.classList.toggle('is-modal-open', anyModalOpen);
    return () => {
      document.documentElement.classList.remove('is-modal-open');
    };
  }, [inspectedId, cartOpen, mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const scheduleToastDismiss = () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3400);
  };

  const pauseToastDismiss = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  const restoreFocus = () => {
    const el = lastTriggerRef.current;
    if (el && document.contains(el)) {
      window.setTimeout(() => el.focus(), 0);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    scheduleToastDismiss();
  };

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === '/') {
        e.preventDefault();
        const search = document.getElementById('drop-search');
        search?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        search?.focus();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setCartOpen(true);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollRatio(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateProgress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('motion-paused', motionPaused);
  }, [motionPaused]);

  useEffect(() => {
    const ids = ['#home', '#drops', '#craft', '#materials', '#timeline', '#about'];
    const sections = ids.map((id) => document.querySelector(id)).filter((el): el is Element => el !== null);
    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const addToCart = (garmentId: string, size?: string) => {
    const garment = GARMENTS.find((g) => g.id === garmentId);
    if (!garment) return;
    const chosenSize = size ?? garment.sizes[1] ?? garment.sizes[0];
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.garmentId === garmentId && item.size === chosenSize);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { garmentId, size: chosenSize, qty: 1 }];
    });
    setConfirmation(null);
    showToast(`Added ${garment.name} (${chosenSize}) to cart`);
  };

  const handleInspectGarment = (
    garmentId: string,
    triggerEl: HTMLElement | null,
    imgEl: HTMLImageElement | null
  ) => {
    lastTriggerRef.current = triggerEl;
    setSourceImgEl(imgEl);
    setSourceRect(imgEl ? imgEl.getBoundingClientRect() : null);
    setInspectedId(garmentId);
  };

  const inspectedGarment = inspectedId ? GARMENTS.find((g) => g.id === inspectedId) ?? null : null;
  const cartCount = cart.reduce((sum, entry) => sum + entry.qty, 0);

  return (
    <>
      <div className="scroll-progress-rail" aria-hidden="true">
        <div
          className="scroll-progress-bar"
          style={{
            transform: `scaleX(${scrollRatio.toFixed(4)})`,
            opacity: scrollRatio > 0.04 ? 1 : 0
          }}
        />
      </div>

      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Header
        activeSection={activeSection}
        cartCount={cartCount}
        toastMessage={toast}
        onPauseToast={pauseToastDismiss}
        onResumeToast={scheduleToastDismiss}
        onOpenCart={(trigger) => {
          lastTriggerRef.current = trigger;
          setCartOpen(true);
        }}
        mobileMenuOpen={mobileMenuOpen}
        onOpenMobileMenu={(trigger) => {
          lastTriggerRef.current = trigger;
          setMobileMenuOpen(true);
        }}
        onCloseMobileMenu={() => {
          setMobileMenuOpen(false);
          restoreFocus();
        }}
      />

      <main id="main-content">
        <StudioFloor
          garments={GARMENTS}
          activeInspectId={inspectedId}
          onInspectGarment={handleInspectGarment}
        />

        <DropsCatalog
          garments={GARMENTS}
          onQuickAdd={(id) => addToCart(id)}
          onInspectGarment={handleInspectGarment}
        />

        <CraftStage
          angles={STAGE_ANGLES}
          motionPaused={motionPaused}
          onToggleMotion={() => setMotionPaused((prev) => !prev)}
          onInspectShell={(trigger, img) => handleInspectGarment('lot-014-shell', trigger, img)}
        />

        <MaterialsInspector materials={MATERIALS} />

        <WearTimeline steps={TIMELINE_STEPS} motionPaused={motionPaused} />

        <EditorialSections checks={INSPECTION_LOG} />
      </main>

      <SplitDetailModal
        garment={inspectedGarment}
        sourceRect={sourceRect}
        sourceImgRef={sourceImgEl}
        motionPaused={motionPaused}
        onClose={() => {
          setInspectedId(null);
          setSourceImgEl(null);
          restoreFocus();
        }}
        onAddToCart={(garmentId, size) => {
          addToCart(garmentId, size);
          setInspectedId(null);
          setCartOpen(true);
        }}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        garments={GARMENTS}
        confirmation={confirmation}
        onClose={() => {
          setCartOpen(false);
          restoreFocus();
        }}
        onIncrement={(id, size) => {
          setCart((prev) =>
            prev.map((item) => (item.garmentId === id && item.size === size ? { ...item, qty: item.qty + 1 } : item))
          );
        }}
        onDecrement={(id, size) => {
          setCart((prev) =>
            prev.flatMap((item) => {
              if (item.garmentId !== id || item.size !== size) return [item];
              return item.qty > 1 ? [{ ...item, qty: item.qty - 1 }] : [];
            })
          );
        }}
        onRemove={(id, size) => {
          setCart((prev) => prev.filter((item) => !(item.garmentId === id && item.size === size)));
        }}
        onSubmitReservation={(email, city) => {
          setConfirmation({
            email,
            city,
            ref: `KILN-${Math.floor(1000 + Math.random() * 9000)}`
          });
          setCart([]);
        }}
      />
    </>
  );
}
