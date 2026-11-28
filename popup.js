const DEFAULT_SETTINGS = {
  enabled: true,
  domains: ['*://*.service-now.com/*'],
  ada: {
    contrastMode: 'aa',
    enforceImageAlt: true,
    announceStatus: true,
    keyboardTooltips: true,
    enhancedFocusRing: true
  },
  editor: {
    targetFields: 'both',
    toolbarDensity: 'comfortable',
    iconStyle: 'both',
    fontSize: 13,
    lineHeight: 1.5,
    minHeight: 120,
    borderRadius: 8,
    workNotesAccent: '#eab308',
    commentsAccent: '#22c55e',
    autoListShortcuts: true,
    autoLinkUrls: true,
    cleanPasteMode: 'smart',
    stripLinksOnPaste: false,
    visibleButtons: {
      bold: true,
      italic: true,
      underline: true,
      strike: true,
      bullets: true,
      numbered: true,
      link: true,
      image: true,
      highlight: true,
      red: true,
      blue: true,
      code: true,
      clear: true,
      size: true
    }
  }
};

const TOOL_LABELS = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  bullets: 'Bulleted List',
  numbered: 'Numbered List',
  link: 'Hyperlink',
  image: 'Image URL',
  highlight: 'Yellow Highlight',
  red: 'Red Emphasis',
  blue: 'Blue Emphasis',
  code: 'Code Block',
  clear: 'Clear Format',
  size: 'Text Size'
};

let currentSettings = null;

function mergeSettings(base, override) {
  return {
    ...base,
    ...override,
    ada: { ...base.ada, ...(override.ada || {}) },
    editor: {
      ...base.editor,
      ...(override.editor || {}),
      visibleButtons: {
        ...base.editor.visibleButtons,
        ...((override.editor && override.editor.visibleButtons) || {})
      }
    }
  };
}

function showToast(msg, type = '') {
  const toast = document.getElementById('statusToast');
  toast.textContent = msg;
  toast.className = `toast ${type}`.trim();
}

