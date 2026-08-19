export function render(container, ctx) {
  const { appVersion } = ctx;

  const card = document.createElement('div');
  card.className = 'card about-card';

  const title = document.createElement('div');
  title.className = 'row-title';
  title.textContent = `Vellum ${appVersion}`;
  card.appendChild(title);

  const desc = document.createElement('div');
  desc.className = 'row-desc';
  desc.textContent =
    'An open-source screen paper-texture overlay for macOS, built with Electron. Inspired by Paperman, MIT licensed, no telemetry, no account required.';
  card.appendChild(desc);

  container.appendChild(card);

  const license = document.createElement('div');
  license.className = 'empty-note';
  license.textContent = 'Licensed under the MIT License. See LICENSE in the project repository.';
  container.appendChild(license);
}
