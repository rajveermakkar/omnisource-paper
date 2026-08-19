import { icons } from '../../shared/icons.js';

export function render(container, ctx) {
  const { settings, api } = ctx;
  const exceptions = settings.exceptions;

  const segmented = document.createElement('div');
  segmented.className = 'segmented';
  for (const opt of [
    { value: 'exclude', label: 'Exclude listed' },
    { value: 'only', label: 'Only listed' },
  ]) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opt.label;
    if (opt.value === exceptions.mode) btn.classList.add('is-active');
    btn.addEventListener('click', () => api.patchSetting('exceptions', { mode: opt.value }));
    segmented.appendChild(btn);
  }
  container.appendChild(segmented);

  const hint = document.createElement('div');
  hint.className = 'empty-note';
  hint.textContent =
    exceptions.mode === 'exclude'
      ? 'Vellum disables the texture while any of these apps are frontmost.'
      : 'Vellum only shows the texture while one of these apps is frontmost.';
  container.appendChild(hint);

  const addRow = document.createElement('div');
  addRow.className = 'exceptions-add';
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'e.g., Photoshop or com.adobe.Photoshop';
  const addBtn = document.createElement('button');
  addBtn.className = 'pill-button primary';
  addBtn.type = 'button';
  const plusIcon = document.createElement('span');
  plusIcon.className = 'icon';
  plusIcon.innerHTML = icons.plus;
  addBtn.appendChild(plusIcon);
  addBtn.appendChild(document.createTextNode('Add'));

  const commitAdd = () => {
    const value = input.value.trim();
    if (!value) return;
    if (!exceptions.apps.some((a) => a.toLowerCase() === value.toLowerCase())) {
      api.patchSetting('exceptions', { apps: [...exceptions.apps, value] });
    }
    input.value = '';
  };
  addBtn.addEventListener('click', commitAdd);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commitAdd();
  });

  addRow.appendChild(input);
  addRow.appendChild(addBtn);
  container.appendChild(addRow);

  const list = document.createElement('div');
  list.className = 'exceptions-list';
  if (exceptions.apps.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-note';
    empty.textContent = 'No apps added yet.';
    list.appendChild(empty);
  } else {
    for (const app of exceptions.apps) {
      const item = document.createElement('div');
      item.className = 'exception-row';
      const label = document.createElement('span');
      label.textContent = app;
      item.appendChild(label);
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'icon-btn';
      removeBtn.innerHTML = icons.trash;
      removeBtn.addEventListener('click', () => {
        api.patchSetting('exceptions', { apps: exceptions.apps.filter((a) => a !== app) });
      });
      item.appendChild(removeBtn);
      list.appendChild(item);
    }
  }
  container.appendChild(list);
}
