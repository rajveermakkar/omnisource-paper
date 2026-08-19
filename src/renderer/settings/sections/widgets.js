// Small reusable row/control builders shared by the settings sections.

export function row({ title, desc }) {
  const el = document.createElement('div');
  el.className = 'row';
  const label = document.createElement('div');
  label.className = 'row-label';
  const t = document.createElement('div');
  t.className = 'row-title';
  t.textContent = title;
  label.appendChild(t);
  if (desc) {
    const d = document.createElement('div');
    d.className = 'row-desc';
    d.textContent = desc;
    label.appendChild(d);
  }
  el.appendChild(label);
  return el;
}

export function toggleRow({ title, desc, checked, onChange }) {
  const el = row({ title, desc });
  const sw = document.createElement('button');
  sw.type = 'button';
  sw.className = 'switch' + (checked ? ' is-on' : '');
  sw.addEventListener('click', () => {
    const next = !sw.classList.contains('is-on');
    sw.classList.toggle('is-on', next);
    onChange(next);
  });
  el.appendChild(sw);
  return el;
}

export function segmentedControl({ options, value, onChange }) {
  const el = document.createElement('div');
  el.className = 'segmented';
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opt.label;
    if (opt.value === value) btn.classList.add('is-active');
    btn.addEventListener('click', () => onChange(opt.value));
    el.appendChild(btn);
  }
  return el;
}
