import { initLoader, initNavbar, initDrawer } from './modules/navigation.js';
import { initScrollReveal } from './modules/reveal.js';
import { initCareTabs } from './modules/careTabs.js';
import { initTestimonials } from './modules/testimonials.js';
import { createGalleryModal } from './modules/galleryModal.js';
import { createPortfolioGrid } from './modules/portfolioGrid.js';
import { getPortfolioData } from './services/portfolioService.js';
import { generateWhatsAppUrl } from './config/appConfig.js';

/**
 * Ponto de entrada da aplicação modular.
 */
function bootstrap() {
  initLoader();
  initNavbar();
  initDrawer();
  initScrollReveal();
  initCareTabs();
  initTestimonials();

  document.querySelectorAll('[data-whatsapp="general"]').forEach(link => {
    link.href = generateWhatsAppUrl();
  });

  const galleryModal = createGalleryModal();
  const portfolioGrid = createPortfolioGrid({
    onSelectItem: itemId => galleryModal.open(itemId),
  });

  const data = getPortfolioData();
  galleryModal.setItems(data.items);
  portfolioGrid.setData(data);
}

bootstrap();
