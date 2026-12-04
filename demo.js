(() => {
  const STORAGE_KEY = 'eri-browser-demo-alerts-v1';
  const form = document.getElementById('incident-form');
  const list = document.getElementById('alert-list');
  const count = document.getElementById('alert-count');
  const status = document.getElementById('form-status');
  const routeResults = document.getElementById('route-results');
  const trafficScenarios = {
    clear: { label: 'Clear conditions', primary: 12, alternate: 16 },
    moderate: { label: 'Moderate congestion', primary: 18, alternate: 20 },
    heavy: { label: 'Heavy congestion', primary: 27, alternate: 23 }
  };
  let alerts = loadAlerts();

  function loadAlerts() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function saveAlerts() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
      return true;
    } catch {
      status.textContent = 'This browser could not save demo data. The alert may disappear when you leave this page.';
      return false;
    }
  }

  function etaRange(minutes) {
    return (Math.max(1, minutes - 2)) + '–' + (minutes + 2) + ' min';
  }

  function routeChoice(scenarioKey) {
    const scenario = trafficScenarios[scenarioKey] || trafficScenarios.clear;
    const chosen = scenario.primary <= scenario.alternate ? 'Main arterial' : 'Secondary road';
    const eta = Math.min(scenario.primary, scenario.alternate);
    return {
      label: scenario.label,
      chosen,
      eta,
      primary: scenario.primary,
      alternate: scenario.alternate
    };
  }

  function showRoutes(route) {
    routeResults.replaceChildren();
    const options = [
      { name: 'Main arterial', minutes: route.primary, description: 'Direct demonstration route' },
      { name: 'Secondary road', minutes: route.alternate, description: 'Alternate demonstration route' }
    ];
    for (const option of options) {
      const row = document.createElement('div');
      row.className = 'route-option' + (option.name === route.chosen ? ' selected' : '');
      const left = document.createElement('span');
      const title = document.createElement('strong');
      title.textContent = option.name + (option.name === route.chosen ? ' · selected by demo rule' : '');
      const detail = document.createElement('small');
      detail.textContent = option.description;
      left.append(title, detail);
      const eta = document.createElement('span');
      eta.className = 'route-eta';
      eta.textContent = etaRange(option.minutes);
      row.append(left, eta);
      routeResults.append(row);
    }
    const note = document.createElement('p');
    note.className = 'demo-hint';
    note.textContent = 'Illustrative estimate only. No live map, GPS, traffic feed, or trained AI model is connected.';
    routeResults.append(note);
  }

  function makeAlertElement(item) {
    const article = document.createElement('article');
    article.className = 'alert-item ' + (item.state === 'acknowledged' ? 'ack' : item.state === 'closed' ? 'closed' : 'pending');

    const top = document.createElement('div');
    top.className = 'alert-top';
    const id = document.createElement('span');
    id.className = 'alert-id';
    id.textContent = item.id + ' · ' + item.unit;
    const badge = document.createElement('span');
    badge.className = 'alert-badge';
    badge.textContent = item.state === 'acknowledged' ? 'Acknowledged · demo' : item.state === 'closed' ? 'Closed · demo' : 'Awaiting acknowledgement · demo';
    top.append(id, badge);

    const route = document.createElement('div');
    route.className = 'alert-route';
    for (const [labelText, value] of [['Pickup', item.pickup], ['Destination', item.destination]]) {
      const cell = document.createElement('div');
      const label = document.createElement('small');
      label.textContent = labelText;
      const strong = document.createElement('strong');
      strong.textContent = value;
      cell.append(label, strong);
      route.append(cell);
    }

    const meta = document.createElement('div');
    meta.className = 'alert-meta';
    const created = new Date(item.createdAt);
    const createdLabel = Number.isNaN(created.getTime()) ? 'Time unavailable' : 'Created ' + created.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    meta.textContent = item.priority + '  ·  ' + item.route.chosen + '  ·  Simulated ETA ' + etaRange(item.route.eta) + '  ·  ' + createdLabel;

    article.append(top, route, meta);
    if (item.state === 'acknowledged' && item.acknowledgedAt) {
      const ack = document.createElement('p');
      ack.className = 'demo-hint';
      const when = new Date(item.acknowledgedAt);
      ack.textContent = 'Hospital panel acknowledged this test alert at ' + (Number.isNaN(when.getTime()) ? 'an unknown time' : when.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})) + '. No message was sent outside this browser.';
      article.append(ack);
    }

    const actions = document.createElement('div');
    actions.className = 'alert-actions';
    if (item.state === 'pending') {
      const acknowledge = document.createElement('button');
      acknowledge.type = 'button';
      acknowledge.textContent = 'Acknowledge test alert';
      acknowledge.addEventListener('click', () => updateAlert(item.id, {state:'acknowledged', acknowledgedAt:new Date().toISOString()}));
      actions.append(acknowledge);
    } else if (item.state === 'acknowledged') {
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'secondary';
      close.textContent = 'Close test alert';
      close.addEventListener('click', () => updateAlert(item.id, {state:'closed'}));
      actions.append(close);
    }
    article.append(actions);
    return article;
  }

  function render() {
    list.replaceChildren();
    const pending = alerts.filter(item => item.state === 'pending').length;
    count.textContent = alerts.length + (alerts.length === 1 ? ' test alert' : ' test alerts') + ' · ' + pending + ' awaiting acknowledgement';
    if (!alerts.length) {
      const empty = document.createElement('div');
      empty.className = 'demo-empty';
      const title = document.createElement('strong');
      title.textContent = 'No demo alerts yet';
      const detail = document.createElement('span');
      detail.textContent = 'Create a fictional test incident to see it appear in this hospital panel.';
      empty.append(title, detail);
      list.append(empty);
      return;
    }
    for (const item of [...alerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
      list.append(makeAlertElement(item));
    }
  }

  function updateAlert(id, changes) {
    alerts = alerts.map(item => item.id === id ? {...item, ...changes} : item);
    saveAlerts();
    render();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const scenarioKey = String(data.get('traffic'));
    const route = routeChoice(scenarioKey);
    const now = new Date().toISOString();
    const item = {
      id: 'DEMO-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
      unit: String(data.get('unit')).trim(),
      pickup: String(data.get('pickup')).trim(),
      destination: String(data.get('destination')).trim(),
      priority: String(data.get('priority')),
      createdAt: now,
      state: 'pending',
      route
    };
    alerts.push(item);
    saveAlerts();
    showRoutes(route);
    render();
    status.textContent = 'Demo alert created in this browser. No real hospital or emergency service was contacted.';
    document.getElementById('hospital-title').scrollIntoView({behavior:'smooth', block:'nearest'});
  });

  document.getElementById('sample-button').addEventListener('click', () => {
    document.getElementById('unit').value = 'DEMO-04';
    document.getElementById('pickup').value = 'Demo pickup point';
    document.getElementById('destination').value = 'Government General Hospital, Vijayawada (demo only)';
    document.getElementById('priority').value = 'Priority 1';
    document.getElementById('traffic').value = 'moderate';
    status.textContent = 'Sample values loaded. Select “Create demo alert” to continue.';
  });

  document.getElementById('clear-demo').addEventListener('click', () => {
    alerts = [];
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    try { localStorage.removeItem('eri-browser-demo-appointments-v1'); } catch {}
    status.textContent = 'Demo alerts cleared from this browser.';
    routeResults.innerHTML = '<p class="small">Create a demo incident to calculate illustrative options.</p>';
    render();
    renderAppointments();
  });

  const appointmentForm = document.getElementById('appointment-form');
  const appointmentList = document.getElementById('appointment-list');
  const appointmentStatus = document.getElementById('appointment-status');
  const appointmentDate = document.getElementById('appointment-date');
  const appointmentKey = 'eri-browser-demo-appointments-v1';
  let appointments = loadAppointments();

  function loadAppointments() {
    try {
      const value = JSON.parse(localStorage.getItem(appointmentKey) || '[]');
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  }

  function saveAppointments() {
    try {
      localStorage.setItem(appointmentKey, JSON.stringify(appointments));
      return true;
    } catch {
      appointmentStatus.textContent = 'This browser could not save the demo request.';
      return false;
    }
  }

  function renderAppointments() {
    appointmentList.replaceChildren();
    if (!appointments.length) {
      const empty = document.createElement('div');
      empty.className = 'demo-empty';
      empty.textContent = 'No demo appointment requests yet.';
      appointmentList.append(empty);
      return;
    }
    for (const item of [...appointments].reverse()) {
      const row = document.createElement('div');
      row.className = 'appt-row';
      const detail = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = item.facility;
      const meta = document.createElement('small');
      meta.textContent = `${item.date} · ${item.period} · ${item.state === 'acknowledged' ? 'Acknowledged in demo' : 'Awaiting demo acknowledgement'}`;
      detail.append(title, meta);
      row.append(detail);
      if (item.state !== 'acknowledged') {
        const ack = document.createElement('button');
        ack.type = 'button';
        ack.textContent = 'Acknowledge test request';
        ack.addEventListener('click', () => {
          appointments = appointments.map(request => request.id === item.id ? {...request, state:'acknowledged'} : request);
          saveAppointments();
          renderAppointments();
          appointmentStatus.textContent = 'Acknowledged in this browser only. No hospital was contacted.';
        });
        row.append(ack);
      }
      appointmentList.append(row);
    }
  }

  if (appointmentForm) {
    const now = new Date();
    appointmentDate.min = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    appointmentForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!appointmentForm.reportValidity()) return;
      const date = appointmentDate.value;
      if (date < appointmentDate.min) {
        appointmentStatus.textContent = 'Choose today or a future date for the demo request.';
        return;
      }
      const item = {
        id:'DEMO-APPT-' + Math.random().toString(36).slice(2,7).toUpperCase(),
        facility:document.getElementById('appointment-facility').value,
        date,
        period:document.getElementById('appointment-period').value,
        state:'pending'
      };
      appointments.push(item);
      saveAppointments();
      renderAppointments();
      appointmentStatus.textContent = 'Demo request saved in this browser. No appointment was booked and no hospital was notified.';
    });
  }

  renderAppointments();
  render();
})();

