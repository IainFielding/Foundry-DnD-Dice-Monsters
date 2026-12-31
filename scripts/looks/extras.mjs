/**
 * What some sets do besides what's drawn on them, by set.
 *
 * `BENDS` is GLSL that moves the die's shape. It changes `at`, where a point of it is, and starts with:
 *
 * - `up`      which way is up from the table, and `size`, how far the middle of a side is from the middle of the die
 * - `hit`     jumps up to 1 when it hits something, and fades in about a second. `since` is the seconds since then
 * - `poke`    the seconds since someone clicked it, which is huge if nobody has
 * - `time`    in seconds
 * - `kind`    which kind it is, from 0, if the set has `KINDS`
 * - `near`    which way the nearest die is, and `close`, how close, from 0 to 1, when they touch
 * - `kin`     how close the nearest of the same set is, and `together`, how many seconds there's been one about
 * - `hurt`    how hurt the roller's character is, from 0 to 1, if they've asked for that to show
 *
 * It's best kept to squashing, leaning and shifting, as the sides are flat and have few points to move.
 *
 * `KINDS` is how many kinds of it there are to pick from, which its look has as `dndKind`, from 0. Their names are in `lang`.
 *
 * `DAMAGE` is the sets that are for a type of damage, and have its name. Players and the GM can have them thrown for it: see ../damage.mjs.
 *
 * `ORBITS` is GLSL for what orbits the die. Its shapes are in the model: see tools/dice/orbits.json. It's run for each piece, and has:
 *
 * - `piece`   which one it is, from 0, and `part`, how far round that is, from 0 to 1. `own` is three numbers of its own
 * - `time`, `hit`, `kind`, `close`, `kin`, `together` and `hurt`, as a bend has, and `toward`, the angle round to the nearest die
 *
 * and can change where it is: `turn`, its angle round the die, `far` and `high`, against how far the die reaches, `spin`, its own
 * angle, `grow`, its size, and `level`, which is 0 to have it tumble with the die. `paint`, `shine`, `glow`, `rough` and `metal` are as in a look.
 *
 * If its shape is `tendril`, they grow out of the die instead, and lie on the table. `tip` is how far along one this is, from 0 at the die
 * to 1. `far` is where its end lies, `grow` how thick it is, `sway` how much it waves, and `stretch`, from 0 to 1, how far it reaches for the
 * nearest die, such as `smoothstep(0.0, 0.35, close)`. `spin` and `level` do nothing.
 *
 * `DRAGS` is the sets whose tendrils can drag the die they've caught closer, for players who ask: see ../drag.mjs.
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
export const ORBITS = {};
export const KINDS = { slaad: 5 };
export const DRAGS = [];
export const DAMAGE = [];
