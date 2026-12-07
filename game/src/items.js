// Inventory: the satchel strip at the bottom of the screen. Items are plain
// ids; this module owns the add/remove/has rules and the item icons.
import { ITEMS } from "./story.js";

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function itemBlurb(id) {
  return ITEMS[id] ? ITEMS[id].blurb : "";
}

export function itemIcon(id) {
  return ITEMS[id] ? ITEMS[id].svg : "";
}
