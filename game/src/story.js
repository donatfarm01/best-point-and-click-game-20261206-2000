// Story data for Mira and the Midnight Bakery: an original point-and-click
// adventure. Mira, a young baker, must bake the Moonlight Loaf before dawn.
// Every hotspot, dialogue line and puzzle step lives here; main.js applies the
// outcomes this module returns.

export const GAME_TITLE = "Mira and the Midnight Bakery";

export const ITEMS = {
  flour: {
    name: "Flour",
    blurb: "Soft white flour, the base of every good loaf.",
    svg: '<svg viewBox="0 0 48 48"><path d="M14 12h20l3 28a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#f3e9d2" stroke="#b89b62" stroke-width="2"/><path d="M14 12c4-5 8 3 12-1s6 3 8 1" fill="none" stroke="#b89b62" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="28" r="2" fill="#d9c9a3"/><circle cx="28" cy="32" r="2" fill="#d9c9a3"/></svg>',
  },
  moonpetal: {
    name: "Moonpetal",
    blurb: "A petal that glows like spilled starlight.",
    svg: '<svg viewBox="0 0 48 48"><g fill="#fdf6d8" stroke="#e8c96a" stroke-width="1.5"><path d="M24 6c5 8 5 16 0 22-5-6-5-14 0-22z"/><path d="M24 26c-8-2-14 2-16 10 8 1 14-3 16-10z"/><path d="M24 26c8-2 14 2 16 10-8 1-14-3-16-10z"/></g><circle cx="24" cy="24" r="3" fill="#ffd94d"/></svg>',
  },
  dough: {
    name: "Moon Dough",
    blurb: "Dough that shimmers faintly, ready for the oven.",
    svg: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="17" ry="11" fill="#f7ead0" stroke="#c9a86a" stroke-width="2"/><circle cx="18" cy="27" r="2.5" fill="#fff7d6"/><circle cx="28" cy="33" r="2" fill="#fff7d6"/><circle cx="30" cy="26" r="1.8" fill="#ffe98a"/></svg>',
  },
  loaf: {
    name: "Moonlight Loaf",
    blurb: "Golden, warm, and humming a little tune.",
    svg: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="28" rx="18" ry="12" fill="#d99a3d" stroke="#8a5a17" stroke-width="2"/><path d="M12 24c6-3 8 3 12 0s8 3 12 0" fill="none" stroke="#f7d774" stroke-width="2.5" stroke-linecap="round"/><path d="M18 20l2-4M24 18v-5M30 20l-2-4" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/></svg>',
  },
};

export const CAT_LINES = [
  { speaker: "Biscuit", text: "Mrrp. The moonpetal only blooms at midnight, you know. Past the door, in the garden." },
  { speaker: "Biscuit", text: "Mrrp. Flour first, then the petal. Never the petal first. The book says so. I ate the book once." },
  { speaker: "Biscuit", text: "Mrrp. The oven is warm already. A warm oven waits for no baker — but it will wait for you." },
  { speaker: "Biscuit", text: "Mrrp. You are doing fine. I have seen far worse bakers. They are all asleep now." },
];

export const HOTSPOTS = {
  bakery: [
    { id: "oven", label: "Brick oven", x: 892, y: 296, w: 268, h: 264 },
    { id: "shelf", label: "Spice shelf", x: 946, y: 108, w: 224, h: 118 },
    { id: "window", label: "Moon window", x: 470, y: 86, w: 230, h: 186 },
    { id: "recipeBook", label: "Recipe book", x: 706, y: 372, w: 96, h: 64 },
    { id: "bowl", label: "Mixing bowl", x: 548, y: 408, w: 168, h: 96 },
    { id: "flourSack", label: "Flour sack", x: 108, y: 478, w: 150, h: 142 },
    { id: "cat", label: "Biscuit the cat", x: 292, y: 556, w: 168, h: 96 },
    { id: "door", label: "Garden door", x: 62, y: 196, w: 112, h: 304 },
  ],
  garden: [
    { id: "moonflower", label: "Moonflower", x: 592, y: 470, w: 130, h: 118 },
    { id: "well", label: "Old well", x: 940, y: 372, w: 160, h: 188 },
    { id: "fireflies", label: "Fireflies", x: 300, y: 180, w: 320, h: 210 },
    { id: "owl", label: "Garden owl", x: 1042, y: 108, w: 108, h: 96 },
    { id: "backDoor", label: "Bakery door", x: 62, y: 210, w: 112, h: 290 },
  ],
};

