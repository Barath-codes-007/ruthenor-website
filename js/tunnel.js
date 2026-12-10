// Scroll-driven 3D Circular Orbital Carousel that unwinds sequentially per card
// into the settled 3x3 showcase grid across the 420vh #projects scroll track.

export function initTunnelShowcase(sectors, onSelectSector) {
  const section = document.getElementById('projects');
  const scene = document.getElementById('pScene');
  const world = document.getElementById('pWorld');
  const progressBar = document.getElementById('pProg');
  const pHead = section?.querySelector('.p-head');
  const tip = document.getElementById('pTip');
  const tipCat = document.getElementById('pTipCat');
  const tipTitle = document.getElementById('pTipTitle');
  const tipSub = document.getElementById('pTipSub');

  if (!section || !scene || !world || !sectors?.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = sectors.length;

  // Build 9 .p-card elements inside #pWorld
  world.innerHTML = '';
  const cards = sectors.map((item, idx) => {
    const card = document.createElement('div');
    card.className = 'p-card';
    card.dataset.index = String(idx);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${item.title} — ${item.cat}`);

    card.innerHTML = `
      <div class="face">
        <div class="thumb"><img src="${item.img}" alt="${item.cat} — ${item.title}" loading="eager" decoding="async" /></div>
        <span class="cat glass-chip">${item.cat}</span>
        <span class="play" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <path d="M7 17 17 7M8 7h9v9"/>
          </svg>
        </span>
        <span class="lbl">${item.title}</span>
      </div>
      <div class="face back"></div>
    `;

    const activate = () => onSelectSector?.(item);
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });

    const positionTip = (e) => {
      if (!tip) return;
      const tipW = tip.offsetWidth || 220;
      const tipH = tip.offsetHeight || 84;
      const x = Math.min(window.innerWidth - tipW - 14, e.clientX + 18);
      const y = Math.min(window.innerHeight - tipH - 14, e.clientY + 18);
      tip.style.transform = `translate3d(${Math.max(12, x)}px, ${Math.max(12, y)}px, 0)`;
    };

    card.addEventListener('pointerenter', (e) => {
      if (!tip || window.matchMedia('(pointer: coarse)').matches) return;
      if (tipCat) tipCat.textContent = item.cat;
      if (tipTitle) tipTitle.textContent = item.title;
      if (tipSub) tipSub.textContent = item.sub;
      positionTip(e);
      tip.classList.add('on');
    });

    card.addEventListener('pointermove', (e) => {
      if (!tip || !tip.classList.contains('on')) return;
      positionTip(e);
    });

    card.addEventListener('pointerleave', () => {
      tip?.classList.remove('on');
    });

    world.appendChild(card);
    return card;
  });

  window.addEventListener(
    'scroll',
    () => {
      tip?.classList.remove('on');
    },
    { passive: true }
  );

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let cardW = 443;
  let cardH = 249;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  };

  let targetProgress = 0;
  let currentProgress = reducedMotion ? 1 : 0;
  let rafId = 0;

  const computeScrollProgress = () => {
    if (reducedMotion) return 1;
    const rect = section.getBoundingClientRect();
    const totalScroll = Math.max(1, section.offsetHeight - vh);
    return clamp01(-rect.top / totalScroll);
  };

  function renderFrame(p) {
    if (progressBar) {
      progressBar.style.width = `${(p * 100).toFixed(2)}%`;
    }

    // Safe vertical band below .p-head for the settled 3x3 showcase grid
    const headBottom = pHead ? pHead.getBoundingClientRect().bottom : 240;
    const safeTop = Math.min(vh * 0.5, headBottom + 18);
    const availableH = Math.max(220, vh - safeTop - 42);
    const availableW = Math.max(280, vw - (vw < 640 ? 28 : 80));

    const cols = 3;
    const rows = 3;
    const colGap = vw < 640 ? 10 : 22;
    const rowGap = vw < 640 ? 12 : 20;

    const maxScaleByW = (availableW - colGap * (cols - 1)) / (cols * cardW);
    const maxScaleByH = (availableH - rowGap * (rows - 1)) / (rows * cardH);
    const gridScale = Math.min(0.61418, maxScaleByW, maxScaleByH);

    const cellW = cardW * gridScale + colGap;
    const cellH = cardH * gridScale + rowGap;
    const gridCenterY = safeTop + availableH * 0.5 - vh * 0.5;

    // Reference horizontal circular orbital parameters (scaled to viewport)
    const rx = vw < 640 ? vw * 1.45 : vw < 1024 ? vw * 1.35 : Math.min(1620, vw * 1.125);
    const rz = 2400;
    const zDeep = -7815;
    const orbitFlightSpan = 0.54;
    const staggerStep = 0.036;

    for (let i = 0; i < total; i++) {
      const card = cards[i];

      // Staggered per-card timeline along the circular orbit -> individual unwind to grid
      // Last card (i=8) completes settling into slot (2,2) around p = 0.918
      const enterAt = i * staggerStep; // 0.00 -> 0.288
      const orbitU = clamp01((p - enterAt) / orbitFlightSpan);
      const landStart = enterAt + 0.50;
      const landEnd = enterAt + 0.63;
      const morph = smoothstep(landStart, landEnd, p);

      // Horizontal 3D circular orbital revolution:
      // theta = 0 (far back -7815) -> pi/2 (left -rx) -> pi (front foreground +400)
      // -> 3pi/2 (right +rx) -> 2pi (loop back behind center)
      const theta = orbitU * Math.PI * 2;
      const ox = -rx * Math.sin(theta);
      const centerZ = -5415 + 3415 * Math.sin(Math.min(Math.PI * 0.5, theta * 0.5));
      const oz = centerZ - rz * Math.cos(theta);
      const oy = -145 - 245 * Math.cos(theta) + safeTop * 0.14;

      // Smooth continuous Y-rotation keeping .face visible (|rotY| <= 85deg):
      // angled -68.9deg on deep entry -> curves edge-on (+85deg) at left horizon
      // -> faces flat foreground (0deg) -> curves edge-on (-85deg) at right horizon -> 0deg grid
      const entryTiltY = -68.9;
      const horizonSwing = 85 * Math.sin(theta);
      const oRotY = lerp(entryTiltY, horizonSwing, smoothstep(0.06, 0.35, orbitU));

      // Opacity reveals rapidly from 0 once the card enters from deep background (z > -7815)
      const orbitOpacity = orbitU <= 0 ? 0 : smoothstep(zDeep, -6800, oz);

      // Target slot in settled 3x3 grid (row 0..2, col 0..2)
      const col = i % cols;
      const row = Math.floor(i / cols);
      const gx = (col - 1) * cellW;
      const gy = gridCenterY + (row - 1) * cellH;

      // Blend individual card from live circular orbit into its final 3x3 showcase position
      const x = lerp(ox, gx, morph);
      const y = lerp(oy, gy, morph);
      const z = lerp(oz, 0, morph);
      const rotY = lerp(oRotY, 0, morph);
      const scale = lerp(1, gridScale, morph);
      const alpha = lerp(orbitOpacity, 1, morph);

      card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(5)})`;
      card.style.opacity = alpha.toFixed(4);
      card.style.visibility = alpha > 0.01 ? 'visible' : 'hidden';
      card.style.pointerEvents = alpha > 0.25 ? 'auto' : 'none';
      card.style.zIndex = morph > 0.7 ? String(10 + i) : String(Math.round(900 + z * 0.08));
    }
  }

  function tick() {
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) < 0.0005) {
      currentProgress = targetProgress;
      renderFrame(currentProgress);
      rafId = 0;
      return;
    }

    currentProgress += diff * 0.16;
    renderFrame(currentProgress);
    rafId = requestAnimationFrame(tick);
  }

  const updateTargetFromScroll = () => {
    targetProgress = computeScrollProgress();
    if (reducedMotion) {
      currentProgress = targetProgress;
      renderFrame(currentProgress);
      return;
    }
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const measureLayout = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;

    if (vw < 640) {
      cardW = Math.max(210, Math.min(280, Math.round(vw * 0.54)));
    } else if (vw < 1024) {
      cardW = Math.round(Math.min(380, vw * 0.44));
    } else {
      cardW = 443;
    }
    cardH = Math.round(cardW * (249 / 443));

    const persp = Math.max(760, Math.min(1200, Math.round(vw * 0.814)));
    scene.style.perspective = `${persp}px`;

    for (const c of cards) {
      c.style.width = `${cardW}px`;
      c.style.height = `${cardH}px`;
      c.style.marginLeft = `${-cardW / 2}px`;
      c.style.marginTop = `${-cardH / 2}px`;
    }
  };

  measureLayout();
  window.addEventListener(
    'resize',
    () => {
      measureLayout();
      updateTargetFromScroll();
    },
    { passive: true }
  );

  window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
  currentProgress = computeScrollProgress();
  targetProgress = currentProgress;
  renderFrame(currentProgress);
}
