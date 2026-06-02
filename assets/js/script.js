// ─── CONFIGURAÇÃO DO WHATSAPP ───────────────────────────
const WA = '5588999187227'; // Número com DDD 88 e o nono dígito

// ─── BASE DE DADOS DO PORTFÓLIO (DINÂMICO VIA SANITY.IO) ───────────────────────────
const SANITY_PROJECT_ID = 'tue5cu82'; // ID do projeto que acabamos de criar
const SANITY_DATASET = 'production';

// A Query GROQ que busca os itens do portfólio, puxando título e descrição direto da Aba
const QUERY = encodeURIComponent(`*[_type == "portfolioItem"] | order(_createdAt asc) {
  "id": _id,
  "style": category->title,
  "desc": category->description,
  "filter": category->slug.current,
  "tabName": category->title,
  "img": image.asset->url + "?w=1000&auto=format"
}`);

const SCRIPT_URL = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2023-05-03/data/query/${SANITY_DATASET}?query=${QUERY}`;

let portfolioData = [];

// Buscar os dados do Sanity
async function fetchPortfolioData() {
  const loading = document.getElementById('portfolio-loading');
  const grid = document.getElementById('portfolio-grid');
  
  // 1. Tentar carregar do Cache Local primeiro (Carregamento instantâneo de 0ms)
  const cachedData = localStorage.getItem('kaylanaPortfolioCache_v2');
  if (cachedData) {
    portfolioData = JSON.parse(cachedData);
    buildCategoryTabs();
    buildPortfolio();
    if (loading) loading.style.display = 'none';
    if (grid) grid.style.display = 'grid';
  } else {
    // Se não tiver cache, mostra o loading
    if (loading) loading.style.display = 'block';
    if (grid) grid.style.display = 'none';
  }

  // 2. Buscar dados novos do servidor em segundo plano (Silencioso)
  try {
    const response = await fetch(SCRIPT_URL);
    const jsonResponse = await response.json();
    
    // O Sanity retorna os resultados dentro de "result"
    if (jsonResponse.result) {
      // Verifica se os dados mudaram para evitar re-renderização desnecessária
      if (JSON.stringify(portfolioData) !== JSON.stringify(jsonResponse.result)) {
        portfolioData = jsonResponse.result;
        localStorage.setItem('kaylanaPortfolioCache_v2', JSON.stringify(portfolioData)); // Salva no cache
        buildCategoryTabs();
        buildPortfolio();
      }
    } else if (!cachedData) {
      console.error('Erro ao carregar dados:', jsonResponse);
      if (loading) loading.innerHTML = 'Não foi possível carregar o portfólio no momento.';
    }
  } catch (error) {
    console.error('Erro de requisição:', error);
    if (!cachedData && loading) loading.innerHTML = 'Erro de conexão ao carregar o portfólio.';
  } finally {
    if (loading && portfolioData.length > 0) loading.style.display = 'none';
    if (grid && portfolioData.length > 0) grid.style.display = 'grid';
  }
}

// Gerar abas de categorias baseadas nos dados
function buildCategoryTabs() {
  const filterBar = document.getElementById('filter-bar');
  if (!filterBar) return;

  // Extrair categorias únicas (filtros) e seus nomes (tabName)
  const categories = new Map();
  portfolioData.forEach(p => {
    if (p.filter && p.tabName && !categories.has(p.filter)) {
      categories.set(p.filter, p.tabName);
    }
  });

  // Limpar e reconstruir
  filterBar.innerHTML = '<button class="filter-btn active" data-filter="all">Todos</button>';

  categories.forEach((name, filter) => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.dataset.filter = filter;
    btn.textContent = name;
    filterBar.appendChild(btn);
  });
}

// ─── LOADER ─────────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hide');

    const heroImg = document.getElementById('hero-img');
    if (heroImg) heroImg.classList.add('loaded');
  }, 1800);
});

// ─── NAV SCROLL ─────────────────────────────
const nav = document.getElementById('main-nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ─── DRAWER ─────────────────────────────────
function toggleDrawer() {
  const drawer = document.getElementById('drawer');
  if (drawer) drawer.classList.toggle('open');
}

// ─── REVEAL ON SCROLL ───────────────────────
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length > 0) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => io.observe(el));
}

// ─── PORTFOLIO ──────────────────────────────
function buildPortfolio(filter = 'all') {
  const grid = document.getElementById('portfolio-grid');
  if (!grid) return;

  const items = filter === 'all' ? portfolioData : portfolioData.filter(p => p.filter === filter);
  grid.innerHTML = '';

  if (items.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-mid);font-family:var(--font-body);font-style:italic;padding:2rem 0;grid-column:span 2">Nenhuma foto nessa categoria ainda.</p>';
    return;
  }

  items.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'portfolio-card loading reveal';
    card.dataset.id = p.id;

    const img = document.createElement('img');
    img.alt = p.style || p.tabName;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';

    // Fade-in elegante quando a imagem terminar de carregar
    img.onload = () => {
      img.classList.add('loaded');
      card.classList.remove('loading');
    };
    img.onerror = () => {
      card.classList.remove('loading');
      img.style.display = 'none';
    };
    img.src = p.img;

    card.innerHTML = `
      <div class="card-info">
        <span class="card-style">${p.tabName}</span>
        <span class="card-desc">${p.style !== p.tabName ? p.style : ''}</span>
        <button class="btn-wa-card" onclick="openModal('${p.id}', event)">🗓️ Ver detalhes</button>
      </div>`;
    card.insertBefore(img, card.firstChild);
    card.addEventListener('click', () => openModal(p.id));
    grid.appendChild(card);

    requestAnimationFrame(() => {
      setTimeout(() => card.classList.add('visible'), i * 60);
    });
  });
}

const filterBarEventTarget = document.getElementById('filter-bar');
if (filterBarEventTarget) {
  filterBarEventTarget.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildPortfolio(btn.dataset.filter);
  });
}

// Inicializar portfólio buscando dados do Sanity
fetchPortfolioData();

// ─── MODAL GALERIA SLIDER E TOUCH ─────────────────────────────
let activeGallery = [];
let activeGalleryIndex = 0;
let touchStartX = 0;
let touchEndX = 0;

function openModal(id, e) {
  if (e) e.stopPropagation();
  const p = portfolioData.find(x => x.id === id);
  if (!p) return;

  // Encontrar todas as fotos do mesmo tipo de cílios (mesmo filtro)
  activeGallery = portfolioData.filter(x => x.filter === p.filter);
  activeGalleryIndex = activeGallery.findIndex(x => x.id === id);

  updateModalContent();

  const modal = document.getElementById('modal');
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function updateModalContent() {
  const p = activeGallery[activeGalleryIndex];
  if (!p) return;

  const modalImg = document.getElementById('modal-img');
  const modalBadge = document.getElementById('modal-badge');
  const modalStyle = document.getElementById('modal-style');
  const modalDesc = document.getElementById('modal-desc');
  const modalWa = document.getElementById('modal-wa');
  const counter = document.getElementById('gallery-counter');

  if (modalImg) {
    // Transição suave elegante (fade + scale)
    modalImg.style.opacity = '0';
    modalImg.style.transform = 'scale(0.96)';

    setTimeout(() => {
      modalImg.src = p.img;
      modalImg.alt = p.style;
      modalImg.style.opacity = '1';
      modalImg.style.transform = 'scale(1)';
    }, 150);
  }

  if (modalBadge) modalBadge.textContent = p.tabName;
  if (modalStyle) modalStyle.textContent = p.style;
  if (modalDesc) modalDesc.textContent = p.desc;

  if (modalWa) {
    const msg = encodeURIComponent(`Olá! Gostei do modelo ${p.style} (${p.tabName}) mostrado no seu portfólio e gostaria de agendar um horário. 🗓️`);
    modalWa.href = `https://wa.me/${WA}?text=${msg}`;
  }

  if (counter) {
    counter.textContent = `${activeGalleryIndex + 1} / ${activeGallery.length}`;
  }

  // Ocultar setas e dica se houver apenas 1 foto na categoria
  const prevBtn = document.querySelector('.gallery-nav.prev');
  const nextBtn = document.querySelector('.gallery-nav.next');
  const swipeTip = document.querySelector('.gallery-swipe-tip');

  if (prevBtn && nextBtn) {
    const showNav = activeGallery.length > 1 ? 'flex' : 'none';
    prevBtn.style.display = showNav;
    nextBtn.style.display = showNav;
  }
  if (swipeTip) {
    swipeTip.style.display = activeGallery.length > 1 ? 'block' : 'none';
  }
}

