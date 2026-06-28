/**
 * GIMON'S — Main JavaScript
 * Animations, interactions, scroll choreography
 * Uses: GSAP, ScrollTrigger, Lenis
 */

/* ── REGISTER GSAP PLUGINS ─────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

/* ── LENIS SMOOTH SCROLL ────────────────────────────────── */
let lenis;
function initLenis() {
  lenis = new Lenis({
    duration: 1.4,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
    mouseMultiplier: 1.0,
    smoothTouch: false,
    touchMultiplier: 1.8,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add(time => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

/* ── CUSTOM CURSOR ──────────────────────────────────────── */
function initCursor() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.set(dot, { x: mouseX, y: mouseY });
  });

  // Ring follows with lag
  gsap.ticker.add(() => {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    gsap.set(ring, { x: ringX, y: ringY });
  });

  // Hover effect on interactive elements
  const hoverEls = document.querySelectorAll('a, button, .pkg-box, .craft-frame, [data-hover]');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.classList.add('hovered');
      ring.classList.add('hovered');
    });
    el.addEventListener('mouseleave', () => {
      dot.classList.remove('hovered');
      ring.classList.remove('hovered');
    });
  });
}

/* ── HOVER LIGHT EFFECT ─────────────────────────────────── */
function initHoverLight() {
  const light = document.querySelector('.hover-light');
  if (!light) return;
  document.addEventListener('mousemove', e => {
    gsap.to(light, { x: e.clientX, y: e.clientY, duration: 0.8, ease: 'power2.out' });
  });
}

/* ── NAVIGATION ─────────────────────────────────────────── */
function initNav() {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;

  ScrollTrigger.create({
    start: 'top -80',
    onEnter: () => nav.classList.add('nav-scrolled'),
    onLeaveBack: () => nav.classList.remove('nav-scrolled'),
  });

  // Nav entrance
  gsap.from('.site-nav', {
    y: -20, opacity: 0, duration: 1.2, ease: 'power3.out', delay: 0.5
  });
}

