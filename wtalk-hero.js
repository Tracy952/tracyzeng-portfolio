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

  window.addEventListener('portfolio:before-navigate', () => {
    document.removeEventListener('keydown', closePreview);
  }, { once: true });
})();
