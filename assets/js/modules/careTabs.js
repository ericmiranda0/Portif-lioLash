/**
 * Gerencia as abas da seção de Cuidados & Informações.
 */
export function initCareTabs() {
  const tabs = document.querySelectorAll('.care-tab[data-tab]');
  if (tabs.length === 0) return;

  function switchTab(targetTab) {
    tabs.forEach(tabEl => {
      tabEl.classList.toggle('active', tabEl.dataset.tab === targetTab);
    });

    document.querySelectorAll('.care-panel').forEach(panel => {
      panel.classList.remove('active');
    });

    const targetPanel = document.getElementById(`tab-${targetTab}`);
    if (targetPanel) {
      targetPanel.classList.add('active');
      targetPanel.querySelectorAll('.reveal').forEach((el, index) => {
        el.classList.remove('visible');
        setTimeout(() => el.classList.add('visible'), index * 80);
      });
    }
  }

  tabs.forEach(tabEl => {
    tabEl.addEventListener('click', () => switchTab(tabEl.dataset.tab));
  });
}
