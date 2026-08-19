import { row, toggleRow, segmentedControl } from './widgets.js';

export function render(container, ctx) {
  const { settings, api } = ctx;
  const circadian = settings.circadian;

  container.appendChild(
    toggleRow({
      title: 'Circadian Rhythm',
      desc: 'Automatically restrict the overlay to a schedule.',
      checked: circadian.enabled,
      onChange: (v) => api.patchSetting('circadian', { enabled: v }),
    })
  );

  const modeRow = row({ title: 'Schedule', desc: 'Fixed hours, or sunrise to sunset.' });
  modeRow.appendChild(
    segmentedControl({
      options: [
        { value: 'fixed', label: 'Fixed Hours' },
        { value: 'sun', label: 'Sunrise / Sunset' },
      ],
      value: circadian.mode,
      onChange: (v) => api.patchSetting('circadian', { mode: v }),
    })
  );
  container.appendChild(modeRow);

  if (circadian.mode === 'fixed') {
    const timeRow = document.createElement('div');
    timeRow.className = 'row';
    const fields = document.createElement('div');
    fields.className = 'time-fields';

    const startField = document.createElement('label');
    startField.className = 'time-field';
    startField.textContent = 'Start';
    const startInput = document.createElement('input');
    startInput.type = 'time';
    startInput.value = circadian.start;
    startInput.addEventListener('change', () => api.patchSetting('circadian', { start: startInput.value }));
    startField.appendChild(startInput);

    const endField = document.createElement('label');
    endField.className = 'time-field';
    endField.textContent = 'End';
    const endInput = document.createElement('input');
    endInput.type = 'time';
    endInput.value = circadian.end;
    endInput.addEventListener('change', () => api.patchSetting('circadian', { end: endInput.value }));
    endField.appendChild(endInput);

    fields.appendChild(startField);
    fields.appendChild(endField);
    timeRow.appendChild(fields);
    container.appendChild(timeRow);
  } else {
    const geoRow = document.createElement('div');
    geoRow.className = 'row';
    const fields = document.createElement('div');
    fields.className = 'time-fields';

    const latField = document.createElement('label');
    latField.className = 'time-field';
    latField.textContent = 'Latitude';
    const latInput = document.createElement('input');
    latInput.type = 'number';
    latInput.step = '0.0001';
    latInput.placeholder = 'e.g. 40.7128';
    latInput.value = circadian.latitude ?? '';
    latField.appendChild(latInput);

    const lonField = document.createElement('label');
    lonField.className = 'time-field';
    lonField.textContent = 'Longitude';
    const lonInput = document.createElement('input');
    lonInput.type = 'number';
    lonInput.step = '0.0001';
    lonInput.placeholder = 'e.g. -74.0060';
    lonInput.value = circadian.longitude ?? '';
    lonField.appendChild(lonInput);

    const commit = () => {
      const lat = parseFloat(latInput.value);
      const lon = parseFloat(lonInput.value);
      api.patchSetting('circadian', {
        latitude: Number.isFinite(lat) ? lat : null,
        longitude: Number.isFinite(lon) ? lon : null,
      });
    };
    latInput.addEventListener('change', commit);
    lonInput.addEventListener('change', commit);

    fields.appendChild(latField);
    fields.appendChild(lonField);
    geoRow.appendChild(fields);
    container.appendChild(geoRow);

    const hint = document.createElement('div');
    hint.className = 'empty-note';
    hint.textContent =
      'Enter your coordinates once — search "my coordinates" in any map app. Nothing is sent anywhere; sunrise/sunset is computed locally on your Mac.';
    container.appendChild(hint);
  }
}
