/* House Switch Card – a plain on/off key without a label: one drawn symbol
   (television, lamp or a power sign) that lights up while the entity is on.
   A tap toggles, a long press opens more-info. Syntax <= ES2019. */
(function () {
"use strict";
const CARD = "house-switch-card";
const VERSION = "0.1.0";
const HOLD_MS = 500;
const SYMBOLS = ["tv", "lamp", "power"];

const STRINGS = {
  de: { on: "an", off: "aus", offline: "nicht erreichbar", form: { entity: "Entität", symbol: "Symbol", name: "Name (nur für Vorleser)" }, symbols: { auto: "Automatisch", tv: "Fernseher", lamp: "Lampe", power: "Ein/Aus" } },
  en: { on: "on", off: "off", offline: "unavailable", form: { entity: "Entity", symbol: "Symbol", name: "Name (screen readers only)" }, symbols: { auto: "Automatic", tv: "Television", lamp: "Lamp", power: "Power" } },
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
  if (/fernseh|television|(^|[^a-z])tv([^a-z]|$)/.test(hay)) return "tv";
  if (id.indexOf("light.") === 0) return "lamp";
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

  /* television: the screen is dark until it is on */
  .screen-off { fill: var(--sw-dark); }
  .tv .lit { opacity: 0; }
  .tv.on .lit { opacity: 1; }
  .reflex { fill: #fff; opacity: 0.1; }

  /* lamp: the shade takes the colour of the light */
  .shade { fill: var(--sw-idle); transition: fill 0.35s ease; }
  .lamp.on .shade { fill: var(--sw-light); }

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
  window.customCards.push({ type: CARD, name: "House Switch Card", description: "An on/off key without a label: a drawn television, lamp or power sign that lights up", preview: true, documentationURL: "https://github.com/yannick80/ha-house-switch-card" });
}
console.info(`%c ${CARD} %c ${VERSION} `, "color:#fff;background:#555;font-weight:700", "color:#555;background:#eee");

// Test hook: only active when evaluated with a CommonJS-style `module` (node tests)
if (typeof module !== "undefined" && module && module.exports) module.exports = { HouseSwitchCard, model, symbolOf, STRINGS, SYMBOLS };
})();
