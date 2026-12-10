// Organic symbiote/liquid canvas surface for the primary #venomBtn CTA.
// Draws a closed quadraticCurveTo contour mesh reacting to pointer proximity, hover, and press.

export function initLiquidButton() {
  const btn = document.getElementById('venomBtn');
  const canvas = document.getElementById('venomCanvas');
  if (!btn || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = canvas.width; // 340
  const H = canvas.height; // 180
  const CX = W * 0.5;
  const CY = H * 0.5;
  const RX = 108; // half button width ~220px
  const RY = 29; // half button height ~60px
  const CORNER_R = 29;

  // Build N perimeter control points along rounded pill contour
  const NUM_POINTS = 28;
  const nodes = Array.from({ length: NUM_POINTS }, (_, i) => {
    const theta = (i / NUM_POINTS) * Math.PI * 2;
    const base = pillPointAtAngle(theta, RX, RY, CORNER_R);
    return {
      theta,
      bx: CX + base.x,
      by: CY + base.y,
      nx: base.nx,
      ny: base.ny,
      disp: 0,
      vel: 0,
      phase: i * 0.72
    };
  });

  let hovered = false;
  let pressed = false;
  let pointerX = CX;
  let pointerY = CY;
  let glowX = CX;
  let glowY = CY;
  let glowIntensity = 0.35;
  let targetGlowIntensity = 0.35;
  let lastTime = performance.now();
  let rafId = 0;

  function pillPointAtAngle(theta, rx, ry, r) {
    // Parametric stadium / super-pill boundary
    const halfStraight = Math.max(1, rx - r);
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // Smooth rounded rectangle projection along ray (cos, sin)
    const signX = cos >= 0 ? 1 : -1;
    const signY = sin >= 0 ? 1 : -1;
    const xRaw = cos * rx;
    const yRaw = sin * ry;

    if (Math.abs(xRaw) <= halfStraight) {
      const x = xRaw;
      const y = signY * ry;
      return { x, y, nx: 0, ny: signY };
    }

    const cx = signX * halfStraight;
    const dx = xRaw - cx;
    const dy = yRaw;
    const len = Math.hypot(dx, dy) || 1;
    const nx = dx / len;
    const ny = dy / len;
    return {
      x: cx + nx * r,
      y: ny * r,
      nx,
      ny
    };
  }

  const mapPointerToCanvas = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = ((e.clientX - rect.left) / rect.width) * W;
    pointerY = ((e.clientY - rect.top) / rect.height) * H;
  };

  btn.addEventListener('pointerenter', (e) => {
    hovered = true;
    targetGlowIntensity = 0.9;
    mapPointerToCanvas(e);
  });

  btn.addEventListener('pointermove', (e) => {
    hovered = true;
    targetGlowIntensity = 0.95;
    mapPointerToCanvas(e);
  });

  btn.addEventListener('pointerleave', () => {
    hovered = false;
    pressed = false;
    targetGlowIntensity = 0.35;
    pointerX = CX;
    pointerY = CY;
  });

  btn.addEventListener('pointerdown', (e) => {
    pressed = true;
    mapPointerToCanvas(e);
    for (const node of nodes) {
      const dist = Math.hypot(node.bx - pointerX, node.by - pointerY);
      const impulse = Math.max(0, 1 - dist / 140) * -28;
      node.vel += impulse * 6;
    }
  });

  window.addEventListener(
    'pointerup',
    () => {
      if (!pressed) return;
      pressed = false;
      for (const node of nodes) {
        node.vel += 42;
      }
    },
    { passive: true }
  );

  const render = (now) => {
    const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;
    const t = now * 0.0022;

    glowX += (pointerX - glowX) * (1 - Math.exp(-10 * dt));
    glowY += (pointerY - glowY) * (1 - Math.exp(-10 * dt));
    glowIntensity += (targetGlowIntensity - glowIntensity) * (1 - Math.exp(-7 * dt));

    ctx.clearRect(0, 0, W, H);

    // Update organic spring displacements
    const stiffness = 140;
    const damping = 9.5;

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      let targetDisp = 0;

      if (!reducedMotion) {
        // Subtle symbiote breathing
        targetDisp += Math.sin(t + node.phase) * (hovered ? 2.2 : 0.85);
        targetDisp += Math.cos(t * 1.4 - node.phase * 0.7) * (hovered ? 1.4 : 0.45);

        if (hovered) {
          const d = Math.hypot(node.bx - glowX, node.by - glowY);
          const pull = Math.max(0, 1 - d / 110);
          targetDisp += pull * pull * (pressed ? -4.5 : 8.5);
        }
      }

      const acc = -stiffness * (node.disp - targetDisp) - damping * node.vel;
      node.vel += acc * dt;
      node.disp = Math.max(-10, Math.min(14, node.disp + node.vel * dt));
    }

    // Neighbor coupling pass for fluid viscosity
    for (let i = 0; i < nodes.length; i++) {
      const prev = nodes[(i - 1 + nodes.length) % nodes.length];
      const next = nodes[(i + 1) % nodes.length];
      nodes[i].disp = nodes[i].disp * 0.78 + (prev.disp + next.disp) * 0.11;
    }

    const pts = nodes.map((n) => ({
      x: n.bx + n.nx * n.disp,
      y: n.by + n.ny * n.disp
    }));

    // Closed quadraticCurveTo contour loop
    ctx.beginPath();
    const firstMidX = (pts[pts.length - 1].x + pts[0].x) * 0.5;
    const firstMidY = (pts[pts.length - 1].y + pts[0].y) * 0.5;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < pts.length; i++) {
      const nextPt = pts[(i + 1) % pts.length];
      const midX = (pts[i].x + nextPt.x) * 0.5;
      const midY = (pts[i].y + nextPt.y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    ctx.closePath();

    // Crimson symbiote fill + pointer-tracking radial sheen
    const baseGrad = ctx.createLinearGradient(CX - RX, CY - RY, CX + RX, CY + RY);
    baseGrad.addColorStop(0, hovered ? '#28060c' : '#140609');
    baseGrad.addColorStop(0.5, hovered ? '#a31522' : '#6c0b16');
    baseGrad.addColorStop(1, '#120508');
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Inner specular highlight tracking cursor
    ctx.save();
    ctx.clip();
    const rad = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, 125);
    rad.addColorStop(0, `rgba(255, 42, 59, ${(0.72 * glowIntensity).toFixed(3)})`);
    rad.addColorStop(0.5, `rgba(180, 16, 32, ${(0.35 * glowIntensity).toFixed(3)})`);
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(glowX, glowY, 125, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Luminous symbiote rim stroke
    ctx.strokeStyle = hovered
      ? 'rgba(255, 120, 130, 0.55)'
      : 'rgba(255, 120, 130, 0.25)';
    ctx.lineWidth = hovered ? 1.5 : 1.15;
    ctx.stroke();

    if (!reducedMotion) {
      rafId = requestAnimationFrame(render);
    }
  };

  rafId = requestAnimationFrame(render);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId && !reducedMotion) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  });
}