/* ── DUST PARTICLES ─────────────────────────────────────── */
function initDustParticles() {
  const canvas = document.getElementById('dust-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.speedY = -(Math.random() * 0.3 + 0.05);
      this.opacity = Math.random() * 0.35 + 0.05;
      this.life = Math.random() * 200 + 80;
      this.maxLife = this.life;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life--;
      if (this.life <= 0) this.reset();
    }
    draw() {
      const alpha = (this.life / this.maxLife) * this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139,115,85,${alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 60; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
}

/* ── HERO ANIMATIONS ────────────────────────────────────── */
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 0.3 });

  tl.from('.hero-sidebar', { opacity: 0, x: -20, duration: 1, ease: 'power3.out' })
    .from('.hero-bengali', { opacity: 0, y: 15, duration: 0.7, ease: 'power3.out' }, '-=0.5')
    .from('.hero-brand', { opacity: 0, y: 15, duration: 0.8, ease: 'power3.out' }, '-=0.4')
    .from('.hero-tagline', {
      opacity: 0, y: 60, duration: 1.2, ease: 'power4.out', stagger: 0.12
    }, '-=0.4')
    .from('.hero-desc', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out' }, '-=0.5')
    .from('.hero-cta', { opacity: 0, y: 15, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .from('.hero-scroll-indicator', { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out' }, '-=0.2')
    .from('.hero-illustration', { opacity: 0, x: 30, duration: 1.4, ease: 'power3.out' }, 0.6);

  // SVG ink reveal
  const inkPaths = document.querySelectorAll('.ink-path');
  inkPaths.forEach((path, i) => {
    const len = path.getTotalLength ? path.getTotalLength() : 3000;
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 4 + i * 0.4,
      delay: 0.8 + i * 0.15,
      ease: 'power2.inOut'
    });
  });
}

/* ── SCROLL-TRIGGERED SECTION REVEALS ──────────────────── */
function initScrollAnimations() {

  // Kathi Roll section
  ScrollTrigger.create({
    trigger: '#kathi-roll',
    start: 'top 80%',
    onEnter: () => {
      gsap.timeline()
        .from('#kathi-roll .roll-text .dish-label', { opacity: 0, x: -20, duration: 0.6, ease: 'power3.out' })
        .from('#kathi-roll .roll-text h2', { opacity: 0, y: 50, duration: 1, ease: 'power3.out' }, '-=0.3')
        .from('#kathi-roll .roll-text p', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .from('#kathi-roll .dark-cta', { opacity: 0, y: 15, duration: 0.6, ease: 'power3.out' }, '-=0.3')
        .from('#kathi-roll .roll-visual', { opacity: 0, x: 40, duration: 1.2, ease: 'power3.out' }, '-=0.8');
    },
    once: true
  });

  // Biryani section
  ScrollTrigger.create({
    trigger: '#biryani',
    start: 'top 80%',
    onEnter: () => {
      gsap.timeline()
        .from('#biryani .dish-label', { opacity: 0, x: -20, duration: 0.6, ease: 'power3.out' })
        .from('#biryani h2', { opacity: 0, y: 50, duration: 1, ease: 'power3.out' }, '-=0.3')
        .from('#biryani .biryani-text p', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .from('#biryani .biryani-visual', { opacity: 0, scale: 0.95, duration: 1.4, ease: 'power3.out' }, '-=0.8');
    },
    once: true
  });

  // Fish section
  ScrollTrigger.create({
    trigger: '#fish',
    start: 'top 80%',
    onEnter: () => {
      gsap.timeline()
        .from('#fish .dish-label', { opacity: 0, x: -20, duration: 0.6, ease: 'power3.out' })
        .from('#fish h2', { opacity: 0, y: 50, duration: 1, ease: 'power3.out' }, '-=0.3')
        .from('#fish .fish-text p', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .from('#fish .fish-visual', { opacity: 0, x: 40, duration: 1.2, ease: 'power3.out' }, '-=0.8');
    },
    once: true
  });

  // Packaging section
  ScrollTrigger.create({
    trigger: '#packaging',
    start: 'top 75%',
    onEnter: () => {
      gsap.timeline()
        .from('#packaging .pkg-text h2', { opacity: 0, y: 50, duration: 1.1, ease: 'power3.out' })
        .from('#packaging .pkg-text p', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out', stagger: 0.15 }, '-=0.5')
        .from('#packaging .pkg-nav-btns', { opacity: 0, y: 10, duration: 0.5, ease: 'power3.out' }, '-=0.2')
        .from('#packaging .pkg-box', {
          opacity: 0, y: 40, rotationY: 15, duration: 1.5, ease: 'power3.out'
        }, '-=1');
    },
    once: true
  });

  // Craft section
  ScrollTrigger.create({
    trigger: '#craft',
    start: 'top 75%',
    onEnter: () => {
      gsap.timeline()
        .from('#craft h2', { opacity: 0, y: 50, duration: 1.1, ease: 'power3.out' })
        .from('#craft .craft-item', {
          opacity: 0, y: 35, duration: 0.8, stagger: 0.12, ease: 'power3.out'
        }, '-=0.5');
    },
    once: true
  });

  // Story section
  ScrollTrigger.create({
    trigger: '#story',
    start: 'top 75%',
    onEnter: () => {
      gsap.timeline()
        .from('#story .story-text h2', { opacity: 0, y: 50, duration: 1.1, ease: 'power3.out' })
        .from('#story .story-quote', { opacity: 0, x: -20, duration: 0.9, ease: 'power3.out' }, '-=0.5')
        .from('#story .story-body', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .from('#story .story-pic', {
          opacity: 0, y: 30, duration: 0.9, stagger: 0.15, ease: 'power3.out'
        }, '-=0.8');
    },
    once: true
  });

  // Visit section
  ScrollTrigger.create({
    trigger: '#visit',
    start: 'top 75%',
    onEnter: () => {
      gsap.timeline()
        .from('#visit .visit-text h2', { opacity: 0, y: 50, duration: 1.1, ease: 'power3.out' })
        .from('#visit .visit-text p', { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .from('#visit .visit-map-frame', { opacity: 0, scale: 0.9, duration: 1.2, ease: 'power3.out' }, '-=0.8')
        .from('#visit .visit-info-item', {
          opacity: 0, y: 20, duration: 0.7, stagger: 0.12, ease: 'power3.out'
        }, '-=0.8');
    },
    once: true
  });

  // Footer
  ScrollTrigger.create({
    trigger: '#footer',
    start: 'top 90%',
    onEnter: () => {
      gsap.from('#footer .footer-grid > *', {
        opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: 'power3.out'
      });
    },
    once: true
  });

  // Sidebar labels stagger
  document.querySelectorAll('.ch-sidebar').forEach(sidebar => {
    ScrollTrigger.create({
      trigger: sidebar.closest('section'),
      start: 'top 80%',
      onEnter: () => {
        gsap.from(sidebar.querySelectorAll('.ch-num, .ch-line, .ch-name'), {
          opacity: 0, x: -10, duration: 0.7, stagger: 0.12, ease: 'power3.out'
        });
      },
      once: true
    });
  });
}

/* ── PARALLAX ───────────────────────────────────────────── */
function initParallax() {
  // Hero illustration parallax
  const heroIllo = document.querySelector('.hero-illo-wrap');
  if (heroIllo) {
    gsap.to(heroIllo, {
      y: 60,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5
      }
    });
  }

  // Food image parallax
  document.querySelectorAll('.roll-img, .biryani-svg-plate, .fish-svg-plate').forEach(img => {
    gsap.to(img, {
      y: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: img.closest('section'),
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2
      }
    });
  });
}

/* ── PACKAGING 3D INTERACTION ─────────────────────────── */
function initPackaging() {
  const box = document.querySelector('.pkg-box');
  if (!box) return;

  const visual = document.querySelector('.pkg-visual');
  let isDragging = false;
  let startX = 0;
  let currentRotY = -8;
  let targetRotY = -8;

  visual.addEventListener('mousemove', e => {
    if (isDragging) return;
    const rect = visual.getBoundingClientRect();
    const xRel = (e.clientX - rect.left) / rect.width - 0.5;
    const yRel = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(box, {
      rotationY: xRel * 20 - 8,
      rotationX: yRel * -8,
      duration: 1, ease: 'power2.out'
    });
  });

  visual.addEventListener('mouseleave', () => {
    gsap.to(box, {
      rotationY: -8, rotationX: 0, duration: 1.2, ease: 'power2.out'
    });
  });

  // Drag to rotate
  box.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.clientX;
    box.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const diff = (e.clientX - startX) * 0.4;
    targetRotY = currentRotY + diff;
    gsap.to(box, { rotationY: targetRotY, duration: 0.3, ease: 'power2.out' });
  });

  document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    currentRotY = targetRotY;
    box.style.cursor = 'grab';
  });
}

/* ── STEAM ANIMATION ────────────────────────────────────── */
function initSteam() {
  // Steam is handled by CSS animation — nothing needed here
  // But we make steam appear with a scroll trigger
  const steamGroups = document.querySelectorAll('.steam-group');
  steamGroups.forEach(sg => {
    ScrollTrigger.create({
      trigger: sg.closest('section'),
      start: 'top 70%',
      onEnter: () => gsap.to(sg, { opacity: 1, duration: 0.8 }),
      onLeave: () => gsap.to(sg, { opacity: 0, duration: 0.5 }),
      onEnterBack: () => gsap.to(sg, { opacity: 1, duration: 0.5 }),
    });
  });
}

/* ── IMAGE HOVER SHIFT ─────────────────────────────────── */
function initImageShift() {
  document.querySelectorAll('.story-pic, .craft-frame').forEach(img => {
    img.addEventListener('mouseenter', () => {
      gsap.to(img, { scale: 1.02, duration: 0.6, ease: 'power2.out' });
    });
    img.addEventListener('mouseleave', () => {
      gsap.to(img, { scale: 1, duration: 0.6, ease: 'power2.out' });
    });
  });
}

/* ── CTA HOVER ──────────────────────────────────────────── */
function initCTAHover() {
  document.querySelectorAll('.hero-cta, .dark-cta, .roll-cta').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn.querySelector('.cta-circle'), {
        rotate: 45, duration: 0.4, ease: 'power2.out'
      });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn.querySelector('.cta-circle'), {
        rotate: 0, duration: 0.4, ease: 'power2.out'
      });
    });
  });
}

