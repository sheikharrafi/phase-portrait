(function () {
  try {
    if (localStorage.getItem('phaselab_workstation_theme_v1') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (_) {}
})();
