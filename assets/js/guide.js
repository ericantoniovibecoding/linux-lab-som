'use strict';
const search = document.getElementById('search');
const category = document.getElementById('category');
const root = document.getElementById('refs');
const count = document.getElementById('resultCount');
const status = document.getElementById('copyStatus');
const normalize = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function make(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
for (const group of refs) {
  const option = make('option', '', group.name);
  option.value = group.name;
  category.append(option);
}
async function copyCommand(command, button) {
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(command);
      copied = true;
    }
  } catch (_) { /* A local file or browser may restrict clipboard access. */ }
  if (!copied) {
    const field = make('textarea', 'sr-only');
    field.value = command;
    document.body.append(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch (_) {}
    field.remove();
    button.focus();
  }
  if (copied) {
    status.textContent = 'Copiado: ' + command;
    button.textContent = '✓ Copiado';
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => { button.textContent = 'Copiar'; }, 1800);
  } else {
    status.textContent = 'No se pudo acceder al portapapeles. Selecciona el texto del comando y cópialo manualmente.';
  }
}
function renderGuide() {
  const words = normalize(search.value).split(/\s+/).filter(Boolean);
  root.replaceChildren();
  root.closest('.table-box').scrollTop = 0;
  status.textContent = '';
  let shown = 0;
  const total = refs.reduce((n, group) => n + group.rows.length, 0);
  for (const group of refs) {
    if (category.value && category.value !== group.name) continue;
    for (const [command, meaning] of group.rows) {
      if (!words.every(word => normalize(command + ' ' + meaning + ' ' + group.name).includes(word))) continue;
      const row = make('tr', 'ref');
      const commandCell = make('td');
      commandCell.append(make('code', '', command), make('small', '', group.name));
      const action = make('td');
      const copy = make('button', 'link copy-command', 'Copiar');
      copy.type = 'button';
      copy.setAttribute('aria-label', 'Copiar ' + command);
      copy.addEventListener('click', () => copyCommand(command, copy));
      action.append(copy);
      row.append(commandCell, make('td', '', meaning), make('td', 'category', group.name), action);
      root.append(row);
      shown++;
    }
  }
  count.textContent = shown + ' de ' + total + ' referencias';
  if (!shown) {
    const row = make('tr');
    const message = make('td', '', 'No se encontraron comandos. Prueba otra palabra o categoría.');
    message.colSpan = 4;
    row.append(message);
    root.append(row);
  }
}
search.addEventListener('input', renderGuide);
category.addEventListener('change', renderGuide);
document.getElementById('clearSearch').addEventListener('click', () => {
  search.value = '';
  category.value = '';
  renderGuide();
  search.focus();
});
renderGuide();
