/**
 * <custom-audio-player>: a dependency-free audio player web component.
 *
 * @license MIT (c) 2026 Arkadii Vodolazskyi
 * @see https://github.com/avcat/custom-audio-player
 *
 * Notes for contributors (the full write-up is in docs/architecture.md):
 * - Use the extension [es6-string-html](https://marketplace.visualstudio.com/items?itemName=Tobermory.es6-string-html) for syntax highlighting in string literals.
 * - Style internally with `[part~="…"]` attribute selectors (these nest, unlike `::part()`, which only works from outside the shadow boundary). Icons carry two tokens (e.g. `part="icon icon-play"`) so `~=` is required there.
 * - Make use of [::part](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::part) from outside the component for styling.
 * - This file is shipped as-is and must stay plain browser JavaScript: no TypeScript, no bundler-only imports.
 */
class CustomAudioPlayer extends HTMLElement {
  /**
   * Single source for the icon shapes. Not rendered into the DOM — parsed once
   * in #iconStyles to build mask-image rules in the shared stylesheet, so each
   * instance carries only empty <span> icons rather than a copy of the sprite.
   */
  static #iconsHtml = /*html*/`
    <svg class="icons" xmlns="http://www.w3.org/2000/svg" style="display: none;">
      <symbol id="play" viewBox="0 0 18 20">
        <path d="M2.65703 0.256131C1.49076 -0.450699 0 0.388981 0 1.75272V18.202C0 19.5657 1.49076 20.4054 2.65703 19.6986L16.2276 11.4739C17.3516 10.7928 17.3516 9.16189 16.2276 8.48079L2.65703 0.256131Z" />
      </symbol>

      <symbol id="pause" viewBox="0 0 16 18">
        <path d="M0.75 0C0.33579 0 0 0.33579 0 0.75V17.25C0 17.6642 0.33579 18 0.75 18H5.25C5.66421 18 6 17.6642 6 17.25V0.75C6 0.33579 5.66421 0 5.25 0H0.75Z" />
        <path d="M10.75 0C10.3358 0 10 0.33579 10 0.75V17.25C10 17.6642 10.3358 18 10.75 18H15.25C15.6642 18 16 17.6642 16 17.25V0.75C16 0.33579 15.6642 0 15.25 0H10.75Z" />
      </symbol>

      <symbol id="speaker" viewBox="0 0 24 24">
        <path d="M21.5 11.9994C21.5 9.3759 20.4377 7.00158 18.7178 5.28163C18.4249 4.98873 18.4249 4.51396 18.7178 4.22108C19.0107 3.9285 19.4855 3.92834 19.7783 4.22108C21.7681 6.21083 23 8.96209 23 11.9994C23 15.0367 21.7681 17.7879 19.7783 19.7777C19.4855 20.0706 19.0107 20.0704 18.7178 19.7777C18.4249 19.4848 18.4249 19.0101 18.7178 18.7172C20.4377 16.9972 21.5 14.6229 21.5 11.9994ZM16.75 12.0004C16.75 10.6885 16.2188 9.5014 15.3584 8.641C15.0659 8.34809 15.0657 7.87322 15.3584 7.58046C15.6512 7.28769 16.126 7.28795 16.4189 7.58046C17.5491 8.71066 18.25 10.2747 18.25 12.0004C18.2499 13.726 17.5491 15.2892 16.4189 16.4193C16.126 16.7121 15.6513 16.7122 15.3584 16.4193C15.0659 16.1264 15.0657 15.6516 15.3584 15.3588C16.2187 14.4984 16.7499 13.3122 16.75 12.0004ZM13 19.7738C12.9999 20.7925 11.8464 21.3836 11.0195 20.7885L6.08496 17.2357C5.87229 17.0826 5.6167 16.9994 5.35449 16.9994H3.75C2.23122 16.9994 1 15.7682 1 14.2494V9.7494C1.00019 8.23078 2.23133 6.9994 3.75 6.9994H5.35449C5.61656 6.9994 5.87225 6.91715 6.08496 6.76405L11.0195 3.21132L11.1777 3.11366C11.9858 2.6915 13 3.27054 13 4.22596V19.7738ZM2.5 14.2494C2.5 14.9398 3.05964 15.4994 3.75 15.4994H5.35449C5.93113 15.4994 6.49382 15.6809 6.96191 16.018L11.5 19.2846V4.71424L6.96191 7.98182C6.49391 8.31877 5.93118 8.4994 5.35449 8.4994H3.75C3.05976 8.4994 2.50019 9.05921 2.5 9.7494V14.2494Z" />
      </symbol>

