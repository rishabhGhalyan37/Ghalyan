import { initInquiry } from './inquiry.js';

const palette = [
  '#B1ED42', '#DCE8CA', '#42714C', '#1F4C66', '#6B9ECC', '#BADDED',
  '#D4C4EC', '#997ABC', '#593D71', '#EFDBE0', '#EB9CAF', '#AD4A68',
  '#9B3B2D', '#D76B52', '#F4B3A0', '#E9A35A', '#F1C88F', '#F8E5A9',
  '#D9B63C', '#F5EA59', '#F1F0E8', '#B5AEA0', '#5D5B54', '#272E28',
];

const niches = [
  'Sports equipment', 'Clothing stores', 'Restaurants', 'Panipat home textiles',
  'Kirana shops', 'Bakeries', 'Cafés', 'Florists',
  'Fruit and vegetable shops', 'Pharmacies', 'Electronics shops', 'Mobile repair',
  'Hardware shops', 'Furniture shops', 'Home décor', 'Stationery shops',
  'Gift shops', 'Salons', 'Cosmetics shops', 'Gyms',
  'Footwear shops', 'Jewellery shops', 'Eyewear shops', 'Pet supplies',
  'Cycle shops', 'Auto parts', 'Repair workshops', 'Tailoring',
  'Laundry services', 'Wholesalers', 'Sweet shops', 'Toy shops',
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const portfolio = document.querySelector('#portfolio-deck');
const lowerPortfolio = document.querySelector('#portfolio-deck-lower');

const websiteConcepts = [
  { id: 'digital-register', title: 'Daymark', niche: 'Pantry essentials', accent: '#d9bb70' },
  { id: 'stock-tracker', title: 'Fieldwork', niche: 'Match day gear', accent: '#ebbd62' },
  { id: 'order-board', title: 'Common Goods', niche: 'The everyday edit', accent: '#6b764c' },
  { id: 'order-proof', title: 'Wrapped Well', niche: 'Gifts made to order', accent: '#dec095' },
  { id: 'returns-desk', title: 'Atelier Vale', niche: 'The accessory edit', accent: '#d5a75f' },
  { id: 'review-inbox', title: 'Soft Hours', niche: 'Coffee & company', accent: '#cdc17b' },
  { id: 'online-store', title: 'House of Saanjh', niche: 'The occasion edit', accent: '#e4b77c' },
  { id: 'shop-cashbook', title: 'Paper & Post', niche: 'Paper goods', accent: '#ac5e44' },
  { id: 'supplier-orders', title: 'Alloy Supply', niche: 'Trade & wholesale', accent: '#ebae57' },
  { id: 'restock-plan', title: 'Fresh Round', niche: 'Seasonal produce', accent: '#7a9359' },
  { id: 'sports-kit-quote', title: 'Form Club', niche: 'Team gear', accent: '#bfc97a' },
  { id: 'clothing-variants', title: 'Stride House', niche: 'Footwear collection', accent: '#ae7557' },
  { id: 'kitchen-queue', title: 'The Tiffin Room', niche: 'From the kitchen', accent: '#dba95a' },
  { id: 'table-booking', title: 'Meetha House', niche: 'Desserts & gatherings', accent: '#e3ae75' },
  { id: 'bakery-preorders', title: 'Crumb & Hearth', niche: 'Fresh from the oven', accent: '#b06744' },
  { id: 'alterations-log', title: 'The Fitting Room', niche: 'Tailoring & alterations', accent: '#ddad77' },
  { id: 'repair-tickets', title: 'Circuit House', niche: 'Phone repair', accent: '#9bbdd3' },
  { id: 'delivery-runs', title: 'Parcel Pedal', niche: 'Local courier', accent: '#d9bb68' },
  { id: 'appointment-diary', title: 'Studio Noor', niche: 'Hair & beauty', accent: '#966952' },
  { id: 'equipment-rental', title: 'Stagecraft', niche: 'Equipment hire', accent: '#b4bef0' },
  { id: 'loyalty-ledger', title: 'Little Companion', niche: 'Pet supplies', accent: '#ac7141' },
  { id: 'catalog-inquiries', title: 'Loom & Field', niche: 'Home textiles', accent: '#dbad86' },
  { id: 'staff-roster', title: 'The Workshop', niche: 'Independent repair workshop', accent: '#c99967' },
  { id: 'bulk-order', title: 'Granary Trade', niche: 'Wholesale provisions', accent: '#c8b179' },
];

const projectsPerArc = Math.ceil(websiteConcepts.length / 2);
for (const [index, project] of websiteConcepts.entries()) {
  const track = index < projectsPerArc ? portfolio : lowerPortfolio;
  const item = document.createElement('li');
  item.className = 'ring-project';
  item.dataset.projectIndex = index % projectsPerArc;

  const card = document.createElement('article');
  card.className = 'deck-card portfolio-card portfolio-website';
  card.style.setProperty('--card-color', project.accent);

  const preview = document.createElement('img');
  preview.className = 'cover-ui';
  preview.alt = `Website homepage concept for ${project.title}`;
  preview.width = 900;
  preview.height = 540;
  preview.loading = 'lazy';
  preview.decoding = 'async';
  preview.draggable = false;
  preview.src = `assets/portfolio/websites/${project.id}.webp`;

  const art = document.createElement('span');
  art.className = 'cover-art cover-art-website';
  art.append(preview);

  const niche = document.createElement('span');
  niche.className = 'card-niche';
  niche.textContent = project.niche;
  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = project.title;
  const details = document.createElement('div');
  details.className = 'cover-details';
  details.append(niche, title);

  card.append(art, details);
  const select = document.createElement('button');
  select.type = 'button';
  select.className = 'ring-select';
  select.setAttribute('aria-label', `Center ${project.title}`);
  card.append(select);
  item.append(card);
  track.append(item);
}

function initProjectArc(ring) {
  const portfolio = ring.querySelector('.portfolio-track');
  const inverted = ring.hasAttribute('data-inverted');
  const barrel = ring.hasAttribute('data-barrel');
  const ringControls = ring.querySelector('.deck-controls');
  const ringPosition = ring.querySelector('.deck-position');
  const orbitCards = Array.from(portfolio.querySelectorAll('.ring-project'));
  const compactOrbit = matchMedia('(max-width: 720px)');
  let activeProject = 0;
  let orbitPosition = 0;
  let orbitFrame;
  let swipeStart;
  let preventSwipeClick = false;
  let horizontalWheel = 0;
  let lastWheelAt = -Infinity;
  let wheelTurned = false;
  let spinFrame;
  let shadowRoom = 0;

  function drawOrbit() {
    const width = portfolio.clientWidth;
    const height = portfolio.clientHeight;
    const compact = compactOrbit.matches;
    const radiusX = width * (compact ? .60 : .46);
    const radiusY = (compact ? 135 : 320) * (inverted ? -1 : 1);
    const visibleRange = barrel ? (compact ? 1.82 : 3.35) : (compact ? 1.78 : 2.56);
    const count = orbitCards.length;

    const sizes = orbitCards.map(card => [card.offsetWidth, card.offsetHeight, card.offsetTop]);
    orbitCards.forEach((card, index) => {
      const rawOffset = (index - orbitPosition) % count;
      const offset = rawOffset - Math.round(rawOffset / count) * count;
      const distance = Math.abs(offset);
      const angle = offset * (barrel ? (compact ? .55 : .37) : (compact ? .67 : .59));
      const visible = distance < visibleRange;
      const scale = 1.05 - Math.min(distance, 3) * (compact ? .17 : .12);
      card.inert = !visible;
      card.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const [cardWidth, cardHeight, anchor] = sizes[index];
      const tilt = barrel ? 0 : Math.sin(angle) * (inverted ? -34 : 34);
      const radians = Math.abs(tilt) * Math.PI / 180;
      const halfWidth = scale * (cardWidth * Math.cos(radians) + cardHeight * Math.sin(radians)) / 2;
      const halfHeight = scale * (cardHeight * Math.cos(radians) + cardWidth * Math.sin(radians)) / 2;
      const maxX = Math.max(0, width / 2 - halfWidth - (barrel ? 8 : 18));
      const x = Math.max(-maxX, Math.min(maxX, Math.sin(angle) * radiusX));
      const y = barrel ? 0 : Math.max(halfHeight + shadowRoom - anchor,
        Math.min(height - anchor - halfHeight - shadowRoom, (1 - Math.cos(angle)) * radiusY));
      card.style.opacity = Math.min(1, Math.max(0, (visibleRange - distance) * 2));
      card.style.translate = `${x}px ${y}px`;
      const rotation = barrel ? `perspective(900px) rotateY(${-angle * 54}deg)` : `rotate(${tilt}deg)`;
      card.style.transform = `translate(-50%, -50%) ${rotation} scale(${scale})`;
      if (barrel) card.style.filter = `brightness(${1 - .24 * (1 - Math.cos(angle))})`;
      card.style.zIndex = count * 10 - Math.round(distance * 10);
    });
  }

  function markSelection(automatic) {
    ringPosition.setAttribute('aria-live', automatic ? 'off' : 'polite');
    const count = orbitCards.length;
    const index = ((activeProject % count) + count) % count;
    const previous = portfolio.querySelector('.is-current');
    previous?.classList.remove('is-current');
    previous?.querySelector('button').removeAttribute('aria-current');
    orbitCards[index].classList.add('is-current');
    orbitCards[index].querySelector('button').setAttribute('aria-current', 'true');
    ringPosition.textContent = `${index + 1} / ${count}`;
  }

  function turnOrbit(direction, dragging = false, automatic = false) {
    queueAutoplay();
    activeProject += direction;
    markSelection(automatic);
    cancelAnimationFrame(orbitFrame);
    orbitFrame = undefined;
    const target = activeProject;
    if (reducedMotion.matches) {
      orbitPosition = target;
      drawOrbit();
      return;
    }

    const from = orbitPosition;
    const start = performance.now();
    const duration = Math.min(1250, 440 + 120 * Math.abs(target - from));
    function animateOrbit(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = dragging ? 1 - (1 - progress) ** 3 : progress ** 2 * (3 - 2 * progress);
      orbitPosition = from + (target - from) * eased;
      drawOrbit();
      if (progress < 1) orbitFrame = requestAnimationFrame(animateOrbit);
      else orbitFrame = undefined;
    }
    orbitFrame = requestAnimationFrame(animateOrbit);
  }


  const hoverCapable = matchMedia('(hover: hover)');
  let autoplayTimer;
  let inView = false;

  function queueAutoplay(delay = 1500) {
    clearTimeout(autoplayTimer);
    cancelAnimationFrame(spinFrame);
    const focused = document.activeElement;
    const keyboardInside = ring.contains(focused) && focused.matches(':focus-visible');
    if (!inView || reducedMotion.matches || document.hidden || swipeStart || keyboardInside ||
        (hoverCapable.matches && ring.matches(':hover'))) return;
    autoplayTimer = setTimeout(() => {
      if (!barrel) {
        turnOrbit(inverted ? -1 : 1, false, true);
        return;
      }
      let previousTime = performance.now();
      function spin(now) {
        orbitPosition += Math.min(40, now - previousTime) / 2100;
        previousTime = now;
        const nearest = Math.round(orbitPosition);
        if (nearest !== activeProject) {
          activeProject = nearest;
          markSelection(true);
        }
        drawOrbit();
        spinFrame = requestAnimationFrame(spin);
      }
      spinFrame = requestAnimationFrame(spin);
    }, delay);
  }

  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .30;
    queueAutoplay();
  }, { threshold: .30 });
  visibility.observe(portfolio);
  reducedMotion.addEventListener('change', () => queueAutoplay());
  document.addEventListener('visibilitychange', () => queueAutoplay());
  ring.addEventListener('pointerenter', () => queueAutoplay());
  ring.addEventListener('pointerleave', () => queueAutoplay(barrel && !orbitFrame ? 0 : 1500));
  ring.addEventListener('focusin', () => queueAutoplay());
  ring.addEventListener('focusout', () => queueMicrotask(() => queueAutoplay()));

  ringControls.hidden = false;
  turnOrbit(0);
  ring.querySelector('.previous').addEventListener('click', () => turnOrbit(-1));
  ring.querySelector('.next').addEventListener('click', () => turnOrbit(1));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!ring.contains(event.target)) {
      if (event.target !== document.body) return;
      const { top, bottom } = portfolio.getBoundingClientRect();
      if (top > innerHeight / 2 || bottom < innerHeight / 2) return;
    }
    event.preventDefault();
    turnOrbit(event.key === 'ArrowLeft' ? -1 : 1);
  });
  portfolio.addEventListener('wheel', (event) => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelAt > 160) {
      horizontalWheel = 0;
      wheelTurned = false;
    }
    lastWheelAt = now;
    if (wheelTurned) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? portfolio.clientWidth : 1;
    horizontalWheel += event.deltaX * unit;
    if (Math.abs(horizontalWheel) < 40) return;
    wheelTurned = true;
    turnOrbit(Math.sign(horizontalWheel));
  }, { passive: false });
  portfolio.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    preventSwipeClick = false;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: orbitPosition, dragging: false };
    queueAutoplay();
  });
  portfolio.addEventListener('pointermove', (event) => {
    if (!swipeStart || event.pointerId !== swipeStart.id) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    if (!swipeStart.dragging) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(dy)) return;
      swipeStart.dragging = true;
      swipeStart.origin = orbitPosition;
      cancelAnimationFrame(orbitFrame);
      orbitFrame = undefined;
      portfolio.setPointerCapture(event.pointerId);
      portfolio.classList.add('is-dragging');
    }
    if (reducedMotion.matches) return;
    orbitPosition = swipeStart.origin - dx / Math.max(100, portfolio.clientWidth * .26);
    drawOrbit();
  });
  portfolio.addEventListener('pointerup', (event) => {
    if (!swipeStart || event.pointerId !== swipeStart.id) return;
    const dx = event.clientX - swipeStart.x;
    const wasDragging = swipeStart.dragging;
    swipeStart = undefined;
    if (!wasDragging) {
      queueAutoplay();
      return;
    }
    portfolio.classList.remove('is-dragging');
    preventSwipeClick = true;
    const steps = Math.round(orbitPosition) - activeProject;
    turnOrbit(steps || (Math.abs(dx) >= 32 ? -Math.sign(dx) : 0), true);
  });
  portfolio.addEventListener('pointercancel', () => {
    const wasDragging = swipeStart?.dragging;
    swipeStart = undefined;
    if (wasDragging) {
      portfolio.classList.remove('is-dragging');
      turnOrbit(0, true);
    } else {
      queueAutoplay();
    }
  });
  portfolio.addEventListener('click', (event) => {
    if (!preventSwipeClick || event.detail === 0) return;
    preventSwipeClick = false;
    event.preventDefault();
  }, { capture: true });
  portfolio.addEventListener('click', (event) => {
    const select = event.target.closest('.ring-select');
    if (!select || event.defaultPrevented) return;
    const count = orbitCards.length;
    const offset = (Number(select.closest('li').dataset.projectIndex) - activeProject) % count;
    const direction = offset - Math.round(offset / count) * count;
    if (direction) turnOrbit(direction);
  });
  function resizeOrbit() {
    shadowRoom = parseFloat(getComputedStyle(portfolio).getPropertyValue('--shadow-room'));
    drawOrbit();
  }
  new ResizeObserver(resizeOrbit).observe(portfolio);
  resizeOrbit();
}

