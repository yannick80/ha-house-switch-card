// node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => undefined, define: () => {} };
globalThis.window = {};
globalThis.document = {};
const require = createRequire(import.meta.url);
const { model, symbolOf, SYMBOLS, STRINGS } = require("../dist/house-switch-card.js");

const hass = (id, state, attributes) => ({ locale: { language: "de" }, states: { [id]: { state, attributes: attributes || {} } } });

test("on and off", () => {
  assert.equal(model(hass("switch.x", "on"), { entity: "switch.x" }).on, true);
  assert.equal(model(hass("switch.x", "off"), { entity: "switch.x" }).on, false);
  assert.equal(model(hass("media_player.x", "playing"), { entity: "media_player.x" }).on, true);
  assert.equal(model(hass("media_player.x", "standby"), { entity: "media_player.x" }).on, false);
});

test("unavailable or missing is neither on nor coloured", () => {
  const m = model(hass("light.x", "unavailable", { rgb_color: [1, 2, 3] }), { entity: "light.x" });
  assert.ok(m.gone && !m.on);
  assert.equal(m.color, "");
  assert.ok(model({ locale: { language: "de" }, states: {} }, { entity: "light.x" }).gone);
});

test("the symbol: configured, else guessed", () => {
  assert.equal(symbolOf({ entity: "switch.x", symbol: "lamp" }, {}), "lamp");
  assert.equal(symbolOf({ entity: "switch.fernseher" }, {}), "tv");
  assert.equal(symbolOf({ entity: "switch.x" }, { friendly_name: "TV Board" }), "tv");
  assert.equal(symbolOf({ entity: "switch.outvalve" }, {}), "power");
  assert.equal(symbolOf({ entity: "light.room" }, {}), "lamp");
  assert.equal(symbolOf({ entity: "switch.x", symbol: "nonsense" }, {}), "power");
});

test("a coloured light gives its colour only while on", () => {
  assert.equal(model(hass("light.x", "on", { rgb_color: [120.4, 150, 300] }), { entity: "light.x" }).color, "rgb(120, 150, 255)");
  assert.equal(model(hass("light.x", "off", { rgb_color: [120, 150, 255] }), { entity: "light.x" }).color, "");
  assert.equal(model(hass("light.x", "on"), { entity: "light.x" }).color, "");
});

test("the label for screen readers names the entity and its state", () => {
  assert.equal(model(hass("light.x", "on", { friendly_name: "Licht" }), { entity: "light.x" }).label, "Licht: an");
  assert.equal(model(hass("light.x", "off"), { entity: "light.x", name: "Lampe" }).label, "Lampe: aus");
  assert.equal(model(hass("light.x", "unavailable"), { entity: "light.x" }).label, "light.x: nicht erreichbar");
});

test("lights and sockets are told apart by their name", () => {
  assert.equal(symbolOf({ entity: "light.office_ceiling_panel" }, {}), "ceiling");
  assert.equal(symbolOf({ entity: "light.x" }, { friendly_name: "Decke" }), "ceiling");
  assert.equal(symbolOf({ entity: "light.tv_lightstrip" }, {}), "strip");
  assert.equal(symbolOf({ entity: "light.play_links" }, {}), "bar_left");
  assert.equal(symbolOf({ entity: "light.x" }, { friendly_name: "Play right" }), "bar_right");
  assert.equal(symbolOf({ entity: "light.display" }, {}), "lamp");
  assert.equal(symbolOf({ entity: "switch.socket_schreibtisch" }, {}), "desk");
  assert.equal(symbolOf({ entity: "switch.x" }, { friendly_name: "Gaming" }), "gaming");
  // a light on the desk stays a lamp, a socket at the ceiling a power sign
  assert.equal(symbolOf({ entity: "light.desk" }, {}), "lamp");
  assert.equal(symbolOf({ entity: "switch.ceiling_fan" }, {}), "power");
});

test("every symbol has a name in both languages", () => {
  SYMBOLS.forEach((s) => { assert.ok(STRINGS.de.symbols[s], s); assert.ok(STRINGS.en.symbols[s], s); });
});
