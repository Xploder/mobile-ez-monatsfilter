(() => {
  "use strict";

  const hidden = "data-ezm-ausgeblendet";
  const storageKey = "mobile-ez-monatsfilter.v1";
  const months = ["Beliebig", "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const panel = document.createElement("div");
  panel.setAttribute("data-ezm-filter", "");
  const shadow = panel.attachShadow({ mode: "open" });
  shadow.innerHTML = '<style>:host{display:block;min-width:0;margin:6px 0 12px;color:inherit;font:inherit}' +
    'label{display:block;font:inherit;font-weight:600;margin-bottom:4px}' +
    'select{box-sizing:border-box;width:100%;padding:5px 8px;border:1px solid currentColor;' +
    'border-radius:4px;font:inherit;background:transparent;color:inherit;cursor:pointer}' +
    'select:disabled{opacity:.6;cursor:default}option{color:CanvasText;background:Canvas}' +
    'p{margin:5px 0 0;font:inherit;font-size:.88em;line-height:1.35}p:empty{display:none}</style>' +
    '<label for="monat">Ab Monat</label><select id="monat" aria-describedby="stand"></select>' +
    '<p role="status" id="stand"></p>';
  const select = shadow.querySelector("select");
  const status = shadow.querySelector("p");
  months.forEach((name, month) => select.add(new Option(name, String(month))));

  function readChoice() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved && Number.isInteger(saved.month) && saved.month >= 1 && saved.month <= 12) return saved;
    } catch { /* The choice still works in memory when storage is unavailable. */ }
    return null;
  }
  let choice = readChoice();
  function saveChoice(value) {
    choice = value;
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
      else sessionStorage.removeItem(storageKey);
    } catch { /* Navigation within this document can still use the in-memory choice. */ }
  }

  function startYear() {
    const from = (new URL(location.href).searchParams.get("fr") || "").split(":")[0];
    const match = /^(?:(?:0?[1-9]|1[0-2])-)?((?:18|19|20)\d{2})$/.exec(from);
    return match ? Number(match[1]) : null;
  }

  // Find the visible filter by its label and controls, independent of CSS module names.
  let mountedLabel;
  function mountPanel() {
    if (panel.isConnected && mountedLabel?.isConnected && mountedLabel.getClientRects().length &&
        mountedLabel.textContent.trim() === "Erstzulassung" && panel.getClientRects().length) return true;
    const labels = document.querySelectorAll("label,legend,span,div,strong,b,p,h2,h3,h4,dt");
    for (const label of labels) {
      if (label.textContent.trim() !== "Erstzulassung" ||
          !Array.from(label.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim()) ||
          !label.getClientRects().length || label.closest('[role="dialog"],dialog')) continue;
      for (let group = label.parentElement; group && group !== document.body; group = group.parentElement) {
        const groupText = group.textContent;
        if (groupText.length > 2000) break;
        if (group.querySelector('select,input,[role="combobox"],[aria-haspopup="listbox"]') ||
            (group.querySelector('button,[role="button"],[aria-haspopup]') && /(?:von|bis|\d{4})/i.test(groupText))) {
          // In flat sidebar markup several fields can share one parent.
          const next = Array.from(group.querySelectorAll("label,legend,span,div,strong,b,p,h2,h3,h4,dt"))
            .find(el => !el.childElementCount && el.textContent.trim() === "Kilometerstand" &&
              (label.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
          if (next) {
            let branch = next;
            while (branch.parentElement !== group && !branch.parentElement.contains(label)) {
              branch = branch.parentElement;
            }
            if (panel.nextElementSibling !== branch) branch.before(panel);
          } else if (group.tagName !== "LABEL" && !group.closest("button,select,[role=combobox]")) {
            if (panel.parentElement !== group) group.append(panel);
          } else continue;
          mountedLabel = label;
          return true;
        }
      }
    }
    return false;
  }

  const linkSelector = 'a[href*="/fahrzeuge/details.html"],a[href*="/auto-inserat/"]';
  const cardSelector = 'article,li,[role="listitem"],[data-testid="result-listing"],' +
    '[data-testid="listing-card"],[data-testid="vehicle-card"]';
  function listingId(link) {
    let url;
    try { url = new URL(link.href); } catch { return null; }
    if (!/(^|\.)mobile\.de$/.test(url.hostname)) return null;
    if (url.pathname === "/fahrzeuge/details.html") return url.searchParams.get("id");
    return /^\/auto-inserat\/.*\/(\d+)\.html\/?$/.exec(url.pathname)?.[1] || null;
  }
  function listingCards() {
    const ids = new Map();
    const links = Array.from(document.querySelectorAll(linkSelector));
    // Keep a count of distinct listings per ancestor. Never hide a multi-listing wrapper.
    for (const link of links) {
      const id = listingId(link);
      if (!id) continue;
      for (let node = link; node && node !== document.body; node = node.parentElement) {
        if (ids.get(node) === id || ids.get(node) === false) break;
        ids.set(node, ids.has(node) ? false : id);
      }
    }
    const cards = new Set();
    for (const link of links) {
      const id = listingId(link);
      if (!id) continue;
      let candidate;
      let titleLink;
      for (let node = link; node && ids.get(node) === id; node = node.parentElement) {
        if (node.matches("main,nav,aside,form") ||
            node.contains(panel) || node.querySelector('nav,[aria-label*="agination"],h1')) break;
        if (node.matches(cardSelector) || /^result-listing-\d+$/.test(node.dataset.testid || "")) {
          candidate = node;
          break;
        }
        // Prefer the smallest wrapper containing both the vehicle link and its facts.
        if (node === link && node.querySelector("h2,h3,[role=heading]")) titleLink = node;
        if (!candidate && /(?:EZ|Erstzulassung)\s*[:.]?\s*\d/.test(node.textContent)) candidate = node;
        if (node.parentElement && ids.get(node.parentElement) === false &&
            (candidate || node.querySelector("h2,h3,[role=heading]"))) candidate = node;
      }
      if (candidate || titleLink) cards.add(candidate || titleLink);
    }
    return cards;
  }

  function readDates(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (!text.parentElement.closest('h1,h2,h3,h4,[role=heading],script,style,button')) parts.push(text.data);
    }
    const dates = new Set();
    for (const match of parts.join(" ").matchAll(/\b(?:EZ|Erstzulassung)\s*[:.]?\s*(0?[1-9]|1[0-2])\s*\/\s*((?:18|19|20)\d{2})\b/gi)) {
      dates.add(Number(match[2]) * 100 + Number(match[1]));
    }
    return dates;
  }
  function registration(card) {
    const facts = card.querySelector('[data-testid="listing-details-attributes"],[data-testid="vehicle-attributes"]');
    let dates = facts && readDates(facts);
    if (!dates?.size) dates = readDates(card);
    return dates.size === 1 ? dates.values().next().value : null;
  }

  function refresh() {
    const onSearch = location.pathname === "/fahrzeuge/search.html";
    const year = startYear();
    if (onSearch && choice && choice.year !== year) saveChoice(null);
    const mounted = onSearch && mountPanel();
    if (!mounted) panel.remove();
    const month = mounted && year && choice ? choice.month : 0;
    select.disabled = !year;
    select.value = String(month);
    const previous = new Set(document.querySelectorAll("[" + hidden + "]"));
    let message = year ? "" : "Bitte zuerst das Von-Jahr wählen.";
    if (month) {
      const cards = listingCards();
      let visible = 0, unknown = 0;
      for (const card of cards) {
        const date = registration(card);
        const keep = date !== null && date >= year * 100 + month;
        if (date === null) unknown++;
        if (keep) visible++;
        card.toggleAttribute(hidden, !keep);
        previous.delete(card);
      }
      message = cards.size ? visible + " von " + cards.size + " erkannten Inseraten auf dieser Seite sichtbar." :
        "Auf dieser Seite wurden keine Inseratskarten erkannt.";
      if (unknown) message += " Ohne eindeutige EZ ausgeblendet: " + unknown + ".";
    }
    for (const card of previous) card.removeAttribute(hidden);
    if (message !== status.textContent) status.textContent = message;
  }

  let timer;
  function schedule() {
    if (timer !== undefined) return;
    timer = setTimeout(() => { timer = undefined; refresh(); }, 80);
  }
  select.addEventListener("change", () => {
    const month = Number(select.value);
    const year = startYear();
    saveChoice(month && year ? { year, month } : null);
    refresh();
  });
  new MutationObserver(schedule).observe(document.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["href"]
  });
  window.addEventListener("pageshow", schedule);
  window.addEventListener("popstate", schedule);
  window.addEventListener("resize", schedule);
  window.navigation?.addEventListener("currententrychange", schedule);
  refresh();
})();
