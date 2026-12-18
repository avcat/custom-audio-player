# Architecture

How `src/CustomAudioPlayer.js` is put together, and the traps in it. Read this before you change the component.

**The public API is in the [README](../README.md):** attributes, children, CSS variables, `::part()` names, properties,
methods and events. The README is the contract users read, and this page doesn't repeat it.
[`decisions.md`](decisions.md) records the choices that look wrong but are deliberate.

## Shape

One class and one guarded `customElements.define` at the bottom, plus `export default CustomAudioPlayer`. It has no
dependencies. The source file runs in browsers as-is; `dist/` only bundles it into three formats (see
[Build and release](#build-and-release)).

Three things are **static, so every player on the page shares them**:

- `#stylesheet`: one `CSSStyleSheet` that every instance adopts through `adoptedStyleSheets`. There is no per-instance
  stylesheet: editing `#styles` changes every player at once. Per-instance styling goes through CSS variables and
  `::part()`.
- `#iconStyles`: the icon shapes, built once when the class is defined.
- `#activePlayer`: the instance that is playing now. See [One player at a time](#one-player-at-a-time).

Lifecycle, all in `connectedCallback()`: `#render()` writes the shadow DOM, `#assignComponents()` caches the nodes,
`#assignDefaults()` sets the state, mute, volume and progress, and `#initEventListeners()` wires everything up.
`disconnectedCallback()` undoes it.

## Icons are masked spans, not SVG

The `#iconsHtml` sprite is **never inserted into the DOM.** `DOMParser` parses it once, and each `<symbol>` becomes a
`mask-image` data URI in the shared stylesheet. What renders per instance is an **empty `<span>`** with
`part="icon icon-<name>"`.

Consequences:

- **An icon's colour comes from `background-color`, not `fill`.** The mask cuts the shape out of a coloured box.
  `--color-accent` sets it.
- **You can't style anything inside an icon.** There are no paths in the DOM to target.
- To add an icon, add a `<symbol>` to `#iconsHtml` **and** an entry to the `sizes` map in `#iconStyles`. A symbol
  with no `sizes` entry silently falls back to 24×24.
- Inside the shadow styles, select icons with `[part~="icon-…"]`; `~=` is needed because each icon has two part names.

This design keeps every instance from carrying its own copy of the sprite, because a page can hold many players.

## One player at a time

The static `#activePlayer` holds the instance that is playing. When a new instance starts, the `state` setter pauses the
previous one.

This is **global mutable state shared across instances**, which is why two things matter:

- `disconnectedCallback()` must clear `#activePlayer` when the departing instance holds it. Otherwise a player removed
  while playing stays referenced, and **keeps playing with no UI attached.** Sliders and AJAX "load more" lists remove
  players mid-playback, which is why this clean-up exists.
- Every listener is registered with the `signal` of a per-instance `AbortController`, which is aborted on disconnect.
  **Add new listeners with `{ signal }`, or they will leak.**

## Playback state

`state` (`loaded` | `playing` | `paused`) is the single source of truth, reflected to the `state` attribute that the
CSS keys off. The native `<audio>` events drive it: `play` → `playing`, `pause` → `paused` (only from `playing`),
`ended` → `loaded`. `play()` sets `playing` optimistically and reverts to `paused` if `audio.play()` rejects (autoplay
policy, missing file).

The `state` setter also keeps the play button's `aria-label` in sync. The `muted` and `opened` setters do the same for
`aria-pressed` and `aria-expanded`.

Per play-through bookkeeping (`#playStarted`, `#reachedMilestones`) drives `audioplay` and `audioprogress`. It resets
on `ended` and `emptied`.

## Nothing is fetched until play

The `<audio>` is rendered with `preload="none"`, so a page with many players makes no audio requests on load. As a
result, **the duration is unknown until playback starts**: that is what the `duration` attribute is for. It
lets the page supply the length for display.

For the same reason, `#assignDefaults()` starts in state `loaded` instead of waiting for `loadedmetadata`.

**Do not add a `loading` attribute to the `<audio>`.** See [D-001](decisions.md#d-001--no-loading-attribute-on-the-audio).

## Connecting before the children are parsed

When a classic `<script>` without `defer` runs in `<head>`, the element is defined before the parser reaches
`<custom-audio-player>`. The parser then creates the element and calls `connectedCallback()` **before its children
exist**. Without a guard, `#render()` would find no `<source>`, render no `<audio>`, and `#assignDefaults()` would throw
on `this.#nodes.audio.muted`.

So `connectedCallback()` checks `document.readyState === 'loading'` together with "no `<source>` yet". In that case it
waits for `DOMContentLoaded` once, then runs again if the element is still connected. With `defer`, a module script,
or a script at the end of `<body>`, the guard never triggers.

## Moving the element in the DOM breaks it

`#getAudioHtml()` calls `appendChild` on each light-DOM `<source>`. **`appendChild` moves a node; it doesn't copy it.**
After the first connect, the `<source>` elements are gone from the light DOM. They live in a detached `<audio>` that is
serialised into the shadow root.

Moving a custom element in the DOM fires `disconnectedCallback()` and then `connectedCallback()`. On that second
connect, `querySelectorAll('source')` finds nothing, so no `<audio>` is rendered, `#nodes.audio` stays `null`, and
`#assignDefaults()` throws a `TypeError`. **Re-parenting is not supported** (documented in the README). Removing a player
and inserting fresh markup works.

A fix would keep a copy of the sources (or the original markup) on the instance and re-render from it. It is not
done in 1.0, because it changes what `sources` holds over the element's life.

## Attributes are read once

There is no `observedAttributes` / `attributeChangedCallback`. `duration`, `pdf`, `download` and
`data-download-source` are read in `connectedCallback()` only. This matches how the element is meant to be used (render
the markup once and replace it to change tracks), and it keeps the render path single.

## Markup is escaped, the transcript is not

`#render()` builds the shadow DOM with a template literal and `innerHTML`. Every value interpolated into an
**attribute** (the audio download `href`, the `pdf` URL, both file names, `data-download-source`) goes through
`#escapeAttr()`, which escapes `& " ' < >`. A `"` in a URL can't break out of its attribute.

The `<transcript>` content is copied in **as HTML**, on purpose, because it is meant to hold markup. Sanitise it if it
comes from users. The `<audio>` itself is serialised by the browser (`outerHTML`), which escapes correctly.

## Build and release

- `npm run build` runs `build.mjs` (esbuild, the only dev dependency), which writes:
  - `dist/custom-audio-player.esm.js`: ES module, readable.
  - `dist/custom-audio-player.esm.min.js`: ES module, minified.
  - `dist/custom-audio-player.min.js`: IIFE, minified. A tiny entry also sets `window.CustomAudioPlayer`.
  All three keep `target: es2022` (native private fields) and carry a one-line licence banner.
- `dist/` is **committed**, because jsDelivr's `/gh/` endpoint and GitHub Pages serve files straight from the repo.
  See [D-003](decisions.md#d-003--dist-is-committed).
- The Pages workflow (`.github/workflows/pages.yml`) rebuilds and publishes the repo root, so `/demo/` and `/dist/`
  sit side by side. The root `index.html` redirects to `demo/`.

Release checklist:

1. Bump `version` in `package.json` (the banner reads it) and add a `CHANGELOG.md` entry.
2. `npm run build`, and commit `dist/` with the change.
3. Open `demo/` through a server that supports range requests (`npx http-server`, not `python3 -m http.server`,
   because seeking needs `Range`), and check the examples and the console.
4. Update the pinned version and the SRI hash in the README and in `demo/index.html`:
   `openssl dgst -sha384 -binary dist/custom-audio-player.min.js | openssl base64 -A`.
5. Tag `vX.Y.Z` (annotated), push the commits and the tag. jsDelivr picks the tag up on the first request.

## What the repo doesn't have

- **No automated tests.** The demo page doubles as the manual test bench: every feature has an example, an event log and
  API buttons.
- **No TypeScript types.** A `.d.ts` file would be a welcome addition, as long as `src/` stays plain JavaScript.
- **No translations.** The visible labels ("See Transcript", "Download PDF") and the ARIA labels are English
  string literals in `#render()` and the setters.