const colorDeck = document.querySelector('#color-deck');
for (const [index, hex] of [...palette, null].entries()) {
  const item = document.createElement('li');
  item.className = 'ring-project';
  item.dataset.projectIndex = index;
  const swatch = document.createElement('div');
  swatch.className = 'deck-card color-card';
  if (hex) {
    swatch.style.setProperty('--card-color', hex);
    const code = document.createElement('span');
    code.className = 'swatch-hex';
    code.textContent = hex;
    const paint = document.createElement('span');
    paint.className = 'swatch-paint';
    swatch.append(code, paint);
  } else {
    swatch.classList.add('color-custom');
    swatch.innerHTML = 'Made with the <em>Color you Like</em>';
  }
  const select = document.createElement('button');
  select.type = 'button';
  select.className = 'ring-select';
  select.setAttribute('aria-label', hex ? `Center color ${hex}` : 'Center custom color option');
  swatch.append(select);
  item.append(swatch);
  colorDeck.append(item);
}

for (const ring of document.querySelectorAll('[data-project-arc]')) initProjectArc(ring);

const collage = document.querySelector('#niche-grid');
const tilts = [-3.2, 1.4, -1.8, 2.3, -1.5, 3, -2.2, 1.6];
const offsets = [4, 0, 7, 2, 8, 0, 6, 3];
for (const [index, name] of niches.entries()) {
  const tile = document.createElement('li');
  tile.className = 'niche-tile';
  tile.style.setProperty('--tilt', `${tilts[index % tilts.length]}deg`);
  tile.style.setProperty('--offset', `${offsets[index % offsets.length]}px`);
  const photo = document.createElement('span');
  photo.className = 'niche-photo';
  photo.setAttribute('aria-hidden', 'true');
  const sheet = Math.floor(index / 16) + 1;
  photo.style.setProperty('--sheet', `url("assets/niches/niche-sheet-${sheet}.jpg")`);
  photo.style.setProperty('--photo-x', `${(index % 4) * 100 / 3}%`);
  photo.style.setProperty('--photo-y', `${(Math.floor(index / 4) % 4) * 100 / 3}%`);
  const label = document.createElement('span');
  label.className = 'niche-name';
  label.textContent = name;
  tile.append(photo, label);
  collage.append(tile);
}

