# Decisions

Choices where the code looks wrong, or where the obvious alternative would break something. Each one is numbered for
good; numbers are never reused. Read the relevant entry before you "fix" one of these.

## D-001 — No `loading` attribute on the `<audio>`

The `<audio>` is built with `preload="none"` and **no `loading` attribute**. Adding `loading="lazy"` looks like a free
win: it would defer loading until the player nears the viewport, on top of what `preload="none"` already saves.

**It breaks playback in Chromium browsers.** It was added once, shipped, and removed again for exactly that reason.
The comment in `#getAudioHtml()` now warns against it.

Rules out: lazy-loading the `<audio>` element. Any future attempt needs testing in Chromium specifically, not only in
Firefox.

## D-002 — `progress` reads as a percentage and writes as seconds

`get progress()` returns `currentTime / duration * 100`, a **percentage**. `set progress(n)` treats `n` as **seconds**
and assigns it to `currentTime`, clamped to `[0, duration]`.

This looks like a plain bug, and making the two symmetrical looks like the obvious clean-up.

**It is the documented public API**, and existing integrations are built on it. "Fixing" the setter to take a
percentage would silently change every seek: code that seeks to `30` would jump to 30 % of the track instead of 0:30.
**Nothing would throw and nothing would log**; the audio would just play from the wrong place.

The reasoning behind the asymmetry: reading a percentage is what a progress UI needs, and writing seconds is what
"jump to a chapter" or "skip 30 seconds" needs. Seconds also work before the metadata has loaded (`preload="none"`),
when a percentage can't be converted.

Rules out: quietly normalising the setter. A change would need a new, separately named API (for example a
`currentTime` property) plus a major version bump before the old behaviour could go.

## D-003 — `dist/` is committed

Built files usually stay out of git. Here they are committed, because two of the supported ways to use the player
read straight from the repository: jsDelivr's `/gh/avcat/custom-audio-player@<tag>/dist/…` endpoint, and the GitHub
Pages copy at `/dist/…`. npm is optional for this project, so the repository itself has to be a complete release.

Rules out: adding `dist/` to `.gitignore`. Rebuild and commit `dist/` together with every source change.

## D-004 — Guarded define and a default export

`customElements.define()` throws if the name is already taken. Pages often end up loading a component twice: a CDN
`<script>` plus a bundled copy, or two widgets that each ship it. So the define is wrapped in
`if (!customElements.get('custom-audio-player'))`, and the second copy becomes a no-op.

The class is also the module's `export default`, so the same file works as a side-effect import (`import '…'`) and as
a named reference (`import CustomAudioPlayer from '…'`). The IIFE build sets `window.CustomAudioPlayer` for pages
without modules.

Rules out: registering under a different name automatically, or throwing on a double load.

## D-005 — Wait for parsing when connected without children

A blocking `<script>` in `<head>` defines the element before its children are parsed, so `connectedCallback()` sees an
empty element (see [architecture.md](architecture.md#connecting-before-the-children-are-parsed)). Instead of telling
every user to add `defer`, the component waits for `DOMContentLoaded` when `document.readyState === 'loading'` and no
`<source>` has been parsed yet.

Alternatives that were considered and rejected:

- A `MutationObserver` on the element: more code, and it still has to guess when the children are "done".
- Rendering immediately and re-rendering when the children arrive: the render moves `<source>` nodes (see the
  re-parenting note), so rendering twice is not safe.

Rules out: removing the guard "because everyone uses `defer`". Snippets get pasted into `<head>`.
