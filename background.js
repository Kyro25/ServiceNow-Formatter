const DEFAULT_SETTINGS = {
  enabled: true,
  domains: ['*://*.service-now.com/*'],
  ada: {
    contrastMode: 'aa',          // 'aa' (7:1+) | 'aaa' (10:1+ high contrast)
    enforceImageAlt: true,       // Require descriptive alt text on images
    announceStatus: true,        // Screen-reader aria-live announcements
    keyboardTooltips: true,      // WCAG 1.4.13 hover/focus shortcut tooltips
    enhancedFocusRing: true      // High-visibility 3px focus indicators
  },
  editor: {
    toolbarDensity: 'comfortable', // 'compact' | 'comfortable'
    iconStyle: 'both',             // 'both' | 'icons' | 'text'
    autoListShortcuts: true,       // "- " and "1. " auto-conversion
    cleanPasteMode: 'smart',       // 'smart' (keep boxes/tables/lists) | 'plain'
    minHeight: 120,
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

const SCRIPT_ID = 'sn-formatter-dynamic-injector';

async function syncRegisteredScripts() {
  const stored = await chrome.storage.sync.get(['settings']);
  const settings = mergeSettings(DEFAULT_SETTINGS, stored.settings || {});

  try {
    const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] });
    if (existing && existing.length > 0) {
      await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
    }
  } catch (e) {
    // Ignore if not yet registered
  }

  if (!settings.enabled || !Array.isArray(settings.domains) || settings.domains.length === 0) {
    return;
  }

  // Filter to domains that actually have granted host permissions
  const grantedDomains = [];
  for (const pattern of settings.domains) {
    try {
      const hasPerm = await chrome.permissions.contains({ origins: [pattern] });
      if (hasPerm) grantedDomains.push(pattern);
    } catch (e) {
      // Skip malformed pattern
    }
  }

  if (grantedDomains.length === 0) return;

  try {
    await chrome.scripting.registerContentScripts([
      {
        id: SCRIPT_ID,
        js: ['content.js'],
        matches: grantedDomains,
        allFrames: true,
        runAt: 'document_idle',
        persistAcrossSessions: true
      }
    ]);
  } catch (e) {
    console.warn('ServiceNow Formatter registration warning:', e);
  }
}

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

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(['settings']);
  if (!stored.settings) {
    await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
  }
  await syncRegisteredScripts();
});

chrome.runtime.onStartup.addListener(syncRegisteredScripts);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.settings) {
    syncRegisteredScripts();
  }
});