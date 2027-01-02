/**
 * What some sets do besides what's drawn on them, by set.
 *
 * `BENDS` is GLSL that moves the die's shape. It changes `at`, where a point of it is, and starts with:
 *
 * - `up`      which way is up from the table, and `size`, how far the middle of a side is from its edges
 * - `foot`    how far the middle of the die is above the table when it's lying on it. To squash it without lifting it, keep `-foot` still
 * - `hit`     jumps up to 1 when it hits something, and fades in about a second. `since` is the seconds since then
 * - `poke`    the seconds since someone clicked it, which is huge if nobody has
 * - `time`    in seconds
 * - `kind`    which kind it is, from 0, if the set has `KINDS`
 * - `near`    which way the nearest die is, and `close`, how close, from 0 to 1, when they touch
 * - `kin`     how close the nearest of the same set is, and `together`, how many seconds there's been one about
 * - `grab`    goes from 0 to 1 once everything has landed, if there's a die near enough to grab, and back when more are thrown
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
 * - `time`, `hit`, `poke`, `kind`, `close`, `kin`, `together`, `grab`, `lag` and `hurt`, as a bend has, and `toward`, the angle round to the nearest die
 * - `best` and `worst`, from 0 to 1, as it comes round to having rolled its highest number or its lowest
 *
 * and can change where it is: `turn`, its angle round the die, `far` and `high`, against how far the die reaches, `spin`, its own
 * angle, `grow`, its size, and `level`, which is 0 to have it tumble with the die. `paint`, `shine`, `glow`, `rough` and `metal` are as in a look.
 *
 * If its shape is `tendril`, they grow out of the die instead, and lie on the table. `tip` is how far along one this is, from 0 at the die
 * to 1. `far` is where its end lies, `grow` how thick it is, `sway` how much it waves, and `stretch`, from 0 to 1, how far it reaches for the
 * nearest die, such as `smoothstep(0.0, 0.35, close)`. `spin` and `level` do nothing.
 * To have them trail behind as the die rolls and swing when it stops, set `slack` to 1. Then `curl` is how much each bends where it lies, and
 * `lift` raises its tip off the table. `lag` is how far behind they are: `length(lag.zw)` is 0 once they've settled.
 *
 * `DRAGS` is the sets whose tendrils can drag the die they've caught closer: see ../drag.mjs. They only do once a player turns it on.
 */
export const BENDS = {
  gelatinous: /* glsl */`
    // Jelly: it gives a little, then quivers from side to side until it's settled. It's never taller than it was, and its foot stays
    // on the table
    float shaken = (hit * smoothstep(0.0, 0.05, since)) + (exp(-poke * 2.6) * smoothstep(0.0, 0.05, poke)), beat = min(since, poke) * 19.0;
    float high = dot(at, up), press = (0.10 * shaken * (0.5 + (0.5 * cos(beat)))) + (0.008 * (0.5 + (0.5 * sin(time * 2.3))));
    vec3 along = normalize(cross(up, vec3(0.31, 0.17, 0.94)));
    at = ((at - (up * high)) * (1.0 + (0.45 * press))) + (up * (((high + foot) * (1.0 - press)) - foot));
    at += along * (high + foot) * 0.055 * shaken * sin(beat);`,
  displacer: /* glsl */`
    // It's never quite where you think. It drifts slowly to one side and back, whatever it hits, so it never jumps. Where it is on the
    // table sets when, so that they don't all go together
    vec3 along = normalize(cross(up, vec3(0.31, 0.17, 0.94)));
    at += along * size * 0.22 * sin((time * 1.1) + (dot(modelMatrix[3].xz, vec2(0.013, 0.017))));`,
  elderbrain: /* glsl */`
    // It throbs, a little. Its foot stays on the table
    at = ((at + (up * foot)) * (1.0 + (0.016 * sin(time * 1.4)))) - (up * foot);`
};
export const ORBITS = {
  elderbrain: /* glsl */`
    // Click it, and a mental wave goes out: one line right round the die, that ripples over the table as it spreads, and thins away.
    // There's nothing there until then
    float gone = clamp(poke / 2.0, 0.0, 1.0), out_ = 1.0 - ((1.0 - gone) * (1.0 - gone)), rippled = smoothstep(0.0, 0.35, gone);
    turn = tip * 6.28318;
    far = 0.50 + (2.80 * out_) + (0.07 * rippled * sin((turn * 7.0) - (gone * 8.0)));
    high = -0.35 + (rippled * ((0.24 * sin((turn * 5.0) + (gone * 9.0))) + (0.09 * sin((turn * 11.0) - (gone * 15.0)))));
    grow = smoothstep(0.0, 0.10, gone) * (1.0 - smoothstep(0.45, 1.0, gone));
    paint = mix(#b468ff, #48c8ff, 0.5 + (0.5 * sin((turn * 3.0) + (gone * 6.0))));
    shine = paint * 0.9;
    glow = paint * 1.1 * grow; rough = 1.0;`,
  kraken: /* glsl */`
    // Eight great arms. They stream out behind as it rolls, then swing and settle round it on the table, and stir slowly. Once everything
    // has landed, those on that side take hold of the nearest die
    float beat = (time * (0.30 + (0.18 * own.x))) + (own.y * 6.28), stir = smoothstep(0.2, 1.0, sin(beat));
    turn = (part * 6.28318) + (0.35 * own.x) + (0.10 * sin((time * 0.5) + (own.y * 6.28)));
    far = 1.40 + (0.35 * own.y);
    stretch = smoothstep(0.0, 1.0, grab);
    slack = 1.0; curl = 0.9 * (own.y - 0.5); lift = (0.16 * stir) + (best * (0.30 + (0.28 * sin((time * 3.1) + (own.x * 6.28)))));
    sway = 0.035 + (0.03 * stir) + (0.13 * best); grow = (0.80 + (0.35 * own.z)) * (1.0 - smoothstep(0.1, 0.8, worst));
    paint = mix(#8c1c30, #f06848, clamp((tip * 0.8) + (0.25 * own.x), 0.0, 1.0)) * (0.86 + (0.14 * sin(tip * 70.0)));
    paint = mix(paint, #08060c, smoothstep(0.0, 0.3, worst)); rough = 0.8;`
};
export const KINDS = { slaad: 5 };
export const DRAGS = { kraken: {} };
export const DAMAGE = [];
