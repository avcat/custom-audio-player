# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project follows
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-18

First public release of `<custom-audio-player>`. The component has been used in production on a podcast site, and this
release packages it for general use.

### Added

- The `<custom-audio-player>` web component: play/pause, seek (click and drag), volume, mute, a transcript panel,
  audio and PDF download links, and one active player per page.
- Attributes `duration`, `download`, `pdf` and `data-download-source`. The component reflects `state`, `muted` and
  `opened`.
- JavaScript API: the `state`, `playing`, `muted`, `volume`, `progress`, `opened`, `sources` and `pdf` properties, and
  the `play()`, `pause()`, `togglePlaying()`, `toggleMuted()` and `toggleTranscript()` methods.
- Events: `statechange`, `audioplay`, `audioprogress`, `audiocomplete`, `transcripttoggle` and `audiodownload`. All of
  them bubble and are `composed`.
- Theming with 25 CSS variables and a neutral default palette. New variables for colours that used to be fixed:
  `--color-hover`, `--color-transcript-bg`, `--color-pdf` and `--color-pdf-hover`. `--color-total` now applies to the
  total time.
- A `part` name on every inner element, for `::part()` styling.
- Builds in `dist/`: an ES module (readable and minified) and a minified IIFE that sets `window.CustomAudioPlayer`.
- Accessibility: `aria-label` on the icon-only controls (the play/pause label follows the state), `aria-pressed` on
  mute, `aria-expanded` on the transcript toggle, `aria-hidden` icons, and `type="button"` on every button.
- A demo page with install instructions and live examples, deployed to GitHub Pages.

### Security

- Values interpolated into attributes in the shadow DOM (audio URL, PDF URL, file names, `data-download-source`) are
  now HTML-escaped.
- The PDF link opens with `rel="noopener"`.

### Fixed

- Loading the script twice no longer throws: registration is guarded.
- A blocking `<script>` in `<head>` no longer breaks the player: it waits for the document to finish parsing.
- In custom themes, button text now inherits the player's colour.

[1.0.0]: https://github.com/avcat/custom-audio-player/releases/tag/v1.0.0
