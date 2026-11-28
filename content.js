(function () {
  if (window.__snFormatterProLoaded) return;
  window.__snFormatterProLoaded = true;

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

  let SETTINGS = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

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

  const TARGET_SELECTORS = [
    'textarea[id$=".work_notes"]',
    'textarea[id$=".comments"]',
    'textarea[id="activity-stream-work_notes-textarea"]',
    'textarea[id="activity-stream-comments-textarea"]',
    'textarea[id="activity-stream-textarea"]',
    'textarea[aria-label*="Work notes" i]',
    'textarea[aria-label*="Additional comments" i]'
  ];

  const ICONS = {
    bold: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>',
    italic: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>',
    underline: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3"/><line x1="4" y1="21" x2="20" y2="21"/></svg>',
    strike: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4H9a3 3 0 0 0-2.83 4"/><path d="M14 12a4 4 0 0 1 0 8H6"/><line x1="4" y1="12" x2="20" y2="12"/></svg>',
    ul: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.5" fill="currentColor"/><circle cx="4" cy="12" r="1.5" fill="currentColor"/><circle cx="4" cy="18" r="1.5" fill="currentColor"/></svg>',
    ol: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>',
    link: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    unlink: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    image: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    highlight: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>',
    red: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#fee2e2" stroke="#991b1b"/><path d="M9 15l3-7 3 7" stroke="#991b1b"/><line x1="10" y1="13" x2="14" y2="13" stroke="#991b1b"/></svg>',
    blue: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="#dbeafe" stroke="#1e3a8a"/><path d="M9 15l3-7 3 7" stroke="#1e3a8a"/><line x1="10" y1="13" x2="14" y2="13" stroke="#1e3a8a"/></svg>',
    code: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    clear: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>'
  };

  function findAllJournalFields(root, found = []) {
    if (!root) return found;
    TARGET_SELECTORS.forEach(sel => {
      root.querySelectorAll(sel).forEach(el => {
        if (!found.includes(el)) found.push(el);
      });
    });
    root.querySelectorAll('*').forEach(el => {
      if (el.shadowRoot) findAllJournalFields(el.shadowRoot, found);
    });
    return found;
  }

  function isColorDark(rgbString) {
    const match = rgbString.match(/\d+/g);
    if (!match || match.length < 3) return false;
    const [r, g, b] = match.map(Number);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
  }

  function normalizeColor(doc, colorStr) {
    if (!colorStr) return '';
    const temp = doc.createElement('span');
    temp.style.color = colorStr;
    doc.body.appendChild(temp);
    const computed = window.getComputedStyle(temp).color;
    temp.remove();
    return computed;
  }

  function ensureEditorStyles(doc) {
    if (doc.getElementById('sn-pro-rte-styles')) return;
    const style = doc.createElement('style');
    style.id = 'sn-pro-rte-styles';
    style.textContent = `
      .sn-pro-rte-wrap {
        transition: box-shadow 0.18s ease, border-color 0.18s ease;
      }
      .sn-pro-rte-wrap:focus-within {
        box-shadow: 0 0 0 2px rgba(243, 244, 246, 0.25);
      }
      .sn-pro-rte-btn {
        transition: transform 0.08s ease, background-color 0.14s ease, border-color 0.14s ease;
      }
      .sn-pro-rte-btn:hover {
        filter: brightness(1.12);
        transform: translateY(-0.5px);
      }
      .sn-pro-rte-btn:active {
        transform: translateY(0);
      }
      .sn-pro-rte-editor {
        padding: 12px 14px !important;
        text-align: left !important;
        box-sizing: border-box !important;
      }
      .sn-pro-rte-editor:empty::before {
        content: attr(data-placeholder);
        opacity: 0.5;
        pointer-events: none;
      }
      .sn-pro-rte-editor p,
      .sn-pro-rte-editor div,
      .sn-pro-rte-editor span {
        margin-left: 0 !important;
        text-indent: 0 !important;
      }
      .sn-pro-rte-editor p { margin-top: 0; margin-bottom: 8px; }
      .sn-pro-rte-editor p.sn-pasted-heading { margin-top: 14px !important; margin-bottom: 6px !important; }
      .sn-pro-rte-editor p.sn-pasted-heading:first-child { margin-top: 0 !important; }
      .sn-pro-rte-editor ul,
      .sn-pro-rte-editor ol { margin: 6px 0 8px 0 !important; padding-left: 22px !important; }
      .sn-pro-rte-editor li { margin: 3px 0 !important; padding-left: 2px !important; }
      .sn-pro-rte-editor blockquote {
        margin: 10px 0 !important;
        padding: 9px 13px !important;
        border-left: 4px solid #e5e7eb !important;
        background: rgba(255, 255, 255, 0.06) !important;
        border-radius: 0 6px 6px 0 !important;
        font-size: 13px !important;
        line-height: 1.5 !important;
      }
      .sn-pro-rte-editor pre {
        margin: 8px 0 !important;
        padding: 9px 11px !important;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.08);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12.5px !important;
        white-space: pre-wrap;
      }
      .sn-pro-rte-editor img {
        max-width: 100% !important;
        height: auto !important;
        margin: 6px 0 !important;
        border-radius: 6px;
        display: inline-block;
      }
      .sn-pro-rte-editor table {
        border-collapse: collapse;
        margin: 8px 0 !important;
        width: auto;
        max-width: 100%;
        font-size: 13px !important;
      }
      .sn-pro-rte-editor th,
      .sn-pro-rte-editor td {
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 6px 9px;
        text-align: left;
      }
    `;
    (doc.head || doc.documentElement).appendChild(style);
  }

  function enhanceTextarea(textarea) {
    if (!textarea || textarea.dataset.snProAttached === 'true') return;
    textarea.dataset.snProAttached = 'true';

    const doc = textarea.ownerDocument;
    ensureEditorStyles(doc);

    const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
    const modKey = isMac ? 'Cmd' : 'Ctrl';

    const nativeStyle = window.getComputedStyle(textarea);
    const rawBg = nativeStyle.backgroundColor && nativeStyle.backgroundColor !== 'rgba(0, 0, 0, 0)'
      ? nativeStyle.backgroundColor
      : '';
    const darkTheme = rawBg ? isColorDark(rawBg) : false;

    // Softer Charcoal & Off-White Monochrome Palette
    const surfaceBg = darkTheme ? '#111215' : '#ffffff';
    const toolbarBg = darkTheme ? '#191b20' : '#f4f5f7';
    const surfaceText = darkTheme ? '#eceef2' : '#111215';
    const borderCol = darkTheme ? 'rgba(255, 255, 255, 0.14)' : 'rgba(17, 18, 21, 0.18)';
    const btnBg = darkTheme ? '#22252c' : '#ffffff';
    const btnBorder = darkTheme ? 'rgba(255, 255, 255, 0.16)' : 'rgba(17, 18, 21, 0.2)';
    const activeBg = darkTheme ? '#f3f4f6' : '#18191d';
    const activeText = darkTheme ? '#111215' : '#f9fafb';
    const activeBorder = darkTheme ? '#f3f4f6' : '#18191d';

    const getPalette = () => {
      const aaa = SETTINGS.ada.contrastMode === 'aaa';
      return {
        highlightBg: aaa ? '#fef9c3' : '#fef08a',
        highlightInk: '#111215',
        redBg: aaa ? '#fff1f2' : '#fee2e2',
        redInk: aaa ? '#7f1d1d' : '#991b1b',
        blueBg: aaa ? '#eff6ff' : '#dbeafe',
        blueInk: aaa ? '#172554' : '#1e3a8a'
      };
    };

    const wrap = doc.createElement('div');
    wrap.className = 'sn-pro-rte-wrap';
    wrap.style.cssText = `position: relative; border: 1px solid ${borderCol}; border-left: 4px solid ${SETTINGS.editor.workNotesAccent}; border-radius: ${SETTINGS.editor.borderRadius}px; background: ${surfaceBg}; color: ${surfaceText}; margin-bottom: 10px; font-family: inherit; width: 100%; box-sizing: border-box; overflow: hidden;`;

    const toolbar = doc.createElement('div');
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Rich text formatting toolbar');
    toolbar.style.cssText = `display: flex; flex-wrap: wrap; gap: 5px; padding: 7px 8px; background: ${toolbarBg}; border-bottom: 1px solid ${borderCol}; align-items: center;`;

    // WCAG 1.4.13 Accessible Tooltip (Softer Charcoal & Off-White)
    const tooltip = doc.createElement('div');
    const tooltipId = `sn-pro-tip-${Math.random().toString(36).slice(2, 7)}`;
    tooltip.id = tooltipId;
    tooltip.setAttribute('role', 'tooltip');
    tooltip.style.cssText = `position: fixed; z-index: 999998; padding: 5px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 600; line-height: 1.35; background: #191b20; color: #eceef2; border: 1px solid rgba(255, 255, 255, 0.2); box-shadow: 0 8px 16px rgba(0, 0, 0, 0.35); pointer-events: auto; display: none; white-space: nowrap;`;
    doc.body.appendChild(tooltip);

    let tooltipHideTimer = null;
    let activeTooltipTarget = null;

    const showTooltip = (targetEl, text) => {
      if (!SETTINGS.ada.keyboardTooltips || !text) return;
      clearTimeout(tooltipHideTimer);
      activeTooltipTarget = targetEl;
      tooltip.textContent = text;
      tooltip.style.display = 'block';
      targetEl.setAttribute('aria-describedby', tooltipId);

      const rect = targetEl.getBoundingClientRect();
      const tipRect = tooltip.getBoundingClientRect();
      let top = rect.top - tipRect.height - 6;
      if (top < 6) top = rect.bottom + 6;
      let left = rect.left + (rect.width / 2) - (tipRect.width / 2);
      left = Math.max(6, Math.min(left, window.innerWidth - tipRect.width - 6));

      tooltip.style.top = `${top}px`;
      tooltip.style.left = `${left}px`;
    };

    const scheduleHideTooltip = () => {
      clearTimeout(tooltipHideTimer);
      tooltipHideTimer = setTimeout(() => {
        tooltip.style.display = 'none';
        if (activeTooltipTarget) {
          activeTooltipTarget.removeAttribute('aria-describedby');
          activeTooltipTarget = null;
        }
      }, 120);
    };

    tooltip.addEventListener('mouseenter', () => clearTimeout(tooltipHideTimer));
    tooltip.addEventListener('mouseleave', scheduleHideTooltip);
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && tooltip.style.display === 'block') {
        tooltip.style.display = 'none';
        if (activeTooltipTarget) {
          activeTooltipTarget.removeAttribute('aria-describedby');
          activeTooltipTarget = null;
        }
      }
    });

    const attachTooltip = (el, getTipText) => {
      el.addEventListener('mouseenter', () => showTooltip(el, getTipText()));
      el.addEventListener('mouseleave', scheduleHideTooltip);
      el.addEventListener('focus', () => showTooltip(el, getTipText()));
      el.addEventListener('blur', scheduleHideTooltip);
    };

    const liveStatus = doc.createElement('div');
    liveStatus.setAttribute('aria-live', 'polite');
    liveStatus.setAttribute('aria-atomic', 'true');
    liveStatus.style.cssText = 'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;';

    const announce = (msg) => {
      if (!SETTINGS.ada.announceStatus) return;
      liveStatus.textContent = '';
      setTimeout(() => { liveStatus.textContent = msg; }, 30);
    };

    const editor = doc.createElement('div');
    editor.className = 'sn-pro-rte-editor';
    editor.contentEditable = 'true';
    editor.setAttribute('role', 'textbox');
    editor.setAttribute('aria-multiline', 'true');
    const fieldLabel = textarea.getAttribute('aria-label') || 'Rich text journal note';
    editor.setAttribute('aria-label', fieldLabel);
    editor.setAttribute('data-placeholder', `Write ${fieldLabel.toLowerCase()}...`);
    editor.style.cssText = `min-height: ${SETTINGS.editor.minHeight}px; padding: 12px 14px; outline: none; font-size: ${SETTINGS.editor.fontSize}px; line-height: ${SETTINGS.editor.lineHeight}; background: ${surfaceBg}; color: ${surfaceText}; overflow-y: auto; text-align: left;`;

    const isCommentField = () => {
      const id = (textarea.id || '').toLowerCase();
      const label = (textarea.getAttribute('aria-label') || '').toLowerCase();
      return id.includes('comment') || label.includes('comment');
    };

    const updateBorderColor = () => {
      wrap.style.borderLeftColor = isCommentField()
        ? SETTINGS.editor.commentsAccent
        : SETTINGS.editor.workNotesAccent;
    };
    updateBorderColor();

    const applyFocusStyle = (el) => {
      el.addEventListener('focus', () => {
        const ringWidth = SETTINGS.ada.enhancedFocusRing ? '3px' : '2px';
        const ringColor = darkTheme ? '#e5e7eb' : '#18191d';
        el.style.outline = `${ringWidth} solid ${ringColor}`;
        el.style.outlineOffset = '1px';
      });
      el.addEventListener('blur', () => {
        el.style.outline = 'none';
      });
    };

    const getSelectionObj = () => {
      const rootNode = editor.getRootNode();
      return rootNode.getSelection ? rootNode.getSelection() : doc.getSelection();
    };

    const getSelectionElement = () => {
      const sel = getSelectionObj();
      if (!sel || sel.rangeCount === 0) return null;
      let node = sel.anchorNode;
      if (!node) return null;
      if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
      return editor.contains(node) ? node : null;
    };

    const findAncestorTag = (el, tagName) => {
      while (el && el !== editor) {
        if (el.tagName === tagName) return el;
        el = el.parentElement;
      }
      return null;
    };

    let savedRange = null;
    let isInteractingWithSelect = false;
    let isModalOpen = false;
    let lastAutoListConversion = null;

    const saveEditorSelection = () => {
      if (isModalOpen) return;
      const rootNode = editor.getRootNode();
      const activeEl = rootNode.activeElement || doc.activeElement;
      if (activeEl !== editor && !editor.contains(activeEl)) return;

      const sel = getSelectionObj();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (editor.contains(range.commonAncestorContainer)) {
          savedRange = range.cloneRange();
        }
      }
    };

    const restoreEditorSelection = () => {
      editor.focus();
      if (savedRange) {
        const sel = getSelectionObj();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(savedRange);
        }
      }
    };

    const isCalloutBox = (el) => {
      if (el.tagName === 'BLOCKQUOTE' || el.tagName === 'ASIDE') return true;
      if (el.tagName !== 'DIV' && el.tagName !== 'SECTION') return false;
      if (el.querySelector('h1, h2, h3, h4, table, blockquote')) return false;

      const cls = (el.getAttribute('class') || '').toLowerCase();
      if (/\b(callout|admonition|alert|warning|info-box|note-box|tip-box|banner|notice)\b/.test(cls)) {
        return true;
      }

      const styleAttr = (el.getAttribute('style') || '').toLowerCase();
      return /border-left\s*:\s*([3-9]|\d{2,})px\s+solid/.test(styleAttr);
    };

    const NOTE_BOX_STYLE = `margin: 10px 0; padding: 9px 13px; border-left: 4px solid ${darkTheme ? '#e5e7eb' : '#18191d'}; background: ${darkTheme ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)'}; border-radius: 0 6px 6px 0; font-size: ${SETTINGS.editor.fontSize}px; line-height: ${SETTINGS.editor.lineHeight};`;

    const sanitizePastedHtml = (rawHtml) => {
      const temp = doc.createElement('div');
      temp.innerHTML = rawHtml;
      let skippedLocalImages = 0;

      temp.querySelectorAll('script, style, meta, link, xml, o\\:p').forEach(el => el.remove());

      temp.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h, idx) => {
        if (!h.textContent.trim()) {
          h.remove();
          return;
        }
        if (idx > 0 || h.previousElementSibling) {
          const spacer = doc.createElement('br');
          h.parentNode.insertBefore(spacer, h);
        }
        const p = doc.createElement('p');
        p.className = 'sn-pasted-heading';
        p.style.cssText = `margin: 14px 0 6px 0; font-weight: bold; font-size: ${SETTINGS.editor.fontSize}px;`;
        const b = doc.createElement('b');
        while (h.firstChild) b.appendChild(h.firstChild);
        p.appendChild(b);
        h.parentNode.replaceChild(p, h);
      });

      const allowedTags = new Set([
        'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL',
        'UL', 'OL', 'LI', 'A', 'P', 'DIV', 'BR', 'PRE', 'CODE',
        'SPAN', 'BLOCKQUOTE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'HR', 'IMG'
      ]);

      const cleanNode = (node) => {
        Array.from(node.childNodes).forEach(child => {
          if (child.nodeType === Node.ELEMENT_NODE) {
            cleanNode(child);

            if (isCalloutBox(child)) {
              const noteBox = doc.createElement('blockquote');
              noteBox.style.cssText = NOTE_BOX_STYLE;
              while (child.firstChild) noteBox.appendChild(child.firstChild);
              child.parentNode.replaceChild(noteBox, child);
              return;
            }

            if (child.tagName === 'A' && SETTINGS.editor.stripLinksOnPaste) {
              const parent = child.parentNode;
              while (child.firstChild) parent.insertBefore(child.firstChild, child);
              parent.removeChild(child);
              return;
            }

            if (child.tagName === 'IMG') {
              const src = (child.getAttribute('src') || '').trim();
              if (/^https?:\/\//i.test(src)) {
                const altText = child.getAttribute('alt') || 'Embedded reference image';
                Array.from(child.attributes).forEach(attr => child.removeAttribute(attr.name));
                child.setAttribute('src', src);
                child.setAttribute('alt', altText);
                child.style.cssText = 'max-width: 100%; height: auto; margin: 6px 0; border-radius: 6px;';
              } else {
                skippedLocalImages++;
                child.remove();
              }
              return;
            }

            if (!allowedTags.has(child.tagName)) {
              const parent = child.parentNode;
              while (child.firstChild) parent.insertBefore(child.firstChild, child);
              parent.removeChild(child);
            } else {
              const isHeading = child.classList.contains('sn-pasted-heading');
              child.removeAttribute('class');
              child.removeAttribute('bgcolor');
              child.removeAttribute('color');
              child.removeAttribute('face');
              child.removeAttribute('size');
              child.removeAttribute('align');

              if (isHeading) {
                child.className = 'sn-pasted-heading';
                child.style.cssText = `margin: 14px 0 6px 0; font-weight: bold; font-size: ${SETTINGS.editor.fontSize}px;`;
              } else if (child.tagName === 'BLOCKQUOTE') {
                child.style.cssText = NOTE_BOX_STYLE;
              } else if (child.tagName === 'P') {
                child.style.cssText = `margin: 0 0 8px 0; font-size: ${SETTINGS.editor.fontSize}px;`;
              } else if (child.tagName === 'DIV') {
                const hasBlockChildren = child.querySelector('p, div, ul, ol, blockquote, table, pre');
                child.style.cssText = hasBlockChildren ? 'margin: 0;' : `margin: 0 0 6px 0; font-size: ${SETTINGS.editor.fontSize}px;`;
              } else if (child.tagName === 'TABLE') {
                child.style.cssText = `border-collapse: collapse; margin: 8px 0; max-width: 100%; font-size: ${SETTINGS.editor.fontSize}px;`;
              } else if (child.tagName === 'TH' || child.tagName === 'TD') {
                child.style.cssText = `border: 1px solid ${borderCol}; padding: 6px 9px; text-align: left; font-size: ${SETTINGS.editor.fontSize}px;`;
              } else if (child.tagName === 'HR') {
                child.style.cssText = `border: none; border-top: 1px solid ${borderCol}; margin: 10px 0;`;
              } else {
                child.removeAttribute('style');
              }

              if (child.tagName === 'SPAN' && child.attributes.length === 0) {
                const parent = child.parentNode;
                while (child.firstChild) parent.insertBefore(child.firstChild, child);
                parent.removeChild(child);
              }
            }
          }
        });
      };

      cleanNode(temp);
      return { html: temp.innerHTML, skippedLocalImages };
    };

    editor.addEventListener('paste', (e) => {
      e.preventDefault();
      lastAutoListConversion = null;
      const clipboard = e.clipboardData || window.clipboardData;
      if (!clipboard) return;

      const htmlData = clipboard.getData('text/html');
      const textData = clipboard.getData('text/plain');

      if (SETTINGS.editor.cleanPasteMode === 'plain' || !htmlData) {
        if (textData) {
          doc.execCommand('insertText', false, textData);
          announce('Pasted plain text');
        }
      } else {
        const { html, skippedLocalImages } = sanitizePastedHtml(htmlData);
        doc.execCommand('insertHTML', false, html);
        if (skippedLocalImages > 0) {
          announce('Pasted content formatted. Local screenshots must be attached via the ServiceNow paperclip icon.');
        } else {
          announce('Pasted content formatted to match editor');
        }
      }
      sync();
      updateActiveStates();
    });

    // Softer Charcoal & Off-White Accessible Modal Builder
    const openUrlModal = ({
      modalTitle,
      textLabel,
      textPlaceholder,
      initialText,
      textRequired,
      validateText,
      urlLabel,
      urlPlaceholder,
      urlHelpText,
      validateUrl,
      confirmLabel,
      emptyUrlError,
      focusUrlFirst,
      onConfirm
    }) => {
      isModalOpen = true;
      const overlay = doc.createElement('div');
      overlay.style.cssText = 'position: fixed; inset: 0; background: rgba(10, 11, 14, 0.68); backdrop-filter: blur(3px); display: flex; align-items: center; justify-content: center; z-index: 999999; padding: 16px;';

      const modalBg = darkTheme ? '#191b20' : '#ffffff';
      const modalText = darkTheme ? '#eceef2' : '#111215';
      const modalBorder = darkTheme ? 'rgba(255, 255, 255, 0.16)' : 'rgba(17, 18, 21, 0.2)';
      const inputBg = darkTheme ? '#111215' : '#f4f5f7';
      const prefixBg = darkTheme ? '#22252c' : '#e5e7eb';
      const prefixText = darkTheme ? '#eceef2' : '#111215';
      const subText = darkTheme ? '#9ca3af' : '#4b5563';

      const dialog = doc.createElement('div');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      const titleId = `sn-pro-modal-title-${Math.random().toString(36).slice(2, 7)}`;
      dialog.setAttribute('aria-labelledby', titleId);
      dialog.style.cssText = `background: ${modalBg}; color: ${modalText}; border: 1px solid ${modalBorder}; border-radius: 12px; width: 100%; max-width: 440px; padding: 20px; box-shadow: 0 25px 35px -5px rgba(0, 0, 0, 0.55); font-family: inherit; box-sizing: border-box;`;

      const title = doc.createElement('h3');
      title.id = titleId;
      title.textContent = modalTitle;
      title.style.cssText = 'margin: 0 0 14px 0; font-size: 16px; font-weight: 700;';

      const textGroup = doc.createElement('div');
      textGroup.style.cssText = 'margin-bottom: 14px;';

      const textLbl = doc.createElement('label');
      textLbl.textContent = textLabel;
      if (textRequired) {
        const reqStar = doc.createElement('span');
        reqStar.textContent = ' *';
        reqStar.setAttribute('aria-hidden', 'true');
        reqStar.style.color = darkTheme ? '#f87171' : '#dc2626';
        textLbl.appendChild(reqStar);
      }
      textLbl.style.cssText = `display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; color: ${subText};`;

      const textInput = doc.createElement('input');
      textInput.type = 'text';
      textInput.placeholder = textPlaceholder;
      textInput.value = initialText || '';
      textInput.id = `sn-pro-text-${Math.random().toString(36).slice(2, 7)}`;
      textLbl.htmlFor = textInput.id;
      if (textRequired) {
        textInput.required = true;
        textInput.setAttribute('aria-required', 'true');
      }
      textInput.style.cssText = `width: 100%; padding: 8px 11px; border: 1px solid ${modalBorder}; border-radius: 7px; background: ${inputBg}; color: ${modalText}; font-size: 13px; box-sizing: border-box; outline: none;`;
      applyFocusStyle(textInput);

      textGroup.appendChild(textLbl);
      textGroup.appendChild(textInput);

      const urlGroup = doc.createElement('div');
      urlGroup.style.cssText = 'margin-bottom: 14px;';

      const urlLbl = doc.createElement('label');
      urlLbl.textContent = urlLabel;
      const urlStar = doc.createElement('span');
      urlStar.textContent = ' *';
      urlStar.setAttribute('aria-hidden', 'true');
      urlStar.style.color = darkTheme ? '#f87171' : '#dc2626';
      urlLbl.appendChild(urlStar);
      urlLbl.style.cssText = `display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; color: ${subText};`;

      const urlRow = doc.createElement('div');
      urlRow.style.cssText = 'display: flex; align-items: stretch; width: 100%;';

      const prefixBox = doc.createElement('span');
      prefixBox.textContent = 'https://';
      prefixBox.setAttribute('aria-hidden', 'true');
      prefixBox.style.cssText = `display: inline-flex; align-items: center; padding: 8px 10px; border: 1px solid ${modalBorder}; border-right: none; border-radius: 7px 0 0 7px; background: ${prefixBg}; color: ${prefixText}; font-size: 13px; font-weight: 600; user-select: none;`;

      const urlInput = doc.createElement('input');
      urlInput.type = 'text';
      urlInput.placeholder = urlPlaceholder;
      urlInput.required = true;
      urlInput.setAttribute('aria-required', 'true');
      urlInput.id = `sn-pro-url-${Math.random().toString(36).slice(2, 7)}`;
      urlLbl.htmlFor = urlInput.id;
      urlInput.style.cssText = `flex: 1; min-width: 0; padding: 8px 11px; border: 1px solid ${modalBorder}; border-radius: 0 7px 7px 0; background: ${inputBg}; color: ${modalText}; font-size: 13px; box-sizing: border-box; outline: none;`;
      applyFocusStyle(urlInput);

      urlInput.addEventListener('input', () => {
        if (/^https?:\/\//i.test(urlInput.value)) {
          urlInput.value = urlInput.value.replace(/^https?:\/\//i, '');
        }
      });

      urlRow.appendChild(prefixBox);
      urlRow.appendChild(urlInput);
      urlGroup.appendChild(urlLbl);
      urlGroup.appendChild(urlRow);

      if (urlHelpText) {
        const helpEl = doc.createElement('div');
        helpEl.id = `sn-pro-help-${Math.random().toString(36).slice(2, 7)}`;
        helpEl.textContent = urlHelpText;
        helpEl.style.cssText = `font-size: 11.5px; color: ${subText}; margin-top: 5px;`;
        urlInput.setAttribute('aria-describedby', helpEl.id);
        urlGroup.appendChild(helpEl);
      }

      const errorMsg = doc.createElement('div');
      errorMsg.setAttribute('role', 'alert');
      errorMsg.style.cssText = `color: ${darkTheme ? '#f87171' : '#dc2626'}; font-size: 12px; font-weight: 600; margin-bottom: 10px; display: none;`;

      const btnRow = doc.createElement('div');
      btnRow.style.cssText = 'display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px;';

      const cancelBtn = doc.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.style.cssText = `padding: 7px 14px; border: 1px solid ${modalBorder}; border-radius: 7px; background: transparent; color: ${modalText}; font-size: 13px; font-weight: 600; cursor: pointer;`;
      applyFocusStyle(cancelBtn);

      const insertBtn = doc.createElement('button');
      insertBtn.type = 'button';
      insertBtn.textContent = confirmLabel;
      insertBtn.style.cssText = `padding: 7px 16px; border: 1px solid ${modalText}; border-radius: 7px; background: ${modalText}; color: ${modalBg}; font-size: 13px; font-weight: 700; cursor: pointer;`;
      applyFocusStyle(insertBtn);

      const closeModal = (shouldRestore = true) => {
        isModalOpen = false;
        overlay.remove();
        if (shouldRestore) restoreEditorSelection();
      };

      const showError = (msg, targetInput) => {
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
        targetInput.setAttribute('aria-invalid', 'true');
        targetInput.focus();
      };

      const submitForm = () => {
        textInput.removeAttribute('aria-invalid');
        urlInput.removeAttribute('aria-invalid');
        errorMsg.style.display = 'none';

        const textVal = textInput.value.trim();
        if (validateText) {
          const textErr = validateText(textVal);
          if (textErr) {
            showError(textErr, textInput);
            return;
          }
        }

        const cleanPath = urlInput.value.trim().replace(/^https?:\/\//i, '');
        if (!cleanPath) {
          showError(emptyUrlError, urlInput);
          return;
        }

        const fullUrl = 'https://' + cleanPath;
        if (validateUrl) {
          const urlErr = validateUrl(fullUrl, cleanPath);
          if (urlErr) {
            showError(urlErr, urlInput);
            return;
          }
        }

        closeModal(true);
        onConfirm(textVal, fullUrl);
      };

      cancelBtn.onclick = () => closeModal(true);
      insertBtn.onclick = submitForm;
      overlay.addEventListener('mousedown', (e) => {
        if (e.target === overlay) closeModal(true);
      });

      const focusables = [textInput, urlInput, cancelBtn, insertBtn];
      dialog.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModal(true);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          submitForm();
        } else if (e.key === 'Tab') {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && doc.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && doc.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });

      btnRow.appendChild(cancelBtn);
      btnRow.appendChild(insertBtn);
      dialog.appendChild(title);
      dialog.appendChild(textGroup);
      dialog.appendChild(urlGroup);
      dialog.appendChild(errorMsg);
      dialog.appendChild(btnRow);
      overlay.appendChild(dialog);
      doc.body.appendChild(overlay);

      if (focusUrlFirst) {
        urlInput.focus();
      } else {
        textInput.focus();
      }
    };

    const resetFontSizeToDefault = () => {
      const sel = getSelectionObj();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);

      if (range.collapsed) {
        let node = range.startContainer;
        let el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
        const ancestorFont = findAncestorTag(el, 'FONT');

        if (ancestorFont && ancestorFont.hasAttribute('size')) {
          const afterRange = doc.createRange();
          afterRange.setStart(range.startContainer, range.startOffset);
          afterRange.setEndAfter(ancestorFont);
          const trailingFragment = afterRange.extractContents();

          const marker = doc.createTextNode('\u200B');
          ancestorFont.parentNode.insertBefore(marker, ancestorFont.nextSibling);

          if (trailingFragment.textContent.length > 0 || trailingFragment.querySelector('*')) {
            ancestorFont.parentNode.insertBefore(trailingFragment, marker.nextSibling);
          }

          if (!ancestorFont.textContent && !ancestorFont.querySelector('*')) {
            ancestorFont.remove();
          }

          const newRange = doc.createRange();
          newRange.setStart(marker, 1);
          newRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(newRange);
          savedRange = newRange.cloneRange();
        }
        return;
      }

      doc.execCommand('fontSize', false, '2');
      editor.querySelectorAll('font[size="2"]').forEach(fontEl => {
        if (fontEl.attributes.length === 1) {
          const parent = fontEl.parentNode;
          while (fontEl.firstChild) parent.insertBefore(fontEl.firstChild, fontEl);
          parent.removeChild(fontEl);
        } else {
          fontEl.removeAttribute('size');
        }
      });
    };

    // Font Size dropdown
    const sizeSelect = doc.createElement('select');
    sizeSelect.dataset.toolKey = 'size';
    sizeSelect.setAttribute('aria-label', 'Text size');
    sizeSelect.style.cssText = `padding: 3px 8px; border: 1px solid ${btnBorder}; border-radius: 6px; background: ${btnBg}; color: ${surfaceText}; font-size: 12px; font-weight: 500; cursor: pointer; height: 27px;`;
    applyFocusStyle(sizeSelect);
    attachTooltip(sizeSelect, () => 'Text size (Up/Down arrows)');

    const SIZE_OPTIONS = [
      { label: 'Default', val: '2' },
      { label: 'Medium', val: '3' },
      { label: 'Large', val: '5' },
      { label: 'Heading', val: '6' }
    ];
    SIZE_OPTIONS.forEach(opt => {
      const o = doc.createElement('option');
      o.value = opt.val;
      o.textContent = opt.label;
      o.style.background = darkTheme ? '#191b20' : '#ffffff';
      o.style.color = darkTheme ? '#eceef2' : '#111215';
      sizeSelect.appendChild(o);
    });
    sizeSelect.value = '2';

    sizeSelect.addEventListener('mousedown', () => {
      isInteractingWithSelect = true;
      saveEditorSelection();
    });
    sizeSelect.addEventListener('focus', () => {
      isInteractingWithSelect = true;
    });
    sizeSelect.addEventListener('blur', () => {
      isInteractingWithSelect = false;
      updateActiveStates();
    });
    sizeSelect.addEventListener('change', () => {
      const chosen = sizeSelect.value;
      const label = SIZE_OPTIONS.find(o => o.val === chosen)?.label || 'Default';
      isInteractingWithSelect = false;
      restoreEditorSelection();
      if (chosen === '2') {
        resetFontSizeToDefault();
      } else {
        doc.execCommand('fontSize', false, chosen);
      }
      announce(`Text size set to ${label}`);
      sync();
      updateActiveStates();
    });

    const setButtonActive = (btn, isActive) => {
      if (isActive) {
        btn.style.background = activeBg;
        btn.style.color = activeText;
        btn.style.borderColor = activeBorder;
        btn.style.fontWeight = btn.dataset.baseBold || '700';
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.style.background = btnBg;
        btn.style.color = surfaceText;
        btn.style.borderColor = btnBorder;
        btn.style.fontWeight = btn.dataset.baseBold || '500';
        btn.setAttribute('aria-pressed', 'false');
      }
    };

    const sync = () => {
      const html = editor.innerHTML.replace(/\u200B/g, '').trim();
      textarea.value = html && html !== '<br>' ? `[code]${html}[/code]` : '';
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.dispatchEvent(new Event('change', { bubbles: true }));
    };

    const hasActiveColor = (el, prop, targetRgb) => {
      while (el && el !== editor) {
        const val = window.getComputedStyle(el)[prop];
        if (val === targetRgb) return true;
        el = el.parentElement;
      }
      return false;
    };

    const toolbarControls = [];
    const createBtn = (toolKey, iconSvg, label, ariaLabel, shortcutText, extraStyle = '') => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'sn-pro-rte-btn';
      btn.dataset.toolKey = toolKey;
      btn.setAttribute('aria-label', ariaLabel);
      btn.setAttribute('aria-pressed', 'false');
      if (extraStyle.includes('font-weight:bold')) btn.dataset.baseBold = 'bold';
      btn.style.cssText = `display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; height: 27px; border: 1px solid ${btnBorder}; border-radius: 6px; background: ${btnBg}; color: ${surfaceText}; cursor: pointer; font-size: 12px; font-weight: 500; line-height: 1; ${extraStyle}`;

      const iconWrap = doc.createElement('span');
      iconWrap.style.cssText = 'display: inline-flex; align-items: center;';
      iconWrap.innerHTML = iconSvg;

      const labelSpan = doc.createElement('span');
      labelSpan.textContent = label;

      btn.appendChild(iconWrap);
      btn.appendChild(labelSpan);
      btn._iconWrap = iconWrap;
      btn._labelSpan = labelSpan;

      applyFocusStyle(btn);
      if (shortcutText) {
        attachTooltip(btn, () => typeof shortcutText === 'function' ? shortcutText() : shortcutText);
      }
      toolbarControls.push(btn);
      return btn;
    };

    const trackedButtons = [];
    const commandTriggers = {};

    const toggleOrRevertList = (cmd, ariaLabel) => {
      const selEl = getSelectionElement();
      const li = findAncestorTag(selEl, 'LI');
      const wasActive = doc.queryCommandState(cmd);
      doc.execCommand(cmd, false, null);

      if (wasActive && lastAutoListConversion && li && lastAutoListConversion.li === li) {
        doc.execCommand('insertText', false, lastAutoListConversion.prefix);
        lastAutoListConversion = null;
        announce(`${ariaLabel} undone`);
      } else {
        lastAutoListConversion = null;
        const state = doc.queryCommandState(cmd);
        announce(`${ariaLabel} ${state ? 'enabled' : 'disabled'}`);
      }
      sync();
      updateActiveStates();
    };

    [
      { key: 'bold', icon: ICONS.bold, label: 'Bold', aria: 'Bold', shortcut: `Bold (${modKey}+B)`, cmd: 'bold', style: 'font-weight:bold;' },
      { key: 'italic', icon: ICONS.italic, label: 'Italic', aria: 'Italic', shortcut: `Italic (${modKey}+I)`, cmd: 'italic', style: 'font-style:italic;' },
      { key: 'underline', icon: ICONS.underline, label: 'Underline', aria: 'Underline', shortcut: `Underline (${modKey}+U)`, cmd: 'underline', style: 'text-decoration:underline;' },
      { key: 'strike', icon: ICONS.strike, label: 'Strike', aria: 'Strikethrough', shortcut: `Strikethrough (${modKey}+Shift+S)`, cmd: 'strikeThrough', style: 'text-decoration:line-through;' },
      { key: 'bullets', icon: ICONS.ul, label: 'Bullets', aria: 'Bulleted list', shortcut: `Bulleted list (${modKey}+Shift+8 or "- ")`, cmd: 'insertUnorderedList', isList: true },
      { key: 'numbered', icon: ICONS.ol, label: 'Numbered', aria: 'Numbered list', shortcut: `Numbered list (${modKey}+Shift+7 or "1. ")`, cmd: 'insertOrderedList', isList: true }
    ].forEach(b => {
      const btn = createBtn(b.key, b.icon, b.label, b.aria, b.shortcut, b.style || '');
      const activate = () => {
        if (b.isList) {
          toggleOrRevertList(b.cmd, b.aria);
          return;
        }
        doc.execCommand(b.cmd, false, null);
        const state = doc.queryCommandState(b.cmd);
        announce(`${b.aria} ${state ? 'enabled' : 'disabled'}`);
        sync();
        updateActiveStates();
      };
      commandTriggers[b.cmd] = activate;
      btn.onmousedown = (e) => { e.preventDefault(); activate(); };
      btn.onclick = (e) => { if (e.detail === 0) { activate(); editor.focus(); } };
      toolbar.appendChild(btn);
      trackedButtons.push({
        btn,
        isActive: () => {
          try { return doc.queryCommandState(b.cmd); } catch (e) { return false; }
        }
      });
    });

    // Smart Link / Unlink
    let isCurrentlyInsideLink = false;
    const linkBtn = createBtn(
      'link',
      ICONS.link,
      'Link',
      'Insert hyperlink',
      () => isCurrentlyInsideLink ? `Remove hyperlink (${modKey}+K)` : `Insert hyperlink (${modKey}+K)`
    );
    const triggerLink = () => {
      saveEditorSelection();
      const selEl = getSelectionElement();
      const existingLink = findAncestorTag(selEl, 'A');
      if (existingLink) {
        const sel = getSelectionObj();
        if (sel && sel.isCollapsed) {
          const range = doc.createRange();
          range.selectNodeContents(existingLink);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        doc.execCommand('unlink', false, null);
        announce('Hyperlink removed');
        sync();
        updateActiveStates();
      } else {
        const selectedText = savedRange ? savedRange.toString().trim() : '';
        openUrlModal({
          modalTitle: 'Insert Hyperlink',
          textLabel: 'Display Text (descriptive label)',
          textPlaceholder: 'e.g., Password Reset Knowledge Article',
          initialText: selectedText,
          textRequired: false,
          urlLabel: 'Web Address (URL)',
          urlPlaceholder: 'instance.service-now.com/kb?id=...',
          confirmLabel: 'Insert Link',
          emptyUrlError: 'Please enter a valid web address after https://.',
          focusUrlFirst: Boolean(selectedText),
          onConfirm: (displayText, url) => {
            const finalLabel = displayText || url;
            const activeSel = getSelectionObj();
            if (activeSel && activeSel.rangeCount > 0) {
              const range = activeSel.getRangeAt(0);
              range.deleteContents();
              const anchor = doc.createElement('a');
              anchor.href = url;
              anchor.textContent = finalLabel;
              anchor.target = '_blank';
              anchor.rel = 'noopener noreferrer';
              range.insertNode(anchor);

              const afterRange = doc.createRange();
              afterRange.setStartAfter(anchor);
              afterRange.collapse(true);
              activeSel.removeAllRanges();
              activeSel.addRange(afterRange);
              savedRange = afterRange.cloneRange();
            } else {
              doc.execCommand('createLink', false, url);
            }
            announce('Hyperlink inserted');
            sync();
            updateActiveStates();
          }
        });
      }
    };
    commandTriggers.link = triggerLink;
    linkBtn.onmousedown = (e) => { e.preventDefault(); triggerLink(); };
    linkBtn.onclick = (e) => { if (e.detail === 0) { triggerLink(); } };
    toolbar.appendChild(linkBtn);

    // ADA Image URL Modal Button (supports gstatic/CDN links without file extensions)
    const imageBtn = createBtn('image', ICONS.image, 'Image', 'Insert image', `Insert image (${modKey}+Shift+I)`);
    const triggerImage = () => {
      saveEditorSelection();
      const selectedText = savedRange ? savedRange.toString().trim() : '';
      const requireAlt = SETTINGS.ada.enforceImageAlt;

      openUrlModal({
        modalTitle: 'Insert Image',
        textLabel: requireAlt ? 'Alt Text (required for ADA compliance)' : 'Alt Text (optional description)',
        textPlaceholder: 'e.g., Screenshot of network configuration settings',
        initialText: selectedText,
        textRequired: requireAlt,
        validateText: (val) => {
          if (requireAlt && !val) {
            return 'Alt text is required by your ADA settings. Please describe what the image shows.';
          }
          if (val && (/^https?:\/\//i.test(val) || /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(val))) {
            return 'Please enter a descriptive text label for screen readers rather than a URL or filename.';
          }
          return null;
        },
        urlLabel: 'Image URL',
        urlPlaceholder: 'encrypted-tbn0.gstatic.com/images?q=...',
        urlHelpText: 'Supports direct image links (.png, .jpg, .webp, .gif, .svg) and CDN/gstatic URLs without extensions.',
        validateUrl: (fullUrl) => {
          try {
            const parsed = new URL(fullUrl);
            if (!parsed.hostname || !parsed.hostname.includes('.')) {
              return 'Please enter a valid image web address after https://.';
            }
            return null;
          } catch (e) {
            return 'Please enter a valid image web address after https://.';
          }
        },
        confirmLabel: 'Insert Image',
        emptyUrlError: 'Please enter a valid image web address after https://.',
        focusUrlFirst: Boolean(selectedText),
        onConfirm: (altText, url) => {
          const img = doc.createElement('img');
          img.src = url;
          img.alt = altText || 'Embedded reference image';
          img.style.cssText = 'max-width: 100%; height: auto; margin: 6px 0; border-radius: 6px;';

          const activeSel = getSelectionObj();
          if (activeSel && activeSel.rangeCount > 0) {
            const range = activeSel.getRangeAt(0);
            range.deleteContents();
            range.insertNode(img);

            const afterRange = doc.createRange();
            afterRange.setStartAfter(img);
            afterRange.collapse(true);
            activeSel.removeAllRanges();
            activeSel.addRange(afterRange);
            savedRange = afterRange.cloneRange();
          } else {
            editor.appendChild(img);
          }
          announce('Image inserted');
          sync();
          updateActiveStates();
        }
      });
    };
    commandTriggers.image = triggerImage;
    imageBtn.onmousedown = (e) => { e.preventDefault(); triggerImage(); };
    imageBtn.onclick = (e) => { if (e.detail === 0) { triggerImage(); } };
    toolbar.appendChild(imageBtn);

    // Paired WCAG Color Toggles
    const createPairedColorToggle = (key, iconSvg, label, ariaLabel, shortcutText, paletteKeys) => {
      const btn = createBtn(key, iconSvg, label, ariaLabel, shortcutText);
      const isActiveFn = () => {
        const el = getSelectionElement();
        if (!el) return false;
        const aaRgb = normalizeColor(doc, paletteKeys.aaBg);
        const aaaRgb = normalizeColor(doc, paletteKeys.aaaBg);
        return hasActiveColor(el, 'backgroundColor', aaRgb) || hasActiveColor(el, 'backgroundColor', aaaRgb);
      };
      const toggleFn = () => {
        const pal = getPalette();
        if (isActiveFn()) {
          doc.execCommand('hiliteColor', false, 'transparent');
          doc.execCommand('foreColor', false, surfaceText);
          announce(`${ariaLabel} disabled`);
        } else {
          doc.execCommand('hiliteColor', false, pal[paletteKeys.bg]);
          doc.execCommand('foreColor', false, pal[paletteKeys.ink]);
          announce(`${ariaLabel} enabled`);
        }
        sync();
        updateActiveStates();
      };
      commandTriggers[key] = toggleFn;
      btn.onmousedown = (e) => { e.preventDefault(); toggleFn(); };
      btn.onclick = (e) => { if (e.detail === 0) { toggleFn(); editor.focus(); } };
      toolbar.appendChild(btn);
      trackedButtons.push({ btn, isActive: isActiveFn });
    };

    createPairedColorToggle('highlight', ICONS.highlight, 'Highlight', 'Yellow highlight', `Yellow highlight (${modKey}+Shift+H)`, { bg: 'highlightBg', ink: 'highlightInk', aaBg: '#fef08a', aaaBg: '#fef9c3' });
    createPairedColorToggle('red', ICONS.red, 'Red', 'Red emphasis text', `Red emphasis (${modKey}+Alt+R)`, { bg: 'redBg', ink: 'redInk', aaBg: '#fee2e2', aaaBg: '#fff1f2' });
    createPairedColorToggle('blue', ICONS.blue, 'Blue', 'Blue emphasis text', `Blue emphasis (${modKey}+Alt+B)`, { bg: 'blueBg', ink: 'blueInk', aaBg: '#dbeafe', aaaBg: '#eff6ff' });

    // Code Block Toggle
    const codeBtn = createBtn('code', ICONS.code, 'Code', 'Code block', `Code block (${modKey}+E)`);
    const isCodeActive = () => {
      const el = getSelectionElement();
      return Boolean(findAncestorTag(el, 'PRE') || findAncestorTag(el, 'CODE'));
    };
    const toggleCode = () => {
      const next = !isCodeActive();
      doc.execCommand('formatBlock', false, next ? 'PRE' : 'DIV');
      announce(`Code block ${next ? 'enabled' : 'disabled'}`);
      sync();
      updateActiveStates();
    };
    commandTriggers.code = toggleCode;
    codeBtn.onmousedown = (e) => { e.preventDefault(); toggleCode(); };
    codeBtn.onclick = (e) => { if (e.detail === 0) { toggleCode(); editor.focus(); } };
    toolbar.appendChild(codeBtn);
    trackedButtons.push({ btn: codeBtn, isActive: isCodeActive });

    // Clear Formatting
    const clearBtn = createBtn('clear', ICONS.clear, 'Clear', 'Clear all formatting', `Clear formatting (${modKey}+\\)`);
    const triggerClear = () => {
      doc.execCommand('removeFormat', false, null);
      resetFontSizeToDefault();
      if (isCodeActive()) {
        doc.execCommand('formatBlock', false, 'DIV');
      }
      announce('Formatting cleared');
      sync();
      updateActiveStates();
    };
    commandTriggers.clear = triggerClear;
    clearBtn.onmousedown = (e) => { e.preventDefault(); triggerClear(); };
    clearBtn.onclick = (e) => { if (e.detail === 0) { triggerClear(); editor.focus(); } };
    toolbar.appendChild(clearBtn);

    toolbar.appendChild(sizeSelect);
    toolbarControls.push(sizeSelect);

    // Apply live customization & ADA settings
    const applySettingsToInstance = () => {
      const targetMode = SETTINGS.editor.targetFields || 'both';
      const isComment = isCommentField();
      const fieldAllowed =
        targetMode === 'both' ||
        (targetMode === 'work_notes' && !isComment) ||
        (targetMode === 'comments' && isComment);

      const shouldShow = SETTINGS.enabled && fieldAllowed;
      wrap.style.display = shouldShow ? 'block' : 'none';
      textarea.style.display = shouldShow ? 'none' : '';

      wrap.style.borderRadius = `${SETTINGS.editor.borderRadius}px`;
      editor.style.fontSize = `${SETTINGS.editor.fontSize}px`;
      editor.style.lineHeight = String(SETTINGS.editor.lineHeight);
      editor.style.minHeight = `${SETTINGS.editor.minHeight}px`;
      updateBorderColor();

      const compact = SETTINGS.editor.toolbarDensity === 'compact';
      const iconStyle = SETTINGS.editor.iconStyle;

      toolbarControls.forEach(ctrl => {
        const key = ctrl.dataset.toolKey;
        const isVisible = SETTINGS.editor.visibleButtons[key] !== false;
        ctrl.style.display = isVisible ? 'inline-flex' : 'none';

        if (ctrl.tagName === 'BUTTON') {
          ctrl.style.height = compact ? '24px' : '28px';
          ctrl.style.padding = compact ? '2px 6px' : '4px 9px';
          ctrl.style.fontSize = compact ? '11.5px' : '12px';

          if (ctrl._iconWrap) {
            ctrl._iconWrap.style.display = iconStyle === 'text' ? 'none' : 'inline-flex';
          }
          if (ctrl._labelSpan) {
            ctrl._labelSpan.style.display = iconStyle === 'icons' ? 'none' : 'inline';
          }
        } else if (ctrl.tagName === 'SELECT') {
          ctrl.style.height = compact ? '24px' : '28px';
          ctrl.style.fontSize = compact ? '11.5px' : '12px';
        }
      });

      const visibleCtrls = toolbarControls.filter(c => c.style.display !== 'none');
      toolbarControls.forEach(c => { c.tabIndex = -1; });
      if (visibleCtrls.length > 0) visibleCtrls[0].tabIndex = 0;
    };

    // WAI-ARIA Roving Tabindex
    toolbarControls.forEach(ctrl => {
      ctrl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const visibleCtrls = toolbarControls.filter(c => c.style.display !== 'none');
          const curIdx = visibleCtrls.indexOf(ctrl);
          if (curIdx === -1) return;
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (curIdx + dir + visibleCtrls.length) % visibleCtrls.length;
          visibleCtrls[curIdx].tabIndex = -1;
          visibleCtrls[nextIdx].tabIndex = 0;
          visibleCtrls[nextIdx].focus();
        }
      });
    });

    const updateSizeIndicator = (isFocused) => {
      if (isInteractingWithSelect) return;
      if (!isFocused) {
        sizeSelect.value = '2';
        return;
      }
      const validSizes = ['3', '5', '6'];
      const selEl = getSelectionElement();
      const fontTag = findAncestorTag(selEl, 'FONT');
      const tagSize = fontTag ? fontTag.getAttribute('size') : '';
      if (validSizes.includes(tagSize)) {
        sizeSelect.value = tagSize;
        return;
      }
      try {
        const cmdSize = String(doc.queryCommandValue('fontSize'));
        sizeSelect.value = validSizes.includes(cmdSize) ? cmdSize : '2';
      } catch (e) {
        sizeSelect.value = '2';
      }
    };

    function updateActiveStates() {
      if (isInteractingWithSelect) return;
      const rootNode = editor.getRootNode();
      const activeEl = rootNode.activeElement || doc.activeElement;
      const isFocused = activeEl === editor || editor.contains(activeEl);

      trackedButtons.forEach(({ btn, isActive }) => {
        setButtonActive(btn, isFocused ? isActive() : false);
      });

      const selEl = isFocused ? getSelectionElement() : null;
      isCurrentlyInsideLink = Boolean(findAncestorTag(selEl, 'A'));
      if (isCurrentlyInsideLink) {
        linkBtn._iconWrap.innerHTML = ICONS.unlink;
        linkBtn._labelSpan.textContent = 'Unlink';
        linkBtn.setAttribute('aria-label', 'Remove hyperlink');
        setButtonActive(linkBtn, true);
      } else {
        linkBtn._iconWrap.innerHTML = ICONS.link;
        linkBtn._labelSpan.textContent = 'Link';
        linkBtn.setAttribute('aria-label', 'Insert hyperlink');
        setButtonActive(linkBtn, false);
      }

      updateSizeIndicator(isFocused);
    }

    const checkAutoList = () => {
      if (!SETTINGS.editor.autoListShortcuts) return;
      const sel = getSelectionObj();
      if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return;

      const range = sel.getRangeAt(0);
      const container = range.startContainer;
      if (container.nodeType !== Node.TEXT_NODE) return;

      if (findAncestorTag(container.parentElement, 'LI') || findAncestorTag(container.parentElement, 'PRE')) return;

      let prev = container.previousSibling;
      while (prev) {
        if (prev.nodeName !== 'BR' && prev.textContent.trim() !== '') return;
        prev = prev.previousSibling;
      }

      const textBefore = container.textContent.slice(0, range.startOffset);
      const normalized = textBefore.replace(/\u00A0/g, ' ');

      if (normalized === '- ') {
        const delRange = doc.createRange();
        delRange.setStart(container, 0);
        delRange.setEnd(container, range.startOffset);
        sel.removeAllRanges();
        sel.addRange(delRange);
        doc.execCommand('delete', false, null);
        doc.execCommand('insertUnorderedList', false, null);

        const newLi = findAncestorTag(getSelectionElement(), 'LI');
        lastAutoListConversion = newLi ? { li: newLi, cmd: 'insertUnorderedList', prefix: '- ' } : null;
        announce('Bulleted list started. Press Backspace to undo.');
        sync();
        updateActiveStates();
      } else {
        const numMatch = normalized.match(/^(\d+)\. $/);
        if (numMatch) {
          const startNum = parseInt(numMatch[1], 10);
          const delRange = doc.createRange();
          delRange.setStart(container, 0);
          delRange.setEnd(container, range.startOffset);
          sel.removeAllRanges();
          sel.addRange(delRange);
          doc.execCommand('delete', false, null);
          doc.execCommand('insertOrderedList', false, null);

          const selEl = getSelectionElement();
          const newLi = findAncestorTag(selEl, 'LI');
          const newOl = findAncestorTag(selEl, 'OL');
          if (newOl && startNum > 1 && newOl.children.length === 1) {
            newOl.setAttribute('start', String(startNum));
          }
          lastAutoListConversion = newLi ? { li: newLi, cmd: 'insertOrderedList', prefix: `${numMatch[1]}. ` } : null;
          announce('Numbered list started. Press Backspace to undo.');
          sync();
          updateActiveStates();
        }
      }
    };

    // Fixed Auto-Link Typed URLs (handles non-breaking spaces \u00A0 in contentEditable & strips trailing punctuation)
    const checkAutoLinkOnSpace = () => {
      if (!SETTINGS.editor.autoLinkUrls) return;
      const sel = getSelectionObj();
      if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return;

      const range = sel.getRangeAt(0);
      const container = range.startContainer;
      if (container.nodeType !== Node.TEXT_NODE) return;
      if (findAncestorTag(container.parentElement, 'A') || findAncestorTag(container.parentElement, 'PRE')) return;

      const rawBefore = container.textContent.slice(0, range.startOffset);
      const normalizedBefore = rawBefore.replace(/\u00A0/g, ' ');
      const match = normalizedBefore.match(/(?:^|\s)(https?:\/\/[^\s<>"']+) $/i);
      if (!match) return;

      // Strip common trailing punctuation like periods or commas
      const rawUrl = match[1];
      const cleanUrl = rawUrl.replace(/[.,;:!?)]+$/, '');
      if (!cleanUrl || cleanUrl.length <= 8) return;

      const trailingPunctLen = rawUrl.length - cleanUrl.length;
      const startPos = range.startOffset - 1 - trailingPunctLen - cleanUrl.length;
      if (startPos < 0) return;

      const linkRange = doc.createRange();
      linkRange.setStart(container, startPos);
      linkRange.setEnd(container, startPos + cleanUrl.length);

      const anchor = doc.createElement('a');
      anchor.href = cleanUrl;
      anchor.textContent = cleanUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';

      linkRange.deleteContents();
      linkRange.insertNode(anchor);

      // Restore caret right after the trailing space
      const afterNode = anchor.nextSibling;
      const newRange = doc.createRange();
      if (afterNode && afterNode.nodeType === Node.TEXT_NODE) {
        newRange.setStart(afterNode, Math.min(1 + trailingPunctLen, afterNode.length));
      } else {
        newRange.setStartAfter(anchor);
      }
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRange = newRange.cloneRange();

      announce('URL automatically linked');
    };

    editor.addEventListener('keydown', (e) => {
      e.stopPropagation();

      if (e.key === 'Backspace' && lastAutoListConversion) {
        const sel = getSelectionObj();
        const selEl = getSelectionElement();
        const li = findAncestorTag(selEl, 'LI');
        if (sel && sel.isCollapsed && li && li === lastAutoListConversion.li && li.textContent.trim() === '') {
          e.preventDefault();
          const { cmd, prefix } = lastAutoListConversion;
          lastAutoListConversion = null;
          doc.execCommand(cmd, false, null);
          doc.execCommand('insertText', false, prefix);
          announce('Auto-list undone');
          sync();
          updateActiveStates();
          return;
        }
      }

      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Meta') {
        if (e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          lastAutoListConversion = null;
        }
      }

      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod) return;

      const key = e.key.toLowerCase();
      if (!e.shiftKey && !e.altKey && key === 'b') { e.preventDefault(); commandTriggers.bold(); }
      else if (!e.shiftKey && !e.altKey && key === 'i') { e.preventDefault(); commandTriggers.italic(); }
      else if (e.shiftKey && !e.altKey && key === 'i') { e.preventDefault(); commandTriggers.image(); }
      else if (!e.shiftKey && !e.altKey && key === 'u') { e.preventDefault(); commandTriggers.underline(); }
      else if (e.shiftKey && !e.altKey && key === 's') { e.preventDefault(); commandTriggers.strikeThrough(); }
      else if (e.shiftKey && !e.altKey && (e.key === '*' || e.key === '8')) { e.preventDefault(); commandTriggers.insertUnorderedList(); }
      else if (e.shiftKey && !e.altKey && (e.key === '&' || e.key === '7')) { e.preventDefault(); commandTriggers.insertOrderedList(); }
      else if (!e.shiftKey && !e.altKey && key === 'k') { e.preventDefault(); commandTriggers.link(); }
      else if (e.shiftKey && !e.altKey && key === 'h') { e.preventDefault(); commandTriggers.highlight(); }
      else if (!e.shiftKey && e.altKey && key === 'r') { e.preventDefault(); commandTriggers.red(); }
      else if (!e.shiftKey && e.altKey && key === 'b') { e.preventDefault(); commandTriggers.blue(); }
      else if (!e.shiftKey && !e.altKey && key === 'e') { e.preventDefault(); commandTriggers.code(); }
      else if (!e.shiftKey && !e.altKey && e.key === '\\') { e.preventDefault(); commandTriggers.clear(); }
    });

    ['keypress', 'keyup'].forEach(evt => {
      editor.addEventListener(evt, (e) => e.stopPropagation());
    });

    ['keyup', 'mouseup'].forEach(evt => {
      editor.addEventListener(evt, () => {
        saveEditorSelection();
        updateActiveStates();
      });
    });
    ['focus', 'blur'].forEach(evt => {
      editor.addEventListener(evt, updateActiveStates);
    });
    doc.addEventListener('selectionchange', () => {
      saveEditorSelection();
      updateActiveStates();
    });

    const attrObserver = new MutationObserver(() => {
      applySettingsToInstance();
      if (!textarea.value && editor.innerHTML !== '') {
        editor.innerHTML = '';
        lastAutoListConversion = null;
        updateActiveStates();
      }
    });
    attrObserver.observe(textarea, { attributes: true, attributeFilter: ['value', 'aria-label', 'id', 'class'] });

    doc.addEventListener('click', (e) => {
      if (e.target && e.target.textContent && e.target.textContent.trim() === 'Post') {
        setTimeout(() => {
          if (!textarea.value) {
            editor.innerHTML = '';
            lastAutoListConversion = null;
            updateActiveStates();
          }
        }, 300);
      }
    });

    editor.addEventListener('input', (e) => {
      if (!e.inputType || e.inputType === 'insertText' || e.inputType === 'insertCompositionText') {
        checkAutoList();
        checkAutoLinkOnSpace();
      }
      sync();
    });

    wrap.appendChild(toolbar);
    wrap.appendChild(liveStatus);
    wrap.appendChild(editor);

    textarea.parentNode.insertBefore(wrap, textarea);
    applySettingsToInstance();

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && changes.settings) {
        SETTINGS = mergeSettings(DEFAULT_SETTINGS, changes.settings.newValue || {});
        applySettingsToInstance();
      }
    });
  }

  function scanAndAttach() {
    findAllJournalFields(document).forEach(enhanceTextarea);
  }

  chrome.storage.sync.get(['settings'], (stored) => {
    SETTINGS = mergeSettings(DEFAULT_SETTINGS, (stored && stored.settings) || {});
    const observer = new MutationObserver(scanAndAttach);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    scanAndAttach();
  });
})();