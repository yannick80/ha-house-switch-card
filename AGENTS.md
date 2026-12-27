# AGENTS.md – ha-house-switch-card

Dashboard card for one entity that is only switched on and off: a key
without a label, as large as a button card, with one drawn symbol
(television, lamp, ceiling light, light strip, light bar, desk, game
controller or power sign) that lights up while the entity is on.
Distributed through HACS as a **Dashboard** (plugin) repository. Sister
project of ha-house-cover-card and ha-house-room-card; same rules.

## Working agreement

- Work on a feature branch. Commit locally, never push. Push, tags on remotes
  and GitHub releases only on explicit request.
- Commit as the agent with the attribution trailers the session provides.
- Release = two commits: the change, then `vX.Y.Z -- <summary>` that bumps
  `VERSION` in `dist/house-switch-card.js` and moves the CHANGELOG entry from
  *Unreleased* to the new version. Annotated tag `vX.Y.Z` locally.
  The release workflow refuses a tag that does not match `VERSION`.
- Semver: feature = minor, fix = patch.
- TDD: every bug gets a regression test that fails on the old code (check it).
- Never claim "tested in Home Assistant" when only the node tests and a
  mocked browser ran.
- Never put entity IDs or addresses of a household into this repo.

## Project structure

```
dist/house-switch-card.js  the card (single file, no build step, no deps)
tests/card.test.mjs        node tests (minimal globals, no DOM)
hacs.json                  HACS metadata (filename, min. HA version)
.github/workflows/         validate.yml (HACS, syntax, tests), release.yml
docs/                      preview.html + render-previews.sh -> README images
README.md, CHANGELOG.md, LICENSE
```

## Card rules

- Whole file in `(function () { … })();`, syntax ≤ ES2019 (no `?.`, `??`,
  logical assignment, `.at()`, `replaceAll`, `replaceChildren`, `#private`,
  regex lookbehind).
- No `color-mix()` without a plain fallback directly before it; no flex/grid
  `gap`, no `inset`, no `aspect-ratio`. Transparent colours as `rgba()`: the
  Shelly wall displays drop the alpha of 8-digit hex.
- Registration guarded (`customElements.get`, `window.customCards` by type).
- Render errors are caught and shown in the card (`_safeUpdate`).
- The card stays this simple on purpose: no label, no text, no scenes, no
  second control. One symbol, on or off.
- The card calls only `homeassistant.toggle`, on a tap, for its own entity.
  A long press (500 ms) opens more-info and must not toggle.
- The DOM is built once (`_build`) and painted in place (`_render`):
  replacing a pressed key would swallow the tap. It is rebuilt only when the
  symbol changes.
- The symbols are drawn in `DRAW` as inline SVG in a 64 × 64 box; their
  colours are `--sw-*` variables in `STYLE`. The defaults are the quiet ones
  for a dark theme; brighter ones for a light theme
  (`hass.themes.darkMode === false`).
- All logic (`model`, `symbolOf`) is DOM-free and exported through the test
  hook.
- The editor is `getConfigForm` (HA builds the form); no own editor element.

## Tests

```sh
ELECTRON_RUN_AS_NODE=1 "/Applications/Visual Studio Code.app/Contents/MacOS/Code" --test tests/*.mjs
```

Visual check: `docs/preview.html` with a mocked `ha-card`, dark and light
(launch entry `house-switch-preview`, port 8807). The keys work there.
