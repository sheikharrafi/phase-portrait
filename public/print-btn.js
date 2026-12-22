(() => {
  document.querySelectorAll('[data-print-page]').forEach((btn) => {
    if (btn.dataset.printBound === '1') return;
    btn.dataset.printBound = '1';
    btn.addEventListener('click', () => window.print());
  });
})();
