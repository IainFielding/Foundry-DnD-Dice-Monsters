/** Which sets this module has. What the rest of the code needs to know about them is in scripts/looks. */

export const MODULE_ID = "sogrom-dnd-dice-monsters";

/** The sets, by the series they're from. Each is a folder under `assets/dice`. */
export const GROUPS = {
  Dungeon: ["beholder", "gelatinous", "mimic", "owlbear", "rustmonster", "displacer"],
  Deep: ["umberhulk", "purpleworm", "elderbrain", "flumph"],
  Crypts: ["mummy", "medusa", "willowisp"],
  Legend: ["kraken", "tarrasque", "unicorn", "slaad"]
};