      <symbol id="muted" viewBox="0 0 24 24">
        <path d="M20.9697 9.46937C21.2626 9.17671 21.7374 9.17671 22.0303 9.46937C22.3231 9.76221 22.323 10.237 22.0303 10.5299L20.4385 12.1207L22.0303 13.7125C22.3231 14.0054 22.3231 14.4802 22.0303 14.7731C21.7374 15.0658 21.2626 15.0658 20.9697 14.7731L19.3789 13.1823L17.7881 14.7731C17.4953 15.0659 17.0205 15.0657 16.7275 14.7731C16.4346 14.4802 16.4346 14.0054 16.7275 13.7125L18.3184 12.1207L16.7275 10.5299C16.4346 10.237 16.4346 9.76226 16.7275 9.46937C17.0205 9.17686 17.4953 9.17661 17.7881 9.46937L19.3789 11.0602L20.9697 9.46937ZM13 19.7741C12.9999 20.7927 11.8464 21.3839 11.0195 20.7887L6.08496 17.236C5.87229 17.0828 5.6167 16.9996 5.35449 16.9996H3.75C2.23122 16.9996 1 15.7685 1 14.2496V9.74965C1.00019 8.23102 2.23133 6.99965 3.75 6.99965H5.35449C5.61656 6.99965 5.87225 6.91739 6.08496 6.76429L11.0195 3.21156L11.1777 3.1139C11.9858 2.69174 13 3.27079 13 4.22621V19.7741ZM2.5 14.2496C2.5 14.94 3.05964 15.4996 3.75 15.4996H5.35449C5.93113 15.4996 6.49382 15.6811 6.96191 16.0182L11.5 19.2848V4.71449L6.96191 7.98207C6.49391 8.31901 5.93118 8.49965 5.35449 8.49965H3.75C3.05976 8.49965 2.50019 9.05945 2.5 9.74965V14.2496Z" />
      </symbol>

      <symbol id="download" viewBox="0 0 18 18">
        <path d="M0 16.25V11.75C0 11.3358 0.335786 11 0.75 11C1.16421 11 1.5 11.3358 1.5 11.75V16.25C1.5 16.3881 1.61192 16.5 1.75 16.5H16.25C16.3881 16.5 16.5 16.3881 16.5 16.25V11.75C16.5 11.3358 16.8358 11 17.25 11C17.6642 11 18 11.3358 18 11.75V16.25C18 17.2165 17.2165 18 16.25 18H1.75C0.783516 18 0 17.2165 0 16.25ZM8.25 0.75C8.25 0.335786 8.58579 0 9 0C9.41421 0 9.75 0.335786 9.75 0.75V10.1895L11.9697 7.96973C12.2626 7.67683 12.7374 7.67683 13.0303 7.96973C13.3232 8.26262 13.3232 8.73738 13.0303 9.03027L9.53027 12.5303C9.23738 12.8232 8.76262 12.8232 8.46973 12.5303L4.96973 9.03027L4.91797 8.97363C4.67766 8.67905 4.69512 8.24433 4.96973 7.96973C5.24433 7.69512 5.67905 7.67766 5.97363 7.91797L6.03027 7.96973L8.25 10.1895V0.75Z" />
      </symbol>

      <symbol id="document" viewBox="0 0 16 20">
        <path d="M4.75 10.5C4.33579 10.5 4 10.8358 4 11.25C4 11.6642 4.33579 12 4.75 12V10.5ZM8.25 12C8.6642 12 9 11.6642 9 11.25C9 10.8358 8.6642 10.5 8.25 10.5V12ZM4.75 14.5C4.33579 14.5 4 14.8358 4 15.25C4 15.6642 4.33579 16 4.75 16V14.5ZM11.25 16C11.6642 16 12 15.6642 12 15.25C12 14.8358 11.6642 14.5 11.25 14.5V16ZM2.75 1.5H7.9216V0H2.75V1.5ZM14.5 8.0784V17.25H16V8.0784H14.5ZM8.8055 1.86612L14.1339 7.19454L15.1945 6.13388L9.8661 0.80546L8.8055 1.86612ZM1.5 17.25V2.75H0V17.25H1.5ZM13.25 18.5H2.75V20H13.25V18.5ZM0 17.25C0 18.7688 1.23122 20 2.75 20V18.5C2.05964 18.5 1.5 17.9404 1.5 17.25H0ZM16 8.0784C16 7.34908 15.7103 6.64961 15.1945 6.13388L14.1339 7.19454C14.3683 7.42896 14.5 7.74691 14.5 8.0784H16ZM7.9216 1.5C8.2531 1.5 8.571 1.6317 8.8055 1.86612L9.8661 0.80546C9.3504 0.28973 8.6509 0 7.9216 0V1.5ZM14.5 17.25C14.5 17.9404 13.9404 18.5 13.25 18.5V20C14.7688 20 16 18.7688 16 17.25H14.5ZM2.75 0C1.23122 0 0 1.23122 0 2.75H1.5C1.5 2.05964 2.05964 1.5 2.75 1.5V0ZM8 1.25V5.25H9.5V1.25H8ZM10.75 8H14.75V6.5H10.75V8ZM8 5.25C8 6.76878 9.2312 8 10.75 8V6.5C10.0596 6.5 9.5 5.94036 9.5 5.25H8ZM4.75 12H8.25V10.5H4.75V12ZM4.75 16H11.25V14.5H4.75V16Z" />
      </symbol>

