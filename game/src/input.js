// Input: mouse, touch and keyboard. Clicks are mapped from the page into the
// game's 1280x720 space; hovering a hotspot shows its name and a pointer
// cursor, so the cursor always says what answers back.
import { HOTSPOTS } from "./story.js";

const GAME_W = 1280;
const GAME_H = 720;

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * GAME_W,
    y: ((clientY - rect.top) / rect.height) * GAME_H,
  };
}

export function hitHotspot(scene, gx, gy) {
  const list = HOTSPOTS[scene] || [];
  return list.find((h) => gx >= h.x && gx <= h.x + h.w && gy >= h.y && gy <= h.y + h.h) || null;
}

export function attachInput(canvas, state, actions) {
  const tooltip = document.getElementById("tooltip");

  function showTooltip(hotspot, clientX, clientY) {
    if (!tooltip) return;
    if (!hotspot) {
      tooltip.hidden = true;
      return;
    }
    tooltip.textContent = hotspot.label;
    tooltip.hidden = false;
    const stage = document.getElementById("stage");
    const rect = stage ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    tooltip.style.left = `${clientX - rect.left + 14}px`;
    tooltip.style.top = `${clientY - rect.top + 12}px`;
  }

  canvas.addEventListener("pointermove", (event) => {
    if (!state.started || state.won) {
      state.hover = null;
      showTooltip(null);
      return;
    }
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    const hotspot = hitHotspot(state.scene, x, y);
    state.hover = hotspot;
    canvas.style.cursor = hotspot ? "pointer" : "default";
    showTooltip(hotspot, event.clientX, event.clientY);
  });

  canvas.addEventListener("pointerleave", () => {
    state.hover = null;
    showTooltip(null);
  });

  canvas.addEventListener("click", (event) => {
    if (!state.started) {
      actions.onStart();
      return;
    }
    if (state.won) return;
    if (state.dialogue) {
      actions.onCloseDialogue();
      return;
    }
    const { x, y } = toGameCoords(canvas, event.clientX, event.clientY);
    const hotspot = hitHotspot(state.scene, x, y);
    if (hotspot) actions.onHotspot(hotspot.id);
    else actions.onBackground();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (state.dialogue) actions.onCloseDialogue();
      return;
    }
    if (event.key === "m" || event.key === "M") {
      actions.onToggleMute();
      return;
    }
    const slot = ["1", "2", "3", "4"].indexOf(event.key);
    if (slot >= 0) actions.onSelectSlot(slot);
  });
}