/* ── VISIT MAP PULSE ─────────────────────────────────────── */
function initMapPin() {
  const pin = document.querySelector('.map-pin-dot');
  if (!pin) return;
  gsap.to(pin, {
    scale: 1.3, opacity: 0,
    repeat: -1, duration: 1.5,
    ease: 'power2.out'
  });
}

/* ── PAGE LOAD PROGRESS ─────────────────────────────────── */
function initPageLoad() {
  const overlay = document.querySelector('.page-transition');
  if (!overlay) return;

  gsap.set(overlay, { scaleY: 1, transformOrigin: 'top' });
  gsap.to(overlay, {
    scaleY: 0,
    duration: 1.2,
    ease: 'power3.inOut',
    delay: 0.2,
    onComplete: () => { overlay.style.display = 'none'; }
  });
}

/* ── INIT ALL ───────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  initPageLoad();
  initLenis();
  initCursor();
  initHoverLight();
  initNav();
  initDustParticles();
  initHeroAnimations();
  initScrollAnimations();
  initParallax();
  initPackaging();
  initSteam();
  initImageShift();
  initCTAHover();
  initMapPin();
});

/* ── RESIZE HANDLER ─────────────────────────────────────── */
window.addEventListener('resize', () => {
  ScrollTrigger.refresh();
});
