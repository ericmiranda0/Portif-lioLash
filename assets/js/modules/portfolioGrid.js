/**
 * Renderiza abas de filtro e cards do portfólio editorial.
 */
export function createPortfolioGrid({ onSelectItem }) {
  const filterBar = document.getElementById('filter-bar');
  const grid = document.getElementById('portfolio-grid');
  const loading = document.getElementById('portfolio-loading');
  let portfolioItems = [];

  function renderCategoryTabs(categories) {
    if (!filterBar) return;

    filterBar.innerHTML = '';
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', 'Escolha uma técnica de cílios para explorar');

    const allBtn = document.createElement('button');
    allBtn.className = 'filter-btn active';
    allBtn.dataset.filter = 'all';
    allBtn.setAttribute('aria-pressed', 'true');
    allBtn.innerHTML = `<span class="filter-topline"><span class="filter-name">Todos os estilos</span><span class="filter-count">${portfolioItems.length} fotos</span></span><span class="filter-description">Explore a galeria completa</span>`;
    filterBar.appendChild(allBtn);

    categories.forEach(category => {
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.dataset.filter = category.slug;
      btn.setAttribute('aria-pressed', 'false');
      const count = portfolioItems.filter(item => item.filter === category.slug).length;
      btn.innerHTML = '';
      const topline = document.createElement('span');
      topline.className = 'filter-topline';
      const name = document.createElement('span');
      name.className = 'filter-name';
      name.textContent = category.title;
      const total = document.createElement('span');
      total.className = 'filter-count';
      total.textContent = `${count} ${count === 1 ? 'foto' : 'fotos'}`;
      const description = document.createElement('span');
      description.className = 'filter-description';
      description.textContent = category.description;
      topline.append(name, total);
      btn.append(topline, description);
      filterBar.appendChild(btn);
    });
  }

  function createCard(item, index) {
    const card = document.createElement('div');
    card.className = 'portfolio-card loading reveal';
    card.dataset.id = item.id;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Ver fotos da técnica ${item.style}`);

    const img = document.createElement('img');
    img.alt = `${item.style || item.tabName} — extensão de cílios Kaylana Martins Beauty, Ipu`;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;

    const markLoaded = () => {
      img.classList.add('loaded');
      card.classList.remove('loading');
    };

    img.onload = markLoaded;
    img.onerror = () => {
      card.classList.remove('loading');
      img.style.display = 'none';
    };
    img.src = item.img;
    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    }

    const info = document.createElement('div');
    info.className = 'card-info';

    const styleEl = document.createElement('span');
    styleEl.className = 'card-style';
    styleEl.textContent = item.tabName;

    const descEl = document.createElement('span');
    descEl.className = 'card-desc';
    descEl.textContent = item.style !== item.tabName ? item.style : '';

    const detailsBtn = document.createElement('button');
    detailsBtn.className = 'btn-wa-card';
    detailsBtn.type = 'button';
    detailsBtn.textContent = 'Ver fotos e detalhes';
    detailsBtn.addEventListener('click', e => {
      e.stopPropagation();
      onSelectItem(item.id);
    });

    info.append(styleEl, descEl, detailsBtn);
    card.append(img, info);
    card.addEventListener('click', () => onSelectItem(item.id));
    card.addEventListener('keydown', event => {
      if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      onSelectItem(item.id);
    });

    requestAnimationFrame(() => {
      setTimeout(() => card.classList.add('visible'), Math.min(index * 45, 450));
    });

    return card;
  }

  function renderGrid(filter = 'all') {
    if (!grid) return;

    const filtered =
      filter === 'all' ? portfolioItems : portfolioItems.filter(p => p.filter === filter);

    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.innerHTML =
        '<p style="color:var(--text-mid);font-family:var(--font-body);font-style:italic;padding:2rem 0;grid-column:span 2">Nenhuma foto nessa categoria ainda.</p>';
      return;
    }

    filtered.forEach((item, index) => {
      grid.appendChild(createCard(item, index));
    });
  }

  function setData({ categories, items }) {
    portfolioItems = items;
    renderCategoryTabs(categories);
    renderGrid('all');

    if (loading) loading.style.display = 'none';
    if (grid) grid.style.display = 'grid';
  }

  function showError(message) {
    if (loading) {
      loading.textContent = message;
      loading.style.display = 'block';
    }
    if (grid) grid.style.display = 'none';
  }

  filterBar?.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    filterBar.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    renderGrid(btn.dataset.filter);
  });

  return { setData, showError };
}
