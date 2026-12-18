// ==UserScript==
// @name         ChatGPT Work Guard
// @namespace    local.chatgpt.workguard
// @version      1.0.0
// @description  Hide and block explicit Work-mode UI, with a reversible local toggle.
// @match        https://chatgpt.com/*
// @match        https://chat.openai.com/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @downloadURL  https://raw.githubusercontent.com/buttocks/cleanbird-for-x/chatgpt-work-guard/extras/ChatGPT-Work-Guard.user.js
// @updateURL    https://raw.githubusercontent.com/buttocks/cleanbird-for-x/chatgpt-work-guard/extras/ChatGPT-Work-Guard.user.js
// @noframes
// ==/UserScript==

(() => {
  'use strict';
  const KEY = 'workGuardBlocked';
  const MARK = 'data-local-work-guard-hidden';
  const CONTROL = 'a[href],button,[role="button"],[role="menuitem"],[role="menuitemradio"],[role="option"],[role="tab"]';
  const MESSAGE = '[data-message-author-role],[data-testid^="conversation-turn"],pre,code,[contenteditable="true"]';
  const LABELS = new Set([
    'work', 'work mode', 'chatgpt work', 'switch to work',
    'switch to work mode', 'open work mode', 'start work mode',
    'enter work mode', 'try work mode', 'enable work mode'
  ]);
  const normalize = value => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const readSetting = () => {
    try { return GM_getValue(KEY, true) !== false; }
    catch { return true; }
  };
  let blocked = readSetting();
  let host, toggle, style, observer, queued = false;
  let lastURL = '';

  function explicitWorkURL(value) {
    try {
      const url = new URL(value, location.href);
      return url.origin === location.origin &&
        (/^\/work(?:\/|$)/i.test(url.pathname) ||
         normalize(url.searchParams.get('mode')) === 'work' ||
         normalize(url.searchParams.get('tab')) === 'work');
    } catch { return false; }
  }

  function explicitWorkControl(el) {
    if (!(el instanceof Element) || el.closest(MESSAGE)) return false;
    if (el.tagName === 'A' && explicitWorkURL(el.getAttribute('href'))) return true;
    const text = el.innerText || el.textContent || '';
    return [el.getAttribute('aria-label'), el.getAttribute('title'), text]
      .some(value => LABELS.has(normalize(value)));
  }

  function checkURL() {
    lastURL = location.href;
    if (!blocked || !explicitWorkURL(lastURL)) return;
    const url = new URL(lastURL);
    if (/^\/work(?:\/|$)/i.test(url.pathname)) {
      url.pathname = '/';
      url.hash = '';
    }
    for (const key of ['mode', 'tab']) {
      if (normalize(url.searchParams.get(key)) === 'work') url.searchParams.delete(key);
    }
    if (url.href !== lastURL) location.replace(url.href);
  }

  function ensureStyle() {
    if (style?.isConnected || !document.documentElement) return;
    style = document.createElement('style');
    style.textContent = '[' + MARK + '] { display: none !important; }';
    document.documentElement.append(style);
  }

  function refresh() {
    queued = false;
    if (!document.documentElement) return;
    ensureStyle();
    for (const el of document.querySelectorAll('[' + MARK + ']')) {
      if (!blocked || !explicitWorkControl(el)) el.removeAttribute(MARK);
    }
    if (blocked) {
      for (const el of document.querySelectorAll(CONTROL)) {
        if (explicitWorkControl(el) && !el.hasAttribute(MARK)) el.setAttribute(MARK, '');
      }
    }
    ensureToggle();
    if (location.href !== lastURL) checkURL();
  }

  function queueRefresh() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(refresh);
    }
  }

  function updateToggle() {
    if (!toggle) return;
    const label = blocked ? 'Work blocked' : 'Work allowed';
    toggle.textContent = label;
    toggle.setAttribute('aria-label', label + ' — click to toggle');
    toggle.setAttribute('aria-pressed', String(blocked));
    toggle.title = 'ChatGPT Work Guard: click to ' + (blocked ? 'allow' : 'block') + ' Work mode';
    toggle.dataset.blocked = String(blocked);
  }

  function setBlocked(value, persist = true) {
    blocked = Boolean(value);
    if (persist) {
      try { GM_setValue(KEY, blocked); } catch { /* session-only fallback */ }
    }
    updateToggle();
    refresh();
    checkURL();
  }

  function ensureToggle() {
    if (host?.isConnected || !document.body) return;
    host = document.createElement('div');
    host.id = 'local-chatgpt-work-guard';
    host.style.cssText = 'position:fixed;bottom:10px;right:10px;z-index:2147483647;pointer-events:none;display:block;';
    const shadow = host.attachShadow({ mode: 'open' });
    const sheet = document.createElement('style');
    sheet.textContent = `
      button {
        all: initial; box-sizing:border-box; pointer-events:auto;
        display:flex; align-items:center; gap:7px; padding:7px 10px;
        border:1px solid #7778; border-radius:20px; background:#252525;
        color:#f7f7f7; cursor:pointer; font: 600 12px/1.2 system-ui,sans-serif;
        box-shadow:0 2px 8px #0003; user-select:none;
      }
      button::before { content:''; width:8px; height:8px; border-radius:50%; background:#53ca86; }
      button[data-blocked="true"]::before { background:#ff7777; }
      button:hover { filter:brightness(1.15); }
      button:focus-visible { outline:2px solid #71a8ff; outline-offset:2px; }
    `;
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      setBlocked(!blocked);
    });
    shadow.append(sheet, toggle);
    document.body.append(host);
    updateToggle();
  }

  function blockActivation(event) {
    if (!blocked) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    for (const node of event.composedPath()) {
      if (node === host) return;
      if (node instanceof Element && node.matches(CONTROL) && explicitWorkControl(node)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
    }
  }

  for (const type of ['click', 'auxclick', 'keydown']) {
    window.addEventListener(type, blockActivation, true);
  }
  window.addEventListener('popstate', checkURL);
  window.addEventListener('pageshow', () => { checkURL(); queueRefresh(); });
  try { GM_registerMenuCommand('Toggle Work mode blocking', () => setBlocked(!blocked)); } catch {}
  try { GM_addValueChangeListener(KEY, (_key, _old, value, remote) => {
    if (remote) setBlocked(value !== false, false);
  }); } catch {}

  function start() {
    if (!document.documentElement) {
      setTimeout(start, 20);
      return;
    }
    checkURL();
    observer = new MutationObserver(queueRefresh);
    observer.observe(document.documentElement, {
      subtree:true, childList:true, characterData:true, attributes:true,
      attributeFilter:['aria-label','title','href','role']
    });
    queueRefresh();
    // SPA history changes don't always emit popstate. Only compare the URL.
    setInterval(() => { if (location.href !== lastURL) checkURL(); }, 1000);
  }
  start();
})();
