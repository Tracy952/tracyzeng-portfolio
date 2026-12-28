(() => {
  const track = document.querySelector('.message-scenes');
  const viewer = document.querySelector('.scene-detail');
  const picture = viewer.querySelector('img');
  const previous = document.querySelector('.menu-scene-controls [data-step="-1"]');
  const next = document.querySelector('.menu-scene-controls [data-step="1"]');

  function updateControls() {
    previous.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(track.scrollLeft >= track.scrollWidth - track.clientWidth - 1));
  }

  function moveTrack(direction) {
    const [first, second] = track.children;
    track.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  [previous, next].forEach(button => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') !== 'true') moveTrack(Number(button.dataset.step));
    });
  });
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();

  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    moveTrack(event.key === 'ArrowLeft' ? -1 : 1);
  });

  function enlarge(event) {
    const img = event.target.closest('button')?.querySelector('img');
    if (!img) return;
    picture.classList.toggle('handset', img.classList.contains('handset'));
    picture.src = img.src;
    picture.alt = img.alt;
    viewer.showModal();
  }
  track.addEventListener('click', enlarge);
  document.querySelector('.menu-original')?.addEventListener('click', enlarge);
  viewer.onclick = () => viewer.close();

})();
