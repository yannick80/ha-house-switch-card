/* House Switch Card – a plain on/off key without a label: one drawn symbol
   (television, lamp, ceiling light, light strip, light bar, desk, game
   controller or a power sign) that lights up while the entity is on.
   A tap toggles, a long press opens more-info. Syntax <= ES2019. */
(function () {
"use strict";
const CARD = "house-switch-card";
const VERSION = "0.2.2";
const HOLD_MS = 500;
const SYMBOLS = ["tv", "lamp", "ceiling", "strip", "bar_left", "bar_right", "desk", "gaming", "power"];

const STRINGS = {
  de: { on: "an", off: "aus", offline: "nicht erreichbar", form: { entity: "Entität", symbol: "Symbol", name: "Name (nur für Vorleser)" }, symbols: { auto: "Automatisch", tv: "Fernseher", lamp: "Lampe", ceiling: "Deckenleuchte", strip: "Lichtband", bar_left: "Lichtleiste links", bar_right: "Lichtleiste rechts", desk: "Schreibtisch", gaming: "Spielkonsole", power: "Ein/Aus" } },
  en: { on: "on", off: "off", offline: "unavailable", form: { entity: "Entity", symbol: "Symbol", name: "Name (screen readers only)" }, symbols: { auto: "Automatic", tv: "Television", lamp: "Lamp", ceiling: "Ceiling light", strip: "Light strip", bar_left: "Light bar, left", bar_right: "Light bar, right", desk: "Desk", gaming: "Game console", power: "Power" } },
};

function langOf(hass) {
  const l = (hass && ((hass.locale && hass.locale.language) || hass.language)) || "en";
  return String(l).toLowerCase();
}
function strings(hass) {
  return STRINGS[langOf(hass).split("-")[0]] || STRINGS.en;
}

// Which drawing fits: the configured one, else guessed from the entity
function symbolOf(config, attributes) {
  if (SYMBOLS.indexOf(config.symbol) >= 0) return config.symbol;
  const id = String(config.entity || "");
  const hay = (id + " " + ((attributes && attributes.friendly_name) || "") + " " + (config.name || "")).toLowerCase();
  const isLight = id.indexOf("light.") === 0;
  if (isLight) {
    if (/strip|lichtband/.test(hay)) return "strip";
    if (/lightbar|lichtleiste|(^|[^a-z])play([^a-z]|$)/.test(hay)) return /recht|right/.test(hay) ? "bar_right" : "bar_left";
    if (/decke|ceiling/.test(hay)) return "ceiling";
  }
  if (/fernseh|television|(^|[^a-z])tv([^a-z]|$)/.test(hay)) return "tv";
  if (isLight) return "lamp";
  if (/gaming|playstation|xbox|konsole|console/.test(hay)) return "gaming";
  if (/schreibtisch|desk/.test(hay)) return "desk";
  return "power";
}

// What the card shows, from the state alone
function model(hass, config) {
  const t = strings(hass);
  const st = hass.states[config.entity];
  const ok = !!st && st.state !== "unavailable" && st.state !== "unknown";
  const a = (st && st.attributes) || {};
  const on = ok && st.state !== "off" && st.state !== "idle" && st.state !== "standby";
  const rgb = Array.isArray(a.rgb_color) && a.rgb_color.length === 3 ? a.rgb_color.map((v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0)))) : null;
  const name = config.name || a.friendly_name || config.entity;
  return {
    symbol: symbolOf(config, a),
    on,
    gone: !ok,
    color: on && rgb ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` : "",
    label: `${name}: ${!ok ? t.offline : on ? t.on : t.off}`,
  };
}

const STYLE = `
  :host { display: block; height: 100%; }
  ha-card {
    --sw-muted: var(--secondary-text-color, #9b9b9b);
    --sw-accent: var(--primary-color, #03a9f4);
    --sw-press: rgba(127, 127, 127, 0.16);
    /* dark theme: quiet colours, as the window of house-cover-card */
    --sw-body: #5d636b;
    --sw-dark: #2a2e33;
    --sw-idle: #40454c;
    --sw-screen-a: #2a629c;
    --sw-screen-b: #6ea3d0;
    --sw-light: #f0b95a;
    --sw-glow: 0.3;
    height: 100%; min-height: 56px; box-sizing: border-box; overflow: hidden;
  }
  ha-card.light {
    --sw-body: #9aa3ad; --sw-dark: #5f6871; --sw-idle: #d3d7dc;
    --sw-screen-a: #5aa9ee; --sw-screen-b: #cfe8ff; --sw-light: #ffb732; --sw-glow: 0.45;
  }
  ha-card.hint { padding: 16px; font-size: 14px; color: var(--sw-muted); height: auto; }
  button {
    width: 100%; height: 100%; min-height: 56px; margin: 0; padding: 10px; box-sizing: border-box;
    border: none; background: transparent; cursor: pointer; border-radius: inherit;
    display: flex; align-items: center; justify-content: center;
    touch-action: manipulation; -webkit-tap-highlight-color: transparent; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none;
  }
  button:focus { outline: none; }
  button:focus-visible { outline: 2px solid #42a5f5; outline-offset: -3px; }
  button:active { background: var(--sw-press); }
  svg { height: 100%; max-height: 84px; width: auto; max-width: 100%; pointer-events: none; display: block; }
  .gone svg { opacity: 0.4; }

  .body { fill: var(--sw-body); }
  .dark { fill: var(--sw-dark); }
  .lit, .glow, .shine { transition: opacity 0.35s ease; }
  .glow, .shine { opacity: 0; }
  .on .shine { opacity: 1; }
  .on .glow { opacity: var(--sw-glow); }

  /* a screen is dark until it is on */
  .screen-off { fill: var(--sw-dark); }
  .lit { opacity: 0; }
  .on .lit { opacity: 1; }
  .reflex { fill: #fff; opacity: 0.1; }

  /* lights: the part that shines takes the colour of the light */
  .shade { fill: var(--sw-idle); transition: fill 0.35s ease; }
  .on .shade { fill: var(--sw-light); }
  .band, .led, .aura { fill: none; stroke-linecap: round; stroke-linejoin: round; }
  .band { stroke: var(--sw-body); stroke-width: 10; }
  .led { stroke: var(--sw-idle); stroke-width: 4; stroke-dasharray: 0 8.5; transition: stroke 0.35s ease; }
  .on .led { stroke: var(--sw-light); }
  .aura { stroke: var(--sw-light); stroke-width: 20; }

  /* game controller: the keys light up */
  .key { fill: var(--sw-idle); transition: fill 0.35s ease; }
  .on .key { fill: var(--sw-accent); }

  /* power sign */
  .ring { fill: none; stroke: var(--sw-idle); stroke-width: 5; stroke-linecap: round; transition: stroke 0.35s ease; }
  .power.on .ring { stroke: var(--sw-accent); }
`;

const NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}
function gradient(defs, kind, id, attrs, stops) {
  const g = svgEl(kind, Object.assign({ id }, attrs), defs);
  stops.forEach((s) => {
    const stop = svgEl("stop", { offset: s[0] }, g);
    stop.setAttribute("style", `stop-color:${s[1]};stop-opacity:${s[2] === undefined ? 1 : s[2]}`);
  });
}

const DRAW = {
  tv(svg, defs) {
    gradient(defs, "linearGradient", "scr", { x1: "0", y1: "0", x2: "1", y2: "1" }, [["0", "var(--sw-screen-a)"], ["1", "var(--sw-screen-b)"]]);
    gradient(defs, "radialGradient", "amb", { cx: "0.5", cy: "0.5", r: "0.5" }, [["0", "var(--sw-screen-b)", 1], ["1", "var(--sw-screen-b)", 0]]);
    svgEl("ellipse", { class: "glow", cx: 32, cy: 29, rx: 32, ry: 25, fill: "url(#amb)" }, svg);
    svgEl("rect", { class: "body", x: 27, y: 44, width: 10, height: 8 }, svg);
    svgEl("rect", { class: "body", x: 17, y: 51, width: 30, height: 4, rx: 2 }, svg);
    svgEl("rect", { class: "body", x: 4, y: 10, width: 56, height: 37, rx: 5 }, svg);
    svgEl("rect", { class: "screen-off", x: 7, y: 13, width: 50, height: 31, rx: 2.5 }, svg);
    const lit = svgEl("g", { class: "lit" }, svg);
    svgEl("rect", { x: 7, y: 13, width: 50, height: 31, rx: 2.5, fill: "url(#scr)" }, lit);
    svgEl("path", { class: "reflex", d: "M9.5 13h17L11 44H9.5A2.5 2.5 0 0 1 7 41.500V15.500A2.5 2.5 0 0 1 9.500 13z" }, lit);
  },
  lamp(svg, defs) {
    gradient(defs, "radialGradient", "halo", { cx: "0.5", cy: "0.5", r: "0.5" }, [["0", "var(--sw-light)", 1], ["1", "var(--sw-light)", 0]]);
    svgEl("ellipse", { class: "glow", cx: 32, cy: 26, rx: 32, ry: 26, fill: "url(#halo)" }, svg);
    svgEl("rect", { class: "body", x: 30.5, y: 35, width: 3, height: 19 }, svg);
    svgEl("rect", { class: "body", x: 21, y: 53, width: 22, height: 4, rx: 2 }, svg);
    svgEl("path", { class: "shade", d: "M24.5 9h15a2 2 0 0 1 1.900 1.400l8 23A2 2 0 0 1 47.500 36h-31a2 2 0 0 1-1.900-2.600l8-23A2 2 0 0 1 24.500 9z" }, svg);
    svgEl("path", { class: "shine", fill: "#fff", "fill-opacity": "0.28", d: "M25 12h6l-6 21h-7z" }, svg);
  },
  // a flat panel under the ceiling, its light falls down
  ceiling(svg, defs) {
    gradient(defs, "linearGradient", "fall", { x1: "0", y1: "0", x2: "0", y2: "1" }, [["0", "var(--sw-light)", 1], ["1", "var(--sw-light)", 0]]);
    const g = svgEl("g", { transform: "translate(0 7)" }, svg);
    svgEl("path", { class: "glow", d: "M13 22h38l10 32H3z", fill: "url(#fall)" }, g);
    svgEl("rect", { class: "body", x: 4, y: 6, width: 56, height: 4, rx: 2 }, g);
    svgEl("rect", { class: "body", x: 26, y: 9, width: 12, height: 4 }, g);
    svgEl("path", { class: "body", d: "M11 12h42v4H11z" }, g);
    svgEl("path", { class: "shade", d: "M11 16h42v2a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5z" }, g);
  },
  // a band of LEDs laid in a loop
  strip(svg) {
    const d = "M9 17h35a8 8 0 0 1 0 16H20a8 8 0 0 0 0 16h35";
    svgEl("path", { class: "glow aura", d }, svg);
    svgEl("path", { class: "band", d }, svg);
    svgEl("path", { class: "led", d }, svg);
  },
  // as a pair they shine outwards, away from the screen between them
  bar_left(svg, defs) { DRAW.bar(svg, defs, true); },
  bar_right(svg, defs) { DRAW.bar(svg, defs, false); },
  // a standing light bar that shines to one side
  bar(svg, defs, mirror) {
    gradient(defs, "linearGradient", "beam", { x1: "0", y1: "0", x2: "1", y2: "0" }, [["0", "var(--sw-light)", 1], ["1", "var(--sw-light)", 0]]);
    const g = svgEl("g", mirror ? { transform: "translate(64 0) scale(-1 1)" } : {}, svg);
    // the bar stands in the middle; only the side it shines to differs
    svgEl("path", { class: "glow", d: "M36 11L64 3v58L36 51z", fill: "url(#beam)" }, g);
    svgEl("rect", { class: "body", x: 20, y: 53, width: 24, height: 4, rx: 2 }, g);
    svgEl("rect", { class: "body", x: 26, y: 7, width: 12, height: 48, rx: 6 }, g);
    svgEl("rect", { class: "shade", x: 32, y: 11, width: 4, height: 40, rx: 2 }, g);
  },
  // a desk with a monitor on it
  desk(svg, defs) {
    gradient(defs, "linearGradient", "scr", { x1: "0", y1: "0", x2: "1", y2: "1" }, [["0", "var(--sw-screen-a)"], ["1", "var(--sw-screen-b)"]]);
    gradient(defs, "radialGradient", "amb", { cx: "0.5", cy: "0.5", r: "0.5" }, [["0", "var(--sw-screen-b)", 1], ["1", "var(--sw-screen-b)", 0]]);
    svgEl("ellipse", { class: "glow", cx: 32, cy: 20, rx: 30, ry: 20, fill: "url(#amb)" }, svg);
    svgEl("rect", { class: "body", x: 30, y: 30, width: 4, height: 8 }, svg);
    svgEl("rect", { class: "body", x: 24, y: 35, width: 16, height: 3, rx: 1.5 }, svg);
    svgEl("rect", { class: "body", x: 15, y: 6, width: 34, height: 25, rx: 3.5 }, svg);
    svgEl("rect", { class: "screen-off", x: 17.5, y: 8.5, width: 29, height: 20, rx: 1.5 }, svg);
    const lit = svgEl("g", { class: "lit" }, svg);
    svgEl("rect", { x: 17.5, y: 8.5, width: 29, height: 20, rx: 1.5, fill: "url(#scr)" }, lit);
    svgEl("path", { class: "reflex", d: "M19 8.5h10l-9 20h-1a1.500 1.500 0 0 1-1.500-1.500V10A1.500 1.500 0 0 1 19 8.500z" }, lit);
    svgEl("rect", { class: "body", x: 3, y: 38, width: 58, height: 5, rx: 2 }, svg);
    svgEl("rect", { class: "body", x: 8, y: 42, width: 4, height: 17, rx: 1 }, svg);
    svgEl("rect", { class: "body", x: 52, y: 42, width: 4, height: 17, rx: 1 }, svg);
  },
  // a game controller, its keys light up
  gaming(svg, defs) {
    gradient(defs, "radialGradient", "play", { cx: "0.5", cy: "0.5", r: "0.5" }, [["0", "var(--sw-accent)", 1], ["1", "var(--sw-accent)", 0]]);
    svgEl("ellipse", { class: "glow", cx: 32, cy: 31, rx: 32, ry: 26, fill: "url(#play)" }, svg);
    const g = svgEl("g", { transform: "translate(0 -4.500)" }, svg);
    svgEl("path", { class: "body", d: "M18 20h28c7 0 11 5 12.500 12l2.500 12c1 5-2 9-6 9-3.500 0-5.500-2-7.500-5l-2.500-4H20l-2.500 4c-2 3-4 5-7.500 5-4 0-7-4-6-9l2.500-12c1.500-7 5.500-12 11.500-12z" }, g);
    svgEl("rect", { class: "dark", x: 17.5, y: 26, width: 5, height: 13, rx: 1 }, g);
    svgEl("rect", { class: "dark", x: 13.5, y: 30, width: 13, height: 5, rx: 1 }, g);
    [[44, 27], [49.5, 32.5], [44, 38], [38.5, 32.5]].forEach((c) => svgEl("circle", { class: "key", cx: c[0], cy: c[1], r: 2.7 }, g));
  },
  power(svg) {
    svgEl("path", { class: "ring", d: "M21 17.500a19 19 0 1 0 22 0" }, svg);
    svgEl("path", { class: "ring", d: "M32 8v22" }, svg);
  },
};

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

class HouseSwitchCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._layout = null;
  }
  static getStubConfig(hass) {
    const ids = Object.keys((hass && hass.states) || {});
    const id = ids.filter((i) => i.indexOf("light.") === 0)[0] || ids.filter((i) => i.indexOf("switch.") === 0)[0];
    return id ? { entity: id } : {};
  }
  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: {} } },
        { name: "symbol", selector: { select: { mode: "dropdown", options: ["auto"].concat(SYMBOLS).map((v) => ({ value: v, label: STRINGS.en.symbols[v] })) } } },
        { name: "name", selector: { text: {} } },
      ],
      computeLabel: (s, hass) => strings(hass).form[s.name],
    };
  }
  setConfig(config) {
    if (!config.entity || String(config.entity).indexOf(".") < 1) throw new Error("'entity' is required");
    this._config = config;
    this._layout = null;
    if (this._hass) this._safeUpdate();
  }
  set hass(hass) {
    this._hass = hass;
    if (this._config) this._safeUpdate();
  }
  // A render error is shown in the card instead of leaving it empty
  _safeUpdate() {
    try {
      this._render();
    } catch (err) {
      console.error(CARD, err);
      this._layout = null;
      const root = this.shadowRoot;
      root.textContent = "";
      root.appendChild(el("style", "", STYLE));
      root.appendChild(el("ha-card", "hint", `${CARD}: ${err && err.message ? err.message : err}`));
    }
  }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: 6, rows: 2, min_columns: 2, min_rows: 1 }; }

  _moreInfo() {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._config.entity }, bubbles: true, composed: true }));
  }
  _toggle() {
    this._hass.callService("homeassistant", "toggle", { entity_id: this._config.entity });
  }
  // The DOM is built once and painted in place: replacing a pressed key would swallow the tap
  _build(data) {
    const root = this.shadowRoot;
    root.textContent = "";
    root.appendChild(el("style", "", STYLE));
    const card = root.appendChild(el("ha-card"));
    const b = card.appendChild(el("button"));
    b.type = "button";
    const svg = svgEl("svg", { viewBox: "0 0 64 64", "aria-hidden": "true" }, b);
    DRAW[data.symbol](svg, svgEl("defs", {}, svg));
    // tap = toggle, long press = more-info (the click after a long press is dropped)
    let timer = 0;
    let held = false;
    const clear = () => { if (timer) clearTimeout(timer); timer = 0; };
    b.addEventListener("pointerdown", () => {
      held = false;
      clear();
      timer = setTimeout(() => { timer = 0; held = true; this._moreInfo(); }, HOLD_MS);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => b.addEventListener(ev, clear));
    b.addEventListener("contextmenu", (ev) => ev.preventDefault());
    b.addEventListener("click", () => {
      if (held) { held = false; return; }
      this._toggle();
    });
    this._dom = { card, b, svg };
  }
  _render() {
    const hass = this._hass;
    const data = model(hass, this._config);
    if (data.symbol !== this._layout) {
      this._build(data);
      this._layout = data.symbol;
    }
    const d = this._dom;
    const light = hass.themes && hass.themes.darkMode === false;
    const cls = light ? "light" : "";
    if (d.card.className !== cls) d.card.className = cls;
    const state = data.symbol + (data.gone ? " gone" : data.on ? " on" : "");
    if (d.b.className !== state) d.b.className = state;
    d.b.setAttribute("aria-label", data.label);
    d.b.setAttribute("aria-pressed", data.on ? "true" : "false");
    // a coloured light paints the lamp in its own colour
    if (data.color) d.svg.style.setProperty("--sw-light", data.color);
    else d.svg.style.removeProperty("--sw-light");
  }
}

if (!customElements.get(CARD)) customElements.define(CARD, HouseSwitchCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD)) {
  window.customCards.push({ type: CARD, name: "House Switch Card", description: "An on/off key without a label: a drawn symbol (television, lamp, light strip, desk, game controller …) that lights up", preview: true, documentationURL: "https://github.com/yannick80/ha-house-switch-card" });
}
console.info(`%c ${CARD} %c ${VERSION} `, "color:#fff;background:#555;font-weight:700", "color:#555;background:#eee");

// Test hook: only active when evaluated with a CommonJS-style `module` (node tests)
if (typeof module !== "undefined" && module && module.exports) module.exports = { HouseSwitchCard, model, symbolOf, STRINGS, SYMBOLS };
})();
