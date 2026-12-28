/**
 * The sets that leave something, by set, and what. Sizes and distances are measured against the size of the die.
 *
 * - `kind`     "powder" is soft and grainy, "ember" burns out, "slime" is wet, "ring" spreads out, and "icon" is one of `icons`
 * - `colours`  each mark is somewhere between the two
 * - `size`     how wide each mark is, and `every`, how far apart they are
 * - `life`     how many seconds each lasts
 * - `strong`   how solid it is, up to 1
 * - `spread`   how far to the side it can land
 * - `walk`     that they're footprints: left, then right, facing the way it's going
 * - `grow`     how much bigger it gets
 * - `glow`     how much of its light spills out
 * - `dull`     that slime has no spots of wet shine on it
 * - `also`     something else now and then, with how often
 * - `off`      that it only leaves one if a player turns it on
 */
export const TRAILS = {
  gelatinous: { kind: "slime", colours: ["2c9078", "6ce0b0"], size: 1.25, every: 0.3, life: 5, strong: 0.7, spread: 0.12 },
  rustmonster: { kind: "powder", colours: ["7c2c0c", "e07828"], size: 0.7, every: 0.34, life: 5, strong: 0.85, spread: 0.45 },
  mummy: { kind: "powder", colours: ["b89458", "ecd8a4"], size: 0.95, every: 0.4, life: 5, strong: 0.6, spread: 0.35, grow: 0.5 },
  kraken: { kind: "ring", colours: ["48b8c8", "c8fff8"], size: 0.9, every: 0.55, life: 3.5, strong: 0.6, spread: 0.4, grow: 1.4 },
  tarrasque: { kind: "icon", icons: ["earth-crack"], colours: ["1c0e06", "3c2412"], size: 1.35, every: 1.0, life: 7, strong: 0.8, spread: 0.15 },
  unicorn: { kind: "icon", icons: ["polar-star"], colours: ["ffc0f0", "fff8ff"], size: 0.5, every: 0.5, life: 4, strong: 1, spread: 0.6, glow: 0.5 }
};