function normalizeToMatchPattern(rawInput) {
  let val = rawInput.trim().toLowerCase();
  if (!val) return null;
  if (/^(\*|https?):\/\/[^/]+\/\*$/.test(val)) return val;

  val = val.replace(/^https?:\/\//i, '').replace(/^\*:\/\//, '');
  const host = val.split('/')[0].split('?')[0].trim();
  if (!host || !host.includes('.')) return null;

  return `*://${host}/*`;
}

async function saveSettings(toastMsg = 'Saved! Changes apply live.') {
  await chrome.storage.sync.set({ settings: currentSettings });
  showToast(toastMsg, 'success');
}

function renderDomainList() {
  const list = document.getElementById('domainList');
  list.innerHTML = '';

  if (currentSettings.domains.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'domain-item';
    empty.style.color = 'var(--text-muted)';
    empty.textContent = 'No ServiceNow URLs added yet. Add one above.';
    list.appendChild(empty);
    return;
  }

  currentSettings.domains.forEach((pattern, index) => {
    const li = document.createElement('li');
    li.className = 'domain-item';

    const span = document.createElement('span');
    span.className = 'domain-pattern';
    span.textContent = pattern;

    const actions = document.createElement('div');
    actions.className = 'domain-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', `Edit ${pattern}`);
    editBtn.onclick = async () => {
      const displayHost = pattern.replace(/^\*:\/\//, '').replace(/\/\*$/, '');
      const updatedRaw = window.prompt('Edit ServiceNow domain or match pattern:', displayHost);
      if (updatedRaw === null) return;
      const newPattern = normalizeToMatchPattern(updatedRaw);
      if (!newPattern) {
        showToast('Invalid domain format (e.g. dev12345.service-now.com)', 'error');
        return;
      }
      if (newPattern !== pattern && currentSettings.domains.includes(newPattern)) {
        showToast('That domain is already in your list.', 'error');
        return;
      }

      const granted = await chrome.permissions.request({ origins: [newPattern] });
      if (!granted) {
        showToast('Permission denied for that domain.', 'error');
        return;
      }

      currentSettings.domains[index] = newPattern;
      renderDomainList();
      await saveSettings('Domain updated!');
    };

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'icon-btn danger';
    removeBtn.textContent = 'Remove';
    removeBtn.setAttribute('aria-label', `Remove ${pattern}`);
    removeBtn.onclick = async () => {
      currentSettings.domains.splice(index, 1);
      renderDomainList();
      await saveSettings('Domain removed.');
    };

    actions.appendChild(editBtn);
    actions.appendChild(removeBtn);
    li.appendChild(span);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

async function addDomain(rawValue) {
  const pattern = normalizeToMatchPattern(rawValue);
  if (!pattern) {
    showToast('Enter a valid domain (e.g., dev12345.service-now.com)', 'error');
    return;
  }
  if (currentSettings.domains.includes(pattern)) {
    showToast('Domain is already added.', 'error');
    return;
  }

  try {
    const granted = await chrome.permissions.request({ origins: [pattern] });
    if (!granted) {
      showToast('Site permission was not granted.', 'error');
      return;
    }
  } catch (e) {
    showToast('Unable to request permission for that URL.', 'error');
    return;
  }

  currentSettings.domains.push(pattern);
  document.getElementById('domainInput').value = '';
  renderDomainList();
  await saveSettings('ServiceNow domain added!');
}

function renderToolChips() {
  const container = document.getElementById('toolChips');
  container.innerHTML = '';

  Object.entries(TOOL_LABELS).forEach(([key, label]) => {
    const lbl = document.createElement('label');
    lbl.className = 'chip-label';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(currentSettings.editor.visibleButtons[key]);
    cb.onchange = async () => {
      currentSettings.editor.visibleButtons[key] = cb.checked;
      await saveSettings(`${label} ${cb.checked ? 'shown' : 'hidden'}`);
    };

    const txt = document.createElement('span');
    txt.textContent = label;

    lbl.appendChild(cb);
    lbl.appendChild(txt);
    container.appendChild(lbl);
  });
}

function syncAllInputsFromSettings() {
  document.getElementById('masterEnabled').checked = currentSettings.enabled;

  // ADA
  document.getElementById('contrastMode').value = currentSettings.ada.contrastMode;
  ['enforceImageAlt', 'announceStatus', 'keyboardTooltips', 'enhancedFocusRing'].forEach(key => {
    document.getElementById(key).checked = currentSettings.ada[key];
  });

  // Appearance
  document.getElementById('iconStyle').value = currentSettings.editor.iconStyle;
  document.getElementById('toolbarDensity').value = currentSettings.editor.toolbarDensity;
  document.getElementById('borderRadius').value = String(currentSettings.editor.borderRadius);

  document.getElementById('fontSize').value = currentSettings.editor.fontSize;
  document.getElementById('fontSizeVal').textContent = `${currentSettings.editor.fontSize}px`;

  document.getElementById('lineHeight').value = currentSettings.editor.lineHeight;
  document.getElementById('lineHeightVal').textContent = String(currentSettings.editor.lineHeight);

  document.getElementById('minHeight').value = currentSettings.editor.minHeight;
  document.getElementById('minHeightVal').textContent = `${currentSettings.editor.minHeight}px`;

  document.getElementById('workNotesAccent').value = currentSettings.editor.workNotesAccent;
  document.getElementById('commentsAccent').value = currentSettings.editor.commentsAccent;

  // Tools & Behavior
  document.getElementById('targetFields').value = currentSettings.editor.targetFields;
  document.getElementById('cleanPasteMode').value = currentSettings.editor.cleanPasteMode;
  document.getElementById('stripLinksOnPaste').checked = currentSettings.editor.stripLinksOnPaste;
  document.getElementById('autoListShortcuts').checked = currentSettings.editor.autoListShortcuts;
  document.getElementById('autoLinkUrls').checked = currentSettings.editor.autoLinkUrls;

  renderDomainList();
  renderToolChips();
}

function bindControls() {
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', 'false'));
      panels.forEach(p => p.classList.remove('active'));
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(tab.getAttribute('aria-controls')).classList.add('active');
    });
  });

  const masterEnabled = document.getElementById('masterEnabled');
  masterEnabled.onchange = async () => {
    currentSettings.enabled = masterEnabled.checked;
    await saveSettings(currentSettings.enabled ? 'Extension enabled' : 'Extension paused');
  };

  const domainInput = document.getElementById('domainInput');
  document.getElementById('addDomainBtn').onclick = () => addDomain(domainInput.value);
  domainInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addDomain(domainInput.value);
    }
  });

  document.getElementById('addCurrentSiteBtn').onclick = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.url || !tab.url.startsWith('http')) {
        showToast('Open your ServiceNow tab first to add it.', 'error');
        return;
      }
      await addDomain(tab.url);
    } catch (e) {
      showToast('Paste your ServiceNow URL in the box above.', 'error');
    }
  };

  const contrastMode = document.getElementById('contrastMode');
  contrastMode.onchange = async () => {
    currentSettings.ada.contrastMode = contrastMode.value;
    await saveSettings(`Contrast set to WCAG ${contrastMode.value.toUpperCase()}`);
  };

  ['enforceImageAlt', 'announceStatus', 'keyboardTooltips', 'enhancedFocusRing'].forEach(key => {
    const el = document.getElementById(key);
    el.onchange = async () => {
      currentSettings.ada[key] = el.checked;
      await saveSettings('ADA accessibility setting updated');
    };
  });

  ['iconStyle', 'toolbarDensity', 'targetFields', 'cleanPasteMode'].forEach(key => {
    const el = document.getElementById(key);
    el.onchange = async () => {
      currentSettings.editor[key] = el.value;
      await saveSettings('Setting updated');
    };
  });

  const borderRadius = document.getElementById('borderRadius');
  borderRadius.onchange = async () => {
    currentSettings.editor.borderRadius = Number(borderRadius.value);
    await saveSettings('Corner style updated');
  };

  const fontSize = document.getElementById('fontSize');
  fontSize.oninput = () => {
    document.getElementById('fontSizeVal').textContent = `${fontSize.value}px`;
  };
  fontSize.onchange = async () => {
    currentSettings.editor.fontSize = Number(fontSize.value);
    await saveSettings(`Base font size: ${fontSize.value}px`);
  };

  const lineHeight = document.getElementById('lineHeight');
  lineHeight.oninput = () => {
    document.getElementById('lineHeightVal').textContent = lineHeight.value;
  };
  lineHeight.onchange = async () => {
    currentSettings.editor.lineHeight = Number(lineHeight.value);
    await saveSettings(`Line spacing: ${lineHeight.value}`);
  };

  const minHeight = document.getElementById('minHeight');
  minHeight.oninput = () => {
    document.getElementById('minHeightVal').textContent = `${minHeight.value}px`;
  };
  minHeight.onchange = async () => {
    currentSettings.editor.minHeight = Number(minHeight.value);
    await saveSettings(`Min box height: ${minHeight.value}px`);
  };

  ['workNotesAccent', 'commentsAccent'].forEach(key => {
    const el = document.getElementById(key);
    el.onchange = async () => {
      currentSettings.editor[key] = el.value;
      await saveSettings('Border accent color updated');
    };
  });

  ['stripLinksOnPaste', 'autoListShortcuts', 'autoLinkUrls'].forEach(key => {
    const el = document.getElementById(key);
    el.onchange = async () => {
      currentSettings.editor[key] = el.checked;
      await saveSettings('Behavior updated');
    };
  });

  // Export / Import / Reset
  document.getElementById('exportBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(currentSettings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'servicenow-formatter-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Configuration exported!', 'success');
  };

  const importFile = document.getElementById('importFile');
  document.getElementById('importBtn').onclick = () => importFile.click();
  importFile.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      currentSettings = mergeSettings(DEFAULT_SETTINGS, parsed);
      syncAllInputsFromSettings();
      await saveSettings('Configuration imported!');
    } catch (err) {
      showToast('Invalid JSON configuration file.', 'error');
    }
    importFile.value = '';
  };

  document.getElementById('resetBtn').onclick = async () => {
    currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    syncAllInputsFromSettings();
    await saveSettings('Reset to defaults.');
  };
}

document.addEventListener('DOMContentLoaded', async () => {
  const stored = await chrome.storage.sync.get(['settings']);
  currentSettings = mergeSettings(DEFAULT_SETTINGS, stored.settings || {});
  syncAllInputsFromSettings();
  bindControls();
});