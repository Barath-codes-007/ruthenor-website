// Hero 3D tilting banner, depth-layered SVG shards, draggable spring physics,
// and scroll-driven sideways shard split + hero-copy dispersion.

// Per-shard scroll explosion profiles matching the reference 5-shard sideways split:
// shard 0 (left copy pane): drifts down-right & tilts back toward camera
// shard 1 (top center crimson shard): flies strongly right (+505px) & swings open
// shard 2 (upper founder portrait shard): flies right (+425px) & up (-212px) toward viewer
// shard 3 (lower torso shard): lifts upward (-192px) near center foreground
// shard 4 (right portrait shard): flies strongly sideways left (-595px) closing/crossing the split gap
const SHARD_SPLIT_PROFILES = [
  { start: 0.16, tx: 180, ty: 265, tz: 642, rx: 18.2, ry: -6.6, rz: 12.5, opDrop: 0.56 },
  { start: 0.12, tx: 505, ty: -37, tz: 443, rx: -0.3, ry: -31.4, rz: -12.2, opDrop: 0.60 },
  { start: 0.10, tx: 425, ty: -212, tz: 837, rx: -24.3, ry: -15.0, rz: 31.2, opDrop: 0.64 },
  { start: 0.08, tx: -26, ty: -192, tz: 624, rx: -16.6, ry: 3.0, rz: 5.7, opDrop: 0.67 },
  { start: 0.05, tx: -595, ty: -40, tz: 400, rx: 1.7, ry: 27.3, rz: -20.8, opDrop: 0.71 }
];

