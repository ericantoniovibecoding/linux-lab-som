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
  const get = id => document.getElementById(id);
  const mission = get('fullscreenMission');
  const title = get('fullscreenMissionTitle');
  const hint = get('fullscreenHint');
  const hintText = get('fullscreenHintText');
  const next = get('fullscreenNext');
  const progress = get('fullscreenProgress');
  let previousMission = null;

  function refreshMission() {
    if (!expanded || screen.hidden) return;
    const currentLevel = levels[level];
    const count = doneCount(level), all = levelDone(level);
    const done = !!completed[key(level, task)];
    const missionKey = freeMode ? 'free' : key(level, task);
    if (previousMission !== missionKey) hintText.hidden = true;
    previousMission = missionKey;
    get('fullscreenLevel').textContent = freeMode ? 'Práctica libre' : 'Nivel ' + (level + 1) + ' · ' + currentLevel.title + ' · Misión ' + (task + 1);
    get('fullscreenCount').textContent = freeMode ? 'Sin puntuación' : count + ' / ' + currentLevel.tasks.length + ' completadas';
    const instruction = freeMode ? 'Practica cualquier comando a tu ritmo.' : all ? '¡Nivel completado!' : (done ? '✓ Completada: ' : '') + currentLevel.tasks[task][0];
    if (title.textContent !== instruction) title.textContent = instruction;
    const percent = freeMode ? 0 : Math.round(count / currentLevel.tasks.length * 100);
    progress.hidden = freeMode;
    progress.setAttribute('aria-valuenow', String(percent));
    progress.firstElementChild.style.width = percent + '%';
    hint.hidden = freeMode || all;
    if (hint.hidden) hintText.hidden = true;
    hintText.textContent = freeMode ? '' : currentLevel.tasks[task][1];
    hint.setAttribute('aria-expanded', String(!hintText.hidden));
    hint.textContent = hintText.hidden ? 'Pista' : 'Ocultar pista';
    next.hidden = freeMode || (!all && !done);
    next.textContent = all ? (level === levels.length - 1 ? 'Volver al inicio' : 'Siguiente nivel →') : 'Siguiente misión →';
  }
  hint.addEventListener('click', () => {
    hintText.hidden = !hintText.hidden;
    refreshMission();
  });
  next.addEventListener('click', () => {
    // Reutiliza el avance existente y sus reglas de desbloqueo.
    get('touchNext').click();
    refreshMission();
    if (!screen.hidden && !matchMedia('(pointer: coarse)').matches) input.focus({preventScroll: true});
  });
  new MutationObserver(refreshMission).observe(get('tasks'), {childList: true});

  function setExpanded(value, restoreFocus = true) {
    if (expanded === value) return;
    const atBottom = content.scrollHeight - content.scrollTop - content.clientHeight < 24;
    expanded = value;
    if (value) get('terminalTab').click();
    document.body.classList.toggle('terminal-fullscreen', value);
    mission.hidden = !value;
    previousMission = null;
    hintText.hidden = true;
    if (value) refreshMission();
    button.setAttribute('aria-pressed', String(value));
    label.textContent = value ? 'Salir de pantalla completa' : 'Pantalla completa';
    button.setAttribute('aria-label', label.textContent + ' de la terminal');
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
    if (expanded && event.key === 'Escape' && !document.querySelector('dialog[open], #nanoOverlay')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      void leave();
    }
  }, true);

  new MutationObserver(() => {
    if (screen.hidden && expanded) {
      void leave(false);
      get('homeTitle').focus({preventScroll: true});
    }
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