// Resolve a click on a hotspot. Returns an outcome main.js applies:
// { dialogue, add, remove, flags, goto, win } — all optional.
export function resolveAction(state, id, selectedId) {
  const has = (item) => state.inventory.includes(item);
  const say = (speaker, text) => ({ dialogue: { speaker, text } });
  const mira = (text) => say("Mira", text);

  switch (id) {
    case "flourSack":
      if (state.flags.flourInBowl || has("flour")) {
        return mira("The sack is empty now — every last pinch is in the bowl.");
      }
      return { ...mira("Soft white flour, the base of every good loaf. Into the satchel it goes."), add: ["flour"] };

    case "bowl": {
      if (selectedId === "flour" || (has("flour") && !state.flags.flourInBowl)) {
        return { ...mira("Flour in the bowl. Now it needs moonlight — a petal from the garden."), remove: ["flour"], flags: { flourInBowl: true } };
      }
      if (selectedId === "moonpetal" || (has("moonpetal") && state.flags.flourInBowl && !state.flags.petalInBowl)) {
        return { ...mira("The petal melts into the flour. The dough shimmers like a puddle of moonlight."), remove: ["moonpetal"], flags: { petalInBowl: true } };
      }
      if (state.flags.petalInBowl && !state.flags.doughTaken) {
        return { ...mira("The dough is ready — soft, glowing, and smelling faintly of midnight."), add: ["dough"], flags: { doughTaken: true } };
      }
      if (state.flags.flourInBowl) {
        return mira("Flour waits in the bowl. It needs a moonpetal from the garden.");
      }
      return mira("An empty mixing bowl. It waits for flour.");
    }

    case "oven":
      if (selectedId === "dough" || has("dough")) {
        return { ...say("Mira", "Into the oven — and... listen. The oven is singing! The Moonlight Loaf is baking!"), remove: ["dough"], add: ["loaf"], flags: { loafBaked: true }, win: true };
      }
      if (state.flags.loafBaked) {
        return mira("The oven ticks as it cools. The loaf is done — the best smell in the world.");
      }
      return mira("The oven hums, warm as a summer evening. It is ready when the dough is.");

    case "cat": {
      const line = CAT_LINES[state.catLine % CAT_LINES.length];
      return { dialogue: line, flags: { catLine: state.catLine + 1 } };
    }

    case "window":
      return mira("The moon is high and round. Dawn is hours away — plenty of time to bake.");

    case "recipeBook":
      return mira("Moonlight Loaf: flour, one moonpetal, a warm oven. Never rush the moon, it says. Underlined twice.");

    case "shelf":
      return mira("Jars of cinnamon, star anise, and one labelled simply \u2018yesterday\u2019. I never open that one.");

    case "door":
      return { ...mira("Cool night air — the garden smells of rain and moonflowers."), goto: "garden" };

    case "backDoor":
      return { ...mira("Back inside, where it is warm."), goto: "bakery" };

    case "moonflower":
      if (state.flags.petalInBowl || has("moonpetal")) {
        return mira("The other moonflowers are still buds. One petal is all the recipe asks for.");
      }
      return { ...mira("A moonpetal, still glowing. The garden only blooms at midnight."), add: ["moonpetal"] };

    case "well":
      return mira("The well is deep and dark. Something glints below — no, only the moon\u2019s reflection.");

    case "fireflies":
      return mira("Fireflies drift like slow sparks. Biscuit would chase them for hours.");

    case "owl":
      return say("Owl", "Hoo. (Mira takes this as encouragement.)");

    default:
      return mira("Nothing here but dust and moonlight.");
  }
}

export const WIN_TITLE = "The Moonlight Loaf is ready!";
export const WIN_TEXT =
  "Golden, warm, and humming a little tune. Mira lifts it from the oven as the first birds begin to sing — the bakery is saved, and so is the morning.";
