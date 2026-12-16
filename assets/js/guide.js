'use strict';
(() => {
  const get = id => document.getElementById(id);
  const guide = get('commandGuide');
  const dialog = get('guideDialog');
  const compact = matchMedia('(max-width: 700px), (max-height: 540px)');
  const pageSize = 6;
  guide.innerHTML = `
    <div class="guide-search" role="search">
      <label for="search" class="sr-only">Buscar un comando o una tarea en toda la guía</label>
      <input type="search" id="search" placeholder="Busca en toda la guía, p. ej., archivos ocultos" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button type="button" id="clearSearch">Limpiar</button>
    </div>
    <div class="guide-body">
      <nav class="guide-index" aria-label="Explorar comandos">
        <div class="guide-shortcuts">
          <button class="link" data-view="suggested">Sugerencias</button>
          <button class="link" data-view="favorites">Favoritos <span id="favoriteCount"></span></button>
          <button class="link" data-view="recent">Recientes</button>
        </div>
        <details id="categories">
          <summary>Categorías</summary>
          <div id="categoryList"></div>
        </details>
      </nav>
      <div class="guide-results">
        <div class="guide-pager">
          <strong id="guideView"></strong>
          <div class="guide-pages">
            <span class="small" role="status" id="resultCount"></span>
            <button type="button" id="guidePrev" aria-label="Página anterior" title="Página anterior">←</button>
            <button type="button" id="guideNext" aria-label="Página siguiente" title="Página siguiente">→</button>
          </div>
        </div>
        <ul id="refs" aria-labelledby="guideView"></ul>
      </div>
    </div>
    <div class="guide-note">
      <span class="small" id="insertHelp"></span>
      <span role="status" id="copyStatus"></span>
    </div>
  `;
  const search = get('search');
  const list = get('refs');
  const status = get('copyStatus');
  const categories = get('categories');
  const inPractice = () => dialog && !get('practiceScreen').hidden;
  const currentLevel = () => inPractice() && !freeMode ? level + 1 : 0;
  let view = 'suggested', page = 0, statusTimer;

  // Todos los términos se comparan localmente con el catálogo de la guía.
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const equivalents = new Map();
  for (const group of [
    'archivo archivos fichero ficheros', 'carpeta carpetas directorio directorios',
    'oculto ocultos oculta ocultas', 'detalle detalles detallado detallada largo',
    'usuario usuarios', 'equipo ordenador computadora maquina host', 'nucleo kernel',
    'red redes internet', 'disco discos', 'particion particiones', 'proceso procesos',
    'paquete paquetes', 'servicio servicios', 'orden ordenes comando comandos',
    'copiar copia duplicar', 'crear crea generar', 'editar edita modificar',
    'borrar borra eliminar elimina limpiar limpia vaciar', 'instala instalar instalacion',
    'actualizar actualiza actualizarse', 'desinstala desinstalar quitar',
    'anterior atras', 'volver vuelve regresar', 'nombre nombres',
    'conectado conectados conectada conectadas', 'calendario almanaque',
    'password clave contrasena', 'terminal consola', 'reiniciar reinicia reinicio'
  ]) {
    const words = group.split(' ');
    for (const word of words) equivalents.set(word, words[0]);
  }
  const ignored = new Set(('el la los las un una unos unas de del a al en para con por que como puedo ' +
    'quiero se me mi mis tu tus es esta estan cual ver veo saber consultar mostrar muestra ensenar').split(' '));
  const terms = value => normalize(value).split(/[^a-z0-9]+/).filter(Boolean)
    .map(word => equivalents.get(word) || word);
  const keywords = {
    'pwd': 'donde estoy ubicacion ruta carpeta actual',
    'ls': 'listar lista archivos carpetas',
    'ls -a': 'listar lista archivos ocultos',
    'ls -la': 'listar archivos ocultos detalles permisos',
    'ls -l -a': 'listar archivos ocultos detalles permisos',
    'ls -l': 'listar archivos detalles permisos',
    'ls -t': 'listar archivos recientes',
    'cd': 'cambiar carpeta ir mover entrar navegar inicio home',
    'cd ..': 'subir nivel carpeta padre volver arriba',
    'cd -': 'regresar carpeta anterior',
    'cd ~': 'volver casa inicio home',
    'whoami': 'quien soy usuario actual identidad',
    'who': 'quien conectado sesiones usuario',
    'uname -n': 'hostname nombre equipo',
    'uname -r': 'version kernel linux',
    'ip a': 'direccion ip red local',
    'ping': 'probar conexion red internet',
    'top': 'cpu memoria procesos consumo',
    'touch notas.txt': 'crear nuevo archivo vacio',
    'cat': 'leer abrir archivo texto',
    'cp': 'copiar archivo',
    'more /etc/services': 'leer archivo paginas',
    'grep palabra': 'buscar palabra texto archivo',
    'clear': 'borrar limpiar pantalla terminal',
    'history': 'historial comandos anteriores',
    'man orden': 'ayuda manual comando',
    'orden --help': 'ayuda rapida opciones',
    'echo $SHELL': 'shell bash interprete',
    'sudo apt update': 'actualizar repositorios',
    'sudo apt upgrade': 'actualizar paquetes sistema',
    'sudo apt remove paquete': 'eliminar programa',
    'sudo apt install paquete': 'instalar programa',
    'sudo nano /etc/default/grub': 'editar arranque grub',
    'sudo reboot': 'reiniciar equipo'
  };
  const entries = refs.flatMap(group => group.rows.map(([command, meaning]) => ({
    command, meaning, category: group.name, text: normalize(command),
    words: terms(command + ' ' + meaning + ' ' + (keywords[command] || '')),
    topic: terms(group.name)
  })));
  // Una misma orden puede tener explicaciones en dos categorías.
  const byCommand = new Map();
  for (const entry of entries) if (!byCommand.has(entry.command)) byCommand.set(entry.command, entry);

  function resultsFor(query) {
    const text = normalize(query);
    const words = terms(text.replace(/\bmi (nombre de )?usuario\b/g, 'usuario actual')).filter(word => !ignored.has(word));
    const matches = [];
    for (const entry of entries) {
      let score = 0;
      if (entry.command === query) score = 100;
      else if (entry.text === text) score = 95;
      else if (entry.text.startsWith(text)) score = 80;
      else if (entry.text.includes(text)) score = 60;
      else if (keywords[entry.command]?.includes(text)) score = 50;
      else if (words.length && !/[$%/|=]|(^|\s)-/.test(text)) {
        const points = words.map(word => {
          if (entry.words.includes(word)) return 4;
          if (word.length >= 3 && entry.words.some(term => term.startsWith(word))) return 3;
          if (entry.topic.includes(word)) return 1;
          return 0;
        });
        if (points.every(Boolean)) score = points.reduce((a,b) => a+b, 0) / points.length * 10;
      }
      if (score) matches.push({entry, score});
    }
    matches.sort((a,b) => b.score - a.score || a.entry.command.length - b.entry.command.length);
    const unique = new Map();
    for (const {entry} of matches) if (!unique.has(entry.command)) unique.set(entry.command, entry);
    return [...unique.values()];
  }

  // Los temas son fijos por nivel. Nunca se consulta la solución de la misión.
  const basics = ['pwd', 'ls', 'cd ..', 'cat', 'whoami', 'clear'];
  const topics = [
    [[1], [...basics, 'echo $SHELL', 'cat /etc/hostname']],
    [[2,11], ['man orden', 'orden --help', 'help orden', 'info orden', 'type', 'which ls', 'whereis ls', 'man -k']],
    [[3,12], ['pwd', 'cd', 'cd ..', 'cd /', 'cd ~', 'cd -', 'cd .', 'ls']],
    [[4,14], ['ls', 'cat', 'cp', 'touch notas.txt', 'more /etc/services', 'ls -l', 'ls -la']],
    [[5], ['whoami', 'who', 'id', 'date', 'cal', 'w']],
    [[6,18], ['uname', 'lsblk', 'ip a', 'lsmod', 'top', 'ping', 'cat /proc/version']],
    [[7,19], ['apt', 'sudo', 'sudo apt update', 'sudo apt upgrade', 'sudo apt install paquete', 'sudo apt remove paquete']],
    [[8,20], ['nano', 'cat /etc/default/grub', 'update-grub', 'echo $XDG_SESSION_TYPE', 'systemctl status', 'sudo nano /etc/default/grub']],
    [[9,22], ['echo', 'env', 'alias', 'history', 'echo $HOME', 'echo $PATH', 'echo $PWD', 'PS1="> "']],
    [[10], ['uname', 'pwd', 'which ls', 'top', 'cat', 'cd ~']],
    [[13], ['ls', 'ls -a', 'ls -l', 'ls -r', 'ls -t', 'ls --help', 'ls -ltr']],
    [[15], ['whoami', 'id', 'who', 'w', 'echo $USER', 'passwd']],
    [[16], ['date', 'cal', 'date --help', 'cal -3', 'cal -y', 'date +%B']],
    [[17], ['uname', 'uname -a', 'uname -r', 'uname -m', 'uname -s', 'uname -o', 'uname -v', 'uname -n']],
    [[21], ['systemctl status', 'echo $XDG_CURRENT_DESKTOP', 'echo $XDG_SESSION_TYPE', 'sudo', 'sudo apt install paquete', 'sudo reboot']],
    [[23,24], ['man orden', 'orden --help', 'pwd', 'ls', 'history', 'grep palabra']]
  ];

  function make(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  function button(label, className, text) {
    const node = make('button', className, text);
    node.type = 'button';
    node.setAttribute('aria-label', label);
    return node;
  }

  // Solo se guardan referencias conocidas. Las búsquedas y el texto de la terminal son privados.
  const keys = {favorites: 'som-linuxlab-guide-favorites-v1', recent: 'som-linuxlab-guide-recent-v1'};
  function read(name) {
    try {
      const saved = JSON.parse(localStorage.getItem(keys[name]) || '[]');
      if (Array.isArray(saved)) return [...new Set(saved.filter(cmd => byCommand.has(cmd)))];
    } catch { /* Almacenamiento deshabilitado o datos dañados. */ }
    return [];
  }
  let favorites = read('favorites'), recent = read('recent').slice(0, 12);
  function save(name, value) {
    try { localStorage.setItem(keys[name], JSON.stringify(value)); }
    catch { /* La lista sigue disponible durante esta sesión. */ }
  }
  function remember(command) {
    recent = [command, ...recent.filter(item => item !== command)].slice(0, 12);
    save('recent', recent);
  }
  function notify(message) {
    clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = setTimeout(() => { status.textContent = ''; }, 2500);
  }
  function markStar(star, command) {
    const active = favorites.includes(command);
    star.setAttribute('aria-pressed', String(active));
    star.title = (active ? 'Quitar de favoritos ' : 'Añadir a favoritos ') + command;
    star.setAttribute('aria-label', star.title);
  }
  function toggleFavorite(command, star) {
    const remove = favorites.includes(command);
    favorites = remove ? favorites.filter(item => item !== command) : [command, ...favorites];
    save('favorites', favorites);
    if (view === 'favorites' && !search.value.trim()) {
      const position = [...list.querySelectorAll('.guide-star')].indexOf(star);
      render();
      const remaining = list.querySelectorAll('.guide-star');
      (remaining[Math.min(position, remaining.length - 1)] || search).focus();
    } else {
      markStar(star, command);
      get('favoriteCount').textContent = '(' + favorites.length + ')';
    }
    notify(command + (remove ? ' se ha quitado de favoritos.' : ' se ha guardado en favoritos.'));
  }
  async function copyCommand(command, control) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(command);
      copied = true;
    } catch {
      const field = make('textarea', 'sr-only');
      field.value = command;
      guide.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch { /* Copia manual. */ }
      field.remove();
      control.focus();
    }
    if (!copied) {
      notify('Selecciona el comando y cópialo manualmente.');
      return;
    }
    remember(command);
    if (view === 'recent' && !search.value.trim() && (!dialog || dialog.open)) {
      page = 0;
      render();
      list.querySelector('.copy-command').focus({preventScroll: true});
    }
    notify('Copiado: ' + command);
  }

  function insert(command) {
    const input = get('cmd');
    if (inPractice()) {
      if (mode === 'pager' || ping) {
        notify(mode === 'pager' ? 'Sal del visor con q antes de insertar.' : 'Detén ping con Ctrl+C antes de insertar.');
        return;
      }
      if (input.value.trim() && input.value !== command &&
          !confirm('¿Sustituir el texto de la terminal por «' + command + '»?')) return;
    }
    if (dialog.open) dialog.close();
    if (!inPractice()) get('freeBtn').click();
    get('terminalTab').click();
    input.value = command;
    input.focus();
    remember(command);
  }
  function rowFor({command, meaning}) {
    const row = make('li', 'ref');
    const star = button('', 'guide-star');
    star.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"><path d="m12 2 3.1 6.4 7.1 1-5.1 5 1.2 7.1-6.3-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1z"/></svg>';
    markStar(star, command);
    star.addEventListener('click', () => toggleFavorite(command, star));
    const label = make('div', 'guide-description');
    label.append(make('code', '', command), make('small', '', meaning));
    const copy = button('Copiar ' + command, 'link copy-command', 'Copiar');
    copy.addEventListener('click', () => copyCommand(command, copy));
    const add = button('Insertar ' + command, 'insert-command', 'Insertar');
    add.addEventListener('click', () => {
      if (dialog) insert(command);
      else {
        remember(command);
        location.assign('index.html#practica=' + encodeURIComponent(command));
      }
    });
    row.append(star, label, copy, add);
    return row;
  }

  function selection() {
    const query = search.value.trim();
    if (query) return ['Resultados', resultsFor(query), 'No se encontraron comandos. Prueba otra palabra o categoría.'];
    if (view === 'favorites') return ['Favoritos', favorites.map(cmd => byCommand.get(cmd)), 'Pulsa la estrella junto a un comando para guardarlo aquí.'];
    if (view === 'recent') return ['Recientes', recent.map(cmd => byCommand.get(cmd)), 'Aquí aparecerán los últimos comandos que copies o insertes.'];
    if (view !== 'suggested') return [view, entries.filter(entry => entry.category === view)];
    const number = currentLevel();
    const title = number ? 'Nivel ' + number + ' · ' + levels[number - 1].title : 'Para empezar';
    const group = topics.find(([numbers]) => numbers.includes(number));
    return [title, (group ? group[1] : basics).map(cmd => byCommand.get(cmd)).filter(Boolean)];
  }
  function render() {
    const [title, items, empty] = selection();
    page = Math.max(0, Math.min(page, Math.ceil(items.length / pageSize) - 1));
    const start = page * pageSize;
    const batch = items.slice(start, start + pageSize);
    const active = search.value.trim() ? '' : view;
    for (const control of guide.querySelectorAll('[data-view]')) {
      control.setAttribute('aria-pressed', String(active === control.dataset.view));
    }
    get('favoriteCount').textContent = '(' + favorites.length + ')';
    get('guideView').textContent = title;
    get('guidePrev').disabled = page === 0;
    get('guideNext').disabled = start + batch.length >= items.length;
    get('guidePrev').hidden = get('guideNext').hidden = items.length <= pageSize;
    get('resultCount').textContent = items.length > pageSize
      ? (start + 1) + '–' + (start + batch.length) + ' de ' + items.length
      : items.length + (items.length === 1 ? ' comando' : ' comandos');
    get('insertHelp').textContent = inPractice()
      ? 'Insertar deja la orden en la terminal. Pulsa Intro para ejecutarla.'
      : 'Insertar abre la práctica libre con la orden preparada, sin ejecutarla.';
    status.textContent = '';
    list.replaceChildren(...batch.map(rowFor));
    if (!items.length) list.append(make('li', 'guide-empty', empty));
    list.scrollTop = 0;
  }

  function choose(name) {
    view = name;
    search.value = '';
    page = 0;
    if (compact.matches) categories.open = false;
    render();
  }
  for (const group of refs) {
    const control = button(group.name, 'link', group.name);
    control.type = 'button';
    control.dataset.view = group.name;
    control.append(make('small', '', group.rows.length));
    get('categoryList').append(control);
  }
  categories.open = !compact.matches;
  compact.addEventListener('change', () => { categories.open = !compact.matches; });
  for (const control of guide.querySelectorAll('[data-view]')) {
    control.addEventListener('click', () => choose(control.dataset.view));
  }
  get('guidePrev').onclick = () => { page--; render(); };
  get('guideNext').onclick = () => { page++; render(); };
  get('clearSearch').onclick = () => { choose('suggested'); search.focus(); };
  search.addEventListener('input', () => {
    page = 0;
    if (compact.matches) categories.open = false;
    render();
  });
  guide.addEventListener('keydown', event => {
    if (event.isComposing || !['ArrowDown','ArrowUp'].includes(event.key)) return;
    const buttons = [...list.querySelectorAll('.insert-command')];
    const index = buttons.indexOf(event.target);
    if (index === -1 && event.target !== search) return;
    event.preventDefault();
    const next = index + (event.key === 'ArrowDown' ? 1 : -1);
    (buttons[next] || search).focus();
  });
  window.addEventListener('storage', event => {
    if (event.key !== null && !Object.values(keys).includes(event.key)) return;
    favorites = read('favorites');
    recent = read('recent').slice(0, 12);
    if (!dialog || dialog.open) render();
  });

  if (!dialog) {
    render();
    return;
  }
  function openGuide() {
    if (document.querySelector('dialog[open], #nanoOverlay')) return;
    choose('suggested');
    dialog.showModal();
    if (!matchMedia('(pointer: coarse)').matches) search.focus();
  }
  for (const trigger of document.querySelectorAll('[aria-controls="guideDialog"]')) {
    trigger.addEventListener('click', openGuide);
  }
  get('closeGuide').onclick = () => dialog.close();
  document.addEventListener('keydown', event => {
    if (event.key === 'F2' && !event.repeat) {
      event.preventDefault();
      openGuide();
    }
    if (event.key === 'Escape' && dialog.open) {
      event.preventDefault();
      dialog.close();
    }
  });
  // Un enlace desde guia.html solo puede preparar una orden del catálogo.
  const fragment = location.hash || '';
  if (fragment.startsWith('#practica=')) {
    const entry = entries.find(item => '#practica=' + encodeURIComponent(item.command) === fragment);
    if (entry) {
      try { window.history.replaceState(null, '', location.pathname + location.search); }
      catch { /* Algunos navegadores limitan replaceState en archivos locales. */ }
      insert(entry.command);
    }
  }
})();
