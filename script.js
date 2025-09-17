/* ========= Utility ========= */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

document.addEventListener('DOMContentLoaded', () => {
  /* ====== Mobile nav toggle ====== */
  const navToggle = $('.nav-toggle');
  const nav = $('.nav');

  function setNav(open){
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    // animate bars
    const bars = $$('.bar', navToggle);
    if(open){
      bars[0].style.transform = 'translateY(8px) rotate(45deg)';
      bars[1].style.opacity = '0';
      bars[2].style.transform = 'translateY(-8px) rotate(-45deg)';
    }else{
      bars[0].style.transform = '';
      bars[1].style.opacity = '';
      bars[2].style.transform = '';
    }
  }

  navToggle?.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  // close menu when clicking a link
  $$('.nav a').forEach(a => a.addEventListener('click', () => setNav(false)));

  /* ====== Dropdowns (keyboard-friendly) ====== */
  $$('.has-dropdown').forEach(item => {
    const btn = $('.dropdown-toggle', item);
    const list = $('.dropdown', item);
    btn.addEventListener('click', (e) => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      list.style.display = open ? '' : 'block';
      if(open) list.blur();
    });
  });

  /* ====== Carousel ====== */
  const track = $('.carousel-track');
  const slides = $$('.slide', track);
  const prev = $('.control.prev');
  const next = $('.control.next');
  const dots = $$('.dot');
  const state = { index: 0, timer: null, interval: 3000, hovering: false, allowSwipe: true };
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function goTo(index, { jump = false } = {}){
    state.index = (index + slides.length) % slides.length;
    const offset = -state.index * 100;
    track.style.transitionDuration = (prefersReduced || jump) ? '0ms' : '600ms';
    track.style.transform = `translateX(${offset}%)`;
    slides.forEach((s,i) => s.classList.toggle('current', i === state.index));
    dots.forEach((d,i) => d.classList.toggle('active', i === state.index));
  }

  function play(){
    clearInterval(state.timer);
    if(prefersReduced) return; // no autoplay if reduced motion
    state.timer = setInterval(() => {
      if(!state.hovering) goTo(state.index + 1);
    }, state.interval);
  }

  prev.addEventListener('click', () => { goTo(state.index - 1); play(); });
  next.addEventListener('click', () => { goTo(state.index + 1); play(); });
  dots.forEach(d => d.addEventListener('click', () => { goTo(+d.dataset.index); play(); }));

  // Pause on hover
  const carousel = $('.carousel');
  carousel.addEventListener('mouseenter', () => state.hovering = true);
  carousel.addEventListener('mouseleave', () => state.hovering = false);

  // Touch swipe
  let startX = 0, dx = 0;
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX; dx = 0;
  }, {passive:true});
  track.addEventListener('touchmove', (e) => { dx = e.touches[0].clientX - startX; }, {passive:true});
  track.addEventListener('touchend', () => {
    if(Math.abs(dx) > 50){ goTo(state.index + (dx < 0 ? 1 : -1)); play(); }
  });

  goTo(0, {jump:true});
  play();

  /* ====== Reveal on scroll ====== */
  const revealEls = $$('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: .15 });
  revealEls.forEach(el => io.observe(el));

  /* ====== Dynamic year in footer ====== */
  $('#year').textContent = new Date().getFullYear();
});
