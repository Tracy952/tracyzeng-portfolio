(() => {
  const section = document.querySelector('#feedback-detail');
  if (!section) return;
  const image = section.querySelector('.online-annotated-image');
  const source = image?.querySelector('.friend-display');
  const target = image?.querySelector('.online-target');
  const lens = image?.querySelector('.online-lens-image');
  const buttons = [...section.querySelectorAll('[data-online-focus]')];
  if (!source || !target || !lens || buttons.length !== 6) return;

  const detail = source.cloneNode(true);
  lens.replaceChildren(detail);
  // Coordinates come from the original 428 × 926 design export.
  const areas = [
    [16, 151, 28, 29],   // online icon
    [42, 184, 183, 27],  // explanatory line
    [190, 276, 57, 27],  // settings link
    [65, 339, 89, 31],   // recent online state
    [348, 327, 31, 37],  // tap interaction
    [141, 342, 157, 29]  // friend's recent activity
  ];
  let pinned = 0;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function show(index) {
    buttons.forEach((button, i) => {
      button.classList.toggle('is-active', i + 1 === index);
      button.setAttribute('aria-pressed', String(i + 1 === pinned));
    });
    image.classList.toggle('is-focused', Boolean(index));
    if (!index) return;
    const [x, y, w, h] = areas[index - 1];
    const naturalW = source.naturalWidth || 428;
    const naturalH = source.naturalHeight || 926;
    target.style.left = `${x / naturalW * 100}%`;
    target.style.top = `${y / naturalH * 100}%`;
    target.style.width = `${w / naturalW * 100}%`;
    target.style.height = `${h / naturalH * 100}%`;
    lens.style.backgroundSize = `${naturalW}px ${naturalH}px`;
    const centerX = x + w / 2;
    const centerY = y + h / 2;
    const offsetX = clamp(lens.clientWidth / 2 - centerX, lens.clientWidth - naturalW, 0);
    const offsetY = clamp(lens.clientHeight / 2 - centerY, lens.clientHeight - naturalH, 0);
    detail.style.transform = `translate(${offsetX}px,${offsetY}px)`;
  }

  buttons.forEach((button, i) => {
    const index = i + 1;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('pointerenter', () => show(index));
    button.addEventListener('pointerleave', () => show(pinned));
    button.addEventListener('focus', () => show(index));
    button.addEventListener('blur', () => show(pinned));
    button.addEventListener('click', () => { pinned = pinned === index ? 0 : index; show(pinned); });
  });
})();
