// Director: opens the game at a named moment for screenshots and testing.
// ?shot=1 title screen, ?shot=2 bakery mid-game with dialogue and two items,
// ?shot=3 the moon garden, ?shot=4 the win screen. Every one of these states
// is reachable by playing; the parameter only skips the walk there.
import { CAT_LINES } from "./story.js";

export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return;
  state.started = true;
  if (shot === "1") {
    state.started = false;
  } else if (shot === "2") {
    state.scene = "bakery";
    state.inventory = ["flour", "moonpetal"];
    state.dialogue = CAT_LINES[0];
  } else if (shot === "3") {
    state.scene = "garden";
    state.inventory = ["flour"];
    // No dialogue here on purpose: the dialogue bar would cover the
    // moonflowers, and this shot exists to show the garden's key hotspot.
  } else if (shot === "4") {
    state.scene = "bakery";
    state.inventory = ["loaf"];
    state.flags.loafBaked = true;
    state.steps = 14;
    state.won = true;
  }
}
