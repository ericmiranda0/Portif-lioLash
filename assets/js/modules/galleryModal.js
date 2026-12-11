import { generateWhatsAppUrl } from '../config/appConfig.js';

/**
 * Cria e gerencia o modal de galeria com navegação por setas, teclado, touch swipe e mouse drag.
 */
export function createGalleryModal() {
  let allItems = [];
  let activeGallery = [];
  let activeIndex = 0;
  let swapTimer = null;

  const modal = document.getElementById('modal');
  const modalBox = modal?.querySelector('.modal-box');
  const closeBtn = document.getElementById('modal-close');
  const prevBtn = modal?.querySelector('.gallery-nav.prev');
  const nextBtn = modal?.querySelector('.gallery-nav.next');
  const swipeTip = modal?.querySelector('.gallery-swipe-tip');
  const wrapper = modal?.querySelector('.modal-gallery-wrapper');

  const modalImg = document.getElementById('modal-img');
  const modalBadge = document.getElementById('modal-badge');
  const modalStyle = document.getElementById('modal-style');
  const modalDesc = document.getElementById('modal-desc');
  const modalWa = document.getElementById('modal-wa');
  const counter = document.getElementById('gallery-counter');
  const thumbnails = document.getElementById('gallery-thumbnails');
  let previouslyFocused = null;

  function setItems(items) {
    allItems = items;
  }

  function updateModalContent() {
    const item = activeGallery[activeIndex];
    if (!item) return;

    if (modalImg) {
      modalImg.draggable = false;
      modalImg.decoding = 'async';
      modalImg.style.opacity = '0';
      modalImg.style.transform = 'scale(0.96)';

      if (swapTimer) clearTimeout(swapTimer);
      swapTimer = setTimeout(() => {
        modalImg.src = item.img;
        modalImg.alt = item.style;
        modalImg.style.opacity = '1';
        modalImg.style.transform = 'scale(1)';
        swapTimer = null;
      }, 150);
    }

    if (modalBadge) modalBadge.textContent = item.tabName;
    if (modalStyle) modalStyle.textContent = item.style;
    if (modalDesc) modalDesc.textContent = item.desc;

    if (modalWa) {
      modalWa.href = generateWhatsAppUrl(item.style);
    }

    if (counter) {
      counter.textContent = `${activeIndex + 1} / ${activeGallery.length}`;
    }

    if (thumbnails) {
      thumbnails.replaceChildren();
      activeGallery.forEach((photo, index) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = `gallery-thumbnail${index === activeIndex ? ' active' : ''}`;
        thumb.setAttribute('aria-label', `Ver foto ${index + 1} de ${activeGallery.length}`);
        thumb.setAttribute('aria-pressed', String(index === activeIndex));
        const image = document.createElement('img');
        image.src = photo.img;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        thumb.appendChild(image);
        thumb.addEventListener('click', () => {
          activeIndex = index;
          updateModalContent();
        });
        thumbnails.appendChild(thumb);
      });
      thumbnails.querySelector('.gallery-thumbnail.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    const hasMultiple = activeGallery.length > 1;
    if (prevBtn && nextBtn) {
      const display = hasMultiple ? 'flex' : 'none';
      prevBtn.style.display = display;
      nextBtn.style.display = display;
    }
    if (swipeTip) {
      swipeTip.style.display = hasMultiple ? 'block' : 'none';
    }
  }

  function open(id) {
    const item = allItems.find(x => x.id === id);
    if (!item || !modal) return;

    activeGallery = allItems.filter(x => x.filter === item.filter);
    activeIndex = Math.max(0, activeGallery.findIndex(x => x.id === id));
    previouslyFocused = document.activeElement;

    updateModalContent();
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    previouslyFocused?.focus?.();
  }

  function prev(e) {
    if (e) e.stopPropagation();
    if (activeGallery.length <= 1) return;
    activeIndex = (activeIndex - 1 + activeGallery.length) % activeGallery.length;
    updateModalContent();
  }

  function next(e) {
    if (e) e.stopPropagation();
    if (activeGallery.length <= 1) return;
    activeIndex = (activeIndex + 1) % activeGallery.length;
    updateModalContent();
  }

  function bindGestures() {
    if (!wrapper) return;

    wrapper.addEventListener('dragstart', e => e.preventDefault());

    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;

    wrapper.addEventListener(
      'touchstart',
      e => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchEndX = 0;
        touchEndY = 0;
      },
      { passive: true }
    );

    wrapper.addEventListener(
      'touchmove',
      e => {
        touchEndX = e.touches[0].clientX;
        touchEndY = e.touches[0].clientY;
      },
      { passive: true }
    );

    wrapper.addEventListener(
      'touchend',
      () => {
        if (touchEndX === 0 || touchEndY === 0) return;

        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
          if (diffX > 0) prev();
          else next();
        }

        touchStartX = 0;
        touchStartY = 0;
        touchEndX = 0;
        touchEndY = 0;
      },
      { passive: true }
    );

    let isDragging = false;
    let dragStartX = 0;

    wrapper.addEventListener(
      'mousedown',
      e => {
        if (e.target.closest('.gallery-nav')) return;
        isDragging = true;
        dragStartX = e.clientX;
      },
      { passive: true }
    );

    wrapper.addEventListener(
      'mouseup',
      e => {
        if (!isDragging) return;
        isDragging = false;
        const diff = e.clientX - dragStartX;
        if (diff > 50) prev();
        else if (diff < -50) next();
      },
      { passive: true }
    );

    wrapper.addEventListener(
      'mouseleave',
      () => {
        isDragging = false;
      },
      { passive: true }
    );
  }

  function init() {
    modal?.addEventListener('click', e => {
      if (e.target === modal) close();
    });
    modalBox?.addEventListener('click', e => e.stopPropagation());
    closeBtn?.addEventListener('click', close);
    prevBtn?.addEventListener('click', prev);
    nextBtn?.addEventListener('click', next);

    document.addEventListener('keydown', e => {
      if (!modal?.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Tab') {
        const focusable = [...modal.querySelectorAll('button:not([disabled]), a[href]')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    });

    bindGestures();
  }

  init();

  return { setItems, open, close };
}
