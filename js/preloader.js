// Preloader with 3-column odometer digits, sequential statement reveal,
// and 5-slice glitch tear exit into the hero viewport.

export function initPreloader(onReveal) {
  const preloader = document.getElementById('preloader');
  if (!preloader) {
    document.body.classList.remove('loading');
    onReveal?.();
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finishImmediately = () => {
    document.body.classList.remove('loading');
    preloader.classList.add('is-done');
    onReveal?.();
  };

  if (prefersReducedMotion) {
    finishImmediately();
    return;
  }

  const stripH = document.getElementById('stripH');
  const stripT = document.getElementById('stripT');
  const stripO = document.getElementById('stripO');
  const loaderBar = document.getElementById('loaderBar');
  const words = Array.from(document.querySelectorAll('#loaderStatement .glitch-loader__word'));

  const setCounter = (value) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    const h = Math.floor(clamped / 100);
    const t = Math.floor((clamped % 100) / 10);
    const o = clamped % 10;

    if (stripH) stripH.style.transform = `translateY(${-h}em)`;
    if (stripT) stripT.style.transform = `translateY(${-t}em)`;
    if (stripO) stripO.style.transform = `translateY(${-o}em)`;
    if (loaderBar) loaderBar.style.width = `${clamped}%`;
  };

  // Reveal words sequentially across the loading window
  words.forEach((word, index) => {
    window.setTimeout(() => {
      word.classList.add('on');
    }, 140 + index * 170);
  });

  // Stepped ease curve that hits crisp intermediate readings before 100%
  const keyframes = [
    { t: 0.0, v: 0 },
    { t: 0.14, v: 18 },
    { t: 0.30, v: 39 },
    { t: 0.48, v: 64 },
    { t: 0.68, v: 83 },
    { t: 0.85, v: 96 },
    { t: 1.0, v: 100 }
  ];

  const totalDuration = 1350;
  const startTime = performance.now();
  let lastShown = -1;
  let revealed = false;

  const triggerExit = () => {
    if (revealed) return;
    revealed = true;
    setCounter(100);
    document.body.classList.remove('loading');
    preloader.classList.add('is-revealing');
    onReveal?.();

    window.setTimeout(() => {
      preloader.classList.add('is-done');
    }, 950);
  };

  const sampleProgress = (u) => {
    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      if (u >= a.t && u <= b.t) {
        const local = (u - a.t) / (b.t - a.t || 1);
        const eased = 1 - Math.pow(1 - local, 2.2);
        return a.v + (b.v - a.v) * eased;
      }
    }
    return 100;
  };

  const tick = (now) => {
    const elapsed = now - startTime;
    const u = Math.min(1, elapsed / totalDuration);
    const val = Math.round(sampleProgress(u));

    if (val !== lastShown) {
      lastShown = val;
      setCounter(val);
    }

    if (u < 1) {
      requestAnimationFrame(tick);
    } else {
      window.setTimeout(triggerExit, 220);
    }
  };

  requestAnimationFrame(tick);
}
