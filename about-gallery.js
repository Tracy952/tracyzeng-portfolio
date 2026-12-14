(() => {
  const track = document.querySelector('.about-gallery-track');
  if (!track) return;
  const slides = [...track.querySelectorAll('figure')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastManual = Date.now();
  let visible = false;
  let dragging = false;
  let startX = 0;
  let startScroll = 0;

  function step(direction, manual = true) {
    if (manual) lastManual = Date.now();
    const distance = slides[0].getBoundingClientRect().width + 14;
    if (direction > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - distance / 2) {
      track.scrollTo({ left: 0, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    } else if (direction < 0 && track.scrollLeft <= distance / 2) {
      track.scrollTo({ left: track.scrollWidth, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    } else {
      track.scrollBy({ left: direction * distance, behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }
  }

  document.querySelector('.gallery-prev').addEventListener('click', () => step(-1));
  document.querySelector('.gallery-next').addEventListener('click', () => step(1));
  track.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) > 0) lastManual = Date.now();
  }, { passive: true });
  track.addEventListener('touchstart', () => { lastManual = Date.now(); }, { passive: true });
  track.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    dragging = true;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    lastManual = Date.now();
    track.classList.add('is-dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (dragging) track.scrollLeft = startScroll - (e.clientX - startX);
  });
  function stopDragging() { dragging = false; track.classList.remove('is-dragging'); }
  track.addEventListener('pointerup', stopDragging);
  track.addEventListener('pointercancel', stopDragging);
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: .25 });
  observer.observe(track);
  const timer = window.setInterval(() => {
    if (visible && !dragging && !reduceMotion.matches && Date.now() - lastManual > 6000) step(1, false);
  }, 4000);
  window.addEventListener('portfolio:before-navigate', () => {
    observer.disconnect();
    window.clearInterval(timer);
  }, { once: true });
})();
