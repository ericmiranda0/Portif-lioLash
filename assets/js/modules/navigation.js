/**
 * Controla a tela de carregamento inicial (loader), garantindo que nunca fique travada.
 */
export function initLoader() {
  let hidden = false;

  const hideLoader = () => {
    if (hidden) return;
    hidden = true;
    setTimeout(() => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.add('hide');

      const heroImg = document.getElementById('hero-img');
      if (heroImg) heroImg.classList.add('loaded');
    }, 1200);
  };

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader, { once: true });
    // Fallback caso algum recurso externo atrase o evento `load`
    setTimeout(hideLoader, 2500);
  }
}

/**
 * Alterna estilo da barra de navegação conforme o scroll da página.
 */
export function initNavbar() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();
}

/**
 * Inicializa abertura e fechamento do menu lateral (drawer).
 */
export function initDrawer() {
  const drawer = document.getElementById('drawer');
  const openBtn = document.getElementById('nav-menu-btn');
  const closeBtn = document.getElementById('drawer-close');
  if (!drawer) return;

  const toggleDrawer = () => drawer.classList.toggle('open');
  const closeDrawer = () => drawer.classList.remove('open');

  openBtn?.addEventListener('click', toggleDrawer);
  closeBtn?.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });
}
