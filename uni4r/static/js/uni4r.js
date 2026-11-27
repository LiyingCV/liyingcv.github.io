/* Small, dependency-free interactions for the static GitHub Pages site. */
'use strict';

const tabs = Array.from(document.querySelectorAll('[data-panel]'));
const panels = Array.from(document.querySelectorAll('[data-result-panel]'));
const tabList = document.querySelector('.results-tabs');

function selectResult(selected, focus = false) {
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panels.forEach(panel => {
    panel.hidden = panel.dataset.resultPanel !== selected.dataset.panel;
  });
  if (focus) selected.focus();
}

if (tabList && tabs.length) {
  tabList.setAttribute('role', 'tablist');
  panels.forEach(panel => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${panel.dataset.resultPanel}`);
  });
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `panel-${tab.dataset.panel}`);
    tab.addEventListener('click', () => selectResult(tab));
    tab.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectResult(tabs[next], true);
    });
  });
  selectResult(tabs[0]);
}

const copyButton = document.getElementById('copy-bibtex');
const copyStatus = document.getElementById('copy-status');
let copyReset;
if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const code = document.getElementById('bibtex');
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      copyButton.textContent = 'Copied!';
      copyStatus.textContent = 'BibTeX copied to clipboard.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'BibTeX selected. Press Ctrl+C or ⌘C to copy.';
    }
    clearTimeout(copyReset);
    copyReset = setTimeout(() => { copyButton.textContent = 'Copy BibTeX'; }, 2500);
  });
}