export function initHeroShards() {
  const hero = document.getElementById('hero');
  const banner = document.getElementById('heroBanner');
  if (!hero || !banner) return;

  const shards = Array.from(banner.querySelectorAll('.shard[data-depth]'));
  const heroCopy = banner.querySelector('.hero-copy');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const shardStates = shards.map((el, index) => {
    const depth = parseFloat(el.dataset.depth || '0');
    const profile = SHARD_SPLIT_PROFILES[index] || SHARD_SPLIT_PROFILES[SHARD_SPLIT_PROFILES.length - 1];
    return {
      el,
      depth,
      profile,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      baseX: 0,
      baseY: 0
    };
  });

  if (reducedMotion) {
    shardStates.forEach((s) => {
      s.el.style.transform = `translate3d(0, 0, ${s.depth}px)`;
      s.el.style.opacity = '1';
    });
    if (heroCopy) {
      heroCopy.style.transform = 'translate3d(0, 0, 40px)';
      heroCopy.style.opacity = '1';
    }
    return;
  }

  let targetTiltX = 0;
  let targetTiltY = 0;
  let curTiltX = 0;
  let curTiltY = 0;
  let targetScrollProgress = 0;
  let curScrollProgress = 0;
  let rafId = 0;
  let lastTime = performance.now();

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  const ensureRunning = () => {
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  hero.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetTiltY = Math.max(-1, Math.min(1, nx)) * 6.5;
      targetTiltX = -Math.max(-1, Math.min(1, ny)) * 4.5;
      ensureRunning();
    },
    { passive: true }
  );

  hero.addEventListener(
    'pointerleave',
    () => {
      targetTiltX = 0;
      targetTiltY = 0;
      ensureRunning();
    },
    { passive: true }
  );

  // Scroll progress across hero viewport height drives the sideways fracture split
  const onScroll = () => {
    const h = hero.offsetHeight || window.innerHeight || 900;
    targetScrollProgress = clamp01(window.scrollY / Math.max(1, h));
    ensureRunning();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  targetScrollProgress = clamp01(window.scrollY / Math.max(1, hero.offsetHeight || window.innerHeight || 900));
  curScrollProgress = targetScrollProgress;

  // Interactive shard dragging with underdamped spring return
  shardStates.forEach((state) => {
    const hitPaths = state.el.querySelectorAll('.hit');
    hitPaths.forEach((hit) => {
      hit.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.stopPropagation();
        state.dragging = true;
        state.pointerId = e.pointerId;
        state.startX = e.clientX;
        state.startY = e.clientY;
        state.baseX = state.x;
        state.baseY = state.y;
        state.vx = 0;
        state.vy = 0;
        state.el.classList.add('dragging');
        if (hit.setPointerCapture) {
          try {
            hit.setPointerCapture(e.pointerId);
          } catch {
            // Ignore synthetic/non-capturable pointer events
          }
        }
        ensureRunning();
      });

      const onPointerMove = (e) => {
        if (!state.dragging || e.pointerId !== state.pointerId) return;
        const dx = e.clientX - state.startX;
        const dy = e.clientY - state.startY;
        const nextX = state.baseX + Math.max(-180, Math.min(180, dx * 0.88));
        const nextY = state.baseY + Math.max(-140, Math.min(140, dy * 0.88));
        state.vx = (nextX - state.x) * 18;
        state.vy = (nextY - state.y) * 18;
        state.x = nextX;
        state.y = nextY;
        ensureRunning();
      };

      const finishDrag = (e) => {
        if (!state.dragging || (e.pointerId != null && e.pointerId !== state.pointerId)) return;
        state.dragging = false;
        state.pointerId = null;
        state.el.classList.remove('dragging');
        ensureRunning();
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', finishDrag, { passive: true });
      window.addEventListener('pointercancel', finishDrag, { passive: true });
    });
  });

  function tick(now) {
    const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;

    // Ease banner tilt and scroll split progression
    const tiltEase = 1 - Math.exp(-8.5 * dt);
    const scrollEase = 1 - Math.exp(-14 * dt);
    curTiltX += (targetTiltX - curTiltX) * tiltEase;
    curTiltY += (targetTiltY - curTiltY) * tiltEase;
    curScrollProgress += (targetScrollProgress - curScrollProgress) * scrollEase;

    banner.style.transform = `translate3d(0px, 0px, 0px) rotateX(${curTiltX.toFixed(3)}deg) rotateY(${curTiltY.toFixed(3)}deg)`;

    let activeMotion =
      Math.abs(targetTiltX - curTiltX) > 0.015 ||
      Math.abs(targetTiltY - curTiltY) > 0.015 ||
      Math.abs(targetScrollProgress - curScrollProgress) > 0.0015;

    // Scale sideways travel gracefully on narrower viewports so splits stay balanced
    const widthScale = Math.max(0.38, Math.min(1, window.innerWidth / 1360));
    const stiffness = 175;
    const damping = 13.5;

    for (const s of shardStates) {
      if (!s.dragging) {
        const ax = -stiffness * s.x - damping * s.vx;
        const ay = -stiffness * s.y - damping * s.vy;
        s.vx += ax * dt;
        s.vy += ay * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (
          Math.abs(s.x) < 0.05 &&
          Math.abs(s.y) < 0.05 &&
          Math.abs(s.vx) < 0.1 &&
          Math.abs(s.vy) < 0.1
        ) {
          s.x = 0;
          s.y = 0;
          s.vx = 0;
          s.vy = 0;
        } else {
          activeMotion = true;
        }
      } else {
        activeMotion = true;
      }

      const p = s.profile;
      const localU = clamp01((curScrollProgress - p.start) / (1 - p.start));
      // Match reference split onset so sideways gap separates immediately across y=150..450
      const splitEase = Math.pow(localU, 1.22);

      const parallaxX = (curTiltY / 6.5) * (s.depth * 0.55);
      const parallaxY = (-curTiltX / 4.5) * (s.depth * 0.45);

      const splitX = p.tx * splitEase * widthScale;
      const splitY = p.ty * splitEase * widthScale;
      const splitZ = p.tz * splitEase;

      const tx = s.x + parallaxX + splitX;
      const ty = s.y + parallaxY + splitY;
      const tz = s.depth + splitZ + (s.dragging ? 26 : 0);

      const rotX = -s.y * 0.06 + p.rx * splitEase;
      const rotY = s.x * 0.06 + p.ry * splitEase;
      const rotZ = s.x * 0.035 + p.rz * splitEase;

      const op = Math.max(0, 1 - p.opDrop * Math.pow(localU, 1.15));

      s.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
      s.el.style.opacity = op.toFixed(4);
    }

    // Hero title copy slides left (-120px), upward (-40px), forward (+90px), fading out by ~75% hero scroll
    if (heroCopy) {
      const copyU = clamp01(curScrollProgress / 0.72);
      const copyParallaxX = (curTiltY / 6.5) * 14;
      const copyParallaxY = (-curTiltX / 4.5) * 10;
      const copyX = copyParallaxX - 120 * copyU * widthScale;
      const copyY = copyParallaxY - 40 * copyU;
      const copyZ = 40 + 90 * copyU;
      const copyOp = Math.max(0, 1 - copyU);

      heroCopy.style.transform = `translate3d(${copyX.toFixed(2)}px, ${copyY.toFixed(2)}px, ${copyZ.toFixed(2)}px)`;
      heroCopy.style.opacity = copyOp.toFixed(4);
    }

    if (activeMotion) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  // Apply initial resting 3D coordinates immediately
  tick(performance.now());
}
