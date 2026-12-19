import { GARMENTS, STAGE_ANGLES, MATERIALS, TIMELINE_STEPS, INSPECTION_LOG } from './data.js';

const state = {
  category: 'All',
  canvasFilter: 'All',
  query: '',
  activeStageStep: 0,
  motionPaused: false,
  activeMaterialId: MATERIALS[0].id,
  timelineIndex: 0,
  bag: [],
  inspectorGarmentId: null,
  inspectorSize: null,
  inspectorPhotoMode: 'cutout',
  inspectorZoomed: false,
  lastTriggerEl: null,
  reservationSubmitted: null
};

const canvasState = {
  x: 0,
  y: 0,
  targetX: 0,
  targetY: 0,
  vx: 0,
  vy: 0,
  dragging: false,
  pointerId: null,
  startClientX: 0,
  startClientY: 0,
  lastClientX: 0,
  lastClientY: 0,
  travel: 0,
  minX: -820,
  maxX: 820,
  minY: -860,
  maxY: 560,
  rafId: null
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let toastTimer = null;
let filterTimer = null;

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function showToast(message) {
  const toast = $('#live-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function formatPrice(amount) {
  return `$${amount}`;
}

/* =========================================================
   SECTION 1: INTERACTIVE 2D DRAGGABLE STUDIO FLOOR (inmysho.es)
   ========================================================= */
function renderStudioFloorGarments() {
  const layer = $('#studio-pieces-layer');
  const mobileGrid = $('#mobile-studio-grid');
  if (!layer || !mobileGrid) return;

  // Keep the first hero garment element already in HTML for R-40 LCP, append the remaining 7
  const existingIds = new Set($$('[data-canvas-garment]', layer).map((el) => el.getAttribute('data-canvas-garment')));

  for (const item of GARMENTS) {
    if (!existingIds.has(item.id)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'canvas-garment';
      btn.setAttribute('data-canvas-garment', item.id);
      btn.style.setProperty('--gx', `${item.canvas.x}px`);
      btn.style.setProperty('--gy', `${item.canvas.y}px`);
      btn.style.setProperty('--grot', `${item.canvas.rot}deg`);
      btn.style.setProperty('--gw', `${item.canvas.w}px`);
      btn.innerHTML = `
        <img src="${item.image}" alt="${item.name}" width="${item.width}" height="${item.height}" draggable="false">
        <span class="canvas-garment-label mono-code">${item.lot} · ${item.name}</span>
      `;
      layer.appendChild(btn);
    }
  }

  // Mobile / tablet tactile gallery grid
  mobileGrid.replaceChildren();
  for (const item of GARMENTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mobile-studio-card';
    btn.setAttribute('data-inspect-id', item.id);
    btn.setAttribute('data-garment-cat', item.category);
    btn.innerHTML = `
      <img src="${item.image}" alt="${item.name}" width="${item.width}" height="${item.height}" loading="lazy">
      <span>${item.lot} · ${item.name}</span>
    `;
    mobileGrid.appendChild(btn);
  }

  applyCanvasFilterVisuals();
}

function applyCanvasFilterVisuals() {
  const layer = $('#studio-pieces-layer');
  const mobileGrid = $('#mobile-studio-grid');
  const label = $('#canvas-filter-label');
  const cat = state.canvasFilter;

  if (label) {
    label.textContent = cat === 'All' ? 'filter' : `filter: ${cat.toLowerCase()}`;
  }

  for (const chip of $$('[data-canvas-filter]')) {
    chip.setAttribute('aria-pressed', String(chip.getAttribute('data-canvas-filter') === cat));
  }

  if (layer) {
    for (const btn of $$('[data-canvas-garment]', layer)) {
      const id = btn.getAttribute('data-canvas-garment');
      const g = GARMENTS.find((item) => item.id === id);
      const match = !g || cat === 'All' || g.category === cat;
      btn.classList.toggle('is-filtered-out', !match);
      btn.tabIndex = match ? 0 : -1;
    }
  }

  if (mobileGrid) {
    for (const card of $$('[data-garment-cat]', mobileGrid)) {
      const match = cat === 'All' || card.getAttribute('data-garment-cat') === cat;
      card.classList.toggle('is-filtered-out', !match);
    }
  }
}

function setWorldTransform() {
  const world = $('#studio-world');
  if (!world) return;
  if (window.innerWidth < 1024) {
    world.style.transform = '';
    return;
  }
  world.style.transform = `translate3d(${canvasState.x.toFixed(1)}px, ${canvasState.y.toFixed(1)}px, 0)`;
}

function tickCanvasLoop() {
  canvasState.rafId = null;
  if (window.innerWidth < 1024) return;

  if (!canvasState.dragging) {
    if (Math.abs(canvasState.vx) > 0.1 || Math.abs(canvasState.vy) > 0.1) {
      canvasState.targetX = clamp(canvasState.targetX + canvasState.vx, canvasState.minX, canvasState.maxX);
      canvasState.targetY = clamp(canvasState.targetY + canvasState.vy, canvasState.minY, canvasState.maxY);
      canvasState.vx *= 0.91;
      canvasState.vy *= 0.91;
    }
  }

  const ease = prefersReducedMotion.matches ? 1 : 0.14;
  canvasState.x += (canvasState.targetX - canvasState.x) * ease;
  canvasState.y += (canvasState.targetY - canvasState.y) * ease;
  setWorldTransform();

  const stillMoving =
    canvasState.dragging ||
    Math.abs(canvasState.targetX - canvasState.x) > 0.25 ||
    Math.abs(canvasState.targetY - canvasState.y) > 0.25 ||
    Math.abs(canvasState.vx) > 0.12 ||
    Math.abs(canvasState.vy) > 0.12;

  if (stillMoving) {
    canvasState.rafId = requestAnimationFrame(tickCanvasLoop);
  }
}

function wakeCanvasLoop() {
  if (!canvasState.rafId && window.innerWidth >= 1024) {
    canvasState.rafId = requestAnimationFrame(tickCanvasLoop);
  }
}

function panCanvasTo(worldX, worldY) {
  canvasState.vx = 0;
  canvasState.vy = 0;
  canvasState.targetX = clamp(-worldX, canvasState.minX, canvasState.maxX);
  canvasState.targetY = clamp(-worldY, canvasState.minY, canvasState.maxY);
  wakeCanvasLoop();
}

function initStudioCanvas() {
  const viewport = $('#studio-viewport');
  const layer = $('#studio-pieces-layer');
  const filterTrigger = $('#canvas-filter-trigger');
  const filterPopover = $('#canvas-filter-popover');
  const recenterBtn = $('#canvas-recenter-btn');

  renderStudioFloorGarments();
  if (!viewport || !layer) return;

  // Hover spotlight dimming (inmysho.es frame_05)
  layer.addEventListener('pointerover', (e) => {
    const piece = e.target instanceof Element ? e.target.closest('.canvas-garment') : null;
    if (!piece || piece.classList.contains('is-filtered-out')) return;
    layer.classList.add('has-piece-hover');
    for (const el of $$('.canvas-garment', layer)) {
      el.classList.toggle('is-hovered', el === piece);
    }
  });

  layer.addEventListener('pointerout', (e) => {
    const related = e.relatedTarget instanceof Element ? e.relatedTarget.closest('.canvas-garment') : null;
    if (!related) {
      layer.classList.remove('has-piece-hover');
      for (const el of $$('.canvas-garment', layer)) {
        el.classList.remove('is-hovered');
      }
    }
  });

  // Auto-pan to keyboard-focused garment (R-32)
  layer.addEventListener('focusin', (e) => {
    const piece = e.target instanceof Element ? e.target.closest('.canvas-garment') : null;
    if (!piece || window.innerWidth < 1024) return;
    const g = GARMENTS.find((item) => item.id === piece.getAttribute('data-canvas-garment'));
    if (g) panCanvasTo(g.canvas.x * 0.55, g.canvas.y * 0.65);
  });

  // Pointer drag panning with inertial glide
  viewport.addEventListener('pointerdown', (e) => {
    if (window.innerWidth < 1024) return;
    if (e.target instanceof Element && e.target.closest('.studio-hud-bottom')) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    canvasState.dragging = true;
    canvasState.pointerId = e.pointerId;
    canvasState.startClientX = e.clientX;
    canvasState.startClientY = e.clientY;
    canvasState.lastClientX = e.clientX;
    canvasState.lastClientY = e.clientY;
    canvasState.travel = 0;
    canvasState.vx = 0;
    canvasState.vy = 0;
    viewport.classList.add('is-dragging');
    wakeCanvasLoop();
  });

  window.addEventListener('pointermove', (e) => {
    if (!canvasState.dragging || e.pointerId !== canvasState.pointerId) return;
    const dx = e.clientX - canvasState.lastClientX;
    const dy = e.clientY - canvasState.lastClientY;
    canvasState.lastClientX = e.clientX;
    canvasState.lastClientY = e.clientY;
    canvasState.travel += Math.hypot(dx, dy);

    canvasState.targetX = clamp(canvasState.targetX + dx * 1.12, canvasState.minX, canvasState.maxX);
    canvasState.targetY = clamp(canvasState.targetY + dy * 1.12, canvasState.minY, canvasState.maxY);
    canvasState.vx = dx * 0.9;
    canvasState.vy = dy * 0.9;
    wakeCanvasLoop();
  });

  function endDrag(e) {
    if (!canvasState.dragging) return;
    if (e && e.pointerId !== undefined && e.pointerId !== canvasState.pointerId) return;
    canvasState.dragging = false;
    canvasState.pointerId = null;
    viewport.classList.remove('is-dragging');
    wakeCanvasLoop();
  }

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // Click garment on 2D floor (only when drag travel < 7px)
  layer.addEventListener('click', (e) => {
    const piece = e.target instanceof Element ? e.target.closest('.canvas-garment') : null;
    if (!piece || piece.classList.contains('is-filtered-out')) return;
    if (canvasState.travel >= 7) {
      canvasState.travel = 0;
      return;
    }
    const id = piece.getAttribute('data-canvas-garment');
    const sourceImg = piece.querySelector('img');
    openSplitDetailDialog(id, piece, sourceImg);
  });

  // Keyboard arrow-key panning on the studio floor (R-32)
  viewport.addEventListener('keydown', (e) => {
    if (window.innerWidth < 1024) return;
    const step = 140;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      canvasState.targetX = clamp(canvasState.targetX + step, canvasState.minX, canvasState.maxX);
      wakeCanvasLoop();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      canvasState.targetX = clamp(canvasState.targetX - step, canvasState.minX, canvasState.maxX);
      wakeCanvasLoop();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      canvasState.targetY = clamp(canvasState.targetY + step, canvasState.minY, canvasState.maxY);
      wakeCanvasLoop();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      canvasState.targetY = clamp(canvasState.targetY - step, canvasState.minY, canvasState.maxY);
      wakeCanvasLoop();
    }
  });

  // Cobalt bottom filter pill toggle
  if (filterTrigger && filterPopover) {
    filterTrigger.addEventListener('click', () => {
      const opening = filterPopover.hidden;
      filterPopover.hidden = !opening;
      filterTrigger.setAttribute('aria-expanded', String(opening));
    });
  }

  // Filter chips inside bottom popover
  for (const chip of $$('[data-canvas-filter]')) {
    chip.addEventListener('click', () => {
      const chosen = chip.getAttribute('data-canvas-filter') || 'All';
      state.canvasFilter = chosen;
      applyCanvasFilterVisuals();
      if (chosen === 'All') {
        panCanvasTo(0, 0);
      } else {
        const first = GARMENTS.find((g) => g.category === chosen);
        if (first) panCanvasTo(first.canvas.x * 0.55, first.canvas.y * 0.65);
      }
    });
  }

  if (recenterBtn) {
    recenterBtn.addEventListener('click', () => {
      state.canvasFilter = 'All';
      applyCanvasFilterVisuals();
      panCanvasTo(0, 0);
    });
  }

  window.addEventListener('resize', setWorldTransform);
}

/* =========================================================
   CATALOG RENDERING & FILTERING (R-27 full state coverage)
   ========================================================= */
function getFilteredGarments() {
  const q = state.query.trim().toLowerCase();
  return GARMENTS.filter((item) => {
    const matchCategory = state.category === 'All' || item.category === state.category;
    if (!matchCategory) return false;
    if (!q) return true;
    const haystack = `${item.lot} ${item.name} ${item.category} ${item.fabric} ${item.origin} ${item.color} ${item.summary}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderCatalog() {
  const featuredContainer = $('#featured-drops-container');
  const secondaryContainer = $('#secondary-drops-container');
  const emptyPanel = $('#catalog-empty');
  const emptyReason = $('#catalog-empty-reason');
  const countEl = $('#catalog-count');
  const loadingPanel = $('#catalog-loading');

  if (!featuredContainer || !secondaryContainer) return;

  loadingPanel.hidden = true;
  const items = getFilteredGarments();
  countEl.textContent = `Showing ${items.length} of ${GARMENTS.length} lots`;

  featuredContainer.replaceChildren();
  secondaryContainer.replaceChildren();

  if (items.length === 0) {
    emptyPanel.hidden = false;
    const parts = [];
    if (state.category !== 'All') parts.push(`category "${state.category}"`);
    if (state.query.trim()) parts.push(`search "${state.query.trim()}"`);
    emptyReason.textContent = `No archive garments match ${parts.join(' and ')}. Clear filters to see all eight catalogued lots.`;
    return;
  }

  emptyPanel.hidden = true;

  const featuredItems = items.filter((g) => g.featured);
  const secondaryItems = items.filter((g) => !g.featured);

  for (const item of featuredItems) {
    const article = document.createElement('article');
    article.className = 'split-drop-card';

    const visualThemeClass =
      item.featuredTheme === 'terracotta'
        ? 'split-drop-visual split-drop-visual--terracotta'
        : 'split-drop-visual split-drop-visual--paper';

    article.innerHTML = `
      <div class="${visualThemeClass}">
        <div class="visual-top-row">
          <span class="mono-code">${item.lot} · ${item.era}</span>
          <span class="spec-seal">${item.sealText}</span>
        </div>
        <img class="split-drop-cutout" src="${item.image}" alt="${item.name}" width="${item.width}" height="${item.height}" loading="lazy">
        <div class="visual-top-row">
          <span class="mono-code">${item.origin}</span>
          <span class="mono-code">${item.category}</span>
        </div>
      </div>
      <div class="split-drop-info">
        <div>
          <div class="drop-header-line">
            <span class="mono-code">${item.fabric}</span>
            <span class="drop-price">${formatPrice(item.price)}</span>
          </div>
          <h3 class="drop-name">${item.name}</h3>
          <p class="drop-summary">${item.summary}</p>
        </div>
        <div class="drop-detail-strip">
          <img src="${item.detailCrop}" alt="Macro fabric detail of ${item.name}" width="512" height="512" loading="lazy">
          <p>${item.detailNote}</p>
        </div>
        <div class="drop-actions-row">
          <button type="button" class="btn-primary" data-quick-add="${item.id}">Add to cart (${formatPrice(item.price)})</button>
          <button type="button" class="btn-secondary" data-inspect-id="${item.id}">Inspect garment</button>
        </div>
      </div>
    `;
    featuredContainer.appendChild(article);
  }

  for (const item of secondaryItems) {
    const article = document.createElement('article');
    article.className = 'archive-row-card';
    article.innerHTML = `
      <div class="archive-row-media">
        <img src="${item.image}" alt="${item.name}" width="${item.width}" height="${item.height}" loading="lazy">
      </div>
      <div class="archive-row-body">
        <div class="drop-header-line">
          <span class="mono-code">${item.lot} · ${item.category}</span>
          <span class="drop-price">${formatPrice(item.price)}</span>
        </div>
        <h3>${item.name}</h3>
        <p>${item.summary}</p>
        <div class="drop-actions-row">
          <button type="button" class="btn-primary" data-quick-add="${item.id}">Add to cart</button>
          <button type="button" class="btn-secondary" data-inspect-id="${item.id}">Inspect garment</button>
        </div>
      </div>
    `;
    secondaryContainer.appendChild(article);
  }
}

function triggerCatalogFilterUpdate() {
  const loadingPanel = $('#catalog-loading');
  const featuredContainer = $('#featured-drops-container');
  const secondaryContainer = $('#secondary-drops-container');
  const emptyPanel = $('#catalog-empty');

  clearTimeout(filterTimer);
  if (state.query.trim().length > 0) {
    loadingPanel.hidden = false;
    emptyPanel.hidden = true;
    featuredContainer.replaceChildren();
    secondaryContainer.replaceChildren();
    filterTimer = setTimeout(renderCatalog, 160);
  } else {
    renderCatalog();
  }
}

/* =========================================================
   HUNGRY TIGER SCROLL-CHOREOGRAPHED 3D STAGE
   ========================================================= */
function applyStageStep(stepIndex, scrollBlend = null) {
  const safeIndex = Math.max(0, Math.min(STAGE_ANGLES.length - 1, stepIndex));
  state.activeStageStep = safeIndex;
  const angle = STAGE_ANGLES[safeIndex];

  const rig = $('#stage-garment-rig');
  const codeEl = $('#stage-step-code');
  const titleEl = $('#stage-step-title');
  const bodyEl = $('#stage-step-body');
  const specEl = $('#stage-step-spec');
  const progressFill = $('#stage-progress-fill');

  if (codeEl) codeEl.textContent = angle.code;
  if (titleEl) titleEl.textContent = angle.title;
  if (bodyEl) bodyEl.textContent = angle.body;
  if (specEl) specEl.textContent = angle.spec;

  const pct =
    scrollBlend !== null
      ? Math.max(8, Math.min(100, scrollBlend * 100))
      : ((safeIndex + 1) / STAGE_ANGLES.length) * 100;
  if (progressFill) progressFill.style.width = `${pct}%`;

  for (const btn of $$('.stage-tab-btn')) {
    const isCurrent = Number(btn.dataset.stageStep) === safeIndex;
    btn.setAttribute('aria-selected', String(isCurrent));
  }

  if (rig) {
    if (prefersReducedMotion.matches || state.motionPaused) {
      rig.style.transform = 'none';
    } else if (scrollBlend !== null) {
      const rotY = -20 + scrollBlend * 42;
      const rotX = Math.sin(scrollBlend * Math.PI * 2) * 7;
      const rotZ = -5 + scrollBlend * 10;
      const scale = 0.96 + Math.sin(scrollBlend * Math.PI) * 0.12;
      const y = 10 - scrollBlend * 16;
      rig.style.transform = `rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)}) translateY(${y.toFixed(1)}px)`;
    } else {
      const t = angle.transform;
      rig.style.transform = `rotateY(${t.rotateY}deg) rotateX(${t.rotateX}deg) rotateZ(${t.rotateZ}deg) scale(${t.scale}) translateY(${t.y}px)`;
    }
  }
}

function initScrollStage() {
  const track = $('#stage-scroll-track');
  const toggleBtn = $('#motion-toggle-btn');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.motionPaused = !state.motionPaused;
      document.body.classList.toggle('motion-paused', state.motionPaused);
      toggleBtn.setAttribute('aria-pressed', String(state.motionPaused));
      toggleBtn.textContent = state.motionPaused ? 'Resume scroll motion' : 'Pause scroll motion';
      applyStageStep(state.activeStageStep);
    });
  }

  for (const btn of $$('.stage-tab-btn')) {
    btn.addEventListener('click', () => {
      applyStageStep(Number(btn.dataset.stageStep), null);
    });
  }

  let ticking = false;
  function onScroll() {
    if (ticking || !track || prefersReducedMotion.matches || state.motionPaused || window.innerWidth < 1024) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const idx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
        applyStageStep(idx, progress);
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  applyStageStep(0);
}

/* =========================================================
   WHAT'S INSIDE? FABRIC SWATCH INSPECTOR (Watts Pet)
   ========================================================= */
function renderMaterials() {
  const grid = $('#swatch-grid');
  if (!grid) return;
  grid.replaceChildren();

  for (const mat of MATERIALS) {
    const isActive = mat.id === state.activeMaterialId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-card';
    btn.dataset.materialId = mat.id;
    btn.setAttribute('aria-pressed', String(isActive));
    btn.innerHTML = `
      <img src="${mat.image}" alt="${mat.name}" width="512" height="512" loading="lazy">
      <div class="swatch-card-footer">
        <div>
          <div class="swatch-card-title">${mat.name}</div>
          <div class="mono-code">${mat.short}</div>
        </div>
        <span class="swatch-plus" aria-hidden="true">${isActive ? '−' : '+'}</span>
      </div>
    `;
    grid.appendChild(btn);
  }

  const active = MATERIALS.find((m) => m.id === state.activeMaterialId) || MATERIALS[0];
  $('#dossier-tag').textContent = `Material Dossier · ${active.short}`;
  $('#dossier-title').textContent = active.name;
  $('#dossier-detail').textContent = active.detail;
  $('#dossier-origin').textContent = active.origin;
  $('#dossier-weight').textContent = active.weight;
  $('#dossier-care').textContent = active.care;
}

/* =========================================================
   BETTER OVER TIME WEAR TIMELINE SCRUBBER (Watts Pet)
   ========================================================= */
function renderTimeline() {
  const step = TIMELINE_STEPS[state.timelineIndex] || TIMELINE_STEPS[0];
  const label = $('#timeline-label');
  const img = $('#timeline-img');
  const polaroid = $('#timeline-polaroid');
  const headline = $('#timeline-step-headline');
  const body = $('#timeline-step-body');
  const range = $('#wear-range');
  const ticks = $('#timeline-ticks');

  if (label) label.textContent = step.label;
  if (img) {
    img.src = step.image;
    img.alt = step.alt;
  }
  if (polaroid) {
    polaroid.style.transform = prefersReducedMotion.matches || state.motionPaused ? 'none' : `rotate(${step.tilt}deg)`;
  }
  if (headline) headline.textContent = step.headline;
  if (body) body.textContent = step.body;
  if (range) range.value = String(state.timelineIndex);

  if (ticks) {
    ticks.replaceChildren();
    TIMELINE_STEPS.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tick-btn';
      btn.dataset.timelineIdx = String(idx);
      btn.setAttribute('aria-pressed', String(idx === state.timelineIndex));
      btn.textContent = t.shortTick;
      ticks.appendChild(btn);
    });
  }
}

/* =========================================================
   ARCHIVE INSPECTION LOG (Zero Fake Testimonials)
   ========================================================= */
function renderInspectionLog() {
  const grid = $('#inspection-grid');
  if (!grid) return;

  for (const check of INSPECTION_LOG) {
    const card = document.createElement('article');
    card.className = 'inspection-card';
    card.innerHTML = `
      <img src="${check.image}" alt="${check.alt}" width="512" height="512" loading="lazy">
      <div>
        <span class="mono-code">${check.code}</span>
        <h3>${check.title}</h3>
        <p>${check.note}</p>
      </div>
    `;
    grid.appendChild(card);
  }
}

/* =========================================================
   FLIP SHARED-ELEMENT SPLIT-SCREEN PRODUCT DETAIL (inmysho.es)
   ========================================================= */
function renderSplitDetailContent(garment) {
  const mainImg = $('#detail-main-img');
  const stageFrame = $('#detail-stage-frame');
  const thumbRail = $('#detail-thumb-rail');
  const zoomBtn = $('#detail-zoom-btn');
  const panel = $('#detail-panel-body');

  if (!mainImg || !thumbRail || !panel || !stageFrame || !zoomBtn) return;

  const showingMacro = state.inspectorPhotoMode === 'macro';
  mainImg.src = showingMacro ? garment.detailCrop : garment.image;
  mainImg.alt = showingMacro ? `Macro fabric weave of ${garment.name}` : garment.name;
  mainImg.width = showingMacro ? 512 : garment.width;
  mainImg.height = showingMacro ? 512 : garment.height;

  stageFrame.classList.toggle('is-zoomed', state.inspectorZoomed);
  zoomBtn.setAttribute('aria-pressed', String(state.inspectorZoomed));
  zoomBtn.textContent = state.inspectorZoomed ? '−' : '+';

  thumbRail.innerHTML = `
    <button type="button" class="detail-thumb-btn" data-detail-view="cutout" aria-pressed="${!showingMacro}" aria-label="Full garment view">
      <img src="${garment.image}" alt="" width="48" height="48">
    </button>
    <button type="button" class="detail-thumb-btn" data-detail-view="macro" aria-pressed="${showingMacro}" aria-label="Macro fabric weave view">
      <img src="${garment.detailCrop}" alt="" width="48" height="48">
    </button>
  `;

  const sizeButtons = garment.sizes
    .map(
      (sz) =>
        `<button type="button" class="size-btn" data-select-size="${sz}" aria-pressed="${sz === state.inspectorSize}">${sz}</button>`
    )
    .join('');

  const rows = garment.measurements
    .map(
      (m) => `
      <tr>
        <td>${m.size}</td>
        <td>${m.chest}</td>
        <td>${m.length}</td>
        <td>${m.shoulder}</td>
      </tr>`
    )
    .join('');

  panel.innerHTML = `
    <div>
      <h2 id="detail-title" class="detail-title-stack">
        ${garment.titleLines.join('<br>')}
        <span class="detail-batch-cobalt">${garment.batchLabel}</span>
      </h2>
    </div>

    <p class="detail-story-line">"${garment.storyLine}"</p>

    <dl class="detail-spec-grid">
      <div class="detail-spec-row"><dt>Lot</dt><dd>${garment.lot}</dd></div>
      <div class="detail-spec-row"><dt>Batch</dt><dd>${garment.era}</dd></div>
      <div class="detail-spec-row"><dt>Origin</dt><dd>${garment.origin}</dd></div>
      <div class="detail-spec-row"><dt>Color</dt><dd>${garment.color}</dd></div>
      <div class="detail-spec-row"><dt>Material</dt><dd>${garment.fabric}</dd></div>
      <div class="detail-spec-row"><dt>Condition</dt><dd>${garment.condition}</dd></div>
    </dl>

    <div>
      <p class="field-label" style="margin:0 0 8px;">Select size</p>
      <div class="size-selector" style="margin:0;" role="group" aria-label="Choose garment size">
        ${sizeButtons}
      </div>
    </div>

    <div class="detail-accordions">
      <details class="detail-accordion">
        <summary>CONDITION</summary>
        <div class="detail-accordion-content">${garment.summary}</div>
      </details>
      <details class="detail-accordion">
        <summary>MEASUREMENTS</summary>
        <div class="detail-accordion-content">
          <div class="measurements-wrap" style="margin:0;">
            <table class="measurements-table">
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Width / Waist</th>
                  <th scope="col">Length / Inseam</th>
                  <th scope="col">Shoulder / Hem</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      </details>
      <details class="detail-accordion">
        <summary>CARE PROTOCOL</summary>
        <div class="detail-accordion-content">${garment.careNote}</div>
      </details>
    </div>

    <div class="detail-cta-row">
      <button type="button" class="detail-add-btn" id="inspector-add-btn">
        Add size ${state.inspectorSize} to cart (${formatPrice(garment.price)})
      </button>
    </div>
  `;
}

function openSplitDetailDialog(garmentId, triggerEl, sourceImgEl = null) {
  const garment = GARMENTS.find((g) => g.id === garmentId);
  const dialog = $('#inspector-dialog');
  if (!garment || !dialog) return;

  const firstRect = sourceImgEl ? sourceImgEl.getBoundingClientRect() : null;

  state.inspectorGarmentId = garmentId;
  state.inspectorSize = garment.sizes[1] || garment.sizes[0];
  state.inspectorPhotoMode = 'cutout';
  state.inspectorZoomed = false;
  state.lastTriggerEl = triggerEl || document.activeElement;

  renderSplitDetailContent(garment);

  if (!dialog.open) {
    dialog.showModal();
  }

  // FLIP shared-element zoom from studio floor into split detail pane
  const destImg = $('#detail-main-img');
  if (firstRect && destImg && !prefersReducedMotion.matches && !state.motionPaused) {
    const lastRect = destImg.getBoundingClientRect();
    if (lastRect.width > 0 && firstRect.width > 0) {
      const dx = firstRect.left + firstRect.width / 2 - (lastRect.left + lastRect.width / 2);
      const dy = firstRect.top + firstRect.height / 2 - (lastRect.top + lastRect.height / 2);
      const scale = clamp(firstRect.width / lastRect.width, 0.35, 1.35);

      destImg.style.transition = 'none';
      destImg.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
      destImg.getBoundingClientRect();
      requestAnimationFrame(() => {
        destImg.style.transition = 'transform 420ms cubic-bezier(0.2, 0, 0, 1)';
        destImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
      });
    }
  }

  const backBtn = dialog.querySelector('[data-close-dialog]');
  if (backBtn) backBtn.focus();
}

/* =========================================================
   CART DRAWER & RESERVATION FORM
   ========================================================= */
function updateBagCounts() {
  const totalQty = state.bag.reduce((sum, entry) => sum + entry.qty, 0);
  for (const el of $$('[data-bag-count]')) {
    el.textContent = `(${totalQty})`;
  }
}

function addToBag(garmentId, size) {
  const garment = GARMENTS.find((g) => g.id === garmentId);
  if (!garment) return;
  const chosenSize = size || garment.sizes[1] || garment.sizes[0];
  const existing = state.bag.find((item) => item.garmentId === garmentId && item.size === chosenSize);
  if (existing) {
    existing.qty += 1;
  } else {
    state.bag.push({ garmentId, size: chosenSize, qty: 1 });
  }
  state.reservationSubmitted = null;
  updateBagCounts();
  showToast(`Added ${garment.name} (${chosenSize}) to cart`);
}

function renderBagDialog() {
  const body = $('#bag-dialog-body');
  if (!body) return;

  if (state.reservationSubmitted) {
    body.innerHTML = `
      <div class="form-feedback form-feedback--ok" role="status">
        Reservation request logged for ${state.reservationSubmitted.email} (${state.reservationSubmitted.city}). Prototype confirmation code: ${state.reservationSubmitted.ref}.
      </div>
      <p style="margin-top:16px;">No payment was charged in this local storefront prototype. You can close this drawer or continue browsing the archive.</p>
      <button type="button" class="btn-primary" data-close-dialog="bag-dialog" style="width:100%;margin-top:12px;">Return to archive</button>
    `;
    return;
  }

  if (state.bag.length === 0) {
    body.innerHTML = `
      <div class="catalog-status-panel" style="padding:24px 12px;">
        <h3>Your archive cart is empty</h3>
        <p>Select any lot from the studio floor or catalog to inspect measurements and reserve your size.</p>
        <a class="btn-primary" href="#drops" data-bag-browse>Browse current drop</a>
      </div>
    `;
    return;
  }

  let subtotal = 0;
  const listItems = state.bag
    .map((entry) => {
      const g = GARMENTS.find((item) => item.id === entry.garmentId);
      if (!g) return '';
      subtotal += g.price * entry.qty;
      return `
        <li class="bag-item">
          <img src="${g.image}" alt="${g.name}" width="${g.width}" height="${g.height}">
          <div>
            <div class="drop-header-line">
              <strong>${g.name}</strong>
              <span class="mono-code">${formatPrice(g.price * entry.qty)}</span>
            </div>
            <div class="mono-code">${g.lot} · Size ${entry.size}</div>
            <div class="bag-qty-row">
              <button type="button" class="qty-btn" data-bag-dec="${g.id}" data-bag-size="${entry.size}" aria-label="Decrease quantity of ${g.name}">−</button>
              <span class="mono-code" aria-label="Quantity ${entry.qty}">${entry.qty}</span>
              <button type="button" class="qty-btn" data-bag-inc="${g.id}" data-bag-size="${entry.size}" aria-label="Increase quantity of ${g.name}">+</button>
              <button type="button" class="remove-btn" data-bag-remove="${g.id}" data-bag-size="${entry.size}">Remove</button>
            </div>
          </div>
        </li>
      `;
    })
    .join('');

  body.innerHTML = `
    <ul class="bag-list">${listItems}</ul>
    <div class="bag-summary-box">
      <div class="bag-total-row">
        <span>Subtotal</span>
        <span>${formatPrice(subtotal)}</span>
      </div>
      <p class="mono-code" style="margin:6px 0 0;color:var(--ink-muted);">Prototype reservation request · No card collected</p>
    </div>

    <form id="reserve-form" class="reserve-form" novalidate>
      <div class="field-group">
        <label class="field-label" for="reserve-email">Email for lot hold notice</label>
        <input id="reserve-email" class="text-input" name="email" type="email" placeholder="email@example.com" autocomplete="email" required aria-describedby="reserve-email-error">
        <p id="reserve-email-error" class="field-error" role="alert" hidden></p>
      </div>
      <div class="field-group">
        <label class="field-label" for="reserve-city">Shipping city</label>
        <input id="reserve-city" class="text-input" name="city" type="text" placeholder="Your city" autocomplete="address-level2" required aria-describedby="reserve-city-error">
        <p id="reserve-city-error" class="field-error" role="alert" hidden></p>
      </div>
      <button type="submit" class="btn-primary" id="reserve-submit-btn">Reserve pieces (${formatPrice(subtotal)})</button>
    </form>
  `;

  bindReserveForm();
}

function openBagDialog(triggerEl) {
  const dialog = $('#bag-dialog');
  if (!dialog) return;
  state.lastTriggerEl = triggerEl || document.activeElement;
  renderBagDialog();
  if (!dialog.open) dialog.showModal();
  const closeBtn = dialog.querySelector('[data-close-dialog]');
  if (closeBtn) closeBtn.focus();
}

function closeDialog(dialogId) {
  const dialog = document.getElementById(dialogId);
  if (dialog && dialog.open) {
    dialog.close();
  }
  if (state.lastTriggerEl && document.contains(state.lastTriggerEl)) {
    state.lastTriggerEl.focus();
  }
}

/* =========================================================
   FORM VALIDATION (Blur validation, preserves input on error)
   ========================================================= */
function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
}

function bindReserveForm() {
  const form = $('#reserve-form');
  if (!form) return;

  const emailInput = $('#reserve-email', form);
  const cityInput = $('#reserve-city', form);
  const emailErr = $('#reserve-email-error', form);
  const cityErr = $('#reserve-city-error', form);
  const submitBtn = $('#reserve-submit-btn', form);

  const validateEmail = () => {
    const val = emailInput.value.trim();
    if (!val) {
      emailErr.textContent = 'Enter an email address so we can hold your selected lot.';
      emailErr.hidden = false;
      emailInput.setAttribute('aria-invalid', 'true');
      return false;
    }
    if (!isValidEmail(val)) {
      emailErr.textContent = 'Enter a valid email format such as name@domain.com.';
      emailErr.hidden = false;
      emailInput.setAttribute('aria-invalid', 'true');
      return false;
    }
    emailErr.hidden = true;
    emailInput.removeAttribute('aria-invalid');
    return true;
  };

  const validateCity = () => {
    const val = cityInput.value.trim();
    if (val.length < 2) {
      cityErr.textContent = 'Enter your destination city for shipping estimate.';
      cityErr.hidden = false;
      cityInput.setAttribute('aria-invalid', 'true');
      return false;
    }
    cityErr.hidden = true;
    cityInput.removeAttribute('aria-invalid');
    return true;
  };

  emailInput.addEventListener('blur', validateEmail);
  cityInput.addEventListener('blur', validateCity);
  emailInput.addEventListener('input', () => {
    if (!emailErr.hidden) validateEmail();
  });
  cityInput.addEventListener('input', () => {
    if (!cityErr.hidden) validateCity();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const okEmail = validateEmail();
    const okCity = validateCity();
    if (!okEmail) {
      emailInput.focus();
      return;
    }
    if (!okCity) {
      cityInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Recording reservation...';
    const emailVal = emailInput.value.trim();
    const cityVal = cityInput.value.trim();

    setTimeout(() => {
      state.reservationSubmitted = {
        email: emailVal,
        city: cityVal,
        ref: `KILN-${Math.floor(1000 + Math.random() * 9000)}`
      };
      state.bag = [];
      updateBagCounts();
      renderBagDialog();
    }, 320);
  });
}

function initDispatchForm() {
  const form = $('#dispatch-form');
  const input = $('#dispatch-email');
  const feedback = $('#dispatch-feedback');
  const submitBtn = $('#dispatch-submit-btn');
  if (!form || !input || !feedback || !submitBtn) return;

  const validate = () => {
    const val = input.value.trim();
    if (!val) {
      feedback.className = 'form-feedback form-feedback--error';
      feedback.setAttribute('role', 'alert');
      feedback.textContent = 'Enter your email address before joining the Batch 05 dispatch list.';
      feedback.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    if (!isValidEmail(val)) {
      feedback.className = 'form-feedback form-feedback--error';
      feedback.setAttribute('role', 'alert');
      feedback.textContent = 'That email address looks incomplete. Use a format like name@domain.com.';
      feedback.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    feedback.hidden = true;
    input.removeAttribute('aria-invalid');
    return true;
  };

  input.addEventListener('blur', () => {
    if (input.value.trim().length > 0) validate();
  });

  input.addEventListener('input', () => {
    if (!feedback.hidden && feedback.classList.contains('form-feedback--error')) {
      validate();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      input.focus();
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    const savedEmail = input.value.trim();
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Join dispatch';
      feedback.className = 'form-feedback form-feedback--ok';
      feedback.setAttribute('role', 'status');
      feedback.textContent = `${savedEmail} added to Batch 05 dispatch notifications (prototype confirmation).`;
      feedback.hidden = false;
      input.value = '';
    }, 280);
  });
}

/* =========================================================
   ACTIVE NAV SECTION OBSERVER
   ========================================================= */
function initNavObserver() {
  const navLinks = $$('.desktop-nav .nav-link');
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          for (const link of navLinks) {
            if (link.getAttribute('href') === id) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          }
        }
      }
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  for (const sec of sections) observer.observe(sec);
}

/* =========================================================
   GLOBAL DELEGATED EVENTS & INIT
   ========================================================= */
function initEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const inspectBtn = target.closest('[data-inspect-id]');
    if (inspectBtn) {
      const cardImg = inspectBtn.closest('article, .mobile-studio-card')?.querySelector('img') || null;
      openSplitDetailDialog(inspectBtn.getAttribute('data-inspect-id'), inspectBtn, cardImg);
      return;
    }

    const quickAddBtn = target.closest('[data-quick-add]');
    if (quickAddBtn) {
      addToBag(quickAddBtn.getAttribute('data-quick-add'));
      return;
    }

    const openBagBtn = target.closest('[data-open-bag]');
    if (openBagBtn) {
      openBagDialog(openBagBtn);
      return;
    }

    const closeBtn = target.closest('[data-close-dialog]');
    if (closeBtn) {
      closeDialog(closeBtn.getAttribute('data-close-dialog'));
      return;
    }

    const thumbBtn = target.closest('[data-detail-view]');
    if (thumbBtn && state.inspectorGarmentId) {
      state.inspectorPhotoMode = thumbBtn.getAttribute('data-detail-view') || 'cutout';
      state.inspectorZoomed = false;
      const g = GARMENTS.find((item) => item.id === state.inspectorGarmentId);
      if (g) renderSplitDetailContent(g);
      return;
    }

    if (target.closest('#detail-zoom-btn') && state.inspectorGarmentId) {
      state.inspectorZoomed = !state.inspectorZoomed;
      const g = GARMENTS.find((item) => item.id === state.inspectorGarmentId);
      if (g) renderSplitDetailContent(g);
      return;
    }

    const sizeBtn = target.closest('[data-select-size]');
    if (sizeBtn && state.inspectorGarmentId) {
      state.inspectorSize = sizeBtn.getAttribute('data-select-size');
      const g = GARMENTS.find((item) => item.id === state.inspectorGarmentId);
      if (g) renderSplitDetailContent(g);
      return;
    }

    if (target.closest('#inspector-add-btn') && state.inspectorGarmentId) {
      addToBag(state.inspectorGarmentId, state.inspectorSize);
      closeDialog('inspector-dialog');
      openBagDialog();
      return;
    }

    const incBtn = target.closest('[data-bag-inc]');
    if (incBtn) {
      const id = incBtn.getAttribute('data-bag-inc');
      const sz = incBtn.getAttribute('data-bag-size');
      const entry = state.bag.find((b) => b.garmentId === id && b.size === sz);
      if (entry) entry.qty += 1;
      updateBagCounts();
      renderBagDialog();
      return;
    }

    const decBtn = target.closest('[data-bag-dec]');
    if (decBtn) {
      const id = decBtn.getAttribute('data-bag-dec');
      const sz = decBtn.getAttribute('data-bag-size');
      const idx = state.bag.findIndex((b) => b.garmentId === id && b.size === sz);
      if (idx >= 0) {
        if (state.bag[idx].qty > 1) state.bag[idx].qty -= 1;
        else state.bag.splice(idx, 1);
      }
      updateBagCounts();
      renderBagDialog();
      return;
    }

    const remBtn = target.closest('[data-bag-remove]');
    if (remBtn) {
      const id = remBtn.getAttribute('data-bag-remove');
      const sz = remBtn.getAttribute('data-bag-size');
      state.bag = state.bag.filter((b) => !(b.garmentId === id && b.size === sz));
      updateBagCounts();
      renderBagDialog();
      return;
    }

    if (target.closest('[data-bag-browse]')) {
      closeDialog('bag-dialog');
      return;
    }

    const matBtn = target.closest('[data-material-id]');
    if (matBtn) {
      state.activeMaterialId = matBtn.getAttribute('data-material-id');
      renderMaterials();
      return;
    }

    const tickBtn = target.closest('[data-timeline-idx]');
    if (tickBtn) {
      state.timelineIndex = Number(tickBtn.getAttribute('data-timeline-idx'));
      renderTimeline();
      return;
    }

    if (target.closest('[data-mobile-nav-link]')) {
      closeDialog('mobile-menu-dialog');
      return;
    }
  });

  for (const btn of $$('.filter-btn')) {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.category || 'All';
      for (const b of $$('.filter-btn')) {
        b.setAttribute('aria-pressed', String(b === btn));
      }
      triggerCatalogFilterUpdate();
    });
  }

  const searchInput = $('#drop-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      triggerCatalogFilterUpdate();
    });
  }

  const resetBtn = $('#reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.category = 'All';
      state.query = '';
      if (searchInput) searchInput.value = '';
      for (const b of $$('.filter-btn')) {
        b.setAttribute('aria-pressed', String(b.dataset.category === 'All'));
      }
      renderCatalog();
    });
  }

  const wearRange = $('#wear-range');
  if (wearRange) {
    wearRange.addEventListener('input', () => {
      state.timelineIndex = Number(wearRange.value);
      renderTimeline();
    });
  }

  const mobileMenuBtn = $('#open-mobile-menu-btn');
  const mobileMenuDialog = $('#mobile-menu-dialog');
  if (mobileMenuBtn && mobileMenuDialog) {
    mobileMenuBtn.addEventListener('click', () => {
      state.lastTriggerEl = mobileMenuBtn;
      mobileMenuDialog.showModal();
      const closeBtn = mobileMenuDialog.querySelector('[data-close-dialog]');
      if (closeBtn) closeBtn.focus();
    });
  }

  for (const dialog of $$('dialog.kiln-dialog, dialog.split-detail-dialog')) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        closeDialog(dialog.id);
      }
    });
    dialog.addEventListener('cancel', () => {
      if (state.lastTriggerEl && document.contains(state.lastTriggerEl)) {
        setTimeout(() => state.lastTriggerEl.focus(), 0);
      }
    });
  }
}

function init() {
  initStudioCanvas();
  renderCatalog();
  renderMaterials();
  renderTimeline();
  renderInspectionLog();
  updateBagCounts();
  initScrollStage();
  initDispatchForm();
  initNavObserver();
  initEvents();
}

init();
