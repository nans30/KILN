import { useCallback, useEffect, useRef, useState } from 'react';

interface HeaderProps {
  activeSection: string;
  cartCount: number;
  toastMessage: string;
  onPauseToast: () => void;
  onResumeToast: () => void;
  onOpenCart: (trigger: HTMLElement | null) => void;
  mobileMenuOpen: boolean;
  onOpenMobileMenu: (trigger: HTMLElement | null) => void;
  onCloseMobileMenu: () => void;
}

const NAV_ITEMS = [
  { href: '#home', label: 'home', mobileLabel: 'Studio floor' },
  { href: '#drops', label: 'drops', mobileLabel: 'Archival lots' },
  { href: '#craft', label: 'craft', mobileLabel: 'Construction study' },
  { href: '#materials', label: 'materials', mobileLabel: "What's inside" },
  { href: '#timeline', label: 'patina', mobileLabel: 'Better over time' },
  { href: '#about', label: 'archive', mobileLabel: 'Why the archive' }
] as const;

export function Header({
  activeSection,
  cartCount,
  toastMessage,
  onPauseToast,
  onResumeToast,
  onOpenCart,
  mobileMenuOpen,
  onOpenMobileMenu,
  onCloseMobileMenu
}: HeaderProps) {
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const linksWrapRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const menuCloseTimerRef = useRef<number | null>(null);

  const [closingMenu, setClosingMenu] = useState(false);
  const [islandHovered, setIslandHovered] = useState(false);
  const [islandFocused, setIslandFocused] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pillStyle, setPillStyle] = useState({ x: 0, width: 0, ready: false });

  const isCompact = activeSection !== '#home' && !islandHovered && !islandFocused && !toastMessage;
  const activeItem = NAV_ITEMS.find((item) => item.href === activeSection) ?? NAV_ITEMS[0];

  const updatePillTo = useCallback((href: string) => {
    const container = linksWrapRef.current;
    const target = linkRefs.current[href];
    if (!container || !target) return;
    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    if (tRect.width === 0) return;
    setPillStyle({
      x: tRect.left - cRect.left,
      width: tRect.width,
      ready: true
    });
  }, []);

  useEffect(() => {
    const targetHref = hoveredHref ?? activeSection;
    const raf = requestAnimationFrame(() => updatePillTo(targetHref));
    return () => cancelAnimationFrame(raf);
  }, [hoveredHref, activeSection, isCompact, updatePillTo]);

  useEffect(() => {
    const targetHref = hoveredHref ?? activeSection;
    const onResize = () => updatePillTo(targetHref);
    window.addEventListener('resize', onResize);

    // Recalculate pill width/x after web fonts load or when island expands from compact
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && linksWrapRef.current) {
      ro = new ResizeObserver(() => updatePillTo(targetHref));
      ro.observe(linksWrapRef.current);
    }

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) updatePillTo(targetHref);
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [hoveredHref, activeSection, updatePillTo]);

  useEffect(() => {
    return () => {
      if (menuCloseTimerRef.current) window.clearTimeout(menuCloseTimerRef.current);
    };
  }, []);

  const requestCloseMenu = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || closingMenu) {
      onCloseMobileMenu();
      return;
    }
    setClosingMenu(true);
    if (menuCloseTimerRef.current) window.clearTimeout(menuCloseTimerRef.current);
    menuCloseTimerRef.current = window.setTimeout(() => {
      menuCloseTimerRef.current = null;
      setClosingMenu(false);
      onCloseMobileMenu();
    }, 170);
  };

  useEffect(() => {
    const dialog = menuDialogRef.current;
    if (!dialog) return;
    if (mobileMenuOpen && !dialog.open) {
      setClosingMenu(false);
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('.dialog-close-btn')?.focus();
    } else if (!mobileMenuOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="site-header" data-od-id="site-header">
        {/* Desktop Dynamic Island Navigation */}
        <div
          id="dynamic-island-nav"
          className={`dynamic-island${isCompact ? ' is-compact' : ''}${islandHovered ? ' is-expanded-hover' : ''}${
            toastMessage ? ' is-activity' : ''
          }`}
          onPointerEnter={() => {
            setIslandHovered(true);
            if (toastMessage) onPauseToast();
          }}
          onPointerLeave={() => {
            setIslandHovered(false);
            setHoveredHref(null);
            if (toastMessage) onResumeToast();
          }}
          onFocus={() => {
            setIslandFocused(true);
            if (toastMessage) onPauseToast();
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIslandFocused(false);
              setHoveredHref(null);
              if (toastMessage) onResumeToast();
            }
          }}
        >
          <a className="island-brand" href="#home" aria-label="KILN Archive home">
            <svg className="island-brand-mark" width="22" height="14" viewBox="0 0 88 32" fill="none" aria-hidden="true">
              <path d="M4 28L16 4H26L14 28H4Z" fill="currentColor" />
              <path d="M26 28L38 4H48L36 28H26Z" fill="currentColor" />
              <path d="M48 28L60 4H70L58 28H48Z" fill="currentColor" />
              <path d="M68 18L76 4H86L78 18H68Z" fill="currentColor" />
            </svg>
            <span className="island-brand-text">KILN</span>
          </a>

          {/* Compact Current Section Pill (visible only when scrolled & resting) */}
          <span className="island-compact-readout mono-code" aria-hidden={!isCompact}>
            {activeItem.label}
          </span>

          {/* Expandable Navigation Links with Liquid Sliding Hover Pill */}
          <nav className="island-nav-shell" aria-label="Primary navigation">
            <div ref={linksWrapRef} className="island-links-track">
              <span
                className={`island-hover-pill${pillStyle.ready ? ' is-ready' : ''}${
                  hoveredHref ? ' is-hovering' : ''
                }`}
                aria-hidden="true"
                style={{
                  transform: `translate3d(${pillStyle.x.toFixed(1)}px, 0, 0)`,
                  width: `${pillStyle.width.toFixed(1)}px`
                }}
              />
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.href;
                const isHovered = hoveredHref === item.href;
                return (
                  <a
                    key={item.href}
                    ref={(el) => {
                      linkRefs.current[item.href] = el;
                    }}
                    className={`island-link${isActive ? ' is-active' : ''}${isHovered ? ' is-hovered' : ''}`}
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    onPointerEnter={() => setHoveredHref(item.href)}
                    onFocus={() => setHoveredHref(item.href)}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </nav>

          {/* Integrated Live Activity Banner inside Dynamic Island (WCAG 2.2.1 pauseable) */}
          <div
            id="live-toast"
            className="island-activity-banner"
            role="status"
            aria-live="polite"
            hidden={!toastMessage}
          >
            <span className="island-activity-dot" aria-hidden="true" />
            <span className="island-activity-text">{toastMessage}</span>
          </div>

          <button
            type="button"
            className="island-cart-btn"
            aria-label="Open shopping cart"
            onClick={(e) => onOpenCart(e.currentTarget)}
          >
            <span>cart</span>
            <span key={cartCount} className={`island-cart-count${cartCount > 0 ? ' is-bumped' : ''}`}>
              {cartCount}
            </span>
          </button>
        </div>

        {/* Mobile Compact Dynamic Island Capsule (< 1024px) */}
        <div className="mobile-island-bar">
          <a className="island-brand" href="#home" aria-label="KILN Archive home">
            <svg className="island-brand-mark" width="20" height="13" viewBox="0 0 88 32" fill="none" aria-hidden="true">
              <path d="M4 28L16 4H26L14 28H4Z" fill="currentColor" />
              <path d="M26 28L38 4H48L36 28H26Z" fill="currentColor" />
              <path d="M48 28L60 4H70L58 28H48Z" fill="currentColor" />
              <path d="M68 18L76 4H86L78 18H68Z" fill="currentColor" />
            </svg>
            <span className="island-brand-text">KILN</span>
          </a>

          <div className="mobile-island-actions">
            <button
              type="button"
              className="island-cart-btn"
              aria-label="Open shopping cart"
              onClick={(e) => onOpenCart(e.currentTarget)}
            >
              <span>Cart</span>
              <span key={cartCount} className={`island-cart-count${cartCount > 0 ? ' is-bumped' : ''}`}>
                {cartCount}
              </span>
            </button>
            <button
              type="button"
              className="island-menu-btn"
              id="open-mobile-menu-btn"
              aria-haspopup="dialog"
              aria-controls="mobile-menu-dialog"
              onClick={(e) => onOpenMobileMenu(e.currentTarget)}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menuDialogRef}
        id="mobile-menu-dialog"
        className={`kiln-dialog${closingMenu ? ' is-closing' : ''}`}
        aria-labelledby="mobile-menu-title"
        onCancel={(e) => {
          e.preventDefault();
          requestCloseMenu();
        }}
        onClick={(e) => {
          if (e.target === menuDialogRef.current) requestCloseMenu();
        }}
      >
        <div className="dialog-inner">
          <div className="dialog-head">
            <h2 id="mobile-menu-title">Navigate KILN</h2>
            <button
              type="button"
              className="dialog-close-btn"
              aria-label="Close navigation menu"
              onClick={requestCloseMenu}
            >
              Close
            </button>
          </div>
          <div className="dialog-body">
            <nav aria-label="Mobile navigation">
              <ul className="mobile-menu-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} onClick={requestCloseMenu}>
                      {item.mobileLabel}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </dialog>
    </>
  );
}
