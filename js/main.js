import { initPreloader } from './preloader.js';
import { initAmbient } from './ambient.js';
import { initHeroShards } from './hero-shards.js';
import { initTunnelShowcase } from './tunnel.js';
import { initPendulumFrame } from './pendulum.js';
import { initLiquidButton } from './liquid-button.js';

const SECTORS = [
  {
    cat: 'Artificial Intelligence',
    title: 'Neural Foundation Engines',
    sub: 'Custom Model Architecture & Reasoning',
    img: 'public/images/sectors/sector-01-ai.jpg'
  },
  {
    cat: 'Advanced Computing',
    title: 'Heterogeneous Compute Fabric',
    sub: 'High-Throughput Parallel Workloads',
    img: 'public/images/sectors/sector-02-computing.jpg'
  },
  {
    cat: 'Cybersecurity',
    title: 'Zero-Trust Mesh Perimeter',
    sub: 'Threat Defense & Continuous Verification',
    img: 'public/images/sectors/sector-03-cybersecurity.jpg'
  },
  {
    cat: 'Software Engineering',
    title: 'Distributed Platform Core',
    sub: 'Modular Architecture & Resilient APIs',
    img: 'public/images/sectors/sector-04-software.jpg'
  },
  {
    cat: 'Scientific Research',
    title: 'Computational Modeling Lab',
    sub: 'Numerical Simulation & Method Synthesis',
    img: 'public/images/sectors/sector-05-science.jpg'
  },
  {
    cat: 'Technology Innovation',
    title: 'Applied Prototyping Studio',
    sub: 'Rapid Concept-to-System Engineering',
    img: 'public/images/sectors/sector-06-innovation.jpg'
  },
  {
    cat: 'Applied Cryptography',
    title: 'Verifiable Protocol Suite',
    sub: 'End-to-End Integrity & Key Infrastructure',
    img: 'public/images/sectors/sector-07-cryptography.jpg'
  },
  {
    cat: 'Data Intelligence',
    title: 'Autonomous Telemetry Mesh',
    sub: 'Real-Time Observability & Signal Routing',
    img: 'public/images/sectors/sector-08-data.jpg'
  },
  {
    cat: 'Edge & Cloud Systems',
    title: 'Deterministic Runtime Layer',
    sub: 'Isolated Execution & Fault Recovery',
    img: 'public/images/sectors/sector-09-edge-cloud.jpg'
  }
];

const TOOLKIT_ROW_1 = [
  { code: 'PT', name: 'PyTorch', bg: 'linear-gradient(135deg,#ee4c2c,#7a1118)' },
  { code: 'RS', name: 'Rust', bg: 'linear-gradient(135deg,#cf4726,#2b1014)' },
  { code: 'TS', name: 'TypeScript', bg: 'linear-gradient(135deg,#2d6cdf,#14254a)' },
  { code: 'CU', name: 'CUDA Kernels', bg: 'linear-gradient(135deg,#4e9a19,#152a12)' },
  { code: 'LV', name: 'LLVM / MLIR', bg: 'linear-gradient(135deg,#a31515,#31070d)' },
  { code: 'K8', name: 'Kubernetes', bg: 'linear-gradient(135deg,#326ce5,#132145)' },
  { code: 'WG', name: 'WebGPU', bg: 'linear-gradient(135deg,#ff2a3b,#4a0912)' },
  { code: 'GO', name: 'Go Systems', bg: 'linear-gradient(135deg,#00add8,#112d3d)' }
];

const TOOLKIT_ROW_2 = [
  { code: 'ZT', name: 'Zero-Trust IAM', bg: 'linear-gradient(135deg,#ff2a3b,#5c0912)' },
  { code: 'PQ', name: 'Post-Quantum TLS', bg: 'linear-gradient(135deg,#8f1122,#24060b)' },
  { code: 'JX', name: 'JAX / XLA', bg: 'linear-gradient(135deg,#5a4fcf,#1b1742)' },
  { code: 'PG', name: 'PostgreSQL', bg: 'linear-gradient(135deg,#336791,#142334)' },
  { code: 'EB', name: 'eBPF Telemetry', bg: 'linear-gradient(135deg,#c94f1e,#3b1109)' },
  { code: 'WA', name: 'WebAssembly', bg: 'linear-gradient(135deg,#654ff0,#1d144a)' },
  { code: 'DK', name: 'OCI Containers', bg: 'linear-gradient(135deg,#2496ed,#0d2b45)' },
  { code: 'FS', name: 'Formal Verification', bg: 'linear-gradient(135deg,#b51829,#2b070e)' }
];

function populateToolkitMarquees() {
  const renderRow = (elId, items) => {
    const track = document.getElementById(elId);
    if (!track) return;
    const doubled = [...items, ...items];
    track.innerHTML = doubled
      .map(
        (item) =>
          `<div class="tool glass-chip"><span class="ic" style="background:${item.bg}">${item.code}</span><span>${item.name}</span></div>`
      )
      .join('');
  };

  renderRow('marquee-row-1', TOOLKIT_ROW_1);
  renderRow('marquee-row-2', TOOLKIT_ROW_2);
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 3600);
}

