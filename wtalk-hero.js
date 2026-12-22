(() => {
  const stores = document.querySelectorAll('.wtalk-store');
  stores.forEach(store => {
    const restorePreview = () => store.removeAttribute('data-qr-dismissed');
    store.addEventListener('pointerenter', restorePreview);
    store.addEventListener('focusin', restorePreview);
  });

  function closePreview(event) {
    if (event.key !== 'Escape') return;
    stores.forEach(store => {
      if (store.matches(':hover, :focus-within')) {
        store.setAttribute('data-qr-dismissed', '');
      }
    });
  }
  document.addEventListener('keydown', closePreview);

  const canvas = document.querySelector('.wtalk-waves');
  const context = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, stroke;
  let frame = 0;
  let lastDraw = 0;
  let visible = false;

  function drawWaves(time) {
    context.clearRect(0, 0, width, height);
    context.strokeStyle = stroke;
    context.lineWidth = 1;
    // Offset each curve's phase so the strands gather and spread as they move.
    for (let line = 0; line < 22; line++) {
      const depth = line / 21;
      context.globalAlpha = .07 + depth * .24;
      context.beginPath();
      for (let x = 0; x <= width + 4; x += 4) {
        const u = x / width;
        const sweep = Math.sin(u * 6.8 - time + depth * 2.6);
        const ripple = Math.sin(u * 11 + time * .75 + depth * 1.5);
        const y = .36 + depth * .38 + .17 * sweep + .08 * ripple;
        context.lineTo(x, height * y);
      }
      context.stroke();
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    stroke = context.createLinearGradient(0, 0, 0, height);
    stroke.addColorStop(0, '#f6f5f8');
    stroke.addColorStop(.53, '#8cabea');
    stroke.addColorStop(1, '#738fe2');
    drawWaves(lastDraw / 2250);
  }

  function animate(time) {
    if (time - lastDraw >= 40) {
      drawWaves(time / 2250);
      lastDraw = time;
    }
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (visible && !reduceMotion.matches) frame = requestAnimationFrame(animate);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  });
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  visibility.observe(canvas);
  reduceMotion.addEventListener('change', syncMotion);

  window.addEventListener('portfolio:before-navigate', () => {
    document.removeEventListener('keydown', closePreview);
    reduceMotion.removeEventListener('change', syncMotion);
    size.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
  }, { once: true });
})();
