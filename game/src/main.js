// Bootstrap and state machine for Mira and the Midnight Bakery.
// Owns the game state, wires the DOM (dialogue bar, inventory strip, title
// and win overlays) to the canvas, and runs the paint loop.
import { drawScene } from "./paint.js";
import { resolveAction, WIN_TEXT, WIN_TITLE } from "./story.js";
import { addItem, hasItem, itemBlurb, itemIcon, itemName, removeItem } from "./items.js";
import { attachInput } from "./input.js";
import { applyShot } from "./director.js";
import { clickSound, ensureAudio, isMuted, pickupSound, successSound, toggleMute } from "./audio.js";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const dialogueEl = document.getElementById("dialogue");
const speakerEl = document.getElementById("speaker");
const dialogueTextEl = document.getElementById("dtext");
const slotsEl = document.getElementById("slots");
const titleEl = document.getElementById("title");
const winEl = document.getElementById("win");
const winStepsEl = document.getElementById("win-steps");
const muteBtn = document.getElementById("mute");
const againBtn = document.getElementById("again");

const state = {
  scene: "bakery",
  started: false,
  won: false,
  inventory: [],
  selected: null,
  flags: {
    flourInBowl: false,
    petalInBowl: false,
    doughTaken: false,
    loafBaked: false,
    catLine: 0,
  },
  dialogue: null,
  hover: null,
  steps: 0,
};

function freshFlags() {
  return { flourInBowl: false, petalInBowl: false, doughTaken: false, loafBaked: false, catLine: 0 };
}

function showDialogue(line) {
  state.dialogue = line;
  speakerEl.textContent = line.speaker;
  dialogueTextEl.textContent = line.text;
  dialogueEl.hidden = false;
}

function hideDialogue() {
  state.dialogue = null;
  dialogueEl.hidden = true;
}

function renderInventory() {
  slotsEl.innerHTML = "";
  state.inventory.forEach((id, index) => {
    const slot = document.createElement("button");
    slot.className = "slot" + (state.selected === id ? " selected" : "");
    slot.title = `${itemName(id)} — ${itemBlurb(id)}`;
    slot.setAttribute("aria-label", itemName(id));
    slot.innerHTML = `<span class="slot-icon">${itemIcon(id)}</span><span class="slot-name">${itemName(id)}</span><span class="slot-key">${index + 1}</span>`;
    slot.addEventListener("click", () => {
      ensureAudio();
      state.selected = state.selected === id ? null : id;
      clickSound();
      renderInventory();
    });
    slotsEl.appendChild(slot);
  });
  for (let i = state.inventory.length; i < 4; i++) {
    const empty = document.createElement("div");
    empty.className = "slot empty";
    slotsEl.appendChild(empty);
  }
}

function applyOutcome(outcome) {
  if (!outcome) return;
  for (const id of outcome.remove || []) removeItem(state, id);
  for (const id of outcome.add || []) {
    addItem(state, id);
    pickupSound();
  }
  if (outcome.flags) Object.assign(state.flags, outcome.flags);
  if (outcome.goto) state.scene = outcome.goto;
  if (outcome.dialogue) showDialogue(outcome.dialogue);
  if (outcome.win) {
    state.won = true;
    successSound();
    setTimeout(showWin, 900);
  }
  renderInventory();
}

function showWin() {
  winStepsEl.textContent = `Finished in ${state.steps} moves.`;
  winEl.hidden = false;
  document.getElementById("win-title").textContent = WIN_TITLE;
  document.getElementById("win-text").textContent = WIN_TEXT;
}

function resetGame() {
  state.scene = "bakery";
  state.won = false;
  state.inventory = [];
  state.selected = null;
  state.flags = freshFlags();
  state.dialogue = null;
  state.hover = null;
  state.steps = 0;
  winEl.hidden = true;
  hideDialogue();
  renderInventory();
}

const actions = {
  onStart() {
    ensureAudio();
    state.started = true;
    titleEl.hidden = true;
    clickSound();
    showDialogue({ speaker: "Mira", text: "Midnight already. The Moonlight Loaf will not bake itself — flour first, then a moonpetal from the garden." });
  },
  onHotspot(id) {
    ensureAudio();
    state.steps += 1;
    const before = state.inventory.length;
    const outcome = resolveAction(state, id, state.selected);
    state.selected = null;
    if (state.inventory.length === before && !(outcome && outcome.add)) clickSound();
    applyOutcome(outcome);
  },
  onBackground() {
    // A click on empty floor is a shrug, not an error: Mira notes the room.
    clickSound();
  },
  onCloseDialogue() {
    hideDialogue();
  },
  onSelectSlot(index) {
    const id = state.inventory[index];
    if (!id) return;
    ensureAudio();
    state.selected = state.selected === id ? null : id;
    clickSound();
    renderInventory();
  },
  onToggleMute() {
    const nowMuted = toggleMute();
    muteBtn.textContent = nowMuted ? "Muted" : "♪";
    muteBtn.classList.toggle("muted", nowMuted);
  },
};

attachInput(canvas, state, actions);

muteBtn.addEventListener("click", () => actions.onToggleMute());
againBtn.addEventListener("click", () => {
  ensureAudio();
  resetGame();
  clickSound();
});
titleEl.addEventListener("click", () => actions.onStart());

applyShot(state);
if (state.started) titleEl.hidden = true;
if (state.won) showWin();
if (state.dialogue) showDialogue(state.dialogue);
renderInventory();

// Self-test marker: the page title tells a screenshot run the game booted.
window.addEventListener("error", (event) => {
  document.title = `MIRA-ERR ${event.message}`;
});
document.title = `MIRA-OK scene=${state.scene} started=${state.started} won=${state.won}`;

// Paint loop.
function frame(now) {
  drawScene(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
