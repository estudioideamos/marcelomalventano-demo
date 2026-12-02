(() => {
  const intro = document.querySelector('.editorial-intro');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!intro || location.hash || reducedMotion.matches) return;

  const key = 'malventano-editorial-intro';
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, 'seen');
  } catch {
    return;
  }

  intro.hidden = false;
  intro.addEventListener('animationend', (event) => {
    if (event.target === intro) intro.hidden = true;
  });
})();
