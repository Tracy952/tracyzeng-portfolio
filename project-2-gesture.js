(() => {
  const triggers = document.querySelectorAll('[aria-controls="gesture-document"]');
  const dialog = document.querySelector('.gesture-dialog');
  if (!triggers.length || !dialog) return;
  const image = dialog.querySelector('img');
  const scroll = dialog.querySelector('.gesture-dialog-scroll');
  let zoom = 1;
  const applyZoom = () => { image.style.width = `${zoom * 100}%`; };
  triggers.forEach(trigger => trigger.addEventListener('click', () => {
    zoom = 1;
    applyZoom();
    dialog.showModal();
    if (image.dataset.fullSrc && image.getAttribute('src') !== image.dataset.fullSrc) {
      const preview = image.getAttribute('src');
      image.addEventListener('error', () => { image.src = preview; }, { once: true });
      image.loading = 'eager';
      image.src = image.dataset.fullSrc;
    }
    scroll.scrollTo(0, 0);
  }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.querySelectorAll('[data-gesture-zoom]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.gestureZoom;
    if (action === 'close') return dialog.close();
    if (action === 'fit') zoom = 1;
    if (action === 'in') zoom = Math.min(zoom * 1.5, 4.5);
    if (action === 'out') zoom = Math.max(zoom / 1.5, 1);
    applyZoom();
  }));
})();

// A hands-off phone demo. Move only the illustrated files, never the document.
(() => {
  const demo = document.querySelector('.gesture-demo');
  if (!demo) return;
  const picker = demo.querySelector('.gesture-picker');
  const viewport = demo.querySelector('.gesture-body');
  const list = demo.querySelector('.gesture-window');
  const rows = [...list.querySelectorAll('.gesture-row')];
  const touch = demo.querySelector('.gesture-touch');
  const count = demo.querySelector('[data-gesture-count]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (location.protocol === 'file:') picker.classList.add('is-local');

  // All movement is in the phone's coordinates. Only the outer scale changes on resize.
  const checks = rows.map(row => row.querySelector('.gesture-check'));
  const centers = checks.map(check => check.offsetTop + check.offsetHeight / 2);
  const startX = checks[0].offsetLeft + checks[0].offsetWidth / 2;
  const radius = checks[0].offsetHeight / 2;
  const first = centers[0];
  const last = centers[centers.length - 1];
  const limit = list.offsetHeight - viewport.clientHeight;
  const travelY = last - limit - first;
  const travelX = viewport.clientWidth * .8 - startX;
  const resize = new ResizeObserver(([entry]) => {
    picker.style.setProperty('--picker-scale', entry.contentRect.width / picker.offsetWidth);
  });
  resize.observe(demo);

  let selected = -1;
  function setCount(n) {
    if (selected === n) return;
    selected = n;
    rows.forEach((row, i) => row.classList.toggle('is-selected', i < n));
    count.textContent = n ? '发送(' + n + ')' : '发送';
    count.classList.toggle('has-selection', n > 0);
  }

  // The two drags have separate touch-downs. The first file sets the action each time.
  const pass = 5400;
  function render(elapsed) {
    const selecting = elapsed < pass;
    const time = elapsed % pass;
    const progress = Math.min(1, Math.max(0, (time - 850) / 3700));
    const pressed = time >= 650 && time < 4800;
    const t = .5 - .5 * Math.cos(progress * Math.PI);
    // Start on a checkbox, then move diagonally through the file names.
    // At the edge the finger stays still and only the list continues to move.
    const distance = t * (last - first);
    const stroke = Math.min(1, distance / travelY);
    const extra = Math.max(0, distance - travelY);
    const scroll = selecting ? extra : limit - extra;
    const x = startX + travelX * stroke;
    const screenY = first + travelY * (selecting ? stroke : 1 - stroke);
    const y = screenY + scroll;
    list.style.transform = 'translateY(' + -scroll + 'px)';
    touch.hidden = !pressed;
    if (pressed) {
      const contact = Math.min(1, (time - 650) / 120, (4800 - time) / 140);
      const position = `translate(${x}px, ${screenY}px)`;
      touch.style.opacity = contact;
      touch.style.transform = `${position} translate(-50%, -50%) scale(${.75 + .25 * contact})`;
    }
    // A date divider adds distance, but never changes the selection.
    if (time < 750) setCount(selecting ? 0 : rows.length);
    else {
      const boundary = selecting ? y + radius : y - radius;
      const next = centers.findIndex(center => center > boundary);
      setCount(next < 0 ? rows.length : next);
    }
  }

  let frame;
  let start;
  function tick(now) {
    start ??= now;
    render((now - start) % (pass * 2));
    frame = requestAnimationFrame(tick);
  }
  let visible = false;
  function sync() {
    cancelAnimationFrame(frame);
    start = undefined;
    if (reduced.matches) {
      touch.hidden = true;
      list.style.transform = '';
      setCount(3);
    } else if (visible && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    const threshold = (entry.rootBounds?.height ?? innerHeight) < 520 ? .35 : .6;
    const inView = entry.intersectionRatio >= threshold;
    if (visible === inView && !reduced.matches) return;
    visible = inView;
    sync();
  }, { threshold: [.35, .6] });
  observer.observe(demo);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('portfolio:before-navigate', () => {
    observer.disconnect();
    resize.disconnect();
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    cancelAnimationFrame(frame);
  }, { once: true });
})();
