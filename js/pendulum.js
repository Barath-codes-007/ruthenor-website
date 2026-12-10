// Underdamped spring-pendulum physics for the hanging founder photograph (#hangSwing).
// Reacts to cursor hover sweep momentum/proximity, pointer drag/release, and touch swipe.

export function initPendulumFrame() {
  const swing = document.getElementById('hangSwing');
  if (!swing) return;

  const glare = document.getElementById('hangGlare');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  // Forensic physics constants from REA Section 04:
  // omega_n ≈ 6.26 rad/s (T ≈ 1.00 s), damping ratio zeta ≈ 0.103
  const OMEGA_N = 6.26;
  const STIFFNESS = OMEGA_N * OMEGA_N; // ~39.19 s^-2
  const DAMPING = 2 * 0.103 * OMEGA_N; // ~1.29 s^-1
  const MAX_Z = 30;
  const MAX_Y = 18;
  const MAX_X = 9;

  let zAngle = 0; // deg
  let zVel = 0; // deg/s
  let xAngle = 0;
  let targetXAngle = 0;

  let dragging = false;
  let pointerId = null;
  let dragStartX = 0;
  let dragStartAngle = 0;
  let lastDragTime = 0;
  let lastHoverX = null;
  let lastHoverTime = 0;
  let rafId = 0;
  let lastFrame = performance.now();

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const applyTransform = () => {
    const clampedZ = clamp(zAngle, -MAX_Z, MAX_Z);
    const rotY = clamp(0.59 * clampedZ, -MAX_Y, MAX_Y);
    const rotX = clamp(xAngle, -MAX_X, MAX_X);

    swing.style.transform = `rotateZ(${clampedZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;

    if (glare) {
      const shiftX = (rotY / MAX_Y) * 18;
      const shiftY = (rotX / MAX_X) * 12;
      glare.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`;
    }
  };

  const ensureRunning = () => {
    if (!rafId) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  function tick(now) {
    const dt = Math.min(0.032, Math.max(0.004, (now - lastFrame) / 1000));
    lastFrame = now;

    if (!dragging) {
      // Underdamped pendulum ODE: a = -omega_n^2 * theta - 2*zeta*omega_n * omega
      const acc = -STIFFNESS * zAngle - DAMPING * zVel;
      zVel += acc * dt;
      zAngle = clamp(zAngle + zVel * dt, -MAX_Z, MAX_Z);
    }

    // Smoothly relax X tilt
    xAngle += (targetXAngle - xAngle) * (1 - Math.exp(-10 * dt));
    applyTransform();

    const settled =
      !dragging &&
      Math.abs(zAngle) < 0.03 &&
      Math.abs(zVel) < 0.08 &&
      Math.abs(targetXAngle - xAngle) < 0.04;

    if (settled) {
      zAngle = 0;
      zVel = 0;
      xAngle = targetXAngle;
      applyTransform();
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  // Drag / Swipe / Throw interaction
  swing.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragging = true;
    pointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartAngle = zAngle;
    lastDragTime = performance.now();
    zVel = 0;
    swing.classList.add('grab');
    if (swing.setPointerCapture) {
      try {
        swing.setPointerCapture(e.pointerId);
      } catch {
        // Ignore non-capturable events
      }
    }
    ensureRunning();
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (dragging && e.pointerId === pointerId) {
        const now = performance.now();
        const dt = Math.max(0.005, (now - lastDragTime) / 1000);
        const dx = e.clientX - dragStartX;
        const rect = swing.getBoundingClientRect();
        const pivotSpan = Math.max(220, rect.height || 360);

        // Pulling bottom left rotates counter-clockwise (+Z / -Z aligned cleanly with pointer drag)
        const targetZ = clamp(dragStartAngle - (dx / pivotSpan) * 54, -MAX_Z, MAX_Z);
        const instantVel = (targetZ - zAngle) / dt;
        zVel = clamp(zVel * 0.45 + instantVel * 0.55, -260, 260);
        zAngle = targetZ;

        const ny = rect.height ? ((e.clientY - rect.top) / rect.height) * 2 - 1 : 0;
        targetXAngle = clamp(-ny * 5.5, -MAX_X, MAX_X);
        lastDragTime = now;
        ensureRunning();
      }
    },
    { passive: true }
  );

  const endDrag = (e) => {
    if (!dragging || (e.pointerId != null && e.pointerId !== pointerId)) return;
    dragging = false;
    pointerId = null;
    targetXAngle = 0;
    swing.classList.remove('grab');
    ensureRunning();
  };

  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });

  // Cursor sweep repulsion / hover momentum over the hanging frame
  swing.addEventListener(
    'pointermove',
    (e) => {
      if (dragging || e.pointerType === 'touch') return;
      const rect = swing.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const now = performance.now();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      if (lastHoverX !== null && lastHoverTime) {
        const dt = Math.max(0.008, (now - lastHoverTime) / 1000);
        const cursorVx = (e.clientX - lastHoverX) / dt; // px/s
        // Sweep across frame transfers proportional horizontal impulse into pendulum swing
        const impulse = clamp(-cursorVx * 0.045, -85, 85);
        zVel = clamp(zVel + impulse * dt * 11, -150, 150);
      }

      // Subtle repulsion tilt away from cursor quadrant
      targetXAngle = clamp(-ny * 4.2, -MAX_X, MAX_X);
      if (Math.abs(nx) > 0.15) {
        zVel = clamp(zVel + -nx * 1.4, -140, 140);
      }

      lastHoverX = e.clientX;
      lastHoverTime = now;
      ensureRunning();
    },
    { passive: true }
  );

  swing.addEventListener(
    'pointerleave',
    () => {
      lastHoverX = null;
      lastHoverTime = 0;
      targetXAngle = 0;
      ensureRunning();
    },
    { passive: true }
  );
}
