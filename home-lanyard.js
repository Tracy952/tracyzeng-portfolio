(() => {
  const lanyard = document.querySelector('.home-lanyard');
  if (!lanyard) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let seen = false;
  try {
    seen = sessionStorage.getItem('tracy-lanyard-intro') === '1';
    if (!seen) sessionStorage.setItem('tracy-lanyard-intro', '1');
  } catch (_) {}

  if (!seen && !reduceMotion.matches) {
    lanyard.classList.add('is-entering');
    lanyard.addEventListener('animationend', event => {
      if (event.animationName === 'home-badge-drop') lanyard.classList.remove('is-entering');
    }, { once: true });
  }

  if (reduceMotion.matches) return;
  lanyard.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = lanyard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    lanyard.style.setProperty('--lanyard-angle', `${Math.max(-5, Math.min(5, x * 8))}deg`);
  });
  lanyard.addEventListener('pointerleave', () => lanyard.style.setProperty('--lanyard-angle', '0deg'));
})();
