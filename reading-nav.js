(() => {
  const items = Array.from(document.querySelectorAll('.reading-nav a'), link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  if (!items.length) return;

  let active;
  function updateSection() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? items.at(-1) :
      items.findLast(item => item.section.getBoundingClientRect().top <= innerHeight * .35) || items[0];
    if (current === active) return;
    active?.link.removeAttribute('aria-current');
    current.link.setAttribute('aria-current', 'location');
    active = current;
  }
  updateSection();
  window.addEventListener('scroll', updateSection, { passive: true });
  window.addEventListener('resize', updateSection);
  window.addEventListener('portfolio:before-navigate', () => {
    window.removeEventListener('scroll', updateSection);
    window.removeEventListener('resize', updateSection);
  }, { once: true });
})();
