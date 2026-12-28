(() => {
  const section = document.querySelector('#feedback-detail');
  const screen = section?.querySelector('.online-annotated-image');
  const source = screen?.querySelector('.friend-display');
  const lens = screen?.querySelector('.online-lens');
  const buttons = [...(section?.querySelectorAll('[data-online-focus]') || [])];
  const bands = screen?.querySelectorAll('.encounter-band');
  if (!source || !lens || !buttons.length || bands.length !== buttons.length) return;

  // Enlarge the same anonymized SVG, keeping all nickname masks intact.
  const detail = source.cloneNode(true);
  detail.removeAttribute('class');
  lens.replaceChildren(detail);
  const stacked = matchMedia('(max-width: 940px)');
  const topbar = document.querySelector('.topbar');
  let pinned = null;
  function positionLens(active) {
    lens.classList.remove('near-note');
    lens.style.removeProperty('--note-y');
    if (!active || !stacked.matches) return;
    // In the stacked layout the phone can already be behind the sticky header.
    const top = (topbar?.getBoundingClientRect().bottom || 0) + 8;
    const preview = lens.getBoundingClientRect();
    if (preview.top >= top && preview.bottom <= innerHeight) return;
    const note = active.getBoundingClientRect();
    lens.classList.add('near-note');
    const height = lens.offsetHeight;
    const y = note.top - height - 10 >= top ? note.top - height - 10 : note.bottom + 10;
    lens.style.setProperty('--note-y', (y - screen.getBoundingClientRect().top) + 'px');
  }
  function show(active) {
    buttons.forEach((button, index) => {
      button.classList.toggle('is-active', active === button);
      bands[index].classList.toggle('is-active', active === button);
      button.setAttribute('aria-pressed', String(pinned === button));
    });
    if (active) detail.setAttribute('viewBox', active.dataset.onlineFocus);
    positionLens(active);
    screen.classList.toggle('is-focused', !!active);
  }

  section.closest('main').addEventListener('pointerdown', event => {
    if (pinned && stacked.matches && !event.target.closest('[data-online-focus]')) {
      pinned = null;
      show(null);
    }
  });
  buttons.forEach(button => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(button);
    });
    button.addEventListener('pointerleave', () => show(pinned));
    button.addEventListener('focus', () => show(button));
    button.addEventListener('blur', () => show(pinned));
    button.addEventListener('click', () => {
      button.focus({ preventScroll: true });
      pinned = pinned === button ? null : button;
      show(pinned);
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        pinned = null;
        show(null);
      }
    });
  });
})();
