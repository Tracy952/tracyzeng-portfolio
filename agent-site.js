(() => {
  const gallery = document.querySelector('.agent-site');
  if (!gallery) return;
  const stage = gallery.querySelector('.agent-site-stage');
  const image = stage.querySelector('img');
  const buttons = gallery.querySelectorAll('[data-agent-image]');
  const dialog = document.querySelector('.agent-site-dialog');
  const largeImage = dialog.querySelector('img');
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      image.alt = button.dataset.agentAlt;
      image.src = button.dataset.agentImage;
    });
  });
  stage.addEventListener('click', () => {
    largeImage.src = image.src;
    largeImage.alt = image.alt;
    dialog.showModal();
  });
  dialog.querySelector('.agent-site-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
