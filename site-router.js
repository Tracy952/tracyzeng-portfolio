(() => {
  if (location.protocol === 'file:') return;

  const script = document.currentScript;
  const siteBase = new URL('.', script.src);
  const routes = new Map([
    ['index.html', ''],
    ['project-1.html', 'overseas-social/'],
    ['project-2.html', 'qq-basics/'],
    ['project-3.html', 'ai-workflow/'],
    ['about.html', 'about/'],
  ]);
  const files = new Map([...routes].map(([file, path]) => [path, file]));
  const base = document.createElement('base');
  base.href = siteBase.href;
  document.head.prepend(base);

  const pathFor = file => new URL(routes.get(file), siteBase).pathname;
  const fileForPath = () => files.get(location.pathname.slice(siteBase.pathname.length));
  const currentFile = () => fileForPath() || location.pathname.split('/').pop();
  if (routes.has(currentFile()) && location.pathname !== pathFor(currentFile())) {
    history.replaceState({ portfolioPage: currentFile() }, '', pathFor(currentFile()) + location.hash);
  }

  let navigationId = 0;

  async function show(file, { push = true, hash = '' } = {}) {
    const id = ++navigationId;
    const response = await fetch(new URL(file, siteBase));
    if (!response.ok) throw new Error(`Page unavailable: ${file}`);
    const next = new DOMParser().parseFromString(await response.text(), 'text/html');
    const nextStyles = [...next.head.querySelectorAll('link[rel="stylesheet"]')];
    const loadedStyles = await Promise.all(nextStyles.map(link => new Promise((resolve, reject) => {
      const copy = document.createElement('link');
      copy.rel = 'stylesheet';
      copy.href = new URL(link.getAttribute('href'), siteBase);
      copy.dataset.portfolioPageStyle = '';
      copy.onload = () => resolve(copy);
      copy.onerror = reject;
      document.head.append(copy);
    })));
    if (id !== navigationId) {
      loadedStyles.forEach(link => link.remove());
      return;
    }

    window.dispatchEvent(new Event('portfolio:before-navigate'));
    document.head.querySelectorAll('link[rel="stylesheet"]:not([data-portfolio-page-style])').forEach(link => link.remove());
    document.head.querySelectorAll('link[data-portfolio-page-style]').forEach(link => {
      if (!loadedStyles.includes(link)) link.remove();
    });
    const pageScripts = [...next.body.querySelectorAll('script')];
    pageScripts.forEach(script => script.remove());
    document.body.replaceChildren(...next.body.childNodes);
    document.title = next.title;
    if (push) history.pushState({ portfolioPage: file }, '', pathFor(file) + hash);
    window.scrollTo(0, 0);

    for (const pageScript of pageScripts) {
      if (pageScript.getAttribute('src') === 'site-router.js') continue;
      const copy = document.createElement('script');
      if (pageScript.src) {
        copy.src = new URL(pageScript.getAttribute('src'), siteBase);
        await new Promise((resolve, reject) => {
          copy.onload = resolve;
          copy.onerror = reject;
          document.body.append(copy);
        });
      } else {
        copy.textContent = pageScript.textContent;
        document.body.append(copy);
      }
    }
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    const relative = url.pathname.slice(siteBase.pathname.length);
    const file = routes.has(relative) ? relative : files.get(relative);
    if (!file || (file === currentFile() && url.hash)) return;
    event.preventDefault();
    show(file, { hash: url.hash }).catch(() => { location.href = link.href; });
  });

  window.addEventListener('popstate', () => {
    const file = fileForPath();
    if (file) show(file, { push: false, hash: location.hash }).catch(() => location.reload());
  });
})();
