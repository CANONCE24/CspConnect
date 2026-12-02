'use strict';
(() => {
  const input = document.querySelector('#evidence');
  if (!input) return;
  const preview = document.querySelector('[data-evidence-preview]');
  const status = document.querySelector('[data-evidence-status]');
  let objectUrl;
  function update() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    preview.hidden = true;
    input.setCustomValidity('');
    const file = input.files[0];
    if (!file) { status.textContent = 'The photo will be saved with your draft.'; return; }
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      input.setCustomValidity('Choose a JPG, PNG, or WebP image up to 5 MB.');
      status.textContent = input.validationMessage; input.reportValidity(); return;
    }
    objectUrl = URL.createObjectURL(file);
    preview.querySelector('img').src = objectUrl;
    preview.querySelector('[data-evidence-filename]').textContent = file.name + ' · ' + (file.size / 1024 / 1024).toFixed(2) + ' MB';
    preview.hidden = false;
    status.textContent = 'Photo selected. Add an image description below, then save your draft.';
  }
  input.addEventListener('change', update);
  document.querySelector('[data-clear-evidence]').addEventListener('click', () => { input.value = ''; update(); });
  window.addEventListener('pagehide', () => { if (objectUrl) URL.revokeObjectURL(objectUrl); });
})();
