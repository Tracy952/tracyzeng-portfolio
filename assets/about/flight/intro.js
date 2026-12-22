(() => {
  const script = document.currentScript;
  if (!script.isConnected) return;

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visitKey = 'tracy.about.flightPlayed';
  const stores = ['localStorage', 'sessionStorage'];
  const sceneScripts = [
    ['engine.min.js', 'THREE'],
    ['trip.js', 'createTracyFlight']
  ];
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const routed = document.readyState !== 'loading';

  function shouldAutoplay() {
    if (location.hash || reduced.matches || (!routed && scrollY > 0)) return false;
    let available = false;
    for (const name of stores) {
      try {
        if (window[name].getItem(visitKey) === '1') return false;
        available = true;
      } catch {
        // Storage can be restricted in private browsing.
      }
    }
    return available;
  }

  function rememberVisit() {
    for (const name of stores) {
      try {
        window[name].setItem(visitKey, '1');
        return;
      } catch {
        // Fall back to the current tab if persistent storage is unavailable.
      }
    }
  }

  function load(filename, globalName) {
    if (window[globalName]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const asset = document.createElement('script');
      asset.src = new URL(filename, script.src);
      // The full-screen intro needs these scripts before the photos below it.
      asset.fetchPriority = 'high';
      asset.onload = resolve;
      asset.onerror = reject;
      document.head.append(asset);
    });
  }

  function mount() {
    const curtain = document.getElementById('travel-intro');
    root.classList.remove('trip-waiting');
    if (!curtain || signal.aborted) return;
    const canvas = curtain.querySelector('canvas');
    const replay = document.getElementById('trip-replay');
    const skip = curtain.querySelector('.skip-flight');
    const layers = document.querySelectorAll('body > header, body > main, body > footer');
    let scene;
    let loading;
    let frame;
    let lastTime;
    let elapsed;
    let manual;
    let attempt = 0;

    function finish() {
      if (curtain.hidden) return;
      attempt++;
      cancelAnimationFrame(frame);
      curtain.hidden = true;
      replay.hidden = false;
      layers.forEach(layer => layer.inert = false);
      root.classList.remove('on-trip');
      if (signal.aborted) return;
      if (elapsed >= 7.43) root.classList.add('flight-landed');
      if (manual) replay.focus({preventScroll: true});
      else if (elapsed < 7.43) document.querySelector('.topbar .brand')?.focus({preventScroll: true});
    }

    function skipIntro() {
      rememberVisit();
      finish();
    }

    function animate(now) {
      if (curtain.hidden || document.hidden) return;
      if (lastTime) elapsed += Math.min(.082, (now - lastTime) / 1000);
      lastTime = now;
      if (elapsed >= 7.43) return finish();
      scene.draw(elapsed);
      frame = requestAnimationFrame(animate);
    }

    async function play(isReplay) {
      if (!curtain.hidden) return;
      const current = ++attempt;
      manual = isReplay;
      elapsed = lastTime = 0;
      root.classList.remove('flight-landed');
      root.classList.add('on-trip');
      layers.forEach(layer => layer.inert = true);
      replay.hidden = true;
      curtain.hidden = false;
      skip.focus({preventScroll: true});
      try {
        // Returning visitors only load the 3D scene when they request a replay.
        loading ??= Promise.all(sceneScripts.map(([file, name]) => load(file, name)));
        await loading;
        if (current !== attempt) return;
        scene ??= window.createTracyFlight(curtain);
        scene.resize();
        scene.draw(0);
        rememberVisit();
        frame = requestAnimationFrame(animate);
      } catch (error) {
        if (current !== attempt) return;
        loading = null;
        finish();
        if (window.createTracyFlight && window.THREE) replay.hidden = true;
        console.warn('旅行开场加载失败', error);
      }
    }

    skip.addEventListener('click', skipIntro, {signal});
    replay.addEventListener('click', () => play(true), {signal});
    window.addEventListener('keydown', event => {
      if (curtain.hidden) return;
      if (event.key === 'Escape') skipIntro();
      if (event.key === 'Tab') {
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
    signal.addEventListener('abort', () => {
      finish();
      scene?.dispose();
    }, {once: true});

    if (shouldAutoplay()) {
      if (routed) window.scrollTo({top: 0, behavior: 'instant'});
      play(false);
    } else {
      replay.hidden = false;
    }
  }

  window.addEventListener('portfolio:before-navigate', () => {
    lifetime.abort();
    root.classList.remove('trip-waiting', 'flight-landed');
  }, {once: true});

  // Direct loads run before the markup, in-site navigation runs after replacement.
  if (routed) mount();
  else {
    if (shouldAutoplay()) {
      root.classList.add('trip-waiting');
      // Start the first visit's downloads before the gallery enters the request queue.
      for (const [file] of sceneScripts) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'script';
        link.fetchPriority = 'high';
        link.href = new URL(file, script.src);
        document.head.append(link);
      }
    }
    document.addEventListener('DOMContentLoaded', mount, {once: true, signal});
  }
})();
