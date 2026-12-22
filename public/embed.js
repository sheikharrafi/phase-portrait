(function () {
  const presetEl = document.getElementById('embedPreset');
  const heightEl = document.getElementById('embedHeight');
  const widthEl = document.getElementById('embedWidth');
  const codeEl = document.getElementById('embedCode');
  const previewEl = document.getElementById('embedPreview');
  const copyBtn = document.getElementById('embedCopyBtn');
  const statusEl = document.getElementById('embedCopyStatus');

  if (!presetEl || !heightEl || !widthEl || !codeEl || !previewEl) return;

  function safeWidth(raw) {
    const trimmed = String(raw || '').trim();
    if (/^\d{2,4}(px|%|vw|rem)$/.test(trimmed)) return trimmed;
    if (/^\d{2,4}$/.test(trimmed)) return `${trimmed}px`;
    return '100%';
  }

  function safeHeight(raw) {
    const n = Number(raw);
    if (!Number.isFinite(n)) return 460;
    return Math.max(320, Math.min(900, Math.round(n)));
  }

  function update() {
    const query = presetEl.value;
    const h = safeHeight(heightEl.value);
    const w = safeWidth(widthEl.value);
    const localSrc = `/?embed=1&${query}`;
    const publicSrc = `https://phaselab.skrafi.dev/?embed=1&${query}`;

    codeEl.value = `<iframe src="${publicSrc}" width="${w}" height="${h}" style="border:1px solid #dfdfd8;border-radius:8px;max-width:100%;" loading="lazy" title="PhaseLab Interactive Phase Portrait"></iframe>`;
    if (previewEl.getAttribute('src') !== localSrc) {
      previewEl.setAttribute('src', localSrc);
    }
    previewEl.style.height = `${Math.min(h, 520)}px`;
  }

  presetEl.addEventListener('change', update);
  heightEl.addEventListener('input', update);
  widthEl.addEventListener('input', update);

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeEl.value);
        if (statusEl) statusEl.textContent = 'Copied embed HTML to clipboard.';
      } catch {
        codeEl.select();
        if (statusEl) statusEl.textContent = 'Selected snippet — press Ctrl+C / Cmd+C to copy.';
      }
      setTimeout(() => {
        if (statusEl) statusEl.textContent = '';
      }, 2800);
    });
  }

  update();
})();
