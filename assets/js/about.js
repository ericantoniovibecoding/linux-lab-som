'use strict';
(() => {
  const button = document.getElementById('aboutBtn');
  const dialog = document.getElementById('aboutDialog');
  const close = document.getElementById('aboutClose');
  const accept = document.getElementById('aboutAccept');
  if (!button || !dialog || !close || !accept) return;
  button.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); });
  close.addEventListener('click', () => dialog.close());
  accept.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => button.focus({preventScroll:true}));
})();
