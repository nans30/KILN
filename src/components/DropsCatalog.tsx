import { useEffect, useState } from 'react';
import type { FilterCategory, Garment } from '../types';
import { useReveal } from '../hooks/useReveal';

interface DropsCatalogProps {
  garments: Garment[];
  onQuickAdd: (garmentId: string) => void;
  onInspectGarment: (garmentId: string, triggerEl: HTMLElement | null, sourceImgEl: HTMLImageElement | null) => void;
}

const CATEGORIES: { value: FilterCategory; label: string }[] = [
  { value: 'All', label: 'All lots' },
  { value: 'Outerwear', label: 'Outerwear' },
  { value: 'Denim', label: 'Denim' },
  { value: 'Jersey', label: 'Jersey' }
];

export function DropsCatalog({ garments, onQuickAdd, onInspectGarment }: DropsCatalogProps) {
  const [category, setCategory] = useState<FilterCategory>('All');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isFiltering, setIsFiltering] = useState(false);
  const wordmarkReveal = useReveal<HTMLDivElement>();

  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery('');
      setIsFiltering(false);
      return;
    }
    setIsFiltering(true);
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
      setIsFiltering(false);
    }, 160);
    return () => window.clearTimeout(timer);
  }, [query]);

  const filtered = garments.filter((item) => {
    const matchCategory = category === 'All' || item.category === category;
    if (!matchCategory) return false;
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack =
      `${item.lot} ${item.name} ${item.category} ${item.fabric} ${item.origin} ${item.color} ${item.summary}`.toLowerCase();
    return haystack.includes(q);
  });

  const featuredItems = filtered.filter((g) => g.featured);
  const secondaryItems = filtered.filter((g) => !g.featured);

  const resetFilters = () => {
    setCategory('All');
    setQuery('');
    setDebouncedQuery('');
    setIsFiltering(false);
  };

  const emptyParts: string[] = [];
  if (category !== 'All') emptyParts.push(`category "${category}"`);
  if (debouncedQuery.trim()) emptyParts.push(`search "${debouncedQuery.trim()}"`);

  return (
    <>
      <div className="wordmark-bridge" data-od-id="wordmark-bridge">
        <div className="container">
          <div className="wordmark-bridge-meta mono-code">
            <span>Batch 03 &amp; 04 · Kurashiki &amp; Wakayama Mills</span>
            <span>Dry-Waxed Canvas · Raw Selvedge · Loopwheel Cotton</span>
            <span>{garments.length} Catalogued Lots Available</span>
          </div>
          <div
            ref={wordmarkReveal.ref}
            className={`reveal-clip${wordmarkReveal.visible ? ' is-visible' : ''}`}
          >
            <p className="wordmark-monument" aria-hidden="true">
              KILN
            </p>
          </div>
        </div>
      </div>

      <section id="drops" className="section-drops" data-od-id="drops-catalog" aria-labelledby="drops-heading">
        <div className="container">
          <div className="drops-toolbar">
            <div className="drops-toolbar-top">
              <div>
                <span className="mono-code">Current Drop · Batch 03 &amp; 04</span>
                <h2 id="drops-heading" className="section-title-display">
                  Archival Lots
                </h2>
              </div>
              <p id="catalog-count" className="mono-code" aria-live="polite">
                Showing {filtered.length} of {garments.length} lots
              </p>
            </div>

            <div className="drops-controls">
              <div className="filter-group" role="group" aria-label="Filter garments by category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    className="filter-btn"
                    data-category={cat.value}
                    aria-pressed={category === cat.value}
                    onClick={() => setCategory(cat.value)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="search-wrap">
                <label className="field-label" htmlFor="drop-search">
                  Search by lot, fabric, or origin
                </label>
                <input
                  id="drop-search"
                  className="search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. selvedge, waxed, LOT-014"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>

          {isFiltering ? (
            <div id="catalog-loading" className="catalog-status-panel" role="status">
              <h3>Filtering archive catalog</h3>
              <p>Checking matching lots across Batch 03 and 04.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div id="catalog-empty" className="catalog-status-panel">
              <h3>No archive lots match your filter</h3>
              <p id="catalog-empty-reason">
                No archive garments match {emptyParts.join(' and ')}. Clear filters to see all eight catalogued lots.
              </p>
              <button type="button" className="btn-primary" id="reset-filters-btn" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div id="featured-drops-container" className="featured-drops-stack">
                {featuredItems.map((item) => (
                  <article key={item.id} className="split-drop-card">
                    <div
                      className={`split-drop-visual ${
                        item.featuredTheme === 'cobalt' ? 'split-drop-visual--cobalt' : 'split-drop-visual--paper'
                      }`}
                    >
                      <div className="visual-top-row">
                        <span className="mono-code">
                          {item.lot} · {item.era}
                        </span>
                        <span className="spec-seal">{item.sealText}</span>
                      </div>
                      <img
                        className="split-drop-cutout"
                        src={item.image}
                        alt={item.name}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                      />
                      <div className="visual-top-row">
                        <span className="mono-code">{item.origin}</span>
                        <span className="mono-code">{item.category}</span>
                      </div>
                    </div>

                    <div className="split-drop-info">
                      <div>
                        <div className="drop-header-line">
                          <span className="mono-code">{item.fabric}</span>
                          <span className="drop-price">${item.price}</span>
                        </div>
                        <h3 className="drop-name">{item.name}</h3>
                        <p className="drop-summary">{item.summary}</p>
                      </div>
                      <div className="drop-detail-strip">
                        <img
                          src={item.detailCrop}
                          alt={`Macro fabric detail of ${item.name}`}
                          width={512}
                          height={512}
                          loading="lazy"
                        />
                        <p>{item.detailNote}</p>
                      </div>
                      <div className="drop-actions-row">
                        <button type="button" className="btn-primary" onClick={() => onQuickAdd(item.id)}>
                          Add to cart (${item.price})
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={(e) => {
                            const img = e.currentTarget.closest('article')?.querySelector<HTMLImageElement>('.split-drop-cutout') ?? null;
                            onInspectGarment(item.id, e.currentTarget, img);
                          }}
                        >
                          Inspect garment
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div id="secondary-drops-container" className="archive-grid">
                {secondaryItems.map((item) => (
                  <article key={item.id} className="archive-row-card">
                    <div className="archive-row-media">
                      <img
                        src={item.image}
                        alt={item.name}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                      />
                    </div>
                    <div className="archive-row-body">
                      <div className="drop-header-line">
                        <span className="mono-code">
                          {item.lot} · {item.category}
                        </span>
                        <span className="drop-price">${item.price}</span>
                      </div>
                      <h3>{item.name}</h3>
                      <p>{item.summary}</p>
                      <div className="drop-actions-row">
                        <button type="button" className="btn-primary" onClick={() => onQuickAdd(item.id)}>
                          Add to cart
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={(e) => {
                            const img = e.currentTarget.closest('article')?.querySelector<HTMLImageElement>('img') ?? null;
                            onInspectGarment(item.id, e.currentTarget, img);
                          }}
                        >
                          Inspect garment
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
