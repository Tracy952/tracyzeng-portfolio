(() => {
  const script = document.currentScript;
  const curtain = document.getElementById('travel-intro');
  if (!script.isConnected || !curtain) return;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const canvas = curtain.querySelector('canvas');
  const replay = document.getElementById('trip-replay');
  const hint = replay.querySelector('.flight-hint');
  const invitation = hint.textContent;
  const skip = curtain.querySelector('.skip-flight');
  const layers = document.querySelectorAll('body > header, body > main, body > footer');
  const duration = 7.43;
  let scene;
  let loading;
  let hintTimer;
  let frame;
  let lastTime;
  let elapsed;
  let attempt = 0;

  function setHint(text) {
    hint.textContent = text;
    replay.setAttribute('aria-label', text);
  }

  function dismissHint() {
    clearTimeout(hintTimer);
    replay.classList.remove('show-hint');
    setHint(invitation);
  }

  function showHint(text) {
    setHint(text);
    replay.classList.add('show-hint');
    hintTimer = setTimeout(dismissHint, 6000);
  }

  function inviteOnce() {
    if (location.hash || scrollY > 0) return;
    try {
      const key = 'tracy.about.flightHintSeen';
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // The invitation also works when storage is disabled.
    }
    showHint(invitation);
    window.addEventListener('scroll', () => {
      if (!replay.hasAttribute('aria-busy')) dismissHint();
    }, {once: true, signal});
  }

  function load(filename, globalName) {
    if (window[globalName]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const asset = document.createElement('script');
      asset.src = new URL(filename, script.src);
      asset.fetchPriority = 'high';
      asset.onload = resolve;
      asset.onerror = reject;
      document.head.append(asset);
    });
  }

  function finish() {
    attempt++;
    replay.removeAttribute('aria-busy');
    dismissHint();
    if (curtain.hidden) return;
    cancelAnimationFrame(frame);
    curtain.hidden = true;
    replay.hidden = false;
    layers.forEach(layer => layer.inert = false);
    root.classList.remove('on-trip');
    if (signal.aborted) return;
    if (elapsed >= duration) root.classList.add('flight-landed');
    replay.focus({preventScroll: true});
  }

  function animate(now) {
    if (curtain.hidden || document.hidden) return;
    if (lastTime) elapsed += Math.min(.082, (now - lastTime) / 1000);
    lastTime = now;
    if (elapsed >= duration) return finish();
    scene.draw(elapsed);
    frame = requestAnimationFrame(animate);
  }

  async function play() {
    if (!curtain.hidden) return;
    if (replay.hasAttribute('aria-busy')) return finish();
    const current = ++attempt;
    dismissHint();
    replay.setAttribute('aria-busy', 'true');
    setHint('加载中，点此取消');
    try {
      // Keep the page readable until both scripts are ready.
      loading ??= Promise.all([load('engine.min.js', 'THREE'), load('trip.js', 'createTracyFlight')])
        .catch(error => {
          loading = null;
          throw error;
        });
      await loading;
      if (current !== attempt) return;
      replay.removeAttribute('aria-busy');
      elapsed = lastTime = 0;
      root.classList.remove('flight-landed');
      root.classList.add('on-trip');
      layers.forEach(layer => layer.inert = true);
      replay.hidden = true;
      curtain.hidden = false;
      skip.focus({preventScroll: true});
      scene ??= window.createTracyFlight(curtain);
      scene.resize();
      scene.draw(0);
      frame = requestAnimationFrame(animate);
    } catch (error) {
      if (current !== attempt) return;
      finish();
      showHint('加载失败，点我重试');
      console.warn('旅行开场加载失败', error);
    }
  }

  skip.addEventListener('click', finish, {signal});
  replay.addEventListener('click', play, {signal});
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
    if (!curtain.hidden && event.key === 'Tab') {
      event.preventDefault();
      skip.focus({preventScroll: true});
    }
  }, {signal});
  window.addEventListener('resize', () => {
    if (!curtain.hidden) scene?.resize();
  }, {signal});
  document.addEventListener('visibilitychange', () => {
    if (curtain.hidden || !scene) return;
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (!document.hidden) frame = requestAnimationFrame(animate);
  }, {signal});
  window.addEventListener('pagehide', finish, {signal});
  reduced.addEventListener('change', () => {
    if (reduced.matches) finish();
  }, {signal});
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    finish();
    replay.hidden = true;
  }, {signal});
  canvas.addEventListener('webglcontextrestored', () => replay.hidden = false, {signal});
  window.addEventListener('portfolio:before-navigate', () => {
    lifetime.abort();
    finish();
    scene?.dispose();
    root.classList.remove('flight-landed');
  }, {once: true});

  replay.hidden = false;
  inviteOnce();
})();
