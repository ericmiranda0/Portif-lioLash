import { CATEGORIES, PORTFOLIO_ITEMS } from '../data/portfolioData.js';

/**
 * Retorna categorias ordenadas e itens do portfólio normalizados a partir dos arquivos locais.
 */
export function getPortfolioData() {
  const categories = [...CATEGORIES].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const categoryBySlug = new Map(categories.map(cat => [cat.slug, cat]));

  const items = [...PORTFOLIO_ITEMS]
    .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''))
    .map(item => {
      const category = categoryBySlug.get(item.categorySlug);
      return {
        id: item.id,
        style: category?.title || '',
        tabName: category?.title || '',
        desc: category?.description || '',
        filter: item.categorySlug,
        img: item.img,
        createdAt: item.createdAt || '',
      };
    });

  return { categories, items };
}
