// Demo-page plumbing only. Nothing here is needed to use the player.
//
// Each example keeps its source in elements marked [data-example]:
//   <script type="text/html" data-example>  markup: rendered live AND shown as code
//   <style data-example>                     CSS: applied AND shown as code
//   <script type="module" data-example>      JS: runs AND is shown as code
// so what you see under a player is exactly what produced it.

const LANGS = { html: 'HTML', css: 'CSS', js: 'JavaScript' };

/** Strips the common leading indentation and surrounding blank lines. */
function dedent(text) {
  const lines = text.replace(/\t/g, '  ').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}

function langOf(el) {
  if (el.tagName === 'STYLE') return 'css';
  if (el.type === 'text/html') return 'html';
  return 'js';
}

function codeBlock(code, lang) {
  const figure = document.createElement('figure');
  figure.className = 'code-block';
  const caption = document.createElement('figcaption');
  caption.textContent = LANGS[lang];
  const pre = document.createElement('pre');
  pre.className = 'code';
  pre.dataset.copy = '';
  pre.dataset.lang = lang;
  const codeEl = document.createElement('code');
  codeEl.textContent = code; // textContent: shown as text, never parsed as HTML
  pre.append(codeEl);
  figure.append(caption, pre);
  return figure;
}

// 1. Render every example and show its source.
for (const example of document.querySelectorAll('.example')) {
  const sources = [...example.querySelectorAll('[data-example]')];
  if (!sources.length) continue;

  const details = document.createElement('details');
  details.className = 'example-code';
  details.open = true;
  const summary = document.createElement('summary');
  summary.textContent = 'Code';
  details.append(summary);

  let live = null;
  for (const source of sources) {
    const lang = langOf(source);
    const code = dedent(source.textContent);
    if (lang === 'html') {
      live ??= Object.assign(document.createElement('div'), { className: 'example-live' });
      live.insertAdjacentHTML('beforeend', code);
    }
    details.append(codeBlock(code, lang));
  }

  if (live) example.append(live);
  example.append(details);
}

// 2. Copy buttons on every code block.
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
}

for (const pre of document.querySelectorAll('pre[data-copy]')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  button.textContent = 'Copy';
  button.addEventListener('click', async () => {
    await copy(pre.querySelector('code').textContent);
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = 'Copy'; }, 1500);
  });
  // The button sits on a wrapper, outside the scrolling <pre>, so long lines scroll under it.
  const wrap = Object.assign(document.createElement('div'), { className: 'code-wrap' });
  pre.replaceWith(wrap);
  wrap.append(pre, button);
}

// 3. Install tabs (WAI-ARIA tabs pattern: click, arrow keys, Home/End).
for (const tabs of document.querySelectorAll('[data-tabs]')) {
  const list = tabs.querySelector('[role="tablist"]');
  const buttons = [...list.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = false) => {
    for (const b of buttons) {
      const on = b === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) tab.focus();
  };
  list.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener('keydown', (e) => {
    const i = buttons.indexOf(document.activeElement);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(buttons[(next + buttons.length) % buttons.length], true);
  });
}

// 4. Theme picker for the theming example.
const stage = document.querySelector('.theme-stage');
document.querySelector('.theme-picker')?.addEventListener('click', (e) => {
  const button = e.target.closest('[data-theme-set]');
  if (!button || !stage) return;
  stage.dataset.theme = button.dataset.themeSet;
  for (const b of e.currentTarget.querySelectorAll('[data-theme-set]')) {
    b.setAttribute('aria-pressed', String(b === button));
  }
});

// 5. Clear the event log.
document.querySelector('[data-clear-log]')?.addEventListener('click', () => {
  document.querySelector('#event-log').replaceChildren();
});
