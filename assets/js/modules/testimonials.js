/**
 * Inicializa os indicadores de paginação do slider de depoimentos.
 */
export function initTestimonials() {
  const slider = document.getElementById('testi-slider');
  const dotsWrap = document.getElementById('testi-dots');
  if (!slider || !dotsWrap) return;

  const cards = slider.querySelectorAll('.testi-card');
  if (cards.length === 0) return;

  cards.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.className = 'testi-dot' + (index === 0 ? ' active' : '');
    dot.addEventListener('click', () => {
      cards[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
    dotsWrap.appendChild(dot);
  });

  slider.addEventListener(
    'scroll',
    () => {
      const idx = Math.round(slider.scrollLeft / (slider.scrollWidth / cards.length));
      dotsWrap.querySelectorAll('.testi-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === idx);
      });
    },
    { passive: true }
  );
}
