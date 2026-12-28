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
  let pinned = null;
  function show(active) {
    buttons.forEach((button, index) => {
      button.classList.toggle('is-active', active === button);
      bands[index].classList.toggle('is-active', active === button);
      button.setAttribute('aria-pressed', String(pinned === button));
    });
    if (active) detail.setAttribute('viewBox', active.dataset.onlineFocus);
    screen.classList.toggle('is-focused', !!active);
  }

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