function prevGalleryImage(e) {
  if (e) e.stopPropagation();
  if (activeGallery.length <= 1) return;
  activeGalleryIndex = (activeGalleryIndex - 1 + activeGallery.length) % activeGallery.length;
  updateModalContent();
}

function nextGalleryImage(e) {
  if (e) e.stopPropagation();
  if (activeGallery.length <= 1) return;
  activeGalleryIndex = (activeGalleryIndex + 1) % activeGallery.length;
  updateModalContent();
}

// Configurar gestos de deslizar (swipe) e arrastar (mouse drag)
let touchStartY = 0;
let touchEndY = 0;

function setupGalleryTouch() {
  const wrapper = document.querySelector('.modal-gallery-wrapper');
  if (!wrapper) return;

  // Touch Events para mobile (Compatibilidade estendida S23/Chrome/iOS)
  wrapper.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchEndX = 0; // Resetar
    touchEndY = 0; // Resetar
  }, { passive: true });

  wrapper.addEventListener('touchmove', e => {
    touchEndX = e.touches[0].clientX;
    touchEndY = e.touches[0].clientY;
  }, { passive: true });

  wrapper.addEventListener('touchend', () => {
    if (touchEndX === 0 || touchEndY === 0) return; // Toque simples, não deslizou

    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;

    // Validar se o gesto foi predominantemente horizontal e longo o suficiente (limiar de 40px)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX > 0) {
        prevGalleryImage(); // Swipe para a direita -> Foto anterior
      } else {
        nextGalleryImage(); // Swipe para a esquerda -> Próxima foto
      }
    }

    // Resetar
    touchStartX = 0;
    touchStartY = 0;
    touchEndX = 0;
    touchEndY = 0;
  }, { passive: true });

  // Mouse Drag Events para desktop
  let isDragging = false;
  let startX = 0;

  wrapper.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.clientX;
  }, { passive: true });

  wrapper.addEventListener('mouseup', e => {
    if (!isDragging) return;
    isDragging = false;
    const endX = e.clientX;
    const diff = endX - startX;
    if (diff > 50) {
      prevGalleryImage();
    } else if (diff < -50) {
      nextGalleryImage();
    }
  }, { passive: true });

  wrapper.addEventListener('mouseleave', () => {
    isDragging = false;
  }, { passive: true });
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal')) return;
  const modal = document.getElementById('modal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Inicializar ouvintes da galeria assim que possível
document.addEventListener('DOMContentLoaded', setupGalleryTouch);
// Caso o DOMContentLoaded já tenha disparado
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  setupGalleryTouch();
}

// ─── CARE TABS ──────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.care-tab').forEach((t, i) => {
    const tabs = ['pre', 'pos', 'agenda'];
    t.classList.toggle('active', tabs[i] === tab);
  });

  document.querySelectorAll('.care-panel').forEach(p => {
    p.classList.remove('active');
  });

  const targetPanel = document.getElementById('tab-' + tab);
  if (targetPanel) {
    targetPanel.classList.add('active');
    targetPanel.querySelectorAll('.reveal').forEach((el, i) => {
      el.classList.remove('visible');
      setTimeout(() => el.classList.add('visible'), i * 80);
    });
  }
}

// ─── TESTIMONIALS DOTS ──────────────────────
const slider = document.getElementById('testi-slider');
const dotsWrap = document.getElementById('testi-dots');
if (slider && dotsWrap) {
  const cards = slider.querySelectorAll('.testi-card');
  cards.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'testi-dot' + (i === 0 ? ' active' : '');
    d.addEventListener('click', () => {
      cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    dotsWrap.appendChild(d);
  });

  slider.addEventListener('scroll', () => {
    const idx = Math.round(slider.scrollLeft / (slider.scrollWidth / cards.length));
    document.querySelectorAll('.testi-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  }, { passive: true });
}
