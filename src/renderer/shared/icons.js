// Small hand-built line icons (generic geometric shapes, not traced from any
// icon set) used for the settings sidebar and section headers.

const wrap = (inner) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const icons = {
  shield: wrap('<path d="M12 3 5 5.5v5.2c0 4.6 3 7.7 7 8.8 4-1.1 7-4.2 7-8.8V5.5L12 3Z" /><path d="m9 12 2 2 4-4" />'),
  palette: wrap(
    '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.3 0-.9.7-1.3 1.6-1.3H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7Z" /><circle cx="7.5" cy="11" r="1" fill="currentColor" stroke="none" /><circle cx="9.5" cy="7.5" r="1" fill="currentColor" stroke="none" /><circle cx="14.5" cy="7.5" r="1" fill="currentColor" stroke="none" />'
  ),
  clock: wrap('<circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />'),
  noEntry: wrap('<circle cx="12" cy="12" r="8.5" /><path d="M6.5 12h11" />'),
  monitor: wrap('<rect x="3.5" y="4.5" width="17" height="11.5" rx="1.6" /><path d="M8.5 20h7M12 16v4" />'),
  keyboard: wrap(
    '<rect x="3" y="6" width="18" height="12" rx="1.8" /><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M6.5 13.5h11" />'
  ),
  info: wrap('<circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5" /><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none" />'),
  sunLow: wrap('<circle cx="12" cy="12" r="3.2" /><path d="M12 4v1.6M12 18.4V20M4 12h1.6M18.4 12H20M6.3 6.3l1.2 1.2M16.5 16.5l1.2 1.2M6.3 17.7l1.2-1.2M16.5 7.5l1.2-1.2" />'),
  trash: wrap('<path d="M5.5 7h13M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2m-8 0 .8 12a1.6 1.6 0 0 0 1.6 1.5h5.2a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />'),
  plus: wrap('<path d="M12 5.5v13M5.5 12h13" />'),
  chevronRight: wrap('<path d="m9 6 6 6-6 6" />'),
  moon: wrap('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.8 6.8 0 0 0 20 14.5Z" />'),
};

export function iconEl(name, size = 18) {
  const span = document.createElement('span');
  span.className = 'icon';
  span.style.width = `${size}px`;
  span.style.height = `${size}px`;
  span.innerHTML = icons[name] || '';
  return span;
}