const touchHighlights = matchMedia('(hover: none)');
const highlightTargets = [...collage.children];
let highlightObserver;

function watchTouchHighlights() {
  highlightObserver?.disconnect();
  collage.classList.toggle('niche-scroll', touchHighlights.matches);
  if (!touchHighlights.matches) {
    for (const target of highlightTargets) target.classList.remove('is-scroll-focused');
    return;
  }
  if (!window.IntersectionObserver) return;

  // Use pixels to keep the highlight band tied to viewport height.
  const inset = Math.round(document.documentElement.clientHeight * 0.42);
  highlightObserver = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      target.classList.toggle('is-scroll-focused', intersectionRatio >= 0.24);
    }
  }, { rootMargin: `-${inset}px 0px`, threshold: 0.24 });
  for (const target of highlightTargets) highlightObserver.observe(target);
}

touchHighlights.addEventListener('change', watchTouchHighlights);
window.addEventListener('resize', () => {
  if (touchHighlights.matches) watchTouchHighlights();
});
watchTouchHighlights();

function openContact(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== '#contact') history.pushState(null, '', '#contact');
  document.querySelector('#contact-title').focus({ preventScroll: true });
  document.querySelector('#contact').scrollIntoView();
}

for (const action of document.querySelectorAll('.brand-header-action, .hero-closing-action')) {
  action.addEventListener('click', openContact);
}

initInquiry();

import('./plugins/ghalyan-motion/assets/runtime.js')
  .then(({ enhanceGhalyanMotion }) => enhanceGhalyanMotion())
  .catch((error) => console.warn('Ghalyan motion enhancement is unavailable.', error));
