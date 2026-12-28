/**
 * What some sets do besides what's drawn on them, by set.
 *
 * `BENDS` is GLSL that moves the die's shape. It changes `at`, where a point of it is, and starts with:
 *
 * - `up`      which way is up from the table, and `size`, how far the middle of a side is from the middle of the die
 * - `hit`     jumps up to 1 when it hits something, and fades in about a second. `since` is the seconds since then
 * - `poke`    the seconds since someone clicked it, which is huge if nobody has
 * - `time`    in seconds
 *
 * It's best kept to squashing, leaning and shifting, as the sides are flat and have few points to move.
 *
 * `SOUNDS` is what it sounds like as it hits things: a name, and how many of those there are in `assets/sounds`.
 *
 * `KINDS` is how many kinds of it there are to pick from, which its look has as `dndKind`, from 0. Their names are in `lang`.
 */
export const BENDS = {
  gelatinous: /* glsl */`
    // Jelly: it squashes, springs back up too tall, and wobbles until it's settled. Its foot stays on the table
    float shake = (hit * cos(since * 21.0)) + (exp(-poke * 2.6) * cos(poke * 21.0));
    float tall = 1.0 - (0.20 * shake) + (0.012 * sin(time * 2.3)), high = dot(at, up);
    at = ((at - (up * high)) * (1.0 + (0.11 * shake))) + (up * ((high * tall) - (size * (1.0 - tall))));`,
  displacer: /* glsl */`
    // It wasn't there after all. It flicks to one side and back, less far each time
    vec3 along = normalize(cross(up, vec3(0.31, 0.17, 0.94)));
    float flick = floor(since * 16.0);
    at += along * size * 0.75 * hit * step(0.03, since) * (mod(flick, 2.0) < 0.5 ? 1.0 : -0.8) * step(mod(flick, 3.0), 1.5);`,
  purpleworm: /* glsl */`
    // It swallows, whenever it lands on something
    float high = dot(at, up), gulp = sin((high / size) * 2.2 + (since * 15.0)) * hit;
    at += (at - (up * high)) * gulp * 0.12;`,
  elderbrain: /* glsl */`
    // It throbs, a little
    at *= 1.0 + (0.022 * sin(time * 1.4)) - (0.07 * hit * cos(since * 18.0));`
};
export const SOUNDS = {
  gelatinous: { name: "wet", count: 6 },
  mimic: { name: "wood", count: 6 },
  rustmonster: { name: "plate", count: 6 },
  umberhulk: { name: "shell", count: 6 },
  purpleworm: { name: "wet", count: 6 },
  elderbrain: { name: "wet", count: 6 },
  flumph: { name: "wet", count: 6 },
  mummy: { name: "cloth", count: 6 },
  kraken: { name: "wet", count: 6 },
  tarrasque: { name: "stone", count: 6 },
  slaad: { name: "wet", count: 6 }
};
export const KINDS = { slaad: 5 };