      <symbol id="chevron-down" viewBox="0 0 10 6" stroke="none">
        <path d="M8.21967 0.21967C8.51256 -0.0732232 8.98732 -0.0732233 9.28022 0.21967C9.57311 0.512563 9.57311 0.987324 9.28022 1.28022L5.63373 4.9267C5.14556 5.41478 4.35433 5.41478 3.86615 4.9267L0.21967 1.28022C-0.0732233 0.987324 -0.0732233 0.512563 0.21967 0.21967C0.512563 -0.0732233 0.987324 -0.0732233 1.28022 0.21967L4.74994 3.6894L8.21967 0.21967Z"/>
      </symbol>
    </svg>
  `;

  /**
   * Shared stylesheet across all instances.
   * @see {@link https://webcomponents.guide/learn/components/styling/#using-constructable-stylesheets}
   * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Document/adoptedStyleSheets}
   */
  static #styles = /*css*/`
    :host {
      --fs-main: 16px;
      --btn-height: 2.5em;

      --color-main: #1F2328;
      --color-accent: #3A5BD9;
      --color-neutral: #FFFFFF;
      --color-border: #E3E6EA;
      --color-hover: #EEF0F3;

      --color-time-current: #6B7280;
      --color-time-delimiter: #B6BCC5;
      --color-total: var(--color-main);

      --color-progress: #ECEEF1;
      --color-progress-fill: var(--color-accent);

      --color-audio-wrapper: #F5F6F8;
      --color-audio: #FFFFFF;
      --color-audio-fill: var(--color-accent);

      --color-transcript: #374151;
      --color-transcript-bg: var(--color-neutral);

      --color-pdf: var(--color-main);
      --color-pdf-hover: var(--color-accent);

      --shadow-icon: 0 1px 1px rgba(31, 35, 40, 0.3);
      --shadow-main: 0 12px 32px 0 rgba(0, 0, 0, 0.04);
      --shadow-track: 0 1px 1px -0.5px rgba(31, 35, 40, 0.10), 0 4px 8px 0 rgba(31, 35, 40, 0.10);
      --shadow-progress: none;
      --shadow-audio: var(--shadow-track);

      --tr-primary: 0.2s ease-in-out;

      color: var(--color-main);
      font: inherit;
      font-size: var(--fs-main);
      font-weight: 500;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    button,
    a {
      font: inherit;
      display: inline-flex;
      gap: 0.75em;
      align-items: center;
      justify-content: center;
      min-height: var(--btn-height, 2.5em);
      transition: all var(--tr-primary);
    }

    button {
      color: inherit;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    /* Icons are masked <span>s: the SVG shape comes from a per-icon mask-image
       (generated once in #iconStyles) and the colour from background-color. */
    [part~="icon"] {
      display: inline-block;
      flex-shrink: 0;
      background-color: var(--color-accent);
      -webkit-mask: center / contain no-repeat;
      mask: center / contain no-repeat;
      transition: all var(--tr-primary);
    }

    :host([state="playing"]) {
      [part~="icon-play"] { display: none; }
      [part~="icon-pause"] { display: inline-block; }
    }

    :host(:not([state="playing"])) {
      [part~="icon-play"] { display: inline-block; }
      [part~="icon-pause"] { display: none; }
    }

    :host([muted]) {
      [part~="icon-speaker"] { display: none; }
      [part~="icon-muted"] { display: inline-block; }
    }

    :host(:not([muted])) {
      [part~="icon-speaker"] { display: inline-block; }
      [part~="icon-muted"] { display: none; }
    }

    [part="container-controls"] {
      display: flex;
      align-items: center;
      gap: 0.75em;
      padding: 0.75em 1.5em;
      transition: padding 0.25s ease-out;

      &:has([part="download-audio"]),
      &:has([part="toggle-transcript"]) {
        padding-right: 1em;
      }
    }

    [part="compact-controls"] {
      flex-grow: 1;
      display: flex;
      align-items: center;
      gap: 0.75em;
      border-radius: 9999px;
    }

    [part="audio-controls"] {
      flex-grow: 1;
      display: flex;
      align-items: center;
      gap: 0.75em;
      border-radius: 9999px;
    }

    [part="play-pause"],
    [part="mute-unmute"] {
      flex-shrink: 0;
      transition: all var(--tr-primary);
      transform-origin: center;

      &:hover {
        scale: 1.2;
        filter: drop-shadow(var(--shadow-icon));
      }
    }

    [part="time"] {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      gap: 0.5em;
      font-variant-numeric: tabular-nums;
    }

    [part="time-current"],
    [part="time-total"] {
      min-width: 2.2em;
      text-align: center;
    }

    [part="time-current"] {
      color: var(--color-time-current);
    }

    [part="time-total"] {
      color: var(--color-total);
    }

    [part="time-delimiter"] {
      flex-shrink: 0;
      display: inline-block;
      width: 0.3em;
      height: 0.3em;
      border-radius: 50%;
      background-color: var(--color-time-delimiter);
    }

    [part="track-progress"] {
      flex-grow: 1;
      background-color: var(--color-progress);
      border-radius: 99px;
      height: 0.25em;
      box-shadow: var(--shadow-progress);
      cursor: pointer;
      touch-action: none;
      transition: all 0.25s ease-in-out;
      position: relative;
      isolation: isolate;

      &:hover {
        height: 0.5em;
      }

      &::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        width: var(--progress);
        background-color: var(--color-progress-fill);
        border-radius: 99px;
        transition: all 0.2s linear;
      }
    }

    [part="container-volume"] {
      min-width: 9.5em;
      min-height: var(--btn-height);
      display: inline-flex;
      align-items: center;
      gap: 1em;
      padding-inline: 1em;
      border-radius: 9999px;
      background-color: var(--color-audio-wrapper);
    }

    [part="track-volume"] {
      flex-shrink: 0;
      flex-grow: 1;
      background-color: var(--color-audio);
      border-radius: 99px;
      height: 0.25em;
      cursor: pointer;
      touch-action: none;
      box-shadow: var(--shadow-audio);
      transition: all 0.25s ease-in-out;
      position: relative;
      isolation: isolate;

      &:hover {
        height: 0.5em;
      }

      &::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        width: var(--volume);
        background-color: var(--color-audio-fill);
        border-radius: 99px;
        transition: all 0.2s linear;
      }
    }

