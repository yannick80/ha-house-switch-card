# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow
[Semantic Versioning](https://semver.org/).

## Unreleased

## 0.2.2 - 2026-12-27

### Changed

- The light bars stand in the middle of the key; left and right differ
  only in the side they shine to.

## 0.2.1 - 2026-12-27

### Changed

- The two light bars swapped their direction: as a pair they now shine
  outwards, away from the screen between them.

## 0.2.0 - 2026-12-27

### Added

- Six more symbols: a ceiling light, a light strip, a light bar (left and
  right), a desk and a game controller. The light symbols take the colour
  of a coloured light.

### Changed

- `symbol: auto` now also picks these from the name: lights named ceiling,
  strip or play/light bar, switches named desk or gaming/console. Set
  `symbol` to keep another one.

## 0.1.0 - 2026-12-26

### Added

- House switch card (`custom:house-switch-card`): an on/off key without a
  label, as large as a button card. It shows one drawn symbol that lights
  up while the entity is on.
- Three symbols: a television, a lamp and a power sign. Chosen from the
  entity (`symbol: auto`) or set with `symbol`.
- The lamp takes the colour of a coloured light.
- A tap toggles the entity, a long press opens its more-info dialog.
- Quiet colours in a dark theme, brighter ones in a light theme.
- Visual editor; the entity's name and state are read out by screen readers.
