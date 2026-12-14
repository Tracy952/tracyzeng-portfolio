(() => {
  const trigger = document.querySelector('.gesture-card-trigger');
  const dialog = document.querySelector('.gesture-dialog');
  if (!trigger || !dialog) return;
  const image = dialog.querySelector('img');
  const scroll = dialog.querySelector('.gesture-dialog-scroll');
  let zoom = 1;
  const applyZoom = () => { image.style.width = `${zoom * 100}%`; };
  trigger.addEventListener('click', () => { zoom = 1; applyZoom(); dialog.showModal(); scroll.scrollTop = 0; scroll.scrollLeft = 0; });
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
