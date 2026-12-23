const story = document.querySelector('.hero-story');
const stage = story.querySelector('.hero');
const caption = story.querySelector('.story-phase');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const frameCount = 181;
let pendingFrame = 0;
let previousFrame = -1;

const clamp = (value) => Math.min(1, Math.max(0, value));

function easeBetween(progress, start, end) {
  const t = clamp((progress - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function updateStory() {
  pendingFrame = 0;
  const travel = Math.max(1, story.offsetHeight - stage.offsetHeight);
  const progress = clamp(-story.getBoundingClientRect().top / travel);
  const frame = reducedMotion.matches ? frameCount - 1 : Math.round(progress * (frameCount - 1));
  if (previousFrame === frame) return;
  previousFrame = frame;

  const playhead = frame / (frameCount - 1);
  const straighten = easeBetween(playhead, .08, .85);
  const dashboard = easeBetween(playhead, .29, .63);
  const orders = easeBetween(playhead, .56, .9);
  story.style.setProperty('--story-progress', playhead);
  story.style.setProperty('--paper', 1 - easeBetween(playhead, .53, .68));
  story.style.setProperty('--dashboard', dashboard);
  story.style.setProperty('--order-panel', orders);
  story.style.setProperty('--story-pitch', `${20 * (1 - straighten)}deg`);
  story.style.setProperty('--story-yaw', `${-12 * (1 - straighten)}deg`);
  story.style.setProperty('--story-angle', `${-7 * (1 - straighten)}deg`);
  story.style.setProperty('--story-scale', .86 + straighten * .14);
  const phase = playhead < .3 ? 'paper' : playhead < .7 ? 'stock' : 'orders';
  if (story.dataset.phase !== phase) {
    story.dataset.phase = phase;
    caption.textContent = { paper: 'Paper register', stock: 'Stock tracking', orders: 'Stock and orders' }[phase];
  }
}

function scheduleStory() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateStory);
}

function applyMotionPreference() {
  story.classList.toggle('is-scrubbable', !reducedMotion.matches);
  scheduleStory();
}

function setUpJarPreview() {
  const image = story.querySelector('.story-jar');
  const header = document.querySelector('.brand-header');
  const portfolio = document.querySelector('#portfolio');
  const framesPerSecond = 30;
  const durationSeconds = 10;
  const originalEndFrame = 202;
  const frames = Array.from({ length: framesPerSecond * durationSeconds }, (_, index) => {
    if (index === 0) return image.getAttribute('src');
    if (index === framesPerSecond * durationSeconds - 1) return 'assets/hero/frames/jar-202.webp';
    return `assets/hero/frames-smooth/jar-${String(index + 1).padStart(3, '0')}.webp`;
  });

  const available = new Set([0]);
  const requested = new Set([0]);
  let targetFrame = 0;
  let shownFrame = 0;
  let direction = 1;
  let request = 0;
  let loading = 0;
  story.dataset.jarFrame = '1';
  story.dataset.jarShot = 'opening';

  function updateHeader() {
    const headerHeight = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const atPortfolio = portfolio.getBoundingClientRect().top <= headerHeight + 1;
    const next = atPortfolio ? 'complete' : story.dataset.jarShot === 'opening' ? 'intro' : 'playing';
    if (header.dataset.stage !== next) header.dataset.stage = next;
  }

  function showFrame() {
    const step = Math.sign(targetFrame - shownFrame);
    let next = targetFrame;
    while (next !== shownFrame && !available.has(next)) next -= step;
    if (next === shownFrame) return;
    shownFrame = next;
    image.src = frames[shownFrame];
    story.dataset.jarFrame = String(shownFrame + 1);
    // Keep the shot transitions aligned with the original render timeline.
    const number = 1 + shownFrame * (originalEndFrame - 1) / (frames.length - 1);
    story.classList.toggle('is-jar-burst', number >= 27);
    const cover = easeBetween(number, 29, 36) * (1 - easeBetween(number, 53, 57));
    story.style.setProperty('--jar-cover', cover);
    story.classList.toggle('is-jar-ending', number > 191);
    story.classList.toggle('is-jar-action-visible', number > 198);
    story.classList.toggle('is-jar-falling', number > 181);
    story.style.setProperty('--jar-ending-progress', easeBetween(number, 181, 193));
    story.style.setProperty('--jar-slogan', easeBetween(number, 191, 196));
    story.style.setProperty('--jar-accent', easeBetween(number, 194, 198));
    story.style.setProperty('--jar-action', easeBetween(number, 198, 202));
    if (number < 27) story.dataset.jarShot = 'opening';
    else if (number < 36) story.dataset.jarShot = 'cracks';
    else if (number <= 53) story.dataset.jarShot = 'dust';
    else story.dataset.jarShot = 'papers';
  }

  function update() {
    request = 0;
    const distance = Math.max(1, story.offsetHeight - stage.offsetHeight);
    const travel = -story.getBoundingClientRect().top;
    const progress = reducedMotion.matches ? 0 : clamp(travel / distance);
    const next = Math.round(progress * (frames.length - 1));
    if (next !== targetFrame) direction = next > targetFrame ? 1 : -1;
    targetFrame = next;
    showFrame();
    updateHeader();
    preloadNearbyFrames();
  }

  function schedule() {
    if (!request) request = requestAnimationFrame(update);
  }

  function preloadFrame(index) {
    if (loading >= 4 || index < 0 || index >= frames.length || requested.has(index)) return;
    requested.add(index);
    loading += 1;
    const frame = new Image();
    frame.fetchPriority = index === targetFrame ? 'high' : 'low';
    function finish() {
      loading -= 1;
      preloadNearbyFrames();
    }
    frame.src = frames[index];
    frame.decode().then(() => {
      available.add(index);
      schedule();
      finish();
    }, finish);
  }

  function preloadNearbyFrames() {
    if (reducedMotion.matches) return;
    preloadFrame(targetFrame);
    for (let offset = 1; offset <= 16 && loading < 4; offset += 1) {
      preloadFrame(targetFrame + direction * offset);
      preloadFrame(targetFrame - direction * offset);
    }
  }

  function applyPreference() {
    story.classList.toggle('is-jar-scrubbable', !reducedMotion.matches);
    updateHeader();
    schedule();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', applyPreference);
  applyPreference();
}

if (story.hasAttribute('data-jar-preview')) {
  setUpJarPreview();
} else {
  reducedMotion.addEventListener('change', applyMotionPreference);
  window.addEventListener('scroll', scheduleStory, { passive: true });
  window.addEventListener('resize', scheduleStory);
  applyMotionPreference();
}
