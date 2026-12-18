# Custom Audio Player

A dependency-free `<custom-audio-player>` web component: play/pause, seek, volume, a transcript panel and download links. You add it with one `<script>`, write plain HTML, and theme it with CSS variables and `::part()`.

[![Version](https://img.shields.io/github/v/tag/avcat/custom-audio-player?label=version&sort=semver)](https://github.com/avcat/custom-audio-player/tags)
[![npm](https://img.shields.io/npm/v/custom-audio-player)](https://www.npmjs.com/package/custom-audio-player)
[![License: MIT](https://img.shields.io/github/license/avcat/custom-audio-player)](LICENSE)
[![Minified size](https://img.shields.io/github/size/avcat/custom-audio-player/dist/custom-audio-player.min.js?label=min)](dist/custom-audio-player.min.js)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/avcat/custom-audio-player/badge)](https://www.jsdelivr.com/package/gh/avcat/custom-audio-player)

**[Live demo and examples →](https://avcat.github.io/custom-audio-player/)**

[![Screenshot of the demo page](https://raw.githubusercontent.com/avcat/custom-audio-player/main/demo/screenshot.png)](https://avcat.github.io/custom-audio-player/)

## Contents

- [Features](#features)
- [Browser support](#browser-support)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Markup structure](#markup-structure)
- [Attributes](#attributes)
- [JavaScript API](#javascript-api)
- [Styling](#styling)
- [Accessibility](#accessibility)
- [Limitations and FAQ](#limitations-and-faq)
- [Changelog](#changelog) · [License](#license)

## Features

- **One file, no dependencies, no CSS file.** About 7 KB gzipped. Styles live in the shadow DOM, so they don't leak into your page and your page doesn't break them.
- **Plain HTML.** `<source>` children like a native `<audio>`. You don't need to write any JavaScript.
- **Light on the network.** It uses `preload="none"`, so nothing is fetched until the user presses play. A page can hold dozens of players.
- **Only one plays at a time.** Starting a player pauses whichever other player on the page is playing.
- **Transcript panel** with a toggle, plus optional **download** buttons for the audio and a PDF.
- **Themeable:** 25 CSS variables, plus a `part` name on every inner element for `::part()`.
- **Events for analytics:** `audioplay`, `audioprogress` (25/50/75 %), `audiocomplete`, `audiodownload`, and more. They bubble out of the shadow DOM.
- **Clean-up built in.** Listeners are removed and playback stops when the element leaves the DOM, which matters in sliders and "load more" lists.

## Browser support

Current evergreen browsers: **Chrome / Edge 120+, Firefox 121+, Safari 17.2+**.

The component relies on custom elements, shadow DOM, constructable stylesheets (`adoptedStyleSheets`), CSS nesting, `:has()` and private class fields. It does not support Internet Explorer or pre-Chromium Edge, and no polyfills are provided.

## Installation

Pick one method. Every method registers the same `<custom-audio-player>` element. Pin a version in production.

### 1. CDN: jsDelivr from GitHub (no npm needed)

```html
<script src="https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.min.js" defer></script>
```

- `@1.0.0` pins an exact release. `@1` gives you the latest `1.x`.
- Don't use `@main` in production: jsDelivr caches branch URLs for days, and the file can change without warning.

### 2. CDN: the project's GitHub Pages

```html
<script src="https://avcat.github.io/custom-audio-player/dist/custom-audio-player.min.js" defer></script>
```

This URL always serves the latest `main` and can't be pinned to a version, so prefer jsDelivr for production.

> **Note:** `raw.githubusercontent.com` URLs do **not** work. GitHub serves them as `text/plain`, and browsers refuse to run them as scripts.

### 3. ES module, no bundler

```html
<script type="module">
  import CustomAudioPlayer from 'https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.esm.min.js';
</script>
```

With an [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap), your code can use the bare package name:

```html
<script type="importmap">
{
  "imports": {
    "custom-audio-player": "https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.esm.min.js"
  }
}
</script>
<script type="module">
  import CustomAudioPlayer from 'custom-audio-player';
</script>
```

### 4. npm and a bundler

Published on npm as [`custom-audio-player`](https://www.npmjs.com/package/custom-audio-player).

```bash
npm install custom-audio-player
```

```js
// Registers <custom-audio-player> as a side effect.
import 'custom-audio-player';

// Or keep a reference to the class (for instanceof checks and the like).
import CustomAudioPlayer from 'custom-audio-player';
```

npm-based CDNs:

```html
<!-- jsDelivr (npm) -->
<script src="https://cdn.jsdelivr.net/npm/custom-audio-player@1/dist/custom-audio-player.min.js" defer></script>

<!-- unpkg -->
<script src="https://unpkg.com/custom-audio-player@1/dist/custom-audio-player.min.js" defer></script>

<!-- esm.sh (ES module) -->
<script type="module">
  import CustomAudioPlayer from 'https://esm.sh/custom-audio-player@1';
</script>
```

### 5. Download, or add the repo as a git submodule

Copy one file from [`dist/`](dist/) into your project and serve it yourself:

```html
<script src="/js/custom-audio-player.min.js" defer></script>
```

Or pin the repository as a git submodule, and import the readable source. It runs in browsers as-is, with no build step.

```bash
git submodule add https://github.com/avcat/custom-audio-player.git vendor/custom-audio-player
git -C vendor/custom-audio-player checkout v1.0.0
# or over SSH: git submodule add git@github.com:avcat/custom-audio-player.git vendor/custom-audio-player
```

```js
import './vendor/custom-audio-player/src/CustomAudioPlayer.js';
```

A submodule is pinned to a commit, so updating means checking out a newer tag and committing the new pointer.

### 6. Subresource Integrity (optional)

For a pinned jsDelivr URL, add `integrity` and `crossorigin`:

```html
<script src="https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.min.js"
        integrity="sha384-uScfpkMojaSpyW58KbpUXzhYgPEG2idMawBWN3cxNvIsKTp4Gab07W7KPfvSgIGh"
        crossorigin="anonymous" defer></script>
```

The hash above is for `1.0.0`. For any other file or version, copy it from the file's page on [jsdelivr.com](https://www.jsdelivr.com/package/gh/avcat/custom-audio-player) or compute it yourself:

```bash
curl -sL https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.min.js \
  | openssl dgst -sha384 -binary | openssl base64 -A
```

Never use SRI with a moving URL (`@1`, `@main`, GitHub Pages): the hash stops matching on the next release and the browser blocks the script.

### Files in `dist/`

| File | Format | Use it with |
|------|--------|-------------|
| `custom-audio-player.min.js` | IIFE, minified | A classic `<script>`. Registers the element and sets `window.CustomAudioPlayer`. |
| `custom-audio-player.esm.min.js` | ES module, minified | `<script type="module">`, import maps. |
| `custom-audio-player.esm.js` | ES module, readable | Bundlers (it is the package's `main`/`exports`), debugging. |
| `../src/CustomAudioPlayer.js` | ES module, readable source | Submodules, or reading the code. Identical behaviour. |

Every build registers the element when it loads. Loading two builds on one page is harmless: the second one sees the name is taken and skips registration.

**Where to put the script tag.** Use `defer`, `type="module"`, or put the tag at the end of `<body>`. A plain blocking `<script>` in `<head>` also works: the player waits for the document to finish parsing before it reads its children.

## Quick start

A complete page. Save it as an `.html` file, point the `src` at your own audio, and open it:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Custom Audio Player: quick start</title>
  <script src="https://cdn.jsdelivr.net/gh/avcat/custom-audio-player@1.0.0/dist/custom-audio-player.min.js" defer></script>
  <style>
    body { max-width: 720px; margin: 3rem auto; padding: 0 1rem; font-family: system-ui, sans-serif; }
    /* Optional: hide the fallback text until the element is ready. */
    custom-audio-player:not(:defined) { visibility: hidden; }
  </style>
</head>
<body>
  <custom-audio-player duration="40" download>
    <source src="https://avcat.github.io/custom-audio-player/demo/media/sample.mp3" type="audio/mpeg">

    <transcript style="display: none;">
      <p>Transcript text goes here.</p>
    </transcript>

    Your browser does not support the audio element.
  </custom-audio-player>
</body>
</html>
```

## Markup structure

Every attribute and child the element understands:

```html
<!--
  All attributes are optional:
    duration              length in seconds, shown before play
    download              show a download button for the first <source>
    pdf                   "Download PDF" link inside the transcript panel
    data-download-source  copied onto both download links, for analytics
-->
<custom-audio-player
  duration="40"
  download
  pdf="/files/episode-12.pdf"
  data-download-source="episode-page"
>
  <!-- One or more sources, as in a native <audio>. The browser picks the first one it can play. -->
  <source src="/media/episode-12.mp3" type="audio/mpeg">
  <source src="/media/episode-12.ogg" type="audio/ogg">

  <!-- Optional transcript. Its HTML is copied into the panel. Keep style="display: none;"
       so it doesn't flash on the page before the script has loaded. -->
  <transcript style="display: none;">
    <p>…</p>
  </transcript>

  <!-- Fallback text: never shown once the element is defined. -->
  Your browser does not support the audio element.
</custom-audio-player>
```

What the element renders inside its shadow DOM. Each `part` can be styled with `::part()`, see [Styling](#styling).

```text
player
├── container-controls
│   ├── compact-controls
│   │   ├── audio-controls
│   │   │   ├── play-pause ─────── icon icon-play, icon icon-pause
│   │   │   ├── time ───────────── time-current, time-delimiter, time-total
│   │   │   ├── track-progress
│   │   │   └── container-volume ─ mute-unmute (icon icon-speaker, icon icon-muted), track-volume
│   │   └── download-audio ─────── icon icon-download                (with [download])
│   └── toggle-transcript ──────── icon icon-document, icon icon-chevron-down   (with <transcript>)
└── container-transcript
    ├── transcript                                                    (with <transcript>)
    └── download-pdfs
        └── download-pdf ───────── icon icon-download                (with <transcript> and [pdf])
```

## Attributes

Set by you:

| Attribute | Description |
|-----------|-------------|
| `duration` | Track length in **seconds**. Shows the total time **before** the user presses play. Without it the total reads `--` until playback starts, because nothing is fetched before then. |
| `download` | Boolean. Shows a download button for the **first** `<source>`. |
| `pdf` | URL of a PDF. Shows a "Download PDF" link inside the transcript panel. It needs a `<transcript>` child, because the link lives in that panel. |
| `data-download-source` | Copied onto the audio and PDF download links as `data-download-source`, for analytics. Left off the links when it's absent. |

These attributes are read **once**, when the element connects. Changing them later has no effect; see [Limitations](#limitations-and-faq).

Set by the component, so you can style against them. Don't set them yourself:

| Attribute | Description |
|-----------|-------------|
| `state` | `loaded`, `playing` or `paused`. This attribute reflects playback; style against it with `custom-audio-player[state="playing"]`. |
| `muted` | Present while muted. |
| `opened` | Present while the transcript panel is open. |

Children:

| Element | Description |
|---------|-------------|
| `<source>` | One or more, required. The same as in a native `<audio>`. |
| `<transcript>` | Optional. Its inner HTML becomes the transcript panel, and the "See Transcript" toggle appears. Give it `style="display: none;"`. |

## JavaScript API

```js
const player = document.querySelector('custom-audio-player');

player.play();                   // browsers allow this only after a user gesture (autoplay policy)
player.volume = 0.5;
player.progress = 30;            // seeks to 0:30 (seconds)
console.log(player.progress);    // reads back as a percentage, e.g. 75

document.addEventListener('audioprogress', (event) => {
  console.log(event.target, `reached ${event.detail.percent} %`);
});
```

The default export is the class, `CustomAudioPlayer`. The IIFE build also sets `window.CustomAudioPlayer`. You can also create players from JavaScript; add the `<source>` children **before** you insert the element:

```js
const player = document.createElement('custom-audio-player');
player.setAttribute('duration', '40');
player.innerHTML = '<source src="/media/episode.mp3" type="audio/mpeg">';
document.querySelector('#episode').append(player);
```

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `state` | `string` | Gets or sets playback: `loaded`, `playing` or `paused`. Reflects to the `state` attribute. Setting it **only moves the state and fires `statechange`**. It doesn't start or stop the audio; call `play()` or `pause()` for that. |
| `playing` | `boolean` | **Read-only.** `true` while `state` is `playing`. It has no setter, so assigning to it throws a `TypeError`. |
| `muted` | `boolean` | Gets or sets mute. Reflects to the `muted` attribute. |
| `volume` | `number` | Gets or sets the volume, `0`–`1`. Values above `1` are treated as percentages and divided by `100`. |
| `progress` | `number` | **Asymmetric, read the note below.** Reading returns a **percentage** (`0`–`100`). Writing takes a position in **seconds**, clamped to the track length. |
| `opened` | `boolean` | Gets or sets whether the transcript panel is open. Reflects to the `opened` attribute. |
| `sources` | `Array` | Read-only. `{ src, type }` for each `<source>`, with `src` resolved to an absolute URL. |
| `pdf` | `string \| null` | Read-only. The `pdf` attribute's value. |

> **`progress` reads as a percentage but writes as seconds.** `player.progress = 30` seeks to 0:30, not to 30 %. This asymmetry is deliberate and is part of the stable API. To seek to a percentage, use `player.progress = (percent / 100) * duration` with a duration you know. The reasons are in [`docs/decisions.md`](docs/decisions.md#d-002--progress-reads-as-a-percentage-and-writes-as-seconds).

### Methods

| Method | Description |
|--------|-------------|
| `play()` | Starts playback and pauses any other player that is playing. If the browser blocks playback (autoplay policy, missing file), the state goes back to `paused`. |
| `pause()` | Pauses playback. |
| `togglePlaying()` | Toggles between play and pause. |
| `toggleMuted()` | Toggles between muted and unmuted. |
| `toggleTranscript()` | Opens or closes the transcript panel. |

### Events

Every event is a `CustomEvent` that **bubbles and crosses the shadow boundary** (`composed`), so one listener on `document` hears every player. `event.target` is the player.

| Event | `detail` | Fires when |
|-------|----------|------------|
| `statechange` | `{ state }` | Playback state changes. |
| `audioplay` | `{ currentTime, duration }` | Playback first starts, once per play-through. Resuming after a pause doesn't fire it again. The next play after `ended`, or after a source change, fires it again. `duration` can be `NaN` on the very first play, before the metadata has loaded. |
| `audioprogress` | `{ percent }` | Playback reaches 25, 50 and 75 %, once each per play-through. Seeking past a milestone fires every milestone not reached yet, in order. The count resets on `ended` and when the source is emptied. |
| `audiocomplete` | `{}` | The audio ends. |
| `transcripttoggle` | `{ opened }` | The user clicks the transcript toggle. Setting `opened` or calling `toggleTranscript()` doesn't fire it. |
| `audiodownload` | `{ url }` | The user clicks the audio or PDF download link. |

Example: send analytics events.

```js
const track = (name, params) => window.gtag?.('event', name, params);

document.addEventListener('audioplay', (e) => track('audio_start', { src: e.target.sources[0]?.src }));
document.addEventListener('audioprogress', (e) => track('audio_progress', { percent: e.detail.percent }));
document.addEventListener('audiocomplete', (e) => track('audio_complete', { src: e.target.sources[0]?.src }));
document.addEventListener('audiodownload', (e) => track('file_download', {
  url: e.detail.url,
  source: e.target.dataset.downloadSource,
}));
```

## Styling

### CSS variables

Set them on the element, or on any ancestor (they inherit). These are the defaults:

```css
custom-audio-player {
  --fs-main: 16px;               /* base font size; everything is sized in em */
  --btn-height: 2.5em;           /* 3em below 769px viewport width */

  --color-main: #1F2328;         /* text */
  --color-accent: #3A5BD9;       /* icons, progress fill */
  --color-neutral: #FFFFFF;      /* control backgrounds, PDF button text */
  --color-border: #E3E6EA;
  --color-hover: #EEF0F3;        /* transcript toggle hover / open */

  --color-time-current: #6B7280;
  --color-time-delimiter: #B6BCC5;
  --color-total: var(--color-main);

  --color-progress: #ECEEF1;     /* progress track */
  --color-progress-fill: var(--color-accent);

  --color-audio-wrapper: #F5F6F8; /* volume pill */
  --color-audio: #FFFFFF;         /* volume track */
  --color-audio-fill: var(--color-accent);

  --color-transcript: #374151;
  --color-transcript-bg: var(--color-neutral);

  --color-pdf: var(--color-main);        /* "Download PDF" button */
  --color-pdf-hover: var(--color-accent);

  --shadow-icon: 0 1px 1px rgba(31, 35, 40, 0.3);
  --shadow-main: 0 12px 32px 0 rgba(0, 0, 0, 0.04);
  --shadow-track: 0 1px 1px -0.5px rgba(31, 35, 40, 0.10), 0 4px 8px 0 rgba(31, 35, 40, 0.10);
  --shadow-progress: none;
  --shadow-audio: var(--shadow-track);

  --tr-primary: 0.2s ease-in-out;
}
```

A dark theme, for example:

```css
.dark custom-audio-player {
  --color-main: #E8EAED;
  --color-accent: #8AB4F8;
  --color-neutral: #202124;
  --color-border: #3C4043;
  --color-hover: #303134;
  --color-time-current: #9AA0A6;
  --color-progress: #3C4043;
  --color-audio-wrapper: #303134;
  --color-audio: #5F6368;
  --color-transcript: #BDC1C6;
}
```

The component sets `--progress` and `--volume` on the element itself, to draw the bars. Don't set them yourself.

### `::part()`

For anything the variables don't cover, target the inner elements by their `part` name:

```css
custom-audio-player::part(container-controls) {
  padding: 0;
  background-color: transparent;
  box-shadow: none;
}

custom-audio-player::part(play-pause) {
  width: 2.5em;
  border-radius: 50%;
  background-color: var(--color-accent);
}

/* Icons are masked <span>s: colour them with background-color, not fill. */
custom-audio-player::part(icon-play),
custom-audio-player::part(icon-pause) {
  background-color: #FFFFFF;
}
```

| Part | Element |
|------|---------|
| `player` | Root wrapper. |
| `container-controls` | Wrapper around all the controls. |
| `compact-controls` | Row with play, time, progress, volume and download. |
| `audio-controls` | Inner row: play, time, progress and volume (everything except the download link). |
| `play-pause` | Play/pause button. |
| `time` | Time wrapper. |
| `time-current` | Current time. |
| `time-delimiter` | Dot between the current and total time. |
| `time-total` | Total duration. |
| `track-progress` | Progress bar. |
| `container-volume` | Volume control wrapper. |
| `mute-unmute` | Mute/unmute button. |
| `track-volume` | Volume bar. |
| `download-audio` | Audio download link. |
| `toggle-transcript` | "See Transcript" button. |
| `container-transcript` | Transcript panel. |
| `transcript` | Transcript text container. |
| `download-pdfs` | PDF link wrapper. |
| `download-pdf` | "Download PDF" link. |
| `icon` | **Every** icon. Each icon also has its own part: |
| `icon-play`, `icon-pause`, `icon-speaker`, `icon-muted`, `icon-download`, `icon-document`, `icon-chevron-down` | One icon each. |

State selectors combine with parts: `custom-audio-player[state="playing"]::part(play-pause)`, `custom-audio-player[opened]::part(toggle-transcript)`.

### Layout notes

- Below **769px viewport width** the volume control is hidden (phones have hardware volume), and the transcript toggle moves onto its own row. This is a viewport media query, not a container query.
- The transcript HTML is copied **into the shadow DOM**, so your page's CSS selectors don't reach the elements inside it; only inherited properties (font, colour…) do. Style the panel as a whole with `::part(transcript)`.
- To avoid a flash of fallback text before the script loads:

  ```css
  custom-audio-player:not(:defined) { visibility: hidden; }
  ```

## Accessibility

- The controls are real `<button>`s and `<a>`s, so they are reachable with Tab and activated with Enter/Space.
- The icon-only controls have labels: play/pause has `aria-label` "Play" or "Pause", following the state; mute has "Mute" with `aria-pressed`; the download button has "Download audio". Icons are `aria-hidden`.
- The transcript toggle carries `aria-expanded`.
- **Known gaps in 1.0:**
  - The progress and volume bars work with a pointer only. They have no keyboard control and no `slider` role. If you need keyboard seeking, add your own buttons that call the [API](#javascript-api), for example `player.progress = 30` (seconds).
  - The visible labels and the ARIA labels are English and can't be configured.

## Limitations and FAQ

**Can I change `src`, `duration` or `pdf` after the player is on the page?**
No. The element reads its attributes and children once, when it connects; it has no `observedAttributes`. To change the track, replace the element with a new one.

**Can I move a player to another place in the DOM?**
No, re-parenting is not supported. On the first connect, the `<source>` children move into the shadow DOM. A moved element reconnects without them and throws. Removing a player and inserting fresh markup is fine.

**Does it work with no `<source>`?**
No. At least one `<source>` is required.

**Seeking jumps back to the start.**
The server must support HTTP range requests (`Accept-Ranges: bytes`). GitHub Pages, CDNs and the common web servers (nginx, Apache) do. Python's `python3 -m http.server` doesn't, so seeking fails there; use another local server, for example `npx http-server`.

**Why does the total time read `--` until I press play?**
`preload="none"` means nothing, not even the metadata, is fetched until play. Pass the `duration` attribute if you know the length.

**Why does starting one player stop another?**
Only one player plays at a time, by design. This can't be configured in 1.0.

**Can I put user-submitted HTML in `<transcript>`?**
Only after you sanitise it. The transcript is inserted as HTML. Attribute values (`src`, `pdf`, `data-download-source`) are escaped; the transcript's content is not.

**Does it work with server-side rendering (Next.js, Nuxt, Astro…)?**
Render the markup on the server. Import the script **only on the client**: it uses `HTMLElement` and `DOMParser`, which don't exist in Node. For example, use a client-only `<script>`, a dynamic `import()` inside `onMounted`/`useEffect`, or Astro's `<script>` tag.

**Does it work in React, Vue or Svelte?**
Yes, as you would use any custom element. Pass the children as markup, and listen to the events with `addEventListener` on a ref.

More internals, for contributors: [`docs/architecture.md`](docs/architecture.md) and [`docs/decisions.md`](docs/decisions.md).

## Development

```bash
npm install       # esbuild, the only dev dependency
npm run build     # src/CustomAudioPlayer.js → dist/
npx http-server   # or any static server with range-request support; then open /demo/
```

`dist/` is committed, so CDNs that serve straight from GitHub work. Rebuild it before you tag a release.

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) © 2026 Arkadii Vodolazskyi