    [part="toggle-transcript"] {
      padding-inline: 1em;
      border-radius: 9999px;
      border: 1px solid var(--color-border);

      &:hover {
        background-color: var(--color-hover);
      }
    }

    [part="download-audio"] {
      aspect-ratio: 1;
      border-radius: 9999px;
      border: 1px solid var(--color-border);
    }

    [part="container-transcript"] {
      gap: 2em;
      background-color: var(--color-transcript-bg);
      border-top: 1px solid var(--color-border);
      transition: all 0.35s ease-in-out;
      opacity: 0;
      visibility: hidden;
      max-height: 0;
    }

    [part="transcript"] {
      font-weight: 350;
      margin-block: 2em;
      padding-right: 2em;
      color: var(--color-transcript);
      max-height: 30em;
      overflow-y: auto;
    }

    [part="download-pdfs"] {
      border-top: 1px solid var(--color-border);
      padding-top: 2em;
    }

    [part="download-pdf"] {
      padding-inline: 1em;
      border-radius: 9999px;
      background-color: var(--color-pdf);
      color: var(--color-neutral);

      &:hover {
        background-color: var(--color-pdf-hover);
      }

      [part~="icon"] {
        width: 16px;
        height: 20px;
        background-color: currentColor;
      }
    }

    [part="player"] {
      transition: all var(--tr-primary);
    }

    :host([opened]) [part="player"] {
      [part="toggle-transcript"] {
        background-color: var(--color-hover);

        [part~="icon-chevron-down"] {
          rotate: 180deg;
        }
      }

      [part="container-transcript"] {
        margin-top: 1.25em;
        opacity: 1;
        visibility: visible;
        max-height: 50em;
      }
    }

    @media (min-width: 769px) {
      :host([opened]) [part="player"] {
        padding: 1.25em 2em;
        border-radius: 32px;
        background-color: var(--color-neutral);
        box-shadow: var(--shadow-main);
      }

      :host(:not([opened]))::part(container-controls) {
        border-radius: 9999px;
        border: 1px solid var(--color-border);
        background-color: var(--color-neutral);
        box-shadow: var(--shadow-main);
      }

      :host([opened])::part(container-controls) {
        padding-inline: 0;
      }
    }

