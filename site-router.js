(() => {
  if (location.protocol === 'file:') return;

  const siteBase = new URL('.', document.currentScript.src);
  const routes = new Map([
    ['index.html', ''],
    ['project-1.html', 'overseas-social/'],
    ['project-2.html', 'qq-basics/'],
    ['project-3.html', 'ai-workflow/'],
    ['about.html', 'about/'],
  ]);
  const files = new Map([...routes].map(([file, path]) => [path, file]));
  const base = document.querySelector('base') || document.createElement('base');
  base.href = siteBase.href;
  document.head.prepend(base);

  const pathFor = file => new URL(routes.get(file), siteBase).pathname;
  function fileFor(url) {
    if (url.origin !== siteBase.origin || !url.pathname.startsWith(siteBase.pathname)) return;
    const relative = url.pathname.slice(siteBase.pathname.length);
    return routes.has(relative) ? relative : files.get(relative);
  }

  let renderedFile = fileFor(location);
  if (!renderedFile) return;
  let navigationId = 0;
  let navigating = false;
  let checking = false;
  const version = document.head.querySelector('meta[name="portfolio-version"]');
  let entry = history.state?.portfolioEntry ?? 0;
  let activeStyles = [...document.head.querySelectorAll('link[rel="stylesheet"]')];
  const positions = new Map();
  const state = () => ({ portfolioPage: renderedFile, portfolioEntry: entry });
  history.replaceState(state(), '', pathFor(renderedFile) + location.search + location.hash);

  function normalizeLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      const raw = link.getAttribute('href');
      if (raw.startsWith('#')) {
        link.href = pathFor(renderedFile) + raw;
        return;
      }
      const url = new URL(raw, siteBase);
      const file = fileFor(url);
      if (file) link.href = pathFor(file) + url.search + url.hash;
    });
  }
  normalizeLinks();

  // Remember a reading position only for actual history traversal, never for a new link.
  function positionPage(file, hash, previousEntry, smooth = false) {
    renderedFile = file;
    if (previousEntry == null) {
      entry++;
      history.pushState(state(), '', pathFor(file) + hash);
    } else {
      entry = previousEntry;
    }
    const saved = previousEntry == null ? undefined : positions.get(entry);
    const target = hash && document.getElementById(hash.slice(1));
    if (saved == null && target) {
      const animate = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: animate ? 'smooth' : 'instant' });
    } else {
      window.scrollTo({ left: 0, top: saved ?? 0, behavior: 'instant' });
    }
  }

  async function show(file, hash, previousEntry, id, refresh = false) {
    // Direct visits and in-site navigation must revalidate the same URL.
    const response = await fetch(pathFor(file), { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Page unavailable: ${file}`);
    const html = await response.text();
    if (id !== navigationId) return;
    // Avoid parsing or initiating any resource loads when the version is unchanged.
    if (refresh && html.includes(`<meta name="portfolio-version" content="${version.content}">`)) return;
    const next = new DOMParser().parseFromString(html, 'text/html');
    const nextVersion = next.head.querySelector('meta[name="portfolio-version"]')?.content;
    if (refresh && (!nextVersion || nextVersion === version.content || document.hidden)) return;
    if (!next.querySelector('main')) throw new Error('Missing page content');

    // Keep the current page's layout intact until the new styles and content are ready.
    const styles = [...next.head.querySelectorAll('link[rel="stylesheet"]')].map(link => {
      const copy = document.createElement('link');
      copy.rel = 'stylesheet';
      copy.href = new URL(link.getAttribute('href'), siteBase);
      copy.media = 'not all';
      return copy;
    });
    try {
      await Promise.all(styles.map(link => new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = reject;
        document.head.append(link);
      })));
    } catch (error) {
      styles.forEach(link => link.remove());
      throw error;
    }
    if (id !== navigationId || (refresh && document.hidden)) {
      styles.forEach(link => link.remove());
      return;
    }

    const pageScripts = [...next.body.querySelectorAll('script')];
    pageScripts.forEach(script => script.remove());
    positions.set(entry, window.scrollY);
    window.dispatchEvent(new Event('portfolio:before-navigate'));
    // Changing the link's media attribute can re-fetch uncached CSS during the swap.
    styles.forEach(link => link.sheet.media.mediaText = 'all');
    activeStyles.forEach(link => link.remove());
    activeStyles = styles;
    document.body.replaceChildren(...next.body.childNodes);
    positionPage(file, hash, previousEntry);
    document.title = next.title;
    if (version && nextVersion) version.content = nextVersion;
    normalizeLinks();

    // Loading a slow demo must never move a visitor who has already started reading.
    const bodyStart = document.body.firstChild;
    for (const pageScript of pageScripts) {
      if (!bodyStart.isConnected) return;
      const src = pageScript.getAttribute('src');
      if (src?.startsWith('site-router.js')) continue;
      const copy = document.createElement('script');
      if (src) {
        copy.src = new URL(src, siteBase);
        await new Promise(resolve => {
          copy.onload = copy.onerror = resolve;
          document.body.append(copy);
        });
      } else {
        copy.textContent = pageScript.textContent;
        document.body.append(copy);
      }
    }
  }

  function navigate(file, hash, previousEntry) {
    const id = ++navigationId;
    navigating = file !== renderedFile;
    if (!navigating) {
      positions.set(entry, window.scrollY);
      positionPage(file, hash, previousEntry, previousEntry == null);
      if (!hash && previousEntry == null) checkForUpdate();
      return;
    }
    show(file, hash, previousEntry, id).catch(() => {
      if (id !== navigationId) return;
      if (previousEntry != null) location.reload();
      else location.assign(pathFor(file) + hash);
    }).finally(() => {
      if (id === navigationId) navigating = false;
    });
  }

  // Reuse the existing history entry and reading position on a real update.
  // A failed network check must leave the current page usable.
  async function checkForUpdate() {
    if (!version || document.hidden || navigating || checking) return;
    checking = true;
    try {
      await show(renderedFile, location.hash, entry, navigationId, true);
    } catch {
      // Retry on the next visit, including after coming back online.
    } finally {
      checking = false;
    }
  }
  document.addEventListener('visibilitychange', checkForUpdate);
  window.addEventListener('pageshow', event => {
    if (event.persisted) checkForUpdate();
  });
  window.addEventListener('online', checkForUpdate);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const raw = link.getAttribute('href');
    const url = new URL(raw, raw.startsWith('#') ? location.href : siteBase);
    const file = fileFor(url);
    if (!file) return;
    event.preventDefault();
    navigate(file, url.hash);
  });

  window.addEventListener('popstate', event => {
    if (!event.state?.portfolioPage) return;
    const file = fileFor(location);
    if (file) navigate(file, location.hash, event.state?.portfolioEntry ?? 0);
  });
})();
