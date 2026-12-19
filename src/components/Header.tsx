import { useEffect, useRef, useState } from 'react';

interface HeaderProps {
  activeSection: string;
  cartCount: number;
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
  onOpenCart,
  mobileMenuOpen,
  onOpenMobileMenu,
  onCloseMobileMenu
}: HeaderProps) {
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const [closingMenu, setClosingMenu] = useState(false);

  const requestCloseMenu = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || closingMenu) {
      onCloseMobileMenu();
      return;
    }
    setClosingMenu(true);
    window.setTimeout(() => {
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
        <a className="header-brand-mini" href="#home" aria-label="KILN Archive home">
          <svg className="brand-mini-mark" width="22" height="14" viewBox="0 0 88 32" fill="none" aria-hidden="true">
            <path d="M4 28L16 4H26L14 28H4Z" fill="currentColor" />
            <path d="M26 28L38 4H48L36 28H26Z" fill="currentColor" />
            <path d="M48 28L60 4H70L58 28H48Z" fill="currentColor" />
            <path d="M68 18L76 4H86L78 18H68Z" fill="currentColor" />
          </svg>
          <span>KILN</span>
        </a>

        {/* Single glassmorphism surface on the page (R-10 dose cap = 1) */}
        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              className="nav-link"
              href={item.href}
              aria-current={activeSection === item.href ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className="nav-bag-btn"
            aria-label="Open shopping cart"
            onClick={(e) => onOpenCart(e.currentTarget)}
          >
            cart{' '}
            <span key={cartCount} className={`bag-count${cartCount > 0 ? ' is-bumped' : ''}`}>
              ({cartCount})
            </span>
          </button>
        </nav>

        <div className="mobile-nav-controls">
          <button
            type="button"
            className="mobile-bar-btn"
            aria-label="Open shopping cart"
            onClick={(e) => onOpenCart(e.currentTarget)}
          >
            Cart{' '}
            <span key={cartCount} className={`bag-count${cartCount > 0 ? ' is-bumped' : ''}`}>
              ({cartCount})
            </span>
          </button>
          <button
            type="button"
            className="mobile-bar-btn"
            id="open-mobile-menu-btn"
            aria-haspopup="dialog"
            aria-controls="mobile-menu-dialog"
            onClick={(e) => onOpenMobileMenu(e.currentTarget)}
          >
            Menu
          </button>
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
