// Ambient atmospheric bokeh particles + 4-layer velocity-responsive
// crimson cursor sparks (radial glow, motion ribbon, electric arc, streak sparks)
// and click ripple rings.

export function initAmbient() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  initBokehCanvas(reducedMotion);
  if (!reducedMotion) {
    initSparkCursor();
    initClickRipples();
  }
}

function initBokehCanvas(reducedMotion) {
  const canvas = document.getElementById('bokeh');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const bokehCount = width < 768 ? 16 : 28;
  const orbs = Array.from({ length: bokehCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 18 + Math.random() * 56,
    vx: (Math.random() - 0.5) * 0.00018,
    vy: -0.00008 - Math.random() * 0.00022,
    alpha: 0.03 + Math.random() * 0.075,
    phase: Math.random() * Math.PI * 2,
    warm: Math.random() < 0.72
  }));

  const drawFrame = (t) => {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    for (const orb of orbs) {
      if (!reducedMotion) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -0.1) orb.y = 1.1;
        if (orb.x < -0.1) orb.x = 1.1;
        if (orb.x > 1.1) orb.x = -0.1;
      }

      const cx = orb.x * width;
      const cy = orb.y * height;
      const pulse = 0.78 + 0.22 * Math.sin(t * 0.0012 + orb.phase);
      const radius = orb.r * (0.94 + 0.06 * pulse);
      const a = orb.alpha * pulse;

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      if (orb.warm) {
        grad.addColorStop(0, `rgba(255, 36, 56, ${a.toFixed(4)})`);
        grad.addColorStop(0.55, `rgba(180, 14, 30, ${(a * 0.42).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(120, 0, 16, 0)');
      } else {
        grad.addColorStop(0, `rgba(255, 220, 224, ${(a * 0.6).toFixed(4)})`);
        grad.addColorStop(1, 'rgba(255, 40, 60, 0)');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
  };

  if (reducedMotion) {
    drawFrame(0);
    return;
  }

  let rafId = 0;
  const loop = (now) => {
    if (!document.hidden) {
      drawFrame(now);
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  });
}

function initSparkCursor() {
  const canvas = document.getElementById('spark-cursor');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Pointer telemetry & smoothed velocity
  let px = -999;
  let py = -999;
  let hasPointer = false;
  let prevVx = 0;
  let prevVy = 0;
  let glowAlpha = 0;
  let sparkBudget = 0;
  let lastMoveTime = 0;

  const ribbonPoints = [];
  const electricArcs = [];
  const sparks = [];
  let rafId = 0;
  let lastFrame = performance.now();

  const MAX_SPARKS = 140;
  const MAX_RIBBON = 18;
  const RIBBON_LIFE_MS = 220;
  const ARC_LIFE_MS = 135;

  const spawnStreak = (x, y, vx, vy, speedNorm, isBurst = false) => {
    if (sparks.length >= MAX_SPARKS) return;

    const baseAngle = Math.atan2(vy, vx);
    const spread = isBurst ? Math.PI : 0.95;
    const angle = baseAngle + (Math.random() - 0.5) * spread * 2;

    // Velocity-proportional launch speed with natural scatter
    const mag = isBurst
      ? 140 + Math.random() * 280
      : (75 + speedNorm * 240) * (0.45 + Math.random() * 0.85);

    // Opposite-trail drift mixed with perpendicular ejection
    const drift = isBurst ? 1 : -0.42;
    const sx = Math.cos(angle) * mag * (isBurst ? 1 : 0.65) + vx * drift * 0.25;
    const sy = Math.sin(angle) * mag * (isBurst ? 1 : 0.65) + vy * drift * 0.25;

    const isWhiteHot = Math.random() < (isBurst ? 0.3 : 0.22);
    const life = (isBurst ? 460 : 520) + Math.random() * 140;

    sparks.push({
      x,
      y,
      prevX: x,
      prevY: y,
      vx: sx,
      vy: sy,
      width: (isWhiteHot ? 1.5 : 2.1) + Math.random() * (0.7 + speedNorm * 0.5),
      age: 0,
      life,
      white: isWhiteHot,
      gravity: 170 + Math.random() * 140,
      drag: 0.94 - Math.random() * 0.03
    });
  };

  const spawnElectricArc = (x0, y0, x1, y1, intensity) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) return;

    const segments = Math.min(7, Math.max(3, Math.floor(dist / 16)));
    const nx = -dy / dist;
    const ny = dx / dist;
    const pts = [{ x: x0, y: y0 }];

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (Math.random() - 0.5) * Math.min(24, 6 + intensity * 14);
      pts.push({
        x: x0 + dx * t + nx * jitter,
        y: y0 + dy * t + ny * jitter
      });
    }
    pts.push({ x: x1, y: y1 });

    electricArcs.push({
      pts,
      age: 0,
      life: ARC_LIFE_MS,
      alpha: Math.min(0.6, 0.26 + intensity * 0.34),
      width: 0.72 + intensity * 0.45
    });
  };

  const ensureRunning = () => {
    if (!rafId) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(render);
    }
  };

  const handleMove = (clientX, clientY, now) => {
    if (!hasPointer) {
      px = clientX;
      py = clientY;
      hasPointer = true;
      lastMoveTime = now;
      return;
    }

    const dx = clientX - px;
    const dy = clientY - py;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;

    const dtSec = Math.max(0.004, Math.min(0.06, (now - lastMoveTime) / 1000));
    const vx = dx / dtSec;
    const vy = dy / dtSec;
    const speed = Math.hypot(vx, vy); // px/sec
    const speedNorm = Math.min(1, speed / 2200);

    // Detect sharp direction reversals or sudden acceleration spikes
    const prevSpeed = Math.hypot(prevVx, prevVy);
    let turnFactor = 0;
    if (prevSpeed > 180 && speed > 180) {
      const dot = (vx * prevVx + vy * prevVy) / (speed * prevSpeed);
      turnFactor = Math.max(0, 1 - dot) * 0.5; // 0 same dir, 1 reversal
    }
    const accelFactor = Math.max(0, (speed - prevSpeed) / 1800);

    // Smoothly lift radial glow toward speed target (caps near 0.13)
    const targetGlow = Math.min(0.13, 0.014 + speedNorm * 0.116 + turnFactor * 0.04);
    glowAlpha = Math.max(glowAlpha, targetGlow);

    // Append ribbon vertex
    ribbonPoints.push({ x: clientX, y: clientY, age: 0 });
    if (ribbonPoints.length > MAX_RIBBON) ribbonPoints.shift();

    // Velocity-proportional spark spawn budget:
    // slow drift (~120 px/s) -> 0-1 sparse embers; fast whip (>1500 px/s) or corner snap -> rich bursts
    const distanceFactor = dist * (0.04 + speedNorm * 0.13);
    const kineticBonus = turnFactor * 2.8 + accelFactor * 1.6;
    sparkBudget += distanceFactor + kineticBonus;

    const spawnCount = Math.min(7, Math.floor(sparkBudget));
    sparkBudget -= spawnCount;

    for (let i = 0; i < spawnCount; i++) {
      const frac = spawnCount > 1 ? i / spawnCount : 1;
      const sx = px + dx * frac + (Math.random() - 0.5) * 4;
      const sy = py + dy * frac + (Math.random() - 0.5) * 4;
      spawnStreak(sx, sy, vx, vy, speedNorm, false);
    }

    // Occasional jagged crimson micro-arc on fast whips or sudden direction reversals
    if (dist > 14 && (speedNorm > 0.22 || turnFactor > 0.38)) {
      if (Math.random() < 0.45 + speedNorm * 0.4) {
        spawnElectricArc(px, py, clientX, clientY, Math.min(1, speedNorm + turnFactor));
      }
    }

    px = clientX;
    py = clientY;
    prevVx = vx;
    prevVy = vy;
    lastMoveTime = now;
    ensureRunning();
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      handleMove(e.clientX, e.clientY, performance.now());
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    (e) => {
      const x = e.clientX;
      const y = e.clientY;
      px = x;
      py = y;
      hasPointer = true;
      lastMoveTime = performance.now();
      glowAlpha = Math.max(glowAlpha, 0.125);

      const burstCount = 12;
      for (let i = 0; i < burstCount; i++) {
        spawnStreak(x, y, (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 300, 0.9, true);
      }
      spawnElectricArc(x - 16, y - 6, x + 16, y + 6, 0.9);
      ensureRunning();
    },
    { passive: true }
  );

  const render = (now) => {
    const dtMs = Math.min(40, Math.max(1, now - lastFrame));
    const dtSec = dtMs / 1000;
    const frameScale = dtMs / 16.667;
    lastFrame = now;

    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    // 1. Soft crimson radial cursor aura (~0.875 per 16ms frame decay)
    if (hasPointer && glowAlpha > 0.0028) {
      const grad = ctx.createRadialGradient(px, py, 0, px, py, 70);
      grad.addColorStop(0, `rgba(255, 0, 30, ${glowAlpha.toFixed(4)})`);
      grad.addColorStop(0.52, `rgba(185, 0, 22, ${(glowAlpha * 0.36).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(120, 0, 14, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, 70, 0, Math.PI * 2);
      ctx.fill();

      glowAlpha *= Math.pow(0.875, frameScale);
      if (glowAlpha <= 0.0028) glowAlpha = 0;
    }

    // 2. Crimson motion ribbon connecting recent cursor path
    for (let i = ribbonPoints.length - 1; i >= 0; i--) {
      ribbonPoints[i].age += dtMs;
      if (ribbonPoints[i].age >= RIBBON_LIFE_MS) {
        ribbonPoints.splice(i, 1);
      }
    }

    if (ribbonPoints.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < ribbonPoints.length; i++) {
        const a = ribbonPoints[i - 1];
        const b = ribbonPoints[i];
        const lifeFrac = Math.max(0, 1 - b.age / RIBBON_LIFE_MS);
        const alpha = 0.55 * lifeFrac;
        ctx.strokeStyle = `rgba(160, 0, 18, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, 5 * lifeFrac);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // 3. Jagged electric crimson arc polylines
    for (let i = electricArcs.length - 1; i >= 0; i--) {
      const arc = electricArcs[i];
      arc.age += dtMs;
      if (arc.age >= arc.life) {
        electricArcs.splice(i, 1);
        continue;
      }
      const fade = 1 - arc.age / arc.life;
      ctx.strokeStyle = `rgba(255, 32, 32, ${(arc.alpha * fade).toFixed(3)})`;
      ctx.lineWidth = arc.width;
      ctx.beginPath();
      ctx.moveTo(arc.pts[0].x, arc.pts[0].y);
      for (let j = 1; j < arc.pts.length; j++) {
        ctx.lineTo(arc.pts[j].x, arc.pts[j].y);
      }
      ctx.stroke();
    }

    // 4. Velocity-stretched white & crimson spark streaks with downward gravity
    ctx.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dtMs;
      if (s.age >= s.life) {
        sparks.splice(i, 1);
        continue;
      }

      const t = s.age / s.life;
      const alpha = Math.pow(1 - t, 1.35);

      s.prevX = s.x;
      s.prevY = s.y;

      const damp = Math.pow(s.drag, frameScale);
      s.vx *= damp;
      s.vy = s.vy * damp + s.gravity * dtSec;
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;

      // Velocity-stretched streak behind head
      const tailFactor = 0.042;
      const tx = s.x - s.vx * tailFactor;
      const ty = s.y - s.vy * tailFactor;

      ctx.strokeStyle = s.white
        ? `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`
        : `rgba(255, 32, 32, ${(alpha * 0.9).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.35, s.width * (1 - t * 0.88));
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';

    // Stop loop completely when idle to keep CPU at 0%
    if (
      glowAlpha <= 0.0028 &&
      ribbonPoints.length === 0 &&
      electricArcs.length === 0 &&
      sparks.length === 0
    ) {
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(render);
  };
}

function initClickRipples() {
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const ring = document.createElement('span');
      ring.className = 'pf-ripple';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);

      const cleanup = () => ring.remove();
      ring.addEventListener('animationend', cleanup, { once: true });
      window.setTimeout(cleanup, 650);
    },
    { passive: true }
  );
}
