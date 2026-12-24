(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = document.createElement('button');
  theme.className = 'theme-toggle';
  theme.type = 'button';
  theme.setAttribute('aria-label', 'Dark mode');
  let dark = false;
  try { dark = localStorage.getItem('photochemistry-theme') === 'dark'; } catch {}
  function setTheme(value) {
    dark = value;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.textContent = dark ? 'Light' : 'Dark';
    theme.setAttribute('aria-pressed', String(dark));
    try { localStorage.setItem('photochemistry-theme', dark ? 'dark' : 'light'); } catch {}
  }
  theme.addEventListener('click', () => setTheme(!dark));
  document.querySelector('nav').append(theme);
  setTheme(dark);
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);
  function updateProgress() {
    const height = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${height > 0 ? Math.min(1, scrollY / height) : 0})`;
  }
  addEventListener('scroll', updateProgress, {passive:true});
  addEventListener('resize', updateProgress);
  updateProgress();
})();
