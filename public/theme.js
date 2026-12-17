/*
 * THEME CONTROLLER
 * Loads the saved color preference before CSS renders, then connects the
 * navbar theme button once the page is ready. Change the default below
 * if you prefer the light theme to be shown on a first visit.
 */
(() => {
  const STORAGE_KEY = 'satvik-portfolio-theme';
  const DEFAULT_THEME = 'dark';
  let theme = DEFAULT_THEME;

  // localStorage can be unavailable in private or restricted browsers.
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
  } catch {
    // The theme still works for this visit without persistent storage.
  }

  function applyTheme(nextTheme) {
    theme = nextTheme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors; the on-screen theme remains functional.
    }

    // The canvas animation uses this event to immediately update its colors.
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', {
      detail: theme
    }));

    const button = document.querySelector('#theme-toggle');
    if (!button) return;
    const light = theme === 'light';
    button.setAttribute('aria-pressed', String(light));
    button.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    button.title = light ? 'Switch to dark theme' : 'Switch to light theme';
    button.querySelector('.theme-symbol').textContent = light ? '☾' : '☀';
    button.querySelector('.theme-label').textContent = light ? 'Dark' : 'Light';
  }

  // Apply before the stylesheet loads to avoid a dark/light flash.
  applyTheme(theme);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(theme);
    document.querySelector('#theme-toggle').addEventListener('click', () => {
      applyTheme(theme === 'dark' ? 'light' : 'dark');
    });
  });
})();
