import { row, toggleRow } from './widgets.js';

export function render(container, ctx) {
  const { settings, state, api } = ctx;

  container.appendChild(
    toggleRow({
      title: 'Protection Enabled',
      desc: 'Turn the paper texture overlay on or off everywhere.',
      checked: settings.enabled,
      onChange: (v) => api.setSetting('enabled', v),
    })
  );

  const intensityRow = row({ title: 'Intensity', desc: `${settings.intensity}% opacity` });
  const sliderWrap = document.createElement('div');
  sliderWrap.style.flex = '1';
  sliderWrap.style.marginLeft = '16px';
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = 0;
  slider.max = 100;
  slider.value = settings.intensity;
  slider.addEventListener('input', () => {
    intensityRow.querySelector('.row-desc').textContent = `${slider.value}% opacity`;
    api.setSetting('intensity', Number(slider.value));
  });
  sliderWrap.appendChild(slider);
  intensityRow.appendChild(sliderWrap);
  container.appendChild(intensityRow);

  container.appendChild(
    toggleRow({
      title: 'Pause on Battery',
      desc: 'Automatically turn off the overlay while unplugged.',
      checked: settings.battery.pauseOnBattery,
      onChange: (v) => api.patchSetting('battery', { pauseOnBattery: v }),
    })
  );

  container.appendChild(
    toggleRow({
      title: 'Launch at Login',
      desc: 'Start Vellum automatically when you log in.',
      checked: settings.launchAtLogin,
      onChange: (v) => api.setSetting('launchAtLogin', v),
    })
  );

  const snoozing = !!(state?.snoozedUntil && state.snoozedUntil > Date.now());
  const snoozeRow = row({
    title: 'Snooze',
    desc: snoozing
      ? `Paused until ${new Date(state.snoozedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
      : 'Temporarily pause the overlay.',
  });
  const btnWrap = document.createElement('div');
  btnWrap.style.display = 'flex';
  btnWrap.style.gap = '8px';
  if (snoozing) {
    const resumeBtn = document.createElement('button');
    resumeBtn.className = 'pill-button';
    resumeBtn.type = 'button';
    resumeBtn.textContent = 'Resume Now';
    resumeBtn.addEventListener('click', () => api.clearSnooze());
    btnWrap.appendChild(resumeBtn);
  } else {
    for (const minutes of [20, 60]) {
      const btn = document.createElement('button');
      btn.className = 'pill-button';
      btn.type = 'button';
      btn.textContent = `${minutes} min`;
      btn.addEventListener('click', () => api.snooze(minutes));
      btnWrap.appendChild(btn);
    }
  }
  snoozeRow.appendChild(btnWrap);
  container.appendChild(snoozeRow);
}
