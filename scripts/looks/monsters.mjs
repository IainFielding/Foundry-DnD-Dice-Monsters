/** What moves on the monsters, by set. index.mjs says how they're written. */
export const MONSTERS = {
  /* ---- Dungeon Denizens ---- */
  beholder: /* glsl */`
    // Every side is the beholder's great eye, which widens and narrows as it looks at you. Its highest number fires all ten of its
    // eye rays, and its lowest is its antimagic cone, which drains the colour from the die and stops it. Click it, and it narrows at you
    float now = time - (max(dndSince - 1.1, 0.0) * max(-dndMood, 0.0));
    float r = length(q), a = atan(q.y, q.x);
    float wide = 0.78 + (0.10 * sin((now * 0.7) + (side.x * 6.0))) + (0.03 * sin(now * 2.3)) - (0.30 * dndBest) - (0.42 * exp(-dndPoke * 1.6));
    vec3 grain = dndNoise(vec3(cos(a) * 9.0, sin(a) * 9.0, (r * 1.6) - (now * 0.10)));
    float fibre = smoothstep(0.25, 0.75, grain.x);
    vec3 iris = mix(#0a6048, #42f0a0, fibre * smoothstep(1.7, wide, r));
    iris = mix(iris, #e4ffb0, smoothstep(0.16, 0.0, abs(r - wide - 0.10)) * mix(0.4, 1.0, fibre));
    iris = mix(iris, #1c1030, smoothstep(1.35, 1.75, r));
    paint = mix(iris, #04080c, smoothstep(wide + 0.02, wide - 0.05, r));
    float ray = smoothstep(0.30, 0.0, abs(r - wide - 0.12)) * mix(0.35, 1.0, fibre);
    shine = #30e890 * ray * 0.55;
    rim = #1c9c70;
    glow = #28e08c * ray * 0.5;
    if ( dndBest > 0.0 ) {
      // Charm, paralysis, fear, slowness, enervation, telekinesis, sleep, petrification, disintegration and death
      vec3 rays[10] = vec3[10](#ff58b8, #ffd830, #8c30ff, #3070ff, #a0ff28, #28e8ff, #5848ff, #ff8c28, #28ff60, #ff2020);
      vec3 beams = vec3(0.0), lit = vec3(0.0), here = normalize(dndSpot);
      for ( int i = 0; i < 10; i++ ) {
        float n = float(i), when = dndSince - 0.10 - (n * 0.07);
        if ( when < 0.0 ) continue;
        // Spread evenly round the die, each sweeping about its own way
        float high = 1.0 - ((n + 0.5) / 5.0), turn = (n * 2.39996) + (dndSeed * 6.28) + (time * (mod(n, 2.0) < 0.5 ? 0.55 : -0.45));
        high = clamp(high + (0.16 * sin((time * 0.9) + (n * 1.7))), -0.98, 0.98);
        vec3 way = vec3(cos(turn) * sqrt(1.0 - (high * high)), high, sin(turn) * sqrt(1.0 - (high * high)));
        // How near our line of sight comes to the beam, which runs from the middle of the die out through its side
        float slant = dot(dndInto, way), along = dot(dndSpot, way), into_ = dot(dndSpot, dndInto);
        float out_ = (along - (slant * into_)) / max(1.0 - (slant * slant), 0.02);
        float miss = length(dndSpot + (dndInto * max((slant * out_) - into_, 0.0)) - (way * max(out_, 0.0)));
        float burst = 1.0 + (2.0 * exp(-when * 5.0)), flicker = 0.85 + (0.15 * sin((time * 31.0) + (n * 9.0)));
        float beam = (smoothstep(4.2, 1.6, miss) + (0.10 * exp(-miss * miss / 70.0))) * flicker * smoothstep(6.0, 22.0, out_);
        // Where it comes out
        float spot_ = pow(max(dot(here, way), 0.0), 260.0);
        beams += rays[i] * ((beam * 1.1) + (spot_ * burst * 0.8));
        beams += vec3(1.0) * ((smoothstep(1.5, 0.0, miss) * 0.25 * beam) + (spot_ * spot_ * 0.35));
        lit += rays[i] * pow(max(dot(here, way), 0.0), 14.0) * burst;
      }
      paint *= 1.0 - (0.90 * dndBest);
      shine = mix(shine, (shine * 0.06) + (beams * 0.9), dndBest);
      rim = mix(rim, lit * 1.3, dndBest);
      glow = mix(glow, beams * 0.22, dndBest);
    }
    if ( dndMood < 0.0 ) {
      // It opens from the side that faces you, with a pale edge
      float edge = 1.0 - dot(normalize(dndSpot), normalize(dndEye)), wave = max(dndSince - 0.1, 0.0) * 1.7;
      float gone = smoothstep(wave, wave - 0.12, edge), front = smoothstep(0.14, 0.0, abs(edge - wave + 0.06)) * step(0.001, wave);
      float grey = dot(paint, vec3(0.30, 0.59, 0.11));
      paint = mix(paint, vec3(0.92, 0.96, 1.0) * ((grey * 0.55) + 0.012), gone);
      shine = mix(shine, vec3(0.0), gone) + (#b8d0ff * front * 0.7);
      rim = mix(rim, vec3(0.0), gone) + (#b8d0ff * front);
      dndDrained = gone;
      glow = mix(glow, vec3(0.0), gone) + (#b8d0ff * front * 0.5);
    }`,
  gelatinous: /* glsl */`
    // A gelatinous cube, and what's left of the last party hanging in it at different depths
    float jelly = dndCloud((dndDeep(14.0) / 30.0) + (vec3(0.2, -0.3, 0.2) * time * 0.18)).x;
    paint = mix(#0f5a50, #58d0a0, smoothstep(0.2, 0.8, jelly));
    vec2 sway = vec2(sin((time * 0.7) + (side.x * 6.0)), cos(time * 0.5)) * 2.0;
    vec3 which;
    vec2 far = dndPlace(spot + dndShift(34.0) + (side.xy * 90.0) + (sway * 0.6), 22.0, which);
    paint = mix(paint, #2a7c6c, dndIcon(which.z < 0.5 ? @broken-bone : @cog, dndTurn(far, which.x * 6.28)) * 0.75);
    vec2 near = dndPlace(spot + dndShift(12.0) + (side.yz * 90.0) + sway, 31.0, which);
    near = dndTurn(near, ((which.x - 0.5) * 2.5) + (sin((time * 0.45) + (which.y * 6.28)) * 0.25));
    float id = which.z < 0.28 ? @death-skull : which.z < 0.52 ? @broken-bone : which.z < 0.72 ? @broadsword : which.z < 0.88 ? @two-coins : @round-potion;
    float thing = dndIcon(id, near);
    paint = mix(paint, id == @two-coins ? #f0cc58 : #eafadc, thing * 0.88);
    vec3 own;
    float bubble = dndSpeck((dndDeep(6.0) - (dndUp * time * 3.0)) / 13.0, own);
    float skin = smoothstep(0.03, 0.0, abs(bubble - (0.10 + (own.x * 0.09)))) * step(0.35, own.y);
    paint = mix(paint, #d0ffe8, skin * 0.8);
    shine = #40e0a0 * ((jelly * 0.10) + (skin * 0.2));`,
  mimic: /* glsl */`
    // A treasure chest, until it opens its eyes, has a look round, and bites. Only the side that's facing you does
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    vec3 eye = normalize(dndEye);
    // Which side is on top, as the table's seen from above. Dice by its edges are seen at a slant, so where the eye is won't do
    float awake = smoothstep(0.90, 0.95, abs(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))).z));
    vec2 flat_ = q;
    if ( d4 ) {
      // Three sides of a d4 lean towards you, so it's only the nearest. The nudge is for when they're all as near
      eye += vec3(0.05, 0.03, 0.01);
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 far = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      awake = step(max(far.x, max(far.y, far.z)), dot(n, eye));
      // Its numbers go all ways up, so the chest stands the way the die does. Each corner is opposite a side
      vec3 top = far.x < min(far.y, far.z) ? -a : far.y < far.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      flat_ = vec2(dot(dndSpot, cross(top, n)), dot(dndSpot, top)) / dndReach;
    }
    // Each kind of die takes its own time, so they don't all bite at once. It's mid-bite at 20 seconds, which is where dice that
    // don't move are stopped
    float t = mod(time - 15.3, 7.3 + ((dndReach - 30.35) * 0.03));
    // Click it, and it bites there and then
    if ( dndPoke < 3.1 ) t = 3.86 + dndPoke;
    float bang = max(t - 3.95, 0.0), sprung = max(t - 4.07, 0.0);
    float jaw = smoothstep(3.95, 4.07, t) * (1.0 + (0.16 * exp(-sprung * 6.0) * cos(sprung * 28.0)));
    // Two chomps, then it shuts
    jaw *= 1.0 - (0.85 * (1.0 - smoothstep(0.03, 0.16, abs(t - 5.20)))) - (0.85 * (1.0 - smoothstep(0.03, 0.16, abs(t - 5.65))));
    jaw *= (1.0 - smoothstep(6.15, 6.30, t)) * awake;
    float lids = ((smoothstep(2.0, 2.4, t) * 0.42) + (smoothstep(3.85, 3.95, t) * 0.58)) * (1.0 - smoothstep(6.6, 6.95, t)) * awake;
    float glance = (smoothstep(3.1, 3.18, t) * 2.0) - smoothstep(2.6, 2.68, t) - smoothstep(3.6, 3.68, t);
    vec2 p = flat_ + (vec2(sin(t * 70.0), cos(t * 57.0)) * 0.05 * exp(-bang * 5.0) * step(3.95, t) * awake);
    float soft = max(dndPixel / dndReach, 0.015);

    // Where its mouth and eyes go, round the number. A d4 has its numbers in the corners, so they're between those
    float seam = d4 ? -0.36 : 0.0, wide = d2 ? 0.80 : d4 ? 1.05 : 1.12, tall = d2 ? 0.86 : d4 ? 0.52 : d12 ? 0.74 : 0.82;
    vec2 eyes = d2 ? vec2(0.66, 0.50) : d4 ? vec2(0.40, 0.42) : d6 ? vec2(0.72, 0.76) : d12 ? vec2(0.25, 0.94) : vec2(0.27, 1.13);
    float big = d2 ? 0.17 : d4 ? 0.22 : 0.20;
    float up = p.y - seam, across = p.x / wide;
    // How far this is inside its lips, which are an ellipse. The seam between the lid and the chest runs on past them
    vec2 lips = vec2(wide, max(jaw * tall, 0.001)), at = vec2(p.x, up) / lips;
    float inside = length(at) * (1.0 - length(at)) / max(length(at / lips), 0.0001);
    // The d20 and d12 have too many small sides for that, and for straps. They have one band, right round the middle of the die,
    // which goes straight across the highest side
    bool banded = d12 || (abs(dndReach - 30.35) < 0.5);
    vec3 pole = d12 ? vec3(0.68819, 0.58779, 0.42533) : vec3(0.35682, -0.93417, 0.0), ahead = normalize(cross(pole, vec3(0.0, 0.0, 1.0)));
    float high = banded ? dot(dndSpot, pole) / dndReach : up;
    if ( !banded ) inside = max(inside, -abs(up));

    // Planks, paler on the lid, with straps down them and a rail along each side of the gap
    float plank = floor(up / 0.36);
    vec3 own = dndHash(vec3(plank, side.yz * 9.0));
    float grain = dndNoise(vec3((p.x * 1.9) + (own.x * 20.0), p.y * 26.0, 3.0)).x;
    paint = mix(#54280e, #8c4e20, (grain * 0.7) + (own.y * 0.3)) * (high > 0.0 ? 1.35 : 0.9);
    float joint = (0.5 - abs(fract(up / 0.36) - 0.5)) * 0.36;
    paint *= mix(0.35, 1.0, smoothstep(0.0, 0.035, joint));
    float strap = banded ? abs(high) : abs(abs(p.x) - 0.84), rail = abs(-inside - 0.075);
    // There's no rail on those until its mouth opens
    if ( banded ) rail += 1.0 - smoothstep(0.02, 0.06, jaw);
    float round_ = atan(dot(dndSpot, cross(pole, ahead)), dot(dndSpot, ahead)) / 6.2832, studs = d12 ? 20.0 : 30.0;
    vec2 stud = vec2(strap, banded ? (fract(round_ * studs) - 0.5) * (d12 ? 0.54 : 0.58) : (fract((up / 0.44) + 0.5) - 0.5) * 0.44);
    // A glint slides over the brass, so that it's never quite still
    float glint = pow(0.5 + (0.5 * sin(((p.x + p.y) * 2.0) - (time * 1.5))), 6.0) * 0.45;
    vec3 brass = mix(#a86c14, #f4c040, smoothstep(0.10, 0.0, strap)) * (mix(0.85, 1.1, grain) + glint);
    paint = mix(paint, #1c0a08, 1.0 - smoothstep(0.125, 0.125 + soft, strap));
    paint = mix(paint, brass, 1.0 - smoothstep(0.095, 0.095 + soft, strap));
    paint = mix(paint, #6c3c08, 1.0 - smoothstep(0.035, 0.035 + soft, length(stud)));
    paint = mix(paint, #1c0a08, 1.0 - smoothstep(0.095, 0.095 + soft, rail));
    paint = mix(paint, mix(#b07818, #f8cc54, grain) * (1.0 + glint), 1.0 - smoothstep(0.045, 0.045 + soft, rail));

    // Its mouth opens round the number, so what's close round that has to go dark too. Only the number itself is pale
    float gape = smoothstep(-soft, soft, inside) * smoothstep(0.02, 0.10, jaw), clear = dndRoom;
    float number = smoothstep(0.10, 0.22, diffuseColor.g);
    dndRoom = max(dndRoom, gape * (1.0 - number));
    vec3 throat = mix(#7c1428, #24040c, smoothstep(0.0, 0.45, inside));
    float point = 1.0 - (abs(fract(p.x / 0.29) - 0.5) * 2.0);
    float tooth = (point * mix(0.20, 0.44, abs(across)) * min(jaw, 1.0)) - inside;
    throat = mix(throat, #1c0a08, smoothstep(-0.05, -0.02, tooth) * clear);
    throat = mix(throat, mix(#d8c088, #fffbe8, smoothstep(0.0, 0.12, tooth)), smoothstep(-soft, soft, tooth) * clear);
    paint = mix(paint, throat, gape);
    // Its tongue hangs out over the bottom lip
    float fat = d4 ? 0.20 : 0.24;
    vec2 lick = vec2(p.x - (sin((t * 9.0) + (up * 4.0)) * 0.05 * (0.2 - up)), up + (jaw * (d4 ? 0.36 : tall + 0.05)));
    float tongue = max(abs(lick.x), length(vec2(lick.x, min(lick.y, 0.0)))) - fat;
    float out_ = smoothstep(0.35, 0.7, jaw) * step(up, 0.0) * clear;
    paint = mix(paint, #1c0a08, (1.0 - smoothstep(0.035, 0.035 + soft, tongue)) * out_);
    vec3 pink = mix(#a81c44, #ff6490, smoothstep(0.0, 0.05, abs(lick.x)));
    paint = mix(paint, pink, (1.0 - smoothstep(-soft, soft, tongue)) * out_);

    // Angry yellow eyes. They're slits until it bites
    vec2 e = vec2(abs(p.x) - eyes.x, p.y - eyes.y - (jaw * 0.03)) / vec2(big, d4 ? big * 1.4 : big);
    float ball = length(vec2(e.x, e.y / max(lids, 0.05))) - 1.0;
    ball = max(ball, (e.y - (e.x * 0.55) - (0.45 * lids)) * 0.9) * mix(0.35, 1.0, lids);
    float shown = smoothstep(0.02, 0.12, lids), blur = soft / big;
    paint = mix(paint, #1c0a08, (1.0 - smoothstep(0.20, 0.20 + blur, ball)) * shown);
    float white = (1.0 - smoothstep(-blur, blur, ball)) * shown;
    vec2 pupil = vec2(e.x - (glance * 0.45 * sign(p.x)), e.y);
    float slit = smoothstep(1.0 - blur, 1.0 + (blur * 2.0), length(pupil / vec2(0.26, 0.60)));
    paint = mix(paint, mix(#1c0a08, mix(#ffe040, #f09010, smoothstep(0.3, 1.0, length(e))), slit), white);
    shine = #ffc020 * white * slit * 0.22;`,
  owlbear: /* glsl */`
    // An owl's barred feathers, that turn to a bear's fur towards the corners. Eyes open in it, turn, and blink. Click it, and
    // they're all wide open
    float r = length(q);
    vec2 cell, p = (spot + (side.xy * 60.0)) / vec2(9.0, 13.0);
    float far = dndScales(p, cell);
    vec3 own = dndHash(vec3(cell, 5.0));
    vec2 in_ = p - vec2(cell.x, cell.y * 0.5);
    float ruffle = sin((time * 0.9) + (cell.x * 0.7) + (cell.y * 0.5));
    // Each has a dark quill, and bars that slope down from it
    float bars = smoothstep(-0.25, 0.25, sin(((in_.y + (abs(in_.x) * 0.7)) * 11.0) + (own.x * 6.0)));
    vec3 feather = mix(#6c3c1a, #d8a468, bars * mix(0.55, 1.0, own.y));
    feather *= mix(0.62, 1.12, smoothstep(0.45, -0.75, in_.y)) * (1.0 + (0.07 * ruffle));
    feather = mix(feather, #f8e4bc, smoothstep(0.80, 0.95, far) * 0.75);
    feather = mix(feather, #38200e, smoothstep(0.07, 0.03, abs(in_.x)) * 0.8);
    // Fur, in tufts that lean about as it breathes
    float lean = (dndNoise(vec3(spot / 15.0, time * 0.25)).x - 0.5) * 9.0;
    float strand = dndNoise(vec3((spot.x + lean) / 1.3, spot.y / 8.5, side.z * 9.0)).x;
    vec3 fur = mix(#2c160a, #90562c, smoothstep(0.25, 0.8, strand));
    paint = mix(feather, fur, smoothstep(1.05, 1.40, r + ((dndNoise(vec3(spot / 6.0, 2.0)).x - 0.5) * 0.6)));
    vec3 which;
    vec2 at = dndPlace(spot + (side.yz * 90.0), 44.0, which);
    // Two to a face
    vec2 e = vec2(abs(at.x) - 0.40, at.y) / 0.36;
    float awake = max(smoothstep(-0.55, -0.15, sin((time * 0.45) + (which.x * 6.28))), smoothstep(3.0, 2.2, dndPoke));
    float shut = smoothstep(0.03, 0.01, abs(fract((time * 0.21) + which.y) - 0.5)) * step(2.2, dndPoke);
    float lids = awake * (1.0 - shut);
    float ball = length(vec2(e.x, e.y / max(lids, 0.04)));
    float shown = smoothstep(0.02, 0.15, lids);
    // The pale disc round each, as owls have, and a beak between
    float disc = smoothstep(1.95, 1.25, length(e));
    paint = mix(paint, mix(#8c5428, #f4d8a4, 0.5 + (0.5 * sin(atan(e.y, e.x) * 22.0))), disc * 0.75);
    float beak = abs(at.x) + ((0.08 - at.y) * -0.30);
    paint = mix(paint, #2c2018, smoothstep(0.02, -0.02, beak - 0.02) * step(-0.52, at.y) * step(at.y, 0.12));
    paint = mix(paint, #1c0e06, smoothstep(1.28, 1.14, ball) * shown);
    vec2 look_ = vec2(sin((time * 0.8) + (which.z * 6.28)), cos(time * 0.55) * 0.5) * 0.20;
    float iris = smoothstep(1.04, 0.96, ball) * shown, pupil = smoothstep(0.56, 0.48, length(e - look_)) * iris;
    paint = mix(paint, mix(#ff8c10, #ffd838, smoothstep(0.95, 0.5, length(e))), iris);
    paint = mix(paint, #0c0604, pupil);
    paint = mix(paint, #ffffff, smoothstep(0.20, 0.14, length(e - look_ - vec2(-0.18, 0.22))) * iris);
    shine = #ff9010 * iris * (1.0 - pupil) * 0.22;`,
  rustmonster: /* glsl */`
    // Good steel plate, until it gets near one of these. The rust creeps about, and blooms wherever the die hits something
    vec2 p = spot + (side.xy * 40.0);
    float brushed = dndNoise(vec3(p.x / 14.0, p.y * 1.6, 3.0)).x;
    paint = mix(#4c6470, #a8c4cc, (brushed * 0.6) + (0.4 * smoothstep(-20.0, 26.0, spot.y)));
    vec2 plate = abs(fract(p / 26.0) - 0.5) * 26.0;
    float joint = 13.0 - max(plate.x, plate.y);
    paint = mix(#1c2a30, paint, smoothstep(0.25, 0.7, joint));
    float rivet = length(vec2(13.0 - plate.x, 13.0 - plate.y) - 3.2);
    paint = mix(paint, mix(#24343c, #e0f0f4, smoothstep(1.5, 0.4, rivet)), smoothstep(1.7, 1.4, rivet));
    vec3 cloud = dndCloud(vec3(p / 15.0, 6.0) + vec3(0.0, 0.0, time * 0.05));
    float fine = dndNoise(vec3(p / 1.9, 9.0)).x;
    float level = 0.50 + (0.07 * sin((time * 0.5) + (side.x * 6.0))) - (0.30 * dndHit) - (0.22 * exp(-dndPoke * 0.7));
    float eaten = smoothstep(level, level + 0.05, cloud.x + ((fine - 0.5) * 0.13));
    float deep = smoothstep(level + 0.08, level + 0.24, cloud.x);
    vec3 rust = mix(mix(#e87420, #a83c10, fine), mix(#5c1c08, #8c3410, cloud.y), deep);
    paint = mix(paint, rust, eaten);
    float edge = smoothstep(0.05, 0.0, abs(cloud.x + ((fine - 0.5) * 0.13) - level - 0.02));
    paint = mix(paint, #ffb048, edge * 0.7);
    shine = #ff6810 * edge * ((dndHit * 0.8) + 0.05);`,
  displacer: /* glsl */`
    // It's never quite where you see it. Midnight fur, with its pale eyes and the pads of its tentacles showing in the wrong places
    float strand = dndNoise(vec3(spot.x / 1.0, (spot.y / 9.0) + (dndNoise(vec3(spot / 12.0, time * 0.2)).x * 1.4), side.z * 9.0)).x;
    paint = mix(#05060f, #1e2450, smoothstep(0.3, 0.85, strand));
    float sheen = smoothstep(0.55, 0.9, dndCloud(vec3(spot / 22.0, (time * 0.12) + (side.x * 9.0))).x);
    paint += #3848a0 * sheen * strand * 0.5;
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i);
      // The second and third are its false images, which slide away from it and jump
      float jump = floor((time * 0.7) + (n * 0.37)), ease = smoothstep(0.0, 0.16, fract((time * 0.7) + (n * 0.37)));
      vec2 was = dndHash(vec3(jump - 1.0, n, side.x * 9.0)).xy - 0.5, now = dndHash(vec3(jump, n, side.x * 9.0)).xy - 0.5;
      vec2 away = n < 0.5 ? vec2(0.0) : mix(was, now, ease) * 22.0;
      vec3 which;
      vec2 at = dndPlace(spot + away + (side.yz * 90.0), 39.0, which);
      float tone = n < 0.5 ? 1.0 : 0.42;
      vec3 hue = n < 0.5 ? #d8ffb8 : n < 1.5 ? #40e8ff : #b060ff;
      float mark;
      if ( which.z < 0.55 ) {
        // Slanted cat's eyes
        vec2 e = vec2(abs(at.x) - 0.42, at.y);
        e = dndTurn(e, -0.38);
        float open = mix(1.0, 0.08, smoothstep(0.03, 0.01, abs(fract((time * 0.17) + which.x) - 0.5)));
        float lens = smoothstep(0.05, -0.05, length(e / vec2(0.36, 0.22 * open)) - 1.0);
        float slit = smoothstep(0.03, 0.09, abs(e.x) + (abs(e.y) * 0.2));
        mark = lens * mix(0.12, 1.0, slit);
      } else {
        // A pad, with its ridges and spikes
        vec2 e = dndTurn(at, (which.x * 6.28) + (sin((time * 0.6) + (which.y * 6.28)) * 0.35));
        float a = atan(e.y, e.x * 1.6), leaf = length(e * vec2(1.35, 0.92)) - 0.62 - (0.10 * abs(sin(a * 6.0)));
        float rim_ = smoothstep(0.10, 0.03, abs(leaf));
        float suck = smoothstep(0.18, 0.10, abs(length(vec2(abs(e.x) - 0.17, (fract((e.y * 2.6) + 0.5) - 0.5) * 0.42)) - 0.10)) * step(leaf, -0.12);
        mark = max(rim_, suck * 0.55) * 0.75;
      }
      lit += hue * mark * tone;
    }
    paint = mix(paint, lit, clamp(max(lit.r, max(lit.g, lit.b)), 0.0, 0.92));
    shine = lit * (0.35 + (0.5 * dndHit));`,

  /* ---- Deep Below ---- */
  umberhulk: /* glsl */`
    // Look an umber hulk in the eyes, and you lose your way. Spirals that turn against each other, over ridged black shell
    float r = length(q), a = atan(q.y, q.x);
    float band = floor(r * 2.3), turn = mod(band, 2.0) < 0.5 ? 1.0 : -1.0, within = fract(r * 2.3);
    float wave = sin((a * (5.0 + (band * 2.0))) + (turn * ((r * 9.0) - (time * 0.9))) + (side.x * 6.0));
    float soft = 0.05 + (dndPixel * 0.10);
    float swirl = smoothstep(-soft, soft, wave);
    float ridge = dndNoise(vec3(a * 7.0, r * 9.0, side.y * 9.0)).x;
    vec3 shell = mix(#0c0814, #40305c, ridge) * mix(0.7, 1.25, within);
    vec3 gaze = mix(#f0a818, #a03878, clamp((r * 0.62) - 0.22 + (0.14 * sin(time * 0.9)), 0.0, 1.0));
    gaze *= mix(1.1, 0.72, within);
    paint = mix(shell, gaze, swirl);
    // A hard edge between the rings, lit from above
    float joint = min(within, 1.0 - within);
    paint = mix(#06040a, paint, smoothstep(0.02, 0.10, joint));
    paint += #d0b8f0 * smoothstep(0.16, 0.10, within) * smoothstep(0.06, 0.10, within) * 0.20;
    shine = #ff9818 * swirl * smoothstep(1.5, 0.3, r) * (0.10 + (0.06 * sin(time * 1.7)));`,
  purpleworm: /* glsl */`
    // The view from inside: ring after ring of teeth, going down
    float r = max(length(q), 0.02), a = atan(q.y, q.x) + (sin((time * 0.4) + (side.x * 6.0)) * 0.12);
    float gulp = 0.18 * sin(time * 1.3);
    float down = (log(r) * 3.1) + (time * 0.42) + gulp + 40.0, ring = floor(down), within = fract(down);
    float fold = dndNoise(vec3(cos(a) * 3.0, sin(a) * 3.0, down * 1.6)).x;
    paint = mix(#6c1060, #d83c9c, (within * 0.65) + (fold * 0.45));
    paint = mix(paint, #ff90c8, smoothstep(0.80, 0.98, within) * 0.6);
    paint *= mix(0.35, 1.0, smoothstep(0.0, 0.28, within));
    // Every other tooth is a long one, and they all point down
    float count = 13.0 + (mod(ring, 2.0) * 2.0), place = (a * count / 6.2832) + (mod(ring, 3.0) * 0.33);
    float own = dndHash(vec3(mod(floor(place), count), ring, 4.0)).x;
    float point = abs(fract(place) - 0.5) * 2.0, tall = mix(0.42, 0.72, own);
    float tooth = (tall * (1.0 - (point * 1.25))) - (1.0 - within);
    paint = mix(paint, #2c0428, smoothstep(-0.10, -0.03, tooth));
    paint = mix(paint, mix(#b89868, #fff8dc, smoothstep(0.0, 0.32, tooth)), smoothstep(-0.02, 0.03, tooth));
    float dark = smoothstep(0.75, 0.10, r);
    paint = mix(paint, #1c0420, dark * 0.85);
    // It drips
    vec3 wet = dndNoise(vec3(cos(a) * 7.0, sin(a) * 7.0, down * 0.7));
    shine = #ffb8f0 * smoothstep(0.74, 0.84, wet.x) * (1.0 - dark) * 0.35;`,
  elderbrain: /* glsl */`
    // A very old brain in its pool, thinking about you. Each thought runs along the folds
    vec3 at = vec3((spot + (side.xy * 70.0)) / 27.0, side.z * 9.0);
    float beat = 0.5 + (0.5 * sin((time * 1.4) + (side.x * 6.0)));
    vec3 warp = dndNoise((at * 2.1) + 5.0) - 0.5;
    vec3 n = dndNoise(at + (warp * 0.55) + vec3(0.0, 0.0, beat * 0.015));
    // Lines of the same height on a map wander and double back just as its folds do
    float fold = abs(sin((n.x * 21.0) + (n.y * 7.0)));
    float high = smoothstep(0.0, 0.75, fold);
    paint = mix(#74203c, #f09cac, high);
    paint = mix(paint, #ffd4cc, smoothstep(0.80, 1.0, fold) * (0.60 + (0.25 * beat)));
    paint = mix(#30081c, paint, smoothstep(0.02, 0.26, fold));
    // A thought: a front that goes across, showing only between the folds
    vec3 think = dndNoise(vec3(spot / 24.0, (time * 0.32) + (side.y * 9.0)));
    float front = smoothstep(0.13, 0.0, abs(think.x - 0.52)) + (smoothstep(0.09, 0.0, abs(think.y - 0.56)) * 0.7);
    float spark = clamp(front * smoothstep(0.42, 0.05, fold), 0.0, 1.0);
    vec3 hue = mix(#48c8ff, #b468ff, think.z);
    paint = mix(paint, mix(hue, vec3(1.0), 0.35), spark);
    shine = hue * spark * 0.9;
    rim = #8c70ff * (0.5 + (0.5 * beat));
    glow = hue * spark * 0.45;`,
  flumph: /* glsl */`
    // Flumphs, drifting along and glowing with whatever they feel. They're lovely
    float high = smoothstep(-34.0, 34.0, spot.y);
    vec3 mist = dndCloud(vec3(spot / 26.0, (time * 0.07) + (side.x * 9.0)));
    paint = mix(#2c2468, #8450a0, (high * 0.5) + (mist.x * 0.5));
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 2; i++ ) {
      float n = float(i), size = i == 0 ? 30.0 : 46.0;
      vec3 which;
      vec2 at = dndPlace(spot + (side.yz * 90.0 * (n + 1.0)) + vec2(time * mix(-0.9, 1.3, n), -time * mix(1.2, 2.2, n)), size, which);
      float puff = sin((time * 2.0) + (which.x * 6.28));
      at.y += puff * 0.07;
      at = dndTurn(at, sin((time * 0.6) + (which.y * 6.28)) * 0.22) * 1.08;
      // Pink when it's pleased, blue when it's sad, green when it's curious, and red when it isn't happy with you
      float mood = fract(which.z + (time * 0.05)) * 4.0;
      vec3 tone = mod(mood, 4.0) < 1.0 ? mix(#ff80b8, #60b0ff, smoothstep(0.7, 1.0, mood)) : mood < 2.0 ? mix(#60b0ff, #78e888, smoothstep(1.7, 2.0, mood))
        : mood < 3.0 ? mix(#78e888, #ffb040, smoothstep(2.7, 3.0, mood)) : mix(#ffb040, #ff80b8, smoothstep(3.7, 4.0, mood));
      float soft = 0.05 + (0.03 * (1.0 - n));
      vec2 b = at - vec2(0.0, 0.16);
      float wide = 0.74 + (puff * 0.05), body = length(b / vec2(wide, b.y > 0.0 ? 0.32 : 0.20)) - 1.0;
      float shape = smoothstep(soft * 2.0, -soft, body);
      // Its eyes are on stalks
      float ex = abs(at.x) - 0.20 - (max(at.y - 0.35, 0.0) * 0.25);
      float stalk = smoothstep(0.05 + soft, 0.03, abs(ex)) * step(0.30, at.y) * step(at.y, 0.78);
      float eye = length(vec2(ex, at.y - 0.80));
      shape = max(shape, max(stalk, smoothstep(0.17, 0.12, eye)));
      // And it has a lot of thin tentacles
      float hang = clamp((-at.y) / 0.85, 0.0, 1.0);
      float sway = at.x + (sin((time * 2.2) + (at.y * 6.0) + (which.x * 9.0)) * 0.09 * hang);
      float strands = smoothstep(0.42, 0.24, abs(fract(sway * 5.2) - 0.5)) * step(abs(sway), 0.52 - (hang * 0.18)) * step(at.y, 0.06) * smoothstep(1.0, 0.75, hang);
      shape = max(shape, strands * 0.85);
      vec3 skin = mix(#fff4d0, tone, 0.30 + (0.35 * smoothstep(0.2, -0.9, at.y)));
      skin = mix(skin, #fffdf0, smoothstep(-0.1, -0.9, body) * 0.5);
      paint = mix(paint, skin, shape * mix(0.6, 1.0, n));
      paint = mix(paint, #38244c, smoothstep(0.08, 0.05, eye) * mix(0.6, 1.0, n));
      float halo = exp(-dot(b, b) * 2.6) * mix(0.5, 1.0, n);
      lit += tone * ((halo * 0.30) + (shape * 0.30));
    }
    shine = lit * 0.30;
    rim = #d890e8;
    glow = lit * 0.30;`,

  /* ---- Crypts and Ruins ---- */
  mummy: /* glsl */`
    // Three thousand years of bandages, with an old curse shining between them, and something with six legs going for a walk
    vec3 gold = dndCloud(vec3(spot / 13.0, (time * 0.22) + (side.x * 9.0)));
    vec3 below = mix(#301404, #f0a020, smoothstep(0.35, 0.75, gold.x));
    paint = below;
    float open = 1.0;
    for ( int i = 0; i < 4; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n, side.xy * 19.0));
      vec2 p = dndTurn(spot, (n * 2.4) + (own.x * 0.8));
      float wide = 9.5, place = (p.y / wide) + (own.y * 9.0) + (sin((p.x / 17.0) + (own.z * 6.0)) * 0.13), row = floor(place);
      vec3 strip = dndHash(vec3(row, n, side.z * 19.0));
      float edge = (0.5 - abs(fract(place) - 0.5)) * wide;
      // Frayed, and some are missing
      float ragged = edge - 0.5 - (dndNoise(vec3(p.x / 1.8, row, n)).x * 0.9);
      float here = smoothstep(-0.1, 0.3, ragged) * step(strip.x, 0.58);
      float weave = 0.88 + (0.12 * sin(p.x * 3.3) * sin(p.y * 3.3)), stain = dndNoise(vec3(p / 14.0, (n * 3.0) + row)).x;
      vec3 linen = mix(#8c7048, #ecdcb4, (strip.y * 0.45) + (stain * 0.6)) * weave;
      linen *= mix(0.55, 1.0, smoothstep(0.0, 1.8, ragged));
      // It throws a shadow on what's under it
      paint *= mix(1.0, 0.45, smoothstep(-1.9, 0.0, edge - 0.5) * step(strip.x, 0.58) * (1.0 - here));
      paint = mix(paint, linen, here);
      open *= 1.0 - here;
    }
    // Scarabs, each on a wander of its own
    vec3 which;
    vec2 at = dndPlace(spot + (side.zx * 90.0) + vec2(sin(time * 0.23), -time * 0.10) * 16.0, 46.0, which);
    float about_ = (time * 0.35) + (which.x * 6.28);
    vec2 path = vec2(cos(about_), sin(about_ * 1.7) * 0.7) * 0.42, way = vec2(-sin(about_), cos(about_ * 1.7) * 1.19);
    vec2 b = dndTurn(at - path, 1.5708 - atan(way.y, way.x)) * 1.75;
    dndUnit *= 0.571;
    float bug = dndIcon(@scarab-beetle, b);
    paint = mix(paint, paint * 0.35, dndIcon(@scarab-beetle, b + vec2(-0.12, 0.14)) * 0.8);
    paint = mix(paint, mix(#0c5c64, #48e0c8, smoothstep(-0.6, 0.7, b.y + (0.4 * sin((time * 1.2) + (which.z * 6.0))))), bug);
    shine = (#ff9818 * open * smoothstep(0.35, 0.8, gold.x) * 0.5) + (#20c8b0 * bug * 0.10);`,
  medusa: /* glsl */`
    // A head of snakes. Its lowest number turns the whole die to stone, and so does staring at it, for a moment, if you click it
    float set_ = clamp(max(dndWorst * 1.15, smoothstep(0.0, 0.45, dndPoke) * smoothstep(3.6, 2.4, dndPoke) * 1.15), 0.0, 1.15);
    float grain = dndCloud(vec3(spot / 9.0, side.y * 9.0)).x;
    float stone = smoothstep(grain - 0.12, grain + 0.02, (set_ * 1.1) - 0.10);
    float now = time * (1.0 + (dndBest * 1.4));
    paint = mix(#04140c, #0c3420, grain);
    float lit = 0.0;
    for ( int i = 0; i < 4; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n + 2.0, side.xy * 17.0));
      vec2 p = dndTurn(spot, (n * 0.83) + (own.x * 1.2)) + ((own.yz - 0.5) * 24.0);
      float gap = 25.0 - (n * 1.5), row = floor((p.y / gap) + 0.5);
      float swing = sin((p.x / (8.5 + own.y * 2.5)) + (now * mix(0.7, 1.2, own.z)) + (row * 2.1)) * 4.6;
      float across = p.y - (row * gap) - swing, wide = 4.1 + (n * 0.25);
      // The body's slope, so that its scales aren't sheared
      float edge = wide - abs(across), body = smoothstep(0.0, 0.5, edge);
      paint *= mix(1.0, 0.35, smoothstep(-2.4, 0.0, edge) * (1.0 - body));
      vec2 cell;
      float scale = dndScales(vec2(across, p.x - (now * 2.2)) / vec2(1.35, 1.9), cell);
      vec3 tone = mix(mix(#187848, #70b828, own.x), mix(#0c6c60, #c8b030, own.z), step(0.5, own.y));
      float bands = smoothstep(-0.2, 0.2, sin((p.x - (now * 2.2)) * 0.62));
      vec3 skin = mix(tone, tone * 0.35, bands * 0.65) * mix(1.25, 0.6, smoothstep(0.35, 1.0, scale));
      float round_ = across / wide;
      skin *= 0.35 + (0.85 * sqrt(max(1.0 - (round_ * round_), 0.0)));
      skin += #e8ffb0 * smoothstep(0.35, 0.0, abs(round_ - 0.35)) * 0.22;
      paint = mix(paint, skin, body);
      lit = mix(lit, smoothstep(0.35, 0.0, abs(round_ - 0.35)), body);
    }
    shine = #a0ff40 * lit * 0.05;
    // Its best roll, and its own eyes open among them
    vec2 e = vec2(abs(q.x) - 1.05, q.y + 0.15);
    float eye = smoothstep(1.05, 0.9, length(e / vec2(0.34, 0.20 * max(dndBest, 0.03)))) * dndBest;
    paint = mix(paint, mix(#f8ff70, #0c1404, smoothstep(0.08, 0.04, abs(e.x))), eye);
    shine += #d8ff30 * eye * 0.9;
    float grey = dot(paint, vec3(0.30, 0.59, 0.11));
    vec3 rock = mix(#3c3c3a, #b8b4a8, clamp((grey * 2.2) + (grain * 0.45), 0.0, 1.0));
    rock *= mix(0.55, 1.0, smoothstep(0.0, 0.07, abs(dndNoise(vec3(spot / 13.0, 21.0)).x - 0.5)));
    paint = mix(paint, rock, stone);
    shine = mix(shine, vec3(0.0), stone);
    dndDrained = stone;`,
  willowisp: /* glsl */`
    // Little lights, a long way off over black water. Don't follow them. Click one, and they go out, then come back somewhere else
    float mist = dndCloud(vec3(spot.x / 34.0, spot.y / 13.0, (time * 0.10) + (side.x * 9.0))).x;
    paint = mix(#010203, #081216, smoothstep(0.35, 0.85, mist));
    float shy = smoothstep(0.9, 3.0, dndPoke), hop = step(dndPoke, 900.0) * 37.0;
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i), deep = 6.0 + (n * 15.0), size = 27.0 + (n * 5.0);
      vec3 own;
      vec3 wander = vec3(sin((time * 0.31) + n), cos((time * 0.23) + (n * 2.0)), sin((time * 0.19) + (n * 4.0))) * 7.0;
      float far = dndSpeck((dndDeep(deep) + wander + (n * 31.0) + hop) / size, own) * size;
      float pulse = 0.68 + (0.32 * sin((time * mix(0.7, 1.6, own.x)) + (own.y * 6.28)));
      vec3 hue = mix(#58f0d0, #a8ff70, own.z);
      // Gone by the edge of its cube, or it's cut off there
      float there = step(0.15, own.y) * pulse * shy * smoothstep(0.35 * size, 0.08 * size, far) / (1.0 + (n * 0.45));
      lit += ((hue * ((exp(-far * far / 16.0) * 1.4) + (exp(-far / 6.5) * 0.30))) + (vec3(1.0) * exp(-far * far / 3.0))) * there;
    }
    // Reeds, in front of them
    for ( int i = 0; i < 2; i++ ) {
      float n = float(i), wide = 6.5 + (n * 3.0), x = (spot.x + (side.y * 60.0)) / wide, cell = floor(x);
      vec3 own = dndHash(vec3(cell, n, side.z * 9.0));
      float top = mix(-26.0, 15.0, own.x) - (n * 7.0), bend_ = (sin((time * 0.7) + (own.z * 6.28)) * 0.10) * smoothstep(-30.0, top, spot.y);
      float reed = abs(fract(x) - 0.5 - ((own.y - 0.5) * 0.4) - bend_) * wide;
      float stem = smoothstep(0.75, 0.40, reed) * step(spot.y, top), head = smoothstep(1.5, 1.1, length(vec2(reed, max(abs(spot.y - top) - 3.0, 0.0))));
      float dark = max(stem, head * step(0.4, own.z));
      lit *= 1.0 - (dark * 0.9);
      paint = mix(paint, #010203, dark * 0.85);
    }
    paint += lit * 0.55;
    shine = lit * 0.75;
    rim = #58f0c8 * (0.30 + (0.4 * shy));
    glow = lit * 0.65;`,

  /* ---- Out of Legend ---- */
  kraken: /* glsl */`
    // Something very big, turning over in deep water
    float light = smoothstep(-40.0, 40.0, spot.y);
    vec3 sea = dndCloud(vec3(spot / 24.0, (time * 0.12) + (side.x * 9.0)));
    paint = mix(#02101c, #0c5468, (light * 0.55) + (sea.x * 0.4));
    float ripple = pow(1.0 - abs((dndNoise(vec3(spot / 9.0, time * 0.4)).x * 2.0) - 1.0), 7.0);
    paint += #48c0c0 * ripple * light * 0.22;
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n + 5.0, side.xy * 13.0));
      vec2 p = dndTurn(spot, (own.x * 6.28) + (sin((time * 0.21) + (n * 2.0)) * 0.20));
      p.y += (n - 1.0) * 19.0;
      float along = clamp((p.x + 44.0) / 88.0, 0.0, 1.0);
      // It curls more towards its tip
      float curl = sin((p.x / 13.0) - (time * 0.75) + (own.y * 6.28)) * mix(3.0, 9.0, along);
      float across = p.y - curl, slope = cos((p.x / 13.0) - (time * 0.75) + (own.y * 6.28)) * mix(3.0, 9.0, along) / 13.0;
      across /= sqrt(1.0 + (slope * slope));
      float wide = mix(9.5, 2.0, along) * mix(0.75, 1.1, n / 2.0), edge = wide - abs(across), body = smoothstep(0.0, 0.6, edge);
      float round_ = across / wide;
      vec3 skin = mix(#8c1c30, #f06848, smoothstep(-1.0, 0.7, round_)) * mix(0.8, 1.1, dndNoise(vec3(p.x / 5.0, across / 3.0, n)).x);
      skin *= 0.40 + (0.75 * sqrt(max(1.0 - (round_ * round_), 0.0)));
      // Two rows of suckers along its underside, smaller as it thins
      float step_ = mix(5.6, 2.6, along);
      vec2 cup = vec2((fract((p.x + 60.0) / step_) - 0.5) * step_, across + (wide * 0.42));
      float ring = length(cup) / (wide * 0.30 + 0.2);
      skin = mix(skin, mix(#5c1024, #ffd0b0, smoothstep(0.35, 0.65, ring)), smoothstep(1.05, 0.9, ring));
      paint *= mix(1.0, 0.5, smoothstep(-3.5, 0.0, edge) * (1.0 - body));
      paint = mix(paint, mix(#0c3c50, skin, mix(0.45, 1.0, n / 2.0)), body);
    }
    vec3 own;
    float bubble = dndSpeck((dndDeep(5.0) - (dndUp * time * 5.0)) / 12.0, own);
    float skin = smoothstep(0.03, 0.0, abs(bubble - (0.07 + (own.x * 0.08)))) * step(0.45, own.y);
    paint = mix(paint, #c8fff8, skin * 0.75);
    shine = (#30b0c0 * ripple * light * 0.12) + (#a0ffff * skin * 0.12);`,
  tarrasque: /* glsl */`
    // A shell that throws spells back, in plates with a spike on each. The light goes over it like the sun over a mountain range
    vec3 which;
    vec2 p = (spot + (side.xy * 70.0)) / 19.0;
    float edge = dndTiles(p, which);
    float tall = smoothstep(0.0, 0.42, edge);
    float rough = dndCloud(vec3(spot / 6.0, side.z * 9.0)).x, ridge = dndNoise(vec3(spot / 2.6, which.x * 30.0)).x;
    paint = mix(#38200c, #a87838, (tall * 0.65) + (rough * 0.4));
    paint = mix(paint, mix(#6c5820, #b08c3c, ridge), which.y * 0.55);
    // How it slopes says how bright it is
    vec2 slope = vec2(dFdx(edge), dFdy(edge)) / max(length(vec2(dFdx(edge), dFdy(edge))), 0.0001);
    paint *= 0.78 + (0.42 * dot(slope, vec2(-0.5, 0.86)) * smoothstep(0.42, 0.10, edge));
    paint = mix(#140a04, paint, smoothstep(0.015, 0.07, edge));
    // The spikes, seen from above
    float spike = smoothstep(0.30, 0.36, edge), peak = smoothstep(0.34, 0.52, edge);
    paint = mix(paint, #3c2008, smoothstep(0.24, 0.30, edge) * (1.0 - spike) * 0.8);
    paint = mix(paint, mix(#c89c60, #fffae0, peak) * (0.80 + (0.30 * dot(slope, vec2(-0.5, 0.86)))), spike);
    float sweep = pow(0.5 + (0.5 * sin(((spot.x + (spot.y * 0.6)) / 17.0) - (time * 0.8) + (which.z * 1.3) + (side.x * 6.0))), 8.0);
    paint = mix(paint, #ffe8a8, sweep * 0.38 * tall);
    shine = (#ffc860 * sweep * (0.05 + (peak * 0.22))) + (#ff5810 * smoothstep(0.06, 0.0, edge) * dndHit * 1.6);`,
  unicorn: /* glsl */`
    // A mane like the inside of a shell, and gold in it that winds as the horn does
    float flow = (spot.y * 0.9) + (sin((spot.x / 15.0) + (time * 0.45) + (side.x * 6.0)) * 7.0) + (sin((spot.x / 7.0) - (time * 0.6)) * 2.0);
    float lock_ = flow / 8.5, row = floor(lock_), within = fract(lock_);
    vec3 own = dndHash(vec3(row, side.yz * 9.0));
    float strand = dndNoise(vec3(spot.x / 26.0, flow * 1.3, 4.0)).x;
    // Pink to violet to blue to white, and round again
    float hue = fract((own.x * 0.6) + (spot.x / 110.0) + (time * 0.035)) * 4.0;
    vec3 tone = hue < 1.0 ? mix(#ffb0d8, #c8a8ff, hue) : hue < 2.0 ? mix(#c8a8ff, #a0dcff, hue - 1.0) : hue < 3.0 ? mix(#a0dcff, #ffffff, hue - 2.0) : mix(#ffffff, #ffb0d8, hue - 3.0);
    paint = mix(tone, #ffffff, (strand * 0.45) + (0.25 * smoothstep(0.5, 0.0, abs(within - 0.4))));
    paint *= mix(#9880b8, vec3(1.0), smoothstep(0.0, 0.20, within) * smoothstep(1.0, 0.92, within));
    // One lock in four is gold, with a twist in it
    float gold = step(0.76, own.y);
    float twist = 0.5 + (0.5 * sin((spot.x * 0.75) + (within * 4.0) - (time * 0.9)));
    paint = mix(paint, mix(#c07c18, #fff0a0, twist) * mix(0.6, 1.0, smoothstep(0.0, 0.25, within)), gold * 0.9);
    vec3 which;
    vec2 at = dndPlace(spot + (side.xy * 90.0) + vec2(time * 0.8, time * 1.6), 19.0, which);
    float twinkle = pow(max(sin((time * mix(0.8, 1.6, which.x)) + (which.y * 6.28)), 0.0), 3.0);
    float star = dndIcon(@polar-star, at * mix(2.6, 1.3, twinkle)) * twinkle * step(0.25, which.z);
    paint = mix(paint, #ffffff, star);
    shine = (#fff0ff * star * 0.7) + (#ffc848 * gold * twist * 0.10);
    rim = #ffc0f0;
    glow = (#ffd8ff * star * 0.8) + (tone * 0.05);`,
  slaad: /* glsl */`
    // Pure chaos, as a toad. Its spots won't keep still, and there are tadpoles under its skin. There are five kinds to pick from
    vec3 dark = dndKind < 0.5 ? #681408 : dndKind < 1.5 ? #102c78 : dndKind < 2.5 ? #14500c : dndKind < 3.5 ? #34383c : #141018;
    vec3 light = dndKind < 0.5 ? #f05830 : dndKind < 1.5 ? #4c98f0 : dndKind < 2.5 ? #90d030 : dndKind < 3.5 ? #a8b0ac : #544860;
    vec3 spots = dndKind < 0.5 ? #ffc038 : dndKind < 1.5 ? #b0f4ff : dndKind < 2.5 ? #f4f060 : dndKind < 3.5 ? #f0b0d0 : #b81c2c;
    vec3 n = dndCloud(vec3((spot + (side.xy * 60.0)) / 17.0, time * 0.10));
    paint = mix(dark, light, smoothstep(0.25, 0.8, n.x));
    // Blotches that split up and run together
    float blot = smoothstep(0.645, 0.665, n.y), ring = smoothstep(0.025, 0.0, abs(n.y - 0.640));
    paint = mix(paint, spots, blot * 0.85);
    paint = mix(paint, dark * 0.4, ring * 0.8);
    // Tadpoles, each going round and round in its own place
    vec3 which;
    vec2 at = dndPlace(spot + (side.yz * 90.0) + dndShift(5.0), 25.0, which);
    float turn = (time * mix(0.7, 1.3, which.x) * (which.y < 0.5 ? 1.0 : -1.0)) + (which.z * 6.28), way = which.y < 0.5 ? 1.0 : -1.0;
    vec2 polar = vec2(length(at), atan(at.y, at.x) - turn);
    polar.y = (mod((polar.y * way) + 3.1416, 6.2832) - 3.1416);
    // The head's at the front, and the tail wriggles behind it
    float tail = clamp(-polar.y / 2.2, 0.0, 1.0) * step(polar.y, 0.0);
    float off = polar.x - 0.52 - (sin((polar.y * 5.0) + (time * 9.0)) * 0.10 * tail);
    float worm = max(smoothstep(0.03, -0.03, length(vec2(off, polar.y * 0.52)) - 0.20), smoothstep(0.02, -0.03, abs(off) - (0.13 * (1.0 - tail))) * step(polar.y, 0.0) * step(tail, 0.99));
    worm *= step(0.35, which.z);
    // Each is in an egg, which is paler
    float egg = length(at), clear_ = smoothstep(0.96, 0.90, egg) * step(0.35, which.z);
    paint = mix(paint, mix(mix(spots, vec3(1.0), 0.25), light, smoothstep(0.1, 0.95, egg)), clear_ * 0.80);
    paint = mix(paint, dark * 0.5, smoothstep(0.07, 0.03, abs(egg - 0.93)) * step(0.35, which.z) * 0.7);
    paint = mix(paint, dark * 0.20, worm * 0.95);
    paint = mix(paint, spots, smoothstep(0.07, 0.04, length(vec2(abs(off) - 0.085, (polar.y - 0.08) * 0.52))) * worm);
    // Warts
    vec3 bump;
    vec2 w = dndPlace(spot + (side.zx * 50.0), 8.5, bump) / mix(0.35, 0.75, bump.x);
    float lump = step(0.55, bump.z) * (1.0 - clear_), far = length(w);
    paint = mix(paint, dark, smoothstep(1.25, 0.95, length(w - vec2(0.12, -0.22))) * lump * 0.6);
    paint = mix(paint, mix(light * 0.8, mix(light, vec3(1.0), 0.45), smoothstep(-0.7, 0.8, w.y - w.x)), smoothstep(1.0, 0.8, far) * lump);
    float slick = pow(0.5 + (0.5 * sin((n.z * 19.0) - (time * 0.7))), 12.0);
    shine = (mix(light, vec3(1.0), 0.4) * slick * 0.16) + (spots * blot * 0.05);`
};
