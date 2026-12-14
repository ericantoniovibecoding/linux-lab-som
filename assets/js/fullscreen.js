'use strict';
(() => {
  const button = document.getElementById('fullscreenBtn');
  const screen = document.getElementById('practiceScreen');
  const input = document.getElementById('cmd');
  const content = document.getElementById('termcontent');
  const root = document.documentElement;
  const label = button.querySelector('span');
  const icon = button.querySelector('path');
  const expandIcon = icon.getAttribute('d');
  const collapseIcon = 'M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5';
  let expanded = false, nativeOwned = false, busy = false;

  function setExpanded(value, restoreFocus = true) {
    if (expanded === value) return;
    const atBottom = content.scrollHeight - content.scrollTop - content.clientHeight < 24;
    expanded = value;
    document.body.classList.toggle('terminal-fullscreen', value);
    button.setAttribute('aria-pressed', String(value));
    label.textContent = value ? 'Salir de pantalla completa' : 'Pantalla completa';
    button.title = value ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa';
    icon.setAttribute('d', value ? collapseIcon : expandIcon);
    if (restoreFocus && !screen.hidden && !document.getElementById('nanoOverlay')) {
      // En pantallas táctiles, no abrir el teclado virtual involuntariamente.
      const target = value && matchMedia('(pointer: fine)').matches ? input : button;
      target.focus({preventScroll: true});
    }
    if (atBottom) content.scrollTop = content.scrollHeight;
  }

  async function leave(restoreFocus = true) {
    setExpanded(false, restoreFocus);
    if (nativeOwned && document.fullscreenElement === root) {
      nativeOwned = false;
      try { await document.exitFullscreen(); } catch { /* La vista normal sigue disponible. */ }
    }
  }

  button.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    try {
      if (expanded) {
        await leave();
      } else {
        // La API nativa es opcional: la vista CSS funciona también en iOS y PWA.
        if (document.fullscreenEnabled && !document.fullscreenElement && root.requestFullscreen) {
          const request = root.requestFullscreen();
          setExpanded(true);
          try {
            await request;
            nativeOwned = document.fullscreenElement === root;
            if (!expanded || screen.hidden) await leave(false);
          } catch { /* Conservar la vista ampliada dentro de la ventana. */ }
        } else {
          setExpanded(true);
        }
      }
    } catch {
      // Algunos navegadores pueden lanzar un error síncrono al solicitar fullscreen.
      if (!screen.hidden) setExpanded(true);
    } finally {
      busy = false;
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (nativeOwned && document.fullscreenElement !== root) {
      nativeOwned = false;
      setExpanded(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (expanded && event.key === 'Escape' && !document.getElementById('nanoOverlay')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      void leave();
    }
  }, true);

  new MutationObserver(() => {
    if (screen.hidden && expanded) void leave(false);
  }).observe(screen, {attributes: true, attributeFilter: ['hidden']});

  if (window.visualViewport) {
    const viewport = window.visualViewport;
    const updateViewport = () => {
      screen.style.setProperty('--fullscreen-top', Math.round(viewport.offsetTop) + 'px');
    };
    viewport.addEventListener('resize', updateViewport);
    viewport.addEventListener('scroll', updateViewport);
    updateViewport();
  }
})();
