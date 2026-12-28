document.querySelectorAll('[data-gallery]').forEach(gallery => {
  const stage = gallery.querySelector('button[aria-haspopup="dialog"]');
  const image = stage.querySelector('img');
  const mobileSource = stage.querySelector('source');
  const buttons = gallery.querySelectorAll('[data-agent-image]');
  const dialog = gallery.querySelector('dialog');
  const largeImage = dialog.querySelector('img');

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      if (mobileSource) mobileSource.srcset = button.dataset.narrowImage;
      image.alt = button.dataset.agentAlt;
      image.src = button.dataset.agentImage;
    });
  });

  stage.addEventListener('click', () => {
    largeImage.src = image.currentSrc || image.src;
    largeImage.alt = image.alt;
    dialog.showModal();
    largeImage.parentElement.scrollTo(0, 0);
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});
