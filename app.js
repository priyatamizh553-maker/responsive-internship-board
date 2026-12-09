
'use strict';

// Get HTML elements
const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details'),
  dialogTitle: document.getElementById('details-title'),
  dialogDescription: document.getElementById('details-description'),
  closeButton: document.getElementById('details-close')
};

let all = [];
let lastTrigger = null;

// Create an HTML element safely
function addText(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text ?? '';

  if (className) element.className = className;

  parent.append(element);
  return element;
}

// Load internship records
async function loadInternships() {
  showState('loading');

  try {
    const response = await fetch('data/internships.json');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const body = await response.json();

    if (!Array.isArray(body.internships)) {
      throw new Error('Invalid internship data');
    }

    all = body.internships;

    fillDomainOptions(all);
    update();

  } catch (error) {
    console.error('Could not load internships:', error);
    showState('error');
  }
}

// Fill domain dropdown
function fillDomainOptions(list) {
  els.domain.replaceChildren(
    new Option('All domains', 'all')
  );

  for (const domain of Board.uniqueValues(list, 'domain')) {
    els.domain.add(new Option(domain, domain));
  }
}

// Get currently selected filters
function currentFilters() {
  return {
    query: els.q.value,
    domain: els.domain.value,
    mode: els.form.elements.mode.value
  };
}

// Update displayed internships
function update() {
  const shown = Board.filterInternships(
    all,
    currentFilters()
  );

  els.count.textContent = Board.countLabel(shown.length);

  if (shown.length === 0) {
    showState('empty');
    return;
  }

  showState(null);
  render(shown);
}

// Show loading, empty and error messages
function showState(state) {
  els.state.hidden = state === null;
  els.state.replaceChildren();

  els.list.replaceChildren();
  els.list.setAttribute(
    'aria-busy',
    state === 'loading' ? 'true' : 'false'
  );

  if (!state) return;

  const messages = {
    loading: 'Loading internships...',
    empty: 'No internships match your search.',
    error: 'We could not load internships.'
  };

  addText(els.state, 'p', messages[state]);

  if (state === 'empty') {
    const button = addText(
      els.state,
      'button',
      'Clear filters'
    );

    button.type = 'button';

    button.addEventListener('click', () => {
      els.form.reset();
      update();
      els.q.focus();
    });
  }

  if (state === 'error') {
    const button = addText(
      els.state,
      'button',
      'Retry loading'
    );

    button.type = 'button';
    button.addEventListener('click', loadInternships);
  }
}

// Display internship cards
function render(list) {
  els.list.replaceChildren();

  for (const internship of list) {
    const fragment = els.template.content.cloneNode(true);

    const card = fragment.querySelector('.card');
    const title = fragment.querySelector('.card-title');
    const domain = fragment.querySelector('.card-domain');
    const mode = fragment.querySelector('.card-mode');
    const location = fragment.querySelector('.card-location');
    const skills = fragment.querySelector('.skill-list');
    const openings = fragment.querySelector('.card-openings');
    const deadline = fragment.querySelector('.card-deadline');
    const button = fragment.querySelector('.details-btn');

    title.textContent = internship.title;
    domain.textContent = internship.domain;
    mode.textContent = internship.mode;
    location.textContent = internship.location;

    // Add skill chips
    skills.replaceChildren();

    for (const skill of internship.skills || []) {
      addText(skills, 'li', skill);
    }

    openings.textContent =
      `Openings: ${internship.openings}`;

    deadline.textContent =
      `Apply by: ${internship.apply_by}`;

    button.setAttribute(
      'aria-describedby',
      title.id || ''
    );

    // Open details dialog
    button.addEventListener('click', () => {
      openDetails(internship, button);
    });

    // Preserve the original record ID on the card
    card.dataset.internshipId = internship.id;

    els.list.append(fragment);
  }
}

// Display full internship details
function openDetails(internship, trigger) {
  lastTrigger = trigger;

  els.dialogTitle.textContent = internship.title;
  els.dialogDescription.replaceChildren();

  addText(
    els.dialogDescription,
    'p',
    `Internship ID: ${internship.id}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Domain: ${internship.domain}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Work mode: ${internship.mode}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Location: ${internship.location}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Team: ${internship.team || 'Not specified'}`
  );

  addText(
    els.dialogDescription,
    'p',
    `About this role: ${internship.summary || 'Details not available.'}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Duration: ${internship.duration_weeks || 'Not specified'} weeks`
  );

  addText(
    els.dialogDescription,
    'p',
    `Openings: ${internship.openings}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Apply by: ${internship.apply_by}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Applications open: ${internship.applications_open ? 'Yes' : 'No'}`
  );

  addText(
    els.dialogDescription,
    'p',
    `Skills: ${(internship.skills || []).join(', ')}`
  );

  els.dialog.showModal();
  els.closeButton.focus();
}

// Close dialog and restore focus
function closeDetails() {
  if (els.dialog.open) {
    els.dialog.close();
  }
}

els.closeButton.addEventListener('click', closeDetails);

els.dialog.addEventListener('close', () => {
  if (lastTrigger && lastTrigger.isConnected) {
    lastTrigger.focus();
  }
});

// Close dialog when clicking outside its content
els.dialog.addEventListener('click', (event) => {
  if (event.target === els.dialog) {
    closeDetails();
  }
});

// Search while typing
els.q.addEventListener('input', update);

// Domain and work mode changes
els.form.addEventListener('change', update);

// Start loading
loadInternships();