function initReveals() {
  const items = Array.from(document.querySelectorAll('[data-reveal]'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return () => items.forEach((el) => el.classList.add('in'));
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
  );

  items.forEach((el) => io.observe(el));

  return () => {
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('in');
        io.unobserve(el);
      }
    });
  };
}

function initStatsCounter() {
  const statsSection = document.getElementById('stats');
  if (!statsSection) return;
  const counters = Array.from(statsSection.querySelectorAll('[data-count]'));
  if (!counters.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let animated = false;

  const runCount = () => {
    if (animated) return;
    animated = true;

    if (reducedMotion) {
      counters.forEach((el) => {
        el.textContent = el.dataset.count || '0';
      });
      return;
    }

    const duration = 1050;
    const start = performance.now();

    const step = (now) => {
      const u = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - u, 3);
      counters.forEach((el) => {
        const target = parseInt(el.dataset.count || '0', 10);
        el.textContent = String(Math.round(target * eased));
      });
      if (u < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    runCount();
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        runCount();
        io.disconnect();
      }
    },
    { threshold: 0.35 }
  );
  io.observe(statsSection);
}

function initSpotlights() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.stat-panel, .glass-card').forEach((card) => {
    card.addEventListener(
      'pointermove',
      (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x.toFixed(1)}px`);
        card.style.setProperty('--my', `${y.toFixed(1)}px`);
      },
      { passive: true }
    );
  });
}

function initNavigation() {
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('navMenuBtn');
  const drawer = document.getElementById('navDrawer');
  const navLinks = Array.from(document.querySelectorAll('#navLinks a'));

  // Mobile drawer open/close
  const setDrawer = (open) => {
    if (!menuBtn || !drawer) return;
    drawer.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  };

  menuBtn?.addEventListener('click', () => {
    const isOpen = drawer?.classList.contains('open');
    setDrawer(!isOpen);
  });

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });

  // Hide navbar on downward scroll; reveal immediately on upward scroll or near top
  let lastY = window.scrollY;
  const sections = navLinks
    .map((a) => {
      const id = a.getAttribute('href')?.slice(1);
      return id ? { link: a, el: document.getElementById(id) } : null;
    })
    .filter((entry) => entry && entry.el);

  const onScroll = () => {
    const y = window.scrollY;
    const drawerOpen = drawer?.classList.contains('open');

    if (nav) {
      if (y <= 90 || drawerOpen) {
        nav.classList.remove('hide');
      } else if (y > lastY + 8 && y > 160) {
        nav.classList.add('hide');
      } else if (y < lastY - 6) {
        nav.classList.remove('hide');
      }
    }
    lastY = y;

    // Active section highlight
    const probe = y + window.innerHeight * 0.35;
    let current = null;
    for (const s of sections) {
      if (s.el.offsetTop <= probe) {
        current = s.link;
      }
    }
    navLinks.forEach((a) => a.classList.toggle('active', a === current));
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('fName');
  const emailInput = document.getElementById('fEmail');
  const msgInput = document.getElementById('fMsg');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const msg = msgInput?.value.trim() || '';

    if (!name || !email || !msg) {
      showToast('Please complete your name, email, and project scope.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please provide a valid email address.');
      emailInput?.focus();
      return;
    }

    const summary = encodeURIComponent(
      `Hello RUTHENOR,\nName: ${name}\nEmail: ${email}\nScope: ${msg}`
    );
    const waUrl = `https://wa.me/918825838015?text=${summary}`;
    const mailUrl = `mailto:barathcodes007@gmail.com?subject=${encodeURIComponent(`RUTHENOR Inquiry — ${name}`)}&body=${summary}`;

    const waLink = document.getElementById('waLink');
    if (waLink) waLink.setAttribute('href', waUrl);

    showToast(`Briefing prepared for ${name}. Launching direct channel...`);
    window.setTimeout(() => {
      window.open(mailUrl, '_self');
    }, 350);
  });
}

// Initialize application once DOM is interactive
function bootstrap() {
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  populateToolkitMarquees();
  const revealHeroNow = initReveals();

  initPreloader(() => {
    revealHeroNow();
  });

  initStatsCounter();
  initSpotlights();
  initNavigation();
  initContactForm();

  initAmbient();
  initHeroShards();
  initPendulumFrame();
  initLiquidButton();

  initTunnelShowcase(SECTORS, (sector) => {
    const msgInput = document.getElementById('fMsg');
    if (msgInput && !msgInput.value.trim()) {
      msgInput.value = `Interested in discussing RUTHENOR work within ${sector.cat} (${sector.title}).`;
    }
    showToast(`${sector.cat}: ${sector.title} selected`);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
