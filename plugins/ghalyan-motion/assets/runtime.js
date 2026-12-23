import { animateMotion, waapi } from './engines.js';

const ease = [0.22, 1, 0.36, 1];
const pausePath = 'M8 5 L8 19 M16 5 L16 12 L16 19';
const playPath = 'M8 5 L8 19 M8 5 L18 12 L8 19';
let initialized = false;

const random = (min, max) => min + Math.random() * (max - min);
const frame = (x, y, angle) => `translate3d(${x}vw, ${y}vh, 0) rotate(${angle}deg)`;

function enhanceHero(preference) {
  const hero = document.querySelector('.hero');
  const layer = hero?.querySelector('.hero-questions');
  if (!layer) return;

  const button = hero.querySelector('.motion-button');
  const label = button?.querySelector('.motion-label');
  const glyph = button?.querySelector('.motion-icon path');
  const marks = Array.from({ length: 14 }, (_, index) => {
    const left = index % 2 === 0;
    const direction = left ? 1 : -1;
    const mark = document.createElement('span');
    const opacity = random(0.11, 0.2);
    const angle = direction * random(12, 30);

    mark.className = 'question-mark';
    mark.textContent = '?';
    mark.style.setProperty('--mark-size', `${random(48, 134)}px`);
    mark.style.setProperty('--mark-top', `${random(10, 80)}%`);
    mark.style.setProperty('--mark-color', left ? '#61834b' : '#998d75');
    mark.style.setProperty('--still-x', `${random(left ? 1 : 75, left ? 22 : 96)}%`);
    mark.style.setProperty('--still-angle', `${angle}deg`);
    mark.style.setProperty('--still-opacity', `${opacity * 0.58}`);
    layer.append(mark);

    return {
      mark,
      duration: random(19000, 30000),
      phase: index / 14,
      opacity,
      path: [
        frame(left ? -15 : 106, 0, angle),
        frame(left ? random(11, 23) : random(71, 84), random(-7, 7), angle * 0.4),
        frame(left ? random(41, 59) : random(30, 51), random(-10, 9), -angle * 0.35),
        frame(left ? 106 : -15, random(-12, 15), -angle),
      ],
    };
  });
  layer.classList.add('has-marks');

  let effects = [];
  let paused = false;
  const bounds = hero.getBoundingClientRect();
  let visible = bounds.bottom > 0 && bounds.top < window.innerHeight;

  function syncHero() {
    const reduce = preference.matches;
    if (button) button.hidden = reduce;
    if (reduce) {
      for (const effect of effects) effect.revert();
      effects = [];
      layer.classList.remove('is-drifting');
      return;
    }

    if (effects.length === 0 && visible && !document.hidden && !paused) {
      layer.classList.add('is-drifting');
      effects = marks.map(({ mark, duration, phase, opacity, path }) => {
        const effect = waapi.animate(mark, {
          transform: path,
          opacity: [0, opacity, opacity * 0.8, 0],
          ease: 'linear',
          duration,
          loop: true,
          autoplay: false,
        });
        effect.seek(duration * phase, true);
        return effect;
      });
    }

    for (const effect of effects) {
      if (visible && !document.hidden && !paused) effect.resume();
      else effect.pause();
    }
  }

  button?.addEventListener('click', () => {
    paused = !paused;
    if (label) label.textContent = paused ? 'Resume motion' : 'Pause motion';
    glyph?.setAttribute('d', paused ? playPath : pausePath);
    syncHero();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncHero();
  }).observe(hero);
  preference.addEventListener('change', syncHero);
  document.addEventListener('visibilitychange', syncHero);
  syncHero();
}

function enhanceEntrances(preference) {
  const running = new Map();

  function enter(element, fromTransform, duration, delay = 0) {
    const animation = animateMotion(element, {
      transform: [fromTransform, 'none'],
      opacity: [0.75, 1],
    }, { duration, delay, ease });
    running.set(element, animation);
    const release = () => {
      if (running.get(element) === animation) running.delete(element);
    };
    animation.finished.then(release, release);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (preference.matches || target.contains(document.activeElement)) continue;
      const delay = target.matches('.deck, .form-panel') ? 0.05 : 0;
      enter(target, 'translateY(13px)', 0.48, delay);
    }
  }, { rootMargin: '0px 0px -4% 0px' });

  for (const target of document.querySelectorAll('.reveal')) {
    if (target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target);
  }

  const dialog = document.querySelector('#demo-dialog');
  const dialogBody = dialog?.querySelector('.dialog-inner');
  if (dialogBody) {
    new MutationObserver(() => {
      running.get(dialogBody)?.cancel();
      if (dialog.open && !preference.matches) {
        enter(dialogBody, 'translateY(9px) scale(0.985)', 0.32);
      }
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  }

  preference.addEventListener('change', () => {
    if (preference.matches) {
      for (const animation of running.values()) animation.cancel();
      running.clear();
    }
  });
}

export function enhanceGhalyanMotion() {
  if (initialized || !Element.prototype.animate || !window.IntersectionObserver) return;
  initialized = true;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  enhanceHero(preference);
  enhanceEntrances(preference);
}
