(() => {
  const handler = event => {
    const data = event.data;
    if (!data || data.type !== 'portfolio-demo-height') return;
    const selector = data.demo === 'nav-parameters' ? '.ai-nav-preview' : data.demo === 'nav-ios' ? '.ai-nav-ios-preview' : null;
    if (!selector) return;
    const frame = document.querySelector(selector);
    if (event.source !== frame?.contentWindow) return;
    const height = Number(data.height);
    if (Number.isFinite(height) && height > 150 && height < 1800) frame.style.height = `${height}px`;
  };
  window.addEventListener('message', handler);
  window.addEventListener('portfolio:before-navigate', () => window.removeEventListener('message', handler), { once: true });
})();
