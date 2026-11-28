# Privacy Policy for ServiceNow Formatter

**Effective Date:** November 28, 2026  
**Developer:** Kyro25  
**Repository:** https://github.com/Kyro25/servicenow-formatter

## Overview

**ServiceNow Formatter** is an open-source browser extension designed with privacy by default. We do **not** collect, transmit, store, sell, or share any personal data, browsing history, or ServiceNow record content.

---

## 1. Data Collection & Transmission

* **Zero Data Collection:** ServiceNow Formatter does not collect personally identifiable information (PII), analytics, telemetry, crash reports, or usage tracking.
* **Zero External Network Requests:** All extension code runs locally inside your browser. The extension never sends your notes, URLs, or settings to any external server or third-party service.
* **Local Note Processing:** All rich-text formatting, paste sanitization, and `[code]` tag conversion occur strictly in-memory within your active ServiceNow browser tab.

---

## 2. Local Storage (`chrome.storage.sync`)

ServiceNow Formatter uses the browser's built-in `chrome.storage.sync` API solely to save your extension preferences (such as configured ServiceNow instance domains, WCAG contrast settings, toolbar layout, and accent colors) so they persist across sessions and sync across your signed-in browser profile. This configuration data remains under your control within your browser ecosystem and is never accessible to the developer.

---

## 3. Permissions Justification

ServiceNow Formatter requests only the minimum permissions required to function:

* **`storage`:** Saves your toolbar customization, accessibility presets, and configured ServiceNow domain list locally.
* **`scripting`:** Dynamically registers and injects the formatting toolbar into the specific ServiceNow domains you authorize.
* **Host Permissions (`*://*.service-now.com/*`) & Optional Host Permissions (`https://*/*`, `http://*/*`):** Allows the toolbar to render on standard ServiceNow instances and any custom ServiceNow vanity domains you explicitly add and approve in the extension popup.

---

## 4. Chrome Web Store Limited Use Compliance

ServiceNow Formatter adheres strictly to the Chrome Web Store User Data Privacy Policy, including the **Limited Use** requirements:
* Any locally stored configuration data is used exclusively to provide and improve the extension's single user-facing purpose (formatting ServiceNow journal fields).
* No user data is transferred to third parties, used for advertising, or used to determine creditworthiness.

---

## 5. Changes to This Policy

If the extension's data-handling practices ever change in a future release, this Privacy Policy will be updated prior to releasing the update, and users will be notified in accordance with Chrome Web Store disclosure policies.

---

## 6. Contact

For questions, bug reports, or privacy inquiries, please open an issue on the [GitHub repository](https://github.com/Kyro25/servicenow-formatter/issues) or contact the developer via the support email listed on the Chrome Web Store page.