    @media (max-width: 768px) {
      :host {
        --btn-height: 3em;
      }

      [part="container-volume"] {
        display: none;
      }

      [part="container-controls"] {
        flex-wrap: wrap;
        gap: 0.5em;
        padding-bottom: 0;
        padding-inline: 0;
      }

      [part="compact-controls"],
      [part="toggle-transcript"] {
        flex: 1 0 100%;
      }

      :host(:not(.initial)) [part="compact-controls"] {
        padding-block: 0.2em;
        padding-inline: 1em;
        gap: 0.5em;
        border: 1px solid var(--color-border);
        background-color: var(--color-neutral);
        box-shadow: var(--shadow-main);

        &:has([part="download-audio"]) {
          padding-right: 0.25em;
        }
      }

      [part="track-progress"] {
        box-shadow: none;
        background-color: var(--color-progress);
      }

      [part="container-transcript"] {
        margin-top: 0.5em;
        padding-inline: 1.25em;
        border-radius: 1.5em;
        border: 1px solid var(--color-border);
        background-color: var(--color-neutral);
        box-shadow: var(--shadow-main);
      }

      [part="transcript"] {
        margin-top: 0;
      }

      :host([opened]) [part="player"] {
        [part="container-transcript"] {
          margin-top: 0.5em;
          padding-block: 1.25em;
        }
      }
    }
  `;

  /**
   * Per-icon `mask-image` rules built once from #iconsHtml. The shape becomes a
   * data-URI mask; size matches what the old inline <svg> used per icon.
   */
  static #iconStyles = (() => {
    const sizes = {
      play: [20, 20], pause: [20, 20],
      speaker: [24, 24], muted: [24, 24],
      download: [18, 18], document: [16, 20], 'chevron-down': [10, 6],
    };
    const doc = new DOMParser().parseFromString(CustomAudioPlayer.#iconsHtml, 'image/svg+xml');

    return [...doc.querySelectorAll('symbol')].map(symbol => {
      const [w, h] = sizes[symbol.id] ?? [24, 24];
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${symbol.getAttribute('viewBox')}'>${symbol.innerHTML}</svg>`;
      const uri = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      return `[part~="icon-${symbol.id}"]{width:${w}px;height:${h}px;-webkit-mask-image:${uri};mask-image:${uri};}`;
    }).join('\n');
  })();

  static #stylesheet = (() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(CustomAudioPlayer.#styles + CustomAudioPlayer.#iconStyles);
    return sheet;
  })();

  /**
   * The currently playing instance, shared across all players on the page.
   * Used to ensure only one player plays at a time.
   * @access private
   * @type {CustomAudioPlayer | null}
   */
  static #activePlayer = null;

  /** @access private */
  #shadowRoot;
  #nodes = {};

  /**
   * Aborts every listener added in #initEventListeners() on disconnect.
   * @access private
   * @type {AbortController | null}
   */
  #controller = null;

  /**
   * True while connectedCallback() is waiting for DOMContentLoaded (see there).
   * @access private
   */
  #waitingForChildren = false;

  sources = [];
  pdf = null;

  constructor() {
    super();
    this.#shadowRoot = this.attachShadow({ mode: 'open' });
  }

  connectedCallback () {
    // A classic <script> in <head> without `defer` defines the element before
    // the parser has reached its children, so connectedCallback() would see no
    // <source> yet. Wait for the document to finish parsing in that case.
    if (document.readyState === 'loading' && !this.querySelector('source')) {
      if (!this.#waitingForChildren) {
        this.#waitingForChildren = true;
        document.addEventListener('DOMContentLoaded', () => {
          this.#waitingForChildren = false;
          if (this.isConnected) this.connectedCallback();
        }, { once: true });
      }
      return;
    }

    /**
     * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Document/adoptedStyleSheets}
     * @type {Array<CSSStyleSheet>}
     */
    this.#shadowRoot.adoptedStyleSheets = [CustomAudioPlayer.#stylesheet];

    this.#controller = new AbortController();

    this.#render();
    this.#assignComponents();
    this.#assignDefaults();
    this.#initEventListeners();
  }

  /**
   * Cleans up when the element leaves the DOM (e.g. slider re-render, AJAX
   * load-more). Without this, a removed-while-playing instance keeps playing and
   * stays pinned in memory by the static #activePlayer reference.
   */
  disconnectedCallback() {
    this.#controller?.abort();
    this.#nodes.audio?.pause();

    if (CustomAudioPlayer.#activePlayer === this) {
      CustomAudioPlayer.#activePlayer = null;
    }
  }

  /**
   * Escapes a value for use inside a double-quoted HTML attribute. Every value
   * #render() interpolates into an attribute goes through this, so a `"` (or
   * `<`, `&`) in a URL, file name or data attribute cannot break out of it.
   * @param {unknown} value
   * @returns {string}
   */
  static #escapeAttr(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  #render() {
    const esc = CustomAudioPlayer.#escapeAttr;
    const transcript = this.querySelector('transcript')?.innerHTML;
    const audioHtml = this.#getAudioHtml();
    const srcDownload = this.#getSrcDownload();
    const pdfDownload = this.#getPdfDownload();
    const downloadSource = this.#getDownloadSource();

    this.#shadowRoot.innerHTML = /*html*/`
      <div part="player">
        <div part="container-controls">
          <div part="compact-controls">
            <div part="audio-controls">
              <button part="play-pause" type="button" aria-label="Play">
                <span part="icon icon-play" aria-hidden="true"></span>
                <span part="icon icon-pause" aria-hidden="true"></span>
              </button>

              <time part="time">
                <span part="time-current">--</span>
                <span part="time-delimiter"></span>
                <span part="time-total">--</span>
              </time>

              <div part="track-progress"></div>

              <div part="container-volume">
                <button part="mute-unmute" type="button" aria-label="Mute" aria-pressed="false">
                  <span part="icon icon-speaker" aria-hidden="true"></span>
                  <span part="icon icon-muted" aria-hidden="true"></span>
                </button>

                <div part="track-volume"></div>
              </div>
            </div>

            ${srcDownload ?
              /*html*/`<a
                part="download-audio"
                href="${esc(srcDownload)}"
                data-file-name="${esc(this.#getFileName(srcDownload))}"
                ${downloadSource ? `data-download-source="${esc(downloadSource)}"` : ''}
                aria-label="Download audio"
                download
              >
                <span part="icon icon-download" aria-hidden="true"></span>
              </a>` :
            ''}
          </div>

          ${transcript ?
            /*html*/`<button part="toggle-transcript" type="button" aria-expanded="false">
              <span part="icon icon-document" aria-hidden="true"></span>
              See Transcript
              <span part="icon icon-chevron-down" aria-hidden="true"></span>
            </button>` :
          ''}

        </div>

        <div part="container-transcript">
          ${transcript ?
            /*html*/`
              <div part="transcript">
                ${transcript}
              </div>

              <div part="download-pdfs">
                ${pdfDownload ?
                  /*html*/`<a
                    part="download-pdf"
                    href="${esc(pdfDownload)}"
                    target="_blank"
                    rel="noopener"
                    data-file-name="${esc(this.#getFileName(pdfDownload))}"
                    ${downloadSource ? `data-download-source="${esc(downloadSource)}"` : ''}
                  >
                    <span part="icon icon-download" aria-hidden="true"></span>
                    Download PDF
                  </a>` :
                ''}
              </div>
            ` :
          ''}
        </div>

        ${audioHtml}
      </div>
    `;
  }

  #getAudioHtml() {
    const sources = this.querySelectorAll('source');
    if (sources.length <= 0) return '';

    const audio = document.createElement('audio');
    audio.style.display = 'none';
    // Don't fetch anything until the user actually plays — otherwise every
    // instance on a page (sliders can hold many) issues a request on load.
    // Do NOT add loading="lazy" here: it breaks playback in Chromium
    // (docs/decisions.md, D-001).
    audio.setAttribute('preload', 'none');
    sources.forEach(source => {
      audio.appendChild(source);

      this.sources.push({
        src: source.src,
        type: source.type
      });
    });
    // Serialize into the shadow DOM and bind to that single, connected element
    // in #assignComponents() — keeping the detached node here too created an
    // unused duplicate <audio> that still preloaded.
    return audio.outerHTML;
  }

  #getSrcDownload() {
    if (
      !this.hasAttribute('download') ||
      this.sources.length <= 0
    ) return null;

    return this.sources[0].src;
  }

  #getPdfDownload() {
    const pdf = this.getAttribute('pdf');
    if (!pdf) return null;
    this.pdf = pdf;
    return this.pdf;
  }

  /**
   * Extracts the file name from a given URL string. If the URL is empty or invalid, it returns an empty string.
   * @param {string} fileUrl - The URL string from which to extract the file name.
   * @return {string} The extracted file name, or an empty string if the URL is empty or invalid.
   */
  #getFileName(fileUrl) {
    if (!fileUrl) return '';
    return fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
  }

  #getDownloadSource() {
    return this.getAttribute('data-download-source') || '';
  }

  #assignComponents() {
    this.#nodes.player = this.#shadowRoot.querySelector('[part="player"]');
    this.#nodes.audio = this.#nodes.player.querySelector('audio');
    this.#nodes.timeCurrent = this.#nodes.player.querySelector('[part="time-current"]');
    this.#nodes.timeTotal = this.#nodes.player.querySelector('[part="time-total"]');
    this.#nodes.trackProgress = this.#nodes.player.querySelector('[part="track-progress"]');
    this.#nodes.trackVolume = this.#nodes.player.querySelector('[part="track-volume"]');
    this.#nodes.playPause = this.#nodes.player.querySelector('[part="play-pause"]');
    this.#nodes.muteUnmute = this.#nodes.player.querySelector('[part="mute-unmute"]');
    this.#nodes.toggleTranscript = this.#nodes.player.querySelector('[part="toggle-transcript"]');
  }

  #assignDefaults() {
    // Start ready/idle: with preload="none" nothing is fetched until play, so
    // there is no metadata to wait on. Native events drive later state changes.
    this.state = 'loaded';
    this.muted = false;
    this.progress = 0;
    this.volume = 0.6;

    // Pre-populate total time from the server-provided duration attribute so the
    // display is correct before the user plays and loadedmetadata fires.
    const duration = Number(this.getAttribute('duration'));
    if (duration > 0) this.#nodes.timeTotal.textContent = this.#formatTime(duration);
  }

  #initEventListeners () {
    const { signal } = this.#controller;

    this.#nodes.player.addEventListener('click', (e) => {
      if (e.target.closest('[part="play-pause"]')) this.togglePlaying();
      if (e.target.closest('[part="mute-unmute"]')) this.toggleMuted();
      if (e.target.closest('[part="toggle-transcript"]')) {
        this.toggleTranscript();
        this.#emit('transcripttoggle', { opened: this.opened });
      }
      const download = e.target.closest('[part="download-audio"], [part="download-pdf"]');
      if (download) this.#emit('audiodownload', { url: download.href });
    }, { signal });

    this.#nodes.audio.addEventListener('loadedmetadata', () => this.#nodes.timeTotal.textContent = this.#formatTime(this.#nodes.audio.duration), { signal });
    this.#nodes.audio.addEventListener('timeupdate', () => {
      this.#renderProgress();
      this.#emitProgressMilestones();
    }, { signal });
    this.#nodes.audio.addEventListener('play', () => {
      this.state = 'playing';
      if (this.#playStarted) return;
      this.#playStarted = true;
      this.#emit('audioplay', {
        currentTime: this.#nodes.audio.currentTime,
        duration: this.#nodes.audio.duration,
      });
    }, { signal });
    this.#nodes.audio.addEventListener('emptied', () => this.#resetPlayThrough(), { signal });
    this.#nodes.audio.addEventListener('pause', () => {
      if (this.state === 'playing') this.state = 'paused';
    }, { signal });
    this.#nodes.audio.addEventListener('ended', () => {
      this.state = 'loaded';
      this.#emit('audiocomplete');
      this.#resetPlayThrough();
    }, { signal });

    this.#makeDraggable(this.#nodes.trackProgress, (percent) => this.#nodes.audio.currentTime = percent * this.#nodes.audio.duration, signal);
    this.#makeDraggable(this.#nodes.trackVolume, (percent) => this.volume = percent, signal);
  }

  /**
   * The single source of truth for playback. One of: 'loaded' (ready, never
   * played or finished), 'playing', 'paused'.
   * @returns {string}
   */
  get state() {
    return this.getAttribute('state') || 'loaded';
  }

  set state(newState) {
    if (this.state === newState) return;

    this.setAttribute('state', newState);
    this.#nodes.playPause?.setAttribute('aria-label', newState === 'playing' ? 'Pause' : 'Play');

    if (newState === 'playing') {
      // Stop whichever player was playing, then claim the active slot.
      const previous = CustomAudioPlayer.#activePlayer;
      if (previous && previous !== this) previous.pause();
      CustomAudioPlayer.#activePlayer = this;
    } else if (CustomAudioPlayer.#activePlayer === this) {
      CustomAudioPlayer.#activePlayer = null;
    }

    this.dispatchEvent(new CustomEvent('statechange', {
      detail: { state: newState },
      bubbles: true,
      composed: true,
    }));
  }

  /**
   * Convenience boolean kept for readability.
   * @returns {boolean}
   */
  get playing() {
    return this.state === 'playing';
  }

  play() {
    this.state = 'playing';
    // play() rejects on autoplay blocks / missing source — revert the optimistic
    // state instead of leaving the UI stuck "playing" with an unhandled rejection.
    this.#nodes.audio.play().catch(() => this.state = 'paused');
  }

  pause() {
    this.#nodes.audio.pause();
    this.state = 'paused';
  }

  togglePlaying () {
    this.state === 'playing' ? this.pause() : this.play();
  }

  get muted() {
    return this.hasAttribute('muted');
  }

  set muted(newState) {
    if (newState === true) {
      this.#nodes.audio.muted = true;
      this.setAttribute('muted', '');
      this.#nodes.muteUnmute?.setAttribute('aria-pressed', 'true');
    } else if (newState === false) {
      this.#nodes.audio.muted = false;
      this.removeAttribute('muted');
      this.#nodes.muteUnmute?.setAttribute('aria-pressed', 'false');
    }
  }

  toggleMuted() {
    this.muted = !this.muted;
  }

  get volume() {
    return this.#nodes.audio.volume;
  }

  set volume(newState) {
    if (newState > 1) {
      newState = newState / 100;
    }

    this.#nodes.audio.volume = Math.max(0, Math.min(1, newState));
    this.style.setProperty('--volume', `${(newState * 100).toFixed(2)}%`);
  }

  /**
   * Playback position as a 0–100 percentage of duration (0 when not yet known).
   * @returns {number}
   */
  get progress() {
    const { currentTime, duration } = this.#nodes.audio;
    return duration > 0 ? currentTime / duration * 100 : 0;
  }

  /**
   * Note the asymmetry with the getter: the setter takes a position in SECONDS
   * (clamped to [0, duration]); the getter returns a percentage.
   * @param {number} newState - new playback position in seconds.
   */
  set progress(newState) {
    if (newState > this.#nodes.audio.duration) {
      newState = this.#nodes.audio.duration;
    } else if (!(newState > 0)) {
      newState = 0;
    }

    this.#nodes.audio.currentTime = newState;
    this.#renderProgress();
  }

  get opened() {
    return this.hasAttribute('opened');
  }

  /**
   * Sets the opened state of the transcript. When opened, the transcript is visible. When closed, the transcript is hidden.
   * @param {boolean} newState - The new state of the transcript (true for opened, false for closed).
   * @returns {void}
   */
  set opened(newState) {
    if (newState === true) {
      this.setAttribute('opened', '');
    } else if (newState === false) {
      this.removeAttribute('opened');
    }
    this.#nodes.toggleTranscript?.setAttribute('aria-expanded', String(this.opened));
  }

  toggleTranscript() {
    this.opened = !this.opened;
  }

  #reachedMilestones = new Set();
  #playStarted = false;

  #resetPlayThrough() {
    this.#reachedMilestones.clear();
    this.#playStarted = false;
  }

  #emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, {
      detail,
      bubbles: true,
      composed: true,
    }));
  }

  #emitProgressMilestones() {
    if (this.#nodes.audio.paused) return;
    const percent = this.progress;
    [25, 50, 75].forEach((milestone) => {
      if (percent < milestone || this.#reachedMilestones.has(milestone)) return;
      this.#reachedMilestones.add(milestone);
      this.#emit('audioprogress', { percent: milestone });
    });
  }

  #formatTime (seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Updates the current-time label and the --progress CSS var from the audio's
   * position. Single source for both the `timeupdate` listener and the
   * `progress` setter (they previously duplicated this with diverging formulas).
   * @access private
   */
  #renderProgress() {
    this.#nodes.timeCurrent.textContent = this.#formatTime(this.#nodes.audio.currentTime);
    this.style.setProperty('--progress', `${this.progress.toFixed(2)}%`);
  }

  /**
   * Makes a container element draggable and calls the onUpdate function with the drag percentage.
   * @param {HTMLElement} container - The container element to make draggable.
   * @param {function} onUpdate - The function to call with the drag percentage (0 to 1).
   * @param {AbortSignal} signal - Removes the listeners when the element disconnects.
   * @access private
   * @returns {void}
   */
  #makeDraggable(container, onUpdate, signal) {
    // Cache the rect at drag start: reading it on every pointermove forces a
    // layout each frame, and the track can't resize mid-drag.
    let rect = null;
    const getPercent = (e) => Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

    container.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      rect = container.getBoundingClientRect();
      container.setPointerCapture(e.pointerId);
      onUpdate(getPercent(e));
    }, { signal });

    container.addEventListener('pointermove', (e) => {
      if (rect && container.hasPointerCapture(e.pointerId)) {
        onUpdate(getPercent(e));
      }
    }, { signal });

    const endDrag = (e) => {
      if (container.hasPointerCapture(e.pointerId)) container.releasePointerCapture(e.pointerId);
      rect = null;
    };

    container.addEventListener('pointerup', endDrag, { signal });
    container.addEventListener('pointercancel', endDrag, { signal });
  }
}

// Guarded so that loading the file twice (e.g. a CDN <script> plus a bundled
// copy) does not throw "this name has already been used".
if (!customElements.get('custom-audio-player')) {
  customElements.define('custom-audio-player', CustomAudioPlayer);
}

export default CustomAudioPlayer;