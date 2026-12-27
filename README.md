<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=yannick80&repository=ha-house-switch-card&category=plugin">
    <img alt="Open in the Home Assistant Marketplace" src="https://my.home-assistant.io/badges/marketplace_repository.svg"/>
  </a>
</p>
<p align="center">
  <a href="https://github.com/yannick80/ha-house-switch-card/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/yannick80/ha-house-switch-card?label=release"/></a>
  <a href="https://www.home-assistant.io"><img alt="HA 2024.12+" src="https://img.shields.io/badge/HA-2024.12%2B-blue.svg"/></a>
  <a href="https://github.com/yannick80/ha-house-switch-card/actions/workflows/validate.yml"><img alt="Validate" src="https://img.shields.io/github/actions/workflow/status/yannick80/ha-house-switch-card/validate.yml?branch=main&label=validate"/></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/yannick80/ha-house-switch-card.svg"/></a>
</p>

# House Switch Card

A Home Assistant dashboard card for things that are only switched on and off: a key without a label, as large as a button card, with one drawn symbol that lights up while the entity is on. Made for a small wall panel in a room, where a glance should be enough.

<img alt="The card in several states, dark theme" src="docs/preview.png" width="492"/>

## What the card shows

- **Television:** the screen is dark while it is off and lights up while it is on.
- **Lamp:** the shade is grey while it is off and glows while it is on. A coloured light paints it in its own colour.
- **Ceiling light:** a flat panel under the ceiling, its light falls down.
- **Light strip:** a band of LEDs laid in a loop.
- **Light bar, left and right:** a standing bar that shines to one side; as a pair to the left and right of a screen they shine outwards.
- **Desk:** a desk with a monitor; the screen lights up.
- **Game controller:** its keys light up in the theme's accent colour.
- **Power sign:** for everything else; it takes the theme's accent colour while on.

A tap toggles the entity. A long press opens the entity's own dialog, for example to dim a light.

There is no label on purpose. The entity's name and state are still read out by screen readers.

In a dark theme the symbols use quiet colours, so that they do not glare on a display in a dark room. A light theme gets brighter ones:

<img alt="The card in a light theme" src="docs/preview-light.png" width="492"/>

## Before you start

- Home Assistant 2024.12 or newer.
- An entity that `homeassistant.toggle` can switch: a `switch`, `light`, `input_boolean`, `fan`, `media_player` and so on.

<!-- ha-marketplace:exclude-start -->
## Installation

### Home Assistant 2026.11 and newer (Marketplace)

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=yannick80&repository=ha-house-switch-card&category=plugin)

Or go to **Settings** > **Marketplace** > **Add from link**, enter `https://github.com/yannick80/ha-house-switch-card` (type **Dashboard**), install, and reload the browser.

### Home Assistant 2026.10 and older (HACS)

[![Open in HACS on My Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=yannick80&repository=ha-house-switch-card&category=plugin)

In HACS, add `https://github.com/yannick80/ha-house-switch-card` as a custom repository of type **Dashboard**, download it, and reload the browser.

### Manual installation

1. Copy `house-switch-card.js` to `config/www/`.
2. Under **Settings** > **Dashboards** > three dots > **Resources**, add `/local/house-switch-card.js?v=0.1.0` as **JavaScript module**.
3. Reload the browser. Raise the `?v=` number after each update.
<!-- ha-marketplace:exclude-end -->

## Add the card

Edit the dashboard, **Add card**, search for "House Switch", and pick the entity. Or as YAML:

```yaml
type: custom:house-switch-card
entity: switch.television
```

In a sections view the card takes half the width and two rows, like a button card. It can be made as small as one row.

## Options

| Option | Default | Meaning |
|---|---|---|
| `entity` | required | The entity to switch |
| `symbol` | `auto` | `tv`, `lamp`, `ceiling`, `strip`, `bar_left`, `bar_right`, `desk`, `gaming` or `power`. `auto` reads the entity's id and name: for a `light` "ceiling"/"Decke", "strip" and "play"/"light bar" (with "right"/"rechts" for the right one), else the lamp; "TV", "television" or "Fernseher" give the television; a switch named "desk"/"Schreibtisch" or "gaming"/"console" gives those; the power sign otherwise |
| `name` | the entity's name | Name read out by screen readers; never shown |

## Troubleshooting & FAQ

**The wrong symbol.** Set `symbol` yourself.

**The lamp is yellow although the light is coloured.** The card uses the light's `rgb_color` attribute. Without it the light symbols stay warm yellow.

**The symbol is pale and a tap does nothing.** The entity is unavailable or does not exist.

**The card shows the old version.** Reload with the cache cleared. The browser console shows `house-switch-card x.y.z`.

## For developers

One plain JavaScript file, `dist/house-switch-card.js`, no build step or dependencies. Tests need only Node.js 22: `node --test tests/*.mjs`. Preview images: `sh docs/render-previews.sh` (Google Chrome and Python 3). See [AGENTS.md](AGENTS.md) and [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
