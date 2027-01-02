/** What moves on the monsters, by set. index.mjs says how they're written. */
export const MONSTERS = {
  /* ---- Dungeon Denizens ---- */
  beholder: /* glsl */`
    // Every side is the beholder's great eye, which widens and narrows as it looks at you, or at the nearest die. Its highest number fires all ten of its
    // eye rays, and its lowest is its antimagic cone, which drains the colour from the die and stops it. Click it, and it narrows at you
    float now = time - (max(dndSince - 1.1, 0.0) * max(-dndMood, 0.0));
    // The pupil slides towards whatever's near, and the iris after it, less far
    vec3 to_ = dndNear - (dndFacing * dot(dndNear, dndFacing));
    vec2 look = vec2(dot(to_, dndAlong), dot(to_, dndUp)) * 0.34 * smoothstep(0.05, 0.35, dndClose);
    vec2 seen = q - (look * smoothstep(1.9, 0.5, length(q)));
    float r = length(seen), a = atan(seen.y, seen.x);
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
    // It goes by its luck when it's thrown. A third of them bite, a third just have a look, and the rest are only ever a chest, whatever's
    // beside them
    float bites = step(dndLuck, 0.333), looks = step(dndLuck, 0.667);
    // Each takes its own time, so they don't all bite at once. With no luck it's mid-bite at 20 seconds, which is where dice that don't
    // move are stopped
    float long_ = 7.3 + ((dndReach - 30.35) * 0.03), own_ = fract(dndLuck * 3.0), t = mod(time - 15.3 + (own_ * long_), long_);
    // With another die close by, those that look stay awake and eye it, and those that bite snap at it about half the time
    float prey = smoothstep(0.42, 0.50, dndClose);
    if ( prey > 0.5 ) {
      float wait = ((time + (dndReach * 0.07)) / 3.4) + own_;
      t = 3.86 + min(fract(wait) * 3.4, 2.64);
      bites *= step(dndHash(vec3(floor(wait), dndLuck * 999.0, 7.0)).x, 0.5);
    }
    // Click it, and it bites there and then
    if ( dndPoke < 3.1 ) { t = 3.86 + dndPoke; bites = 1.0; looks = 1.0; }
    float bang = max(t - 3.95, 0.0), sprung = max(t - 4.07, 0.0);
    float jaw = smoothstep(3.95, 4.07, t) * (1.0 + (0.16 * exp(-sprung * 6.0) * cos(sprung * 28.0)));
    // Two chomps, then it shuts
    jaw *= 1.0 - (0.85 * (1.0 - smoothstep(0.03, 0.16, abs(t - 5.20)))) - (0.85 * (1.0 - smoothstep(0.03, 0.16, abs(t - 5.65))));
    jaw *= (1.0 - smoothstep(6.15, 6.30, t)) * awake * bites;
    float lids = ((smoothstep(2.0, 2.4, t) * 0.42) + (smoothstep(3.85, 3.95, t) * 0.58 * bites)) * (1.0 - smoothstep(6.6, 6.95, t)) * awake * looks;
    // After just a look, its eyes slide shut again
    if ( bites < 0.5 && prey < 0.5 ) lids *= 1.0 - smoothstep(4.5, 4.9, t);
    float glance = (smoothstep(3.1, 3.18, t) * 2.0) - smoothstep(2.6, 2.68, t) - smoothstep(3.6, 3.68, t);
    vec3 beside = dndNear - (dndFacing * dot(dndNear, dndFacing));
    glance = mix(glance, clamp(dot(beside, dndAlong) * 1.4, -1.0, 1.0), prey);
    vec2 p = flat_ + (vec2(sin(t * 70.0), cos(t * 57.0)) * 0.05 * exp(-bang * 5.0) * step(3.95, t) * awake * bites);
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
    // An owl's barred feathers, that turn to a bear's fur towards the corners. Each side has a face over its number, whose eyes open,
    // turn, and blink. With another die about they open to watch it. Click it, and they're all wide open
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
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
    vec3 which = dndHash((side * 50.0) + 3.0), right = dndAlong, top = dndUp;
    vec2 face = q;
    if ( d4 ) {
      // Its numbers are in the corners and go all ways up, so the face is in the middle, and up the way the die stands
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 eye = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      right = cross(top, n);
      face = vec2(dot(dndSpot, right), dot(dndSpot, top)) / dndReach;
    }
    // Where its eyes are, and how big
    vec3 eyes = d2 ? vec3(0.60, 0.30, 0.20) : d4 ? vec3(0.34, 0.08, 0.27) : d6 ? vec3(0.23, 0.77, 0.165) : d12 ? vec3(0.22, 0.83, 0.16) : vec3(0.22, 1.03, 0.19);
    float prey = smoothstep(0.25, 0.50, dndClose), wide = smoothstep(3.0, 2.2, dndPoke), grown = 1.0 + (wide * 0.16);
    vec2 at = vec2(face.x, face.y - eyes.y) / eyes.z, e = vec2(abs(at.x) - (eyes.x / eyes.z), at.y) / grown;
    // They doze off now and then, but never at 20 seconds, which is where dice that don't move are stopped
    float awake = max(max(smoothstep(-0.75, -0.50, cos(((time - 20.0) * 0.45) + ((which.x - 0.5) * 4.0))), prey), wide);
    float shut = smoothstep(0.03, 0.01, abs(fract((time * 0.21) + which.y) - 0.5)) * step(2.2, dndPoke);
    float lids = awake * (1.0 - shut);
    float ball = length(vec2(e.x, e.y / max(lids, 0.04)));
    float shown = smoothstep(0.02, 0.15, lids);
    // The pale disc round each, as owls have, and a beak between
    float disc = smoothstep(1.75, 1.35, length(e));
    paint = mix(paint, mix(#8c5428, #f4d8a4, 0.5 + (0.5 * sin(atan(e.y, e.x) * 22.0))), disc * 0.85);
    // Asleep, there's only the line of its lids
    float line = smoothstep(0.20, 0.10, abs(e.y + 0.30 - (e.x * e.x * 0.35))) * smoothstep(1.0, 0.9, abs(e.x));
    paint = mix(paint, #1c0e06, line * (1.0 - shown));
    float beak = (abs(at.x) * 1.0) - ((at.y + 1.75) * 0.32);
    paint = mix(paint, #2c2018, smoothstep(0.06, -0.06, beak) * step(-1.75, at.y) * smoothstep(-0.25, -0.40, at.y + (abs(at.x) * 0.5)));
    paint = mix(paint, #1c0e06, smoothstep(1.28, 1.14, ball) * shown);
    // Each eye as it is, where e is a mirror of the other
    vec2 pair = vec2(at.x - (sign(at.x) * eyes.x / eyes.z), at.y) / grown;
    // They wander, or watch the nearest die
    vec2 look_ = vec2(sin((time * 0.8) + (which.z * 6.28)), cos(time * 0.55) * 0.5) * 0.20;
    vec2 beside = vec2(dot(dndNear, right), dot(dndNear, top));
    look_ = mix(look_, beside * 0.42 / max(length(beside), 0.6), prey);
    float iris = smoothstep(1.04, 0.96, ball) * shown, pupil = smoothstep(0.56, 0.48, length(pair - look_) / mix(1.0, 1.35, wide)) * iris;
    paint = mix(paint, mix(#ff8c10, #ffd838, smoothstep(0.95, 0.5, length(e))), iris);
    paint = mix(paint, #0c0604, pupil);
    paint = mix(paint, #ffffff, smoothstep(0.20, 0.14, length(pair - look_ - vec2(-0.18, 0.22))) * iris);
    shine = #ff9010 * iris * (1.0 - pupil) * 0.22;`,
  rustmonster: /* glsl */`
    // Good steel plate, until it gets near one of these. The rust creeps about, blooms when the die hits something, and eats its way
    // towards the nearest die. Its highest number leaves clean steel, and its lowest rusts it right through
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
    float hungry = smoothstep(0.25, 0.60, dndClose) * smoothstep(-0.05, 0.42, dot(normalize(dndSpot), dndNear));
    level += (0.60 * dndBest) - (0.32 * max(hungry * (1.0 - dndBest), dndWorst));
    float eaten = smoothstep(level, level + 0.05, cloud.x + ((fine - 0.5) * 0.13));
    float deep = smoothstep(level + 0.08, level + 0.24, cloud.x);
    vec3 rust = mix(mix(#e87420, #a83c10, fine), mix(#5c1c08, #8c3410, cloud.y), deep);
    paint = mix(paint, rust, eaten);
    float edge = smoothstep(0.05, 0.0, abs(cloud.x + ((fine - 0.5) * 0.13) - level - 0.02));
    paint = mix(paint, #ffb048, edge * 0.7);
    shine = #ff6810 * edge * ((dndHit * 0.8) + 0.05);
    // Rusted through, there are holes in it, with thin bright edges
    float hole = cloud.y + ((fine - 0.5) * 0.10) - mix(1.2, 0.64, dndWorst);
    paint = mix(paint, #ff9838, smoothstep(-0.05, -0.01, hole) * 0.8);
    paint = mix(paint, #0c0402, smoothstep(-0.01, 0.02, hole));
    shine *= 1.0 - smoothstep(-0.05, 0.0, hole);
    // And polished, a light goes over it every few seconds
    float gleam = fract((dndSince * 0.35) - 0.1) * 5.0, band = spot.x + (spot.y * 0.6);
    paint = mix(paint, min((paint * 1.25) + 0.06, 1.0), dndBest);
    shine += #d8f4ff * dndBest * exp(-pow((band / dndReach) + 2.5 - gleam, 2.0) * 9.0) * 0.75 * (0.6 + (0.4 * brushed));`,
  displacer: /* glsl */`
    // It's never quite where you see it. Midnight fur, with one pair of pale eyes over each side's number, and the pads of its tentacles
    // showing here and there
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    vec2 face = q;
    if ( d4 ) {
      // Its numbers are in the corners and go all ways up, so the eyes are in the middle, and up the way the die stands
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 eye = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      vec3 top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      face = vec2(dot(dndSpot, cross(top, n)), dot(dndSpot, top)) / dndReach;
    }
    // How far apart its eyes are, how high, and how big
    vec3 eyes = d2 ? vec3(0.62, 0.30, 0.62) : d4 ? vec3(0.34, 0.06, 0.80) : d6 ? vec3(0.27, 0.78, 0.58) : d12 ? vec3(0.23, 0.80, 0.52) : vec3(0.25, 0.98, 0.60);
    float strand = dndNoise(vec3(spot.x / 1.0, (spot.y / 9.0) + (dndNoise(vec3(spot / 12.0, time * 0.2)).x * 1.4), side.z * 9.0)).x;
    paint = mix(#05060f, #1e2450, smoothstep(0.3, 0.85, strand));
    float sheen = smoothstep(0.55, 0.9, dndCloud(vec3(spot / 22.0, (time * 0.12) + (side.x * 9.0))).x);
    paint += #3848a0 * sheen * strand * 0.5;
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i);
      // The second and third are its false images, which slide away from it, each to somewhere new every few seconds
      float jump = floor((time * 0.4) + (n * 0.37)), ease = smoothstep(0.0, 0.85, fract((time * 0.4) + (n * 0.37)));
      vec2 was = dndHash(vec3(jump - 1.0, n, side.x * 9.0)).xy - 0.5, now = dndHash(vec3(jump, n, side.x * 9.0)).xy - 0.5;
      vec2 away = n < 0.5 ? vec2(0.0) : mix(was, now, ease) * 22.0;
      vec3 which;
      vec2 at = dndPlace(spot + away + (side.yz * 90.0), 39.0, which);
      float tone = n < 0.5 ? 1.0 : 0.42;
      vec3 hue = n < 0.5 ? #d8ffb8 : n < 1.5 ? #40e8ff : #b060ff;
      float mark;
      {
        // Slanted cat's eyes. The false ones stay close, so that it still looks to have two
        vec2 by = face + (away * 0.35 / dndReach), e = vec2(abs(by.x) - eyes.x, by.y - eyes.y) / eyes.z;
        e = dndTurn(e, -0.38);
        float open = mix(1.0, 0.08, smoothstep(0.03, 0.01, abs(fract((time * 0.17) + side.y) - 0.5)));
        float lens = smoothstep(0.05, -0.05, length(e / vec2(0.36, 0.22 * open)) - 1.0);
        float slit = smoothstep(0.03, 0.09, abs(e.x) + (abs(e.y) * 0.2));
        mark = lens * mix(0.12, 1.0, slit);
      }
      if ( which.z > 0.55 ) {
        // A pad, with its ridges and spikes. It's left out if it would be over the eyes
        vec2 middle = q + (away / dndReach) - (at * 15.6 / dndReach) - vec2(0.0, eyes.y);
        float apart = step(0.42 * 39.0 / dndReach, length(vec2(max(abs(middle.x) - eyes.x, 0.0), middle.y)));
        vec2 e = dndTurn(at, (which.x * 6.28) + (sin((time * 0.6) + (which.y * 6.28)) * 0.35));
        float a = atan(e.y, e.x * 1.6), leaf = length(e * vec2(1.35, 0.92)) - 0.62 - (0.10 * abs(sin(a * 6.0)));
        float rim_ = smoothstep(0.10, 0.03, abs(leaf));
        float suck = smoothstep(0.18, 0.10, abs(length(vec2(abs(e.x) - 0.17, (fract((e.y * 2.6) + 0.5) - 0.5) * 0.42)) - 0.10)) * step(leaf, -0.12);
        mark = max(mark, max(rim_, suck * 0.55) * 0.75 * apart);
      }
      lit = max(lit, hue * mark * tone);
    }
    paint = mix(paint, lit, clamp(max(lit.r, max(lit.g, lit.b)), 0.0, 0.92));
    shine = lit * (0.35 + (0.25 * dndHit));`,

  /* ---- Deep Below ---- */
  umberhulk: /* glsl */`
    // Look an umber hulk in the eyes, and you lose your way. Spirals that turn against each other, over ridged black shell. Click it, and
    // they whirl. On its highest number its four eyes open, and on its lowest the spirals have lost their way too
    vec2 lost = vec2(sin((q.y * 4.2) + (time * 1.3)), sin((q.x * 3.7) - (time * 1.1))) + (0.5 * vec2(sin((q.x * 8.0) - time), cos((q.y * 9.0) + (time * 0.8))));
    vec2 way = q + (lost * 0.17 * dndWorst);
    float r = length(way), a = atan(way.y, way.x);
    // That's a whole number of turns, so they end up where they'd have been
    float whirl = 31.416 * smoothstep(0.0, 2.6, dndPoke);
    float band = floor(r * 2.3), turn = mod(band, 2.0) < 0.5 ? 1.0 : -1.0, within = fract(r * 2.3);
    float wave = sin((a * (5.0 + (band * 2.0))) + (turn * ((r * 9.0) - (time * 0.9) - whirl)) + (side.x * 6.0));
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
    shine = #ff9818 * swirl * smoothstep(1.5, 0.3, r) * (0.10 + (0.06 * sin(time * 1.7)));
    paint = mix(paint, vec3(dot(paint, vec3(0.30, 0.59, 0.11)) * 0.6), dndWorst * 0.7);
    shine *= 1.0 - dndWorst;
    if ( dndBest > 0.0 ) {
      // Two big eyes, made of many small ones, and two little ones over them. Coins, d2s and d4s never react, so it's only for the rest
      vec3 eyes = abs(dndReach - 52.0) < 1.0 ? vec3(0.0, 0.74, 0.21) : abs(dndReach - 44.2) < 1.0 ? vec3(0.0, 0.78, 0.25) : vec3(0.0, 0.98, 0.27);
      vec2 at = (q - eyes.xy) / eyes.z;
      vec2 e = vec2(abs(at.x) - 0.86, at.y) / 0.66, f = vec2(abs(at.x) - 0.42, at.y - 0.66) / 0.24;
      float open = max(smoothstep(0.1, 0.9, dndBest), 0.02);
      e = dndTurn(e, -0.5);
      e.y /= open * 0.66;
      f.y /= open;
      float big = length(e), small = length(f), edge = 0.05 + (dndPixel / (dndReach * eyes.z));
      float lens = max(smoothstep(1.0 + edge, 1.0 - edge, big), smoothstep(1.0 + edge, 1.0 - edge, small));
      float ring = max(smoothstep(1.45, 1.20, big), smoothstep(1.75, 1.40, small));
      // The spirals dim behind them
      paint *= 1.0 - (0.55 * dndBest);
      shine *= 1.0 - dndBest;
      paint = mix(paint, #07040c, ring * dndBest);
      vec2 cell = e * 3.6;
      cell.x += mod(floor(cell.y), 2.0) * 0.5;
      float facet = mix(0.45, 1.0, smoothstep(0.52, 0.25, length(fract(cell) - 0.5)));
      float pulse = 0.85 + (0.15 * sin(time * 2.2));
      vec3 lit = mix(#ff7a08, #fff0a0, smoothstep(1.0, 0.1, min(big, small))) * (big < small ? facet : 1.0);
      paint = mix(paint, lit, lens * dndBest);
      shine += lit * lens * dndBest * 0.55 * pulse;
      // And their light falls on the shell
      shine += #ff8a10 * (exp(-big * 1.5) + (0.5 * exp(-small * 1.5))) * (1.0 - ring) * dndBest * 0.6 * pulse;
    }`,
  purpleworm: /* glsl */`
    // The view from inside: ring after ring of teeth, going down. Click it, and it swallows. On its highest number its teeth close in round
    // that, and on its lowest it has swallowed you
    float r = max(length(q), 0.02), a = atan(q.y, q.x) + (sin((time * 0.4) + (side.x * 6.0)) * 0.12);
    float gulp = 0.18 * sin(time * 1.3);
    // The teeth are the same again after six rings, so that's how many it swallows, and they end up where they'd have been
    float slow = (log(r) * 3.1) + (time * 0.42) + gulp + 40.0, down = slow + (6.0 * smoothstep(0.0, 1.8, dndPoke)), ring = mod(floor(down), 6.0), within = fract(down);
    float fold = dndNoise(vec3(cos(a) * 3.0, sin(a) * 3.0, slow * 1.6)).x;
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
    vec3 wet = dndNoise(vec3(cos(a) * 7.0, sin(a) * 7.0, slow * 0.7));
    shine = #ffb8f0 * smoothstep(0.74, 0.84, wet.x) * (1.0 - dark) * 0.35;
    if ( dndBest > 0.0 ) {
      // Long fangs come in from the edges, and close a little more now and then
      float bite = mix(2.3, 0.70, dndBest) + (0.035 * sin(time * 1.8)), turn = a * 11.0 / 6.2832;
      float side_ = abs(fract(turn) - 0.5) * 2.0, longer = 0.10 * dndHash(vec3(mod(floor(turn), 11.0), side.x * 9.0, 2.0)).x;
      float fang = (r - bite - longer) - (side_ * side_ * 0.16) - (side_ * 0.46), gum = r - bite - 1.25 + (0.45 * side_ * side_);
      paint *= 1.0 - (0.45 * dndBest);
      paint = mix(paint, #2c0428, smoothstep(-0.09, -0.02, fang));
      vec3 bone = mix(#fffbe8, #c8a070, smoothstep(0.1, 1.1, r - bite)) * mix(1.0, 0.62, side_ * side_);
      bone = mix(bone, #3c0834, smoothstep(0.84, 0.93, side_));
      paint = mix(paint, bone, smoothstep(-0.015, 0.02, fang));
      paint = mix(paint, #4c0840, smoothstep(-0.12, -0.01, gum));
      paint = mix(paint, mix(#8c1874, #d03c98, fold) * mix(0.75, 1.1, smoothstep(0.0, 0.25, gum)), smoothstep(-0.01, 0.03, gum));
      shine = mix(shine, #fff0e0 * smoothstep(0.16, 0.04, abs(side_ - 0.25)) * smoothstep(0.0, 0.06, fang) * 0.30, dndBest * smoothstep(-0.05, 0.0, fang) * smoothstep(0.05, -0.02, gum));
    }
    // The dark comes up from the middle, with only a glint of the teeth nearest the light
    float gone = smoothstep(0.0, 0.35, (dndWorst * 2.0) - r) * dndWorst;
    float glint = smoothstep(0.02, 0.10, tooth) * smoothstep(0.55, 1.25, r) * 0.55;
    paint = mix(paint, mix(#07010a, paint * vec3(0.55, 0.50, 0.75), glint), gone);
    shine *= 1.0 - gone;`,
  elderbrain: /* glsl */`
    // A very old brain in its pool, thinking about you. There's a dim light down between its folds, which comes and goes slowly all over
    // at once, and flares if it's clicked
    float beat = 0.5 + (0.5 * sin(time * 1.4));
    vec2 p = spot + (side.xy * 70.0);
    p += (dndNoise(vec3(p / 21.0, 5.0)).xy - 0.5) * 9.0;
    // Ripples of one length going all ways add up to folds that wander about but are much the same width
    float across = 6.2832 / (8.5 + (0.19 * dndReach)), sum = 0.0;
    vec2 slope = vec2(0.0);
    for ( int i = 0; i < 7; i++ ) {
      float n = float(i), turn = (n * 0.4488) + (side.z * 3.0);
      vec2 way = vec2(cos(turn), sin(turn)) * across * (0.92 + (0.16 * fract(n * 0.618)));
      float at = dot(p, way) + (fract((n * 0.7549) + side.x) * 6.2832);
      sum += cos(at);
      slope -= sin(at) * way;
    }
    // How far it is from the nearest groove, where 1 is about the middle of a fold
    float steep = length(slope), fold = clamp((abs(sum) * across) / (max(steep, across * 0.9) * 1.9), 0.0, 1.0);
    float high = smoothstep(0.0, 0.85, fold);
    // Each is lit from above, as if it's round
    float lit = dot(slope * sign(sum) / max(steep, 0.001), vec2(-0.45, -0.89)) * (1.0 - (fold * fold));
    paint = mix(#90304c, #ee98a8, high) * (1.0 + (0.34 * lit));
    paint = mix(paint, #ffdcd4, smoothstep(0.80, 1.15, high + (0.30 * lit)) * (0.60 + (0.20 * beat)));
    paint = mix(#2c0618, paint, smoothstep(0.01, 0.16, fold));
    float flare = exp(-dndPoke * 1.6) * smoothstep(0.0, 0.06, dndPoke);
    float spark = smoothstep(0.34, 0.05, fold) * min(0.10 + (0.16 * beat) + (1.2 * flare), 1.0);
    vec3 hue = mix(#b468ff, #48c8ff, 0.6 * flare);
    paint = mix(paint, mix(hue, vec3(1.0), 0.35 * flare), spark);
    shine = hue * spark * 0.9;
    rim = #8c70ff * (0.5 + (0.5 * beat));
    glow = hue * spark * 0.45;`,
  flumph: /* glsl */`
    // A flumph on each side, over its number, with its tentacles hanging down round it, and more far off behind. They're lovely. All of
    // them on a die feel the same thing at once: pink when they're pleased, blue when they're sad, and green when they're curious. Near
    // another Flumph die they all go gold, as they're with friends. Click it, and they go red, puff up and dart upwards in fright
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    float high = smoothstep(-34.0, 34.0, spot.y);
    vec3 mist = dndCloud(vec3(spot / 26.0, (time * 0.07) + (side.x * 9.0)));
    float happy = max(smoothstep(0.05, 0.35, dndKin), dndBest), sad = dndWorst;
    float fright = smoothstep(0.0, 0.10, dndPoke) * smoothstep(2.6, 0.9, dndPoke), dart = smoothstep(0.02, 0.35, dndPoke) * smoothstep(2.8, 0.7, dndPoke);
    float mood = fract(dndLuck + ((time - 20.0) * 0.035) + 0.12) * 3.0;
    vec3 tone = mood < 1.0 ? mix(#ff70b4, #5098ff, smoothstep(0.75, 1.0, mood)) : mood < 2.0 ? mix(#5098ff, #60e080, smoothstep(1.75, 2.0, mood))
      : mix(#60e080, #ff70b4, smoothstep(2.75, 3.0, mood));
    tone = mix(mix(mix(tone, #ffb818, happy), #3c70e0, sad), #ff3830, fright);
    paint = mix(#1c1848, #5c3884, (high * 0.45) + (mist.x * 0.55));
    paint = mix(paint, tone * 0.45, 0.22);
    paint = mix(paint, mix(#5c2400, #b46a08, (high * 0.6) + (mist.x * 0.4)), happy * (1.0 - fright) * (1.0 - sad));
    vec2 face = q;
    if ( d4 ) {
      // Its numbers are in the corners and go all ways up, so it's in the middle, and up the way the die stands
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 eye = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      vec3 top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      face = vec2(dot(dndSpot, cross(top, n)), dot(dndSpot, top)) / dndReach;
    }
    // On its highest number every colour runs down through them, and through the dark behind them half a turn apart, so they stand out
    float joy = dndBest * (1.0 - fright);
    paint = mix(paint, (0.50 + (0.50 * cos(6.28318 * ((face.y * 0.30) + (time * 0.25) + (mist.x * 0.25) + vec3(0.5, 0.83, 0.17))))) * 0.16, joy);
    // How far across the big one is from the middle, how high, and its size. The d2 has one either side of its number
    vec3 place = d2 ? vec3(0.67, 0.22, 0.25) : d4 ? vec3(0.0, 0.10, 0.36) : d6 ? vec3(0.0, 0.69, 0.27) : d12 ? vec3(0.0, 0.77, 0.30) : vec3(0.0, 0.97, 0.40);
    // How long its tentacles are, and how wide they spread
    vec2 skirt = d2 ? vec2(2.5, 0.75) : d4 ? vec2(1.9, 1.10) : (d6 || d12) ? vec2(5.4, 3.00) : vec2(4.1, 2.25);
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 2; i++ ) {
      bool big = i == 1;
      vec3 which = dndHash((side * 50.0) + 3.0);
      vec2 at, trail = skirt;
      if ( big ) {
        at = vec2(face.x - (d2 ? sign(face.x) * place.x : 0.0), face.y - place.y) / place.z;
        if ( d2 ) which.x += step(0.0, face.x) * 0.4;
        at.y -= (0.07 * sin((time * 1.3) + (which.x * 6.28))) + (0.10 * happy * sin(time * 4.2)) + ((d6 || d12 ? 0.0 : 0.16) * dart) - (0.16 * sad);
        at.x -= 0.06 * sin((time * 0.7) + (which.y * 6.28));
      } else {
        at = dndPlace(spot + (side.yz * 90.0) + vec2(-time * 0.7, (-time * 0.9) - (26.0 * dart)), max(38.0, dndReach * 1.05), which) * 1.45;
        trail = vec2(0.95, 0.40);
      }
      float puff = sin((time * 1.8) + (which.x * 6.28)), fat = 1.0 + (0.16 * fright);
      at = dndTurn(at, sin((time * 0.6) + (which.y * 6.28)) * (big ? 0.07 : 0.18)) / fat;
      float soft = big ? 0.045 : 0.10;
      vec3 hue = mix(tone, 0.52 + (0.48 * cos(6.28318 * ((face.y * 0.30) + (at.y * 0.06) + (time * 0.25) + vec3(0.0, 0.33, 0.67)))), joy);
      vec2 b = at - vec2(0.0, 0.10);
      float wide = 0.86 + (puff * 0.05), body = length(b / vec2(wide, b.y > 0.0 ? 0.40 - (puff * 0.03) - (0.07 * sad) : 0.17)) - 1.0;
      float shape = smoothstep(soft * 2.0, -soft, body);
      // Its eyes are on stalks, which hang out to the sides when it's sad
      float up = clamp((at.y - 0.35) / 0.50, 0.0, 1.0), ex = abs(at.x) - 0.24 - (up * up * mix(0.14, 0.42, sad));
      float tall = mix(0.72, 0.56, sad), stalk = smoothstep(0.06 + soft, 0.03, abs(ex)) * step(0.30, at.y) * step(at.y, tall);
      vec2 eye = vec2(abs(at.x) - 0.24 - mix(0.14, 0.34, sad), at.y - tall) / (1.0 + (0.25 * fright));
      float ball = smoothstep(0.17 + (soft * 0.5), 0.17 - (soft * 0.5), length(eye));
      // And it has a lot of thin tentacles, that spread as they hang
      float hang = clamp(-at.y / trail.x, 0.0, 1.0), spread = mix(0.60, trail.y, pow(hang, 0.75));
      float u = (at.x + (sin((time * 1.7) - (hang * 6.5) + (which.x * 9.0)) * 0.13 * hang * trail.x * 0.6)) / spread;
      float strand = abs(fract((u * 3.0) + 0.5) - 0.5) * spread / 3.0, thick = mix(0.085, 0.030, hang);
      float strands = smoothstep(thick + (soft * 0.5), thick - (soft * 0.5), strand) * step(abs(u), 1.16) * step(at.y, 0.02) * smoothstep(1.0, 0.70, hang);
      float here = big ? 1.0 : 0.24;
      vec3 skin = mix(#fff0dc, hue, 0.48 + (0.40 * smoothstep(0.30, -0.10, at.y)));
      // A frill along its edge, and the light catching its top
      skin = mix(skin, hue * 0.62, smoothstep(0.03, -0.08, at.y) * smoothstep(0.25, 0.0, abs(body)) * 0.6);
      skin = mix(skin, #ffffff, smoothstep(0.30, 0.05, length((b - vec2(-0.30, 0.20)) * vec2(0.7, 1.5))) * 0.55);
      paint = mix(paint, mix(hue, #fff0dc, 0.25 * (1.0 - hang)), strands * here * (1.0 - shape) * mix(0.85, 0.45, hang));
      paint = mix(paint, skin, max(shape, stalk) * here);
      paint = mix(paint, mix(#fffaf0, hue, 0.10), ball * here);
      paint = mix(paint, #2c1840, smoothstep(0.10 + (soft * 0.5), 0.10 - (soft * 0.5), length(eye) * (1.0 + (0.5 * fright))) * here);
      float halo = exp(-dot(b, b) * (big ? 1.3 : 2.6));
      lit += hue * here * ((halo * 0.34) + (shape * 0.30) + (strands * 0.16));
    }
    lit *= 1.0 + (1.3 * dndBest) + (0.3 * happy) + (0.5 * fright) - (0.65 * sad);
    paint *= 1.0 - (0.25 * sad);
    shine = lit * 0.34;
    rim = mix(tone, #ffffff, 0.35) * (1.0 - (0.35 * sad));
    glow = lit * 0.30;`,

  /* ---- Crypts and Ruins ---- */
  mummy: /* glsl */`
    // Three thousand years of bandages, with an old curse shining between them, and whoever it's keeping here looking out over the number.
    // Its eyes burn brighter and turn when another die is near. Click it, and the curse wakes, and strains at the wrappings
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    float wake = smoothstep(0.0, 0.18, dndPoke) * smoothstep(3.2, 0.9, dndPoke), blaze = max(wake, dndBest), dead = dndWorst;
    vec3 gold = dndCloud(vec3(spot / 13.0, (time * 0.22) + (side.x * 9.0)));
    float lit = clamp(smoothstep(0.35, 0.75, gold.x) + (blaze * (0.55 + (0.20 * sin((time * 3.0) + (gold.y * 9.0))))), 0.0, 1.3) * (1.0 - dead);
    paint = mix(mix(#301404, #f0a020, min(lit, 1.0)), #ffe890, blaze * smoothstep(0.45, 0.80, gold.y) * 0.8);
    // On its lowest number there's only old bone in there
    vec3 dust = dndNoise(vec3(spot / 7.0, 8.0)), grit = dndNoise(vec3(spot / 1.1, 4.0));
    vec3 bone = mix(#b0a890, #f4ecd8, (dust.x * 0.6) + (grit.x * 0.4)) * mix(0.22, 1.0, smoothstep(0.004, 0.030, abs(dndCloud(vec3(spot / 19.0, (side.x * 20.0) + 3.0)).y - 0.5)));
    paint = mix(paint, bone, dead);
    vec2 face = q;
    vec3 right = dndAlong, top = dndUp;
    // Where its numbers are. They have plainer wrappings behind them
    float number = length(q / (d2 ? vec2(0.50, 0.90) : d6 ? vec2(0.52, 0.76) : d12 ? vec2(0.78, 0.66) : vec2(0.84, 0.72)));
    if ( d4 ) {
      // In the corners, and all ways up, so its eyes are in the middle, and up the way the die stands
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 eye = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      right = cross(top, n);
      face = vec2(dot(dndSpot, right), dot(dndSpot, top)) / dndReach;
      float corner = atan(face.x, face.y);
      corner -= 2.0944 * floor((corner / 2.0944) + 0.5);
      number = length((length(face) * vec2(sin(corner), cos(corner))) - vec2(0.0, 0.86)) / 0.40;
    }
    float plain = smoothstep(1.10, 1.00, number + ((dust.z - 0.5) * 0.30) + ((dndNoise(vec3(spot / 1.8, 6.0)).x - 0.5) * 0.10));
    float open = 1.0;
    for ( int i = 0; i < 4; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n, side.xy * 19.0));
      vec2 p = dndTurn(spot, (n * 2.4) + (own.x * 0.8));
      float wide = 9.5, place = (p.y / wide) + (own.y * 9.0) + (sin((p.x / 17.0) + (own.z * 6.0)) * 0.13), row = floor(place);
      vec3 strip = dndHash(vec3(row, n, side.z * 19.0));
      float edge = (0.5 - abs(fract(place) - 0.5)) * wide;
      // Frayed, and some are missing. They're pulled thin as the curse strains at them
      float ragged = edge - 0.5 - (dndNoise(vec3(p.x / 1.8, row, n)).x * 0.9) - (blaze * (0.9 + (1.1 * strip.z)));
      float here = smoothstep(-0.1, 0.3, ragged) * step(strip.x, 0.58);
      // Crumbled away
      here *= 1.0 - smoothstep(-0.04, 0.05, (dead * 0.66) - mix(dust.x, strip.y, 0.35));
      float weave = 0.88 + (0.12 * sin(p.x * 3.3) * sin(p.y * 3.3)), stain = dndNoise(vec3(p / 14.0, (n * 3.0) + row)).x;
      vec3 linen = mix(#8c7048, #ecdcb4, (strip.y * 0.45) + (stain * 0.6)) * weave;
      linen *= mix(0.55, 1.0, smoothstep(0.0, 1.8, ragged));
      // It throws a shadow on what's under it
      paint *= mix(1.0, 0.45, smoothstep(-1.9, 0.0, edge - 0.5) * step(strip.x, 0.58) * (1.0 - here) * (1.0 - blaze) * (1.0 - dead));
      paint = mix(paint, linen, here);
      open *= 1.0 - here;
    }
    // Wide, even strips behind the number, one over the next
    float fold = (face.y * 2.1) + (face.x * 0.16) + (side.x * 3.0), lap = fract(fold);
    vec3 cloth = mix(#c4ac7c, #e8d8b0, (dust.x * 0.5) + (0.5 * dndHash(vec3(floor(fold), side.yz * 9.0)).x)) * (0.94 + (0.06 * sin(spot.x * 3.3) * sin(spot.y * 3.3)));
    cloth *= mix(0.52, 1.0, smoothstep(0.0, 0.16, lap)) * mix(0.84, 1.0, smoothstep(1.0, 0.75, lap));
    paint = mix(paint, cloth, plain * 0.94);
    open *= 1.0 - (plain * 0.94);
    // Bleached grey, and dusty
    float grey = dot(paint, vec3(0.3, 0.6, 0.1));
    paint = mix(paint, vec3(grey) * vec3(0.86, 0.84, 0.80) * (0.55 + (0.30 * grit.y)), dead * 0.92 * (1.0 - open));
    // One or two scarabs, that walk along under the number and off the edge. They come out once it has settled, and if it's
    // knocked they bolt over the side
    float bolt = 1.0 - smoothstep(0.20, 1.0, dndStill), bugs = 0.0;
    for ( int i = 0; i < 2; i++ ) {
      float n = float(i), way = n < 0.5 ? 1.0 : -1.0, size = d2 ? 0.19 : d4 ? 0.21 : 0.26;
      float along = way * ((fract((time * 0.045) + side.z + (n * 0.5)) * 5.2) - 2.6), off = (0.035 * sin((along * 7.0) + n)) - (0.85 * bolt);
      // Across the bottom, or up the sides of a d2
      vec2 middle = d2 ? vec2(way * (0.76 - off), along) : vec2(along, (d4 ? -0.80 : -0.83) + off);
      vec2 b = (face - middle) / size;
      float heading = mix(way * 1.5708, 3.1416, bolt) + (0.07 * sin((time * 15.0) + (n * 2.0)));
      if ( d2 ) heading = way > 0.0 ? 1.5708 * bolt : 3.1416 - (1.5708 * bolt) + (3.1416 * bolt);
      b = dndTurn(b, heading);
      dndUnit = size * dndReach;
      float bug = dndIcon(@scarab-beetle, b), shade = dndIcon(@scarab-beetle, b + dndTurn(vec2(-0.12, 0.16), heading));
      paint = mix(paint, paint * 0.35, shade * 0.8);
      vec3 shell = mix(#0c5c64, #48e0c8, smoothstep(-0.7, 0.7, b.y + (0.35 * sin((time * 1.2) + (n * 2.0)))));
      paint = mix(paint, mix(shell, #ffffff, smoothstep(0.35, 0.05, length(b - vec2(-0.20, 0.05))) * 0.5), bug);
      bugs = max(bugs, bug);
    }
    // The slit it looks out of, with a strip drawn tight above and below
    vec3 eyes = d2 ? vec3(0.66, 0.34, 0.17) : d4 ? vec3(0.30, 0.10, 0.20) : d6 ? vec3(0.22, 0.85, 0.125) : d12 ? vec3(0.20, 0.87, 0.12) : vec3(0.22, 1.02, 0.155);
    vec2 at = vec2(face.x, face.y - eyes.y) / eyes.z, e = vec2(abs(at.x) - (eyes.x / eyes.z), at.y);
    float half_ = d2 ? 1.75 : (eyes.x / eyes.z) + 1.75, from = d2 ? e.x : at.x, tear = (dndNoise(vec3(from * 2.2, side.x * 30.0, 2.0)).x - 0.5) * 0.45;
    float tall = (1.10 + (0.25 * blaze)) * sqrt(max(1.0 - ((from * from) / (half_ * half_)), 0.0)), gap = tall - abs(at.y + (from * 0.10)) + (tear * step(0.01, tall)) - (0.35 * smoothstep(half_ - 0.12, half_ + 0.05, abs(from)));
    float band = smoothstep(-1.55, -1.40, gap + (tear * 0.5)) * smoothstep(half_ + 0.9, half_ + 0.5, abs(from));
    vec3 tight = mix(#a88c5c, #ecdcb4, smoothstep(-1.5, -0.3, gap)) * (0.90 + (0.10 * sin(spot.x * 3.3) * sin(spot.y * 3.3))) * mix(1.0, 0.62, smoothstep(-0.35, 0.0, gap));
    paint = mix(paint, mix(tight, vec3(dot(tight, vec3(0.3))) * (0.8 + (0.4 * grit.z)), dead), band * (1.0 - plain));
    float slit = smoothstep(-0.06, 0.10, gap);
    paint = mix(paint, mix(#160804, #4c1c04, blaze), slit);
    // Two angry eyes, that flicker like lamps
    float prey = smoothstep(0.25, 0.50, dndClose), burn = (0.22 + (0.07 * sin((time * 2.3) + (side.y * 9.0))) + (0.78 * max(prey, blaze))) * (1.0 - dead);
    vec2 look_ = vec2(sin((time * 0.5) + (side.z * 6.28)) * 0.28, 0.0), beside = vec2(dot(dndNear, right), dot(dndNear, top));
    look_ = mix(look_, beside * 0.50 / max(length(beside), 0.6), prey);
    vec2 pair = vec2(at.x - (sign(at.x) * eyes.x / eyes.z), at.y);
    float ball = length(pair / vec2(1.0, 0.80)), brow = 0.34 + (e.x * 0.42) - at.y;
    float eye = smoothstep(1.02, 0.88, ball) * smoothstep(-0.05, 0.08, brow) * slit, core = smoothstep(0.62, 0.15, length(pair - look_ + vec2(0.0, 0.12)));
    float round_ = exp(-dot(e, e) * 0.9) * slit;
    paint = mix(paint, #7c2c04, round_ * burn * 0.7);
    paint = mix(paint, mix(mix(#8c2c04, #ffa818, burn), mix(#e07010, #fff4b0, burn), core), eye * (1.0 - dead));
    // Long gone out
    paint = mix(paint, #0a0908, slit * dead);
    shine = (#ff9818 * open * lit * (0.5 + (0.9 * blaze)) * (1.0 - slit) * (1.0 - band) * (1.0 - bugs)) + (#20c8b0 * bugs * 0.10)
      + (((mix(#ff7808, #ffe080, core) * eye * 0.9) + (#ff6808 * round_ * 0.25)) * burn * (1.0 + (0.8 * blaze)));`,
  medusa: /* glsl */`
    // A head of snakes. A few look out round the number once it has settled, and turn to the nearest die, or pull back if it's knocked. Its lowest
    // number turns the whole die to stone, and so does staring at it, for a moment, if you click it
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    float set_ = clamp(max(dndWorst * 1.15, smoothstep(0.0, 0.45, dndPoke) * smoothstep(3.6, 2.4, dndPoke) * 1.15), 0.0, 1.15);
    float grain = dndCloud(vec3(spot / 9.0, side.y * 9.0)).x;
    float stone = smoothstep(grain - 0.12, grain + 0.02, (set_ * 1.1) - 0.10);
    // Their own time. It stops while they're stone, and they wriggle to catch up afterwards. On its highest number it goes faster
    float now = time - (clamp(dndPoke - 0.35, 0.0, 2.4) * smoothstep(8.0, 2.8, dndPoke));
    if ( dndWorst > 0.0 ) now -= max(dndSince - 1.0, 0.0);
    if ( dndBest > 0.0 ) now += 1.3 * (dndSince * dndSince) / (dndSince + 1.5);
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
    // On its highest number, pair after pair of eyes opens in the dark between them, until they're all staring
    if ( dndBest > 0.0 ) {
      paint *= 1.0 - (0.62 * dndBest);
      vec3 which;
      vec2 at = dndTurn(dndPlace(spot + (side.xz * 70.0), dndReach * (d6 || d12 ? 0.52 : 0.68), which), (which.x - 0.5) * 1.3);
      float wake = smoothstep(0.0, 0.35, dndSince - 0.25 - (which.z * 1.6)), blink = smoothstep(0.02, 0.05, abs(fract((time * 0.17) + which.y) - 0.5));
      vec2 e = vec2(abs(at.x) - 0.47, at.y) / 0.43;
      e = dndTurn(e, -0.25);
      float shade = smoothstep(1.25, 0.60, length(at * vec2(1.0, 1.45))) * wake;
      paint = mix(paint, #03100a, shade * 0.94);
      lit *= 1.0 - shade;
      float open = smoothstep(0.0, 0.12, (0.74 * wake * blink * sqrt(max(1.0 - (e.x * e.x), 0.0))) - abs(e.y));
      float slit = smoothstep(1.15, 0.75, length(e / vec2(0.17, 0.66)));
      vec3 iris = mix(#fff060, mix(#ffb010, #80f020, step(0.5, which.y)), smoothstep(0.15, 0.95, length(e)));
      paint = mix(paint, mix(iris, #040804, slit), open);
      shine = mix(shine, iris * (1.0 - slit) * 1.5, open) + (mix(#ffd020, #90ff20, step(0.5, which.y)) * exp(-dot(e, e) * 0.75) * (1.0 - open) * wake * blink * 0.42);
    }
    // Those that look out. Where each one's head is, and where its neck comes from
    float size = d2 ? 0.25 : d4 ? 0.24 : d6 ? 0.27 : d12 ? 0.215 : 0.31;
    float hide = 1.0 - smoothstep(0.20, 1.0, dndStill), prey = smoothstep(0.25, 0.50, dndClose);
    vec2 beside = vec2(dot(dndNear, dndAlong), dot(dndNear, dndUp));
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n + 11.0, side.yz * 23.0));
      vec4 place = d2 ? (i == 0 ? vec4(-0.70, 0.34, -1.20, 0.75) : i == 1 ? vec4(0.72, 0.16, 1.30, 0.50) : vec4(-0.68, -0.42, -1.25, -0.80))
        : d4 ? (i == 0 ? vec4(0.0, -0.58, 0.20, -1.40) : i == 1 ? vec4(-0.50, 0.29, -1.30, 0.55) : vec4(0.50, 0.29, 1.15, 0.90))
        : d6 ? (i == 0 ? vec4(-0.72, 0.66, -1.35, 1.10) : i == 1 ? vec4(0.74, -0.66, 1.35, -1.10) : vec4(-0.72, -0.72, -1.15, -1.35))
        : d12 ? (i == 0 ? vec4(0.02, 0.88, 0.30, 1.60) : i == 1 ? vec4(-0.50, -0.79, -1.00, -1.30) : vec4(0.52, -0.79, 1.00, -1.30))
        : (i == 0 ? vec4(0.0, 1.16, 0.22, 2.30) : i == 1 ? vec4(-1.14, -0.68, -2.10, -1.02) : vec4(1.14, -0.68, 2.10, -1.02));
      float back = hide;
      vec2 home = normalize(place.xy - place.zw), at = place.xy + (0.05 * vec2(sin((now * 0.9) + (own.x * 6.28)), cos((now * 0.7) + (own.y * 6.28))));
      at += home * 0.17 * prey;
      at = mix(at, place.zw - (home * size), back);
      vec2 way = dndTurn(home, 0.55 * sin((now * 0.55) + (own.z * 6.28)));
      way = normalize(mix(way, beside / max(length(beside), 0.2), prey * 0.92) + (vec2(-home.y, home.x) * 0.08));
      // Its neck, which bends round to wherever it's looking
      vec2 from = place.zw, to = at - (way * size * 0.70), run = to - from, off = q - from;
      float far = clamp(dot(off, run) / max(dot(run, run), 0.0001), 0.0, 1.0), bend = sin(far * 3.1416) * size * (0.45 * sin((now * 0.8) + (own.y * 6.28)));
      vec2 over = vec2(-run.y, run.x) / max(length(run), 0.01);
      vec2 to_ = off - (run * far) - (over * bend);
      float across = length(to_) / (size * 0.44), edge = (1.0 - across) * size * 0.44 * dndReach, neck = smoothstep(0.0, 0.5, edge);
      vec3 tone = mix(#3c9c38, #b0c030, own.x);
      float ring_ = smoothstep(-0.2, 0.2, sin((far * length(run) * 30.0) + (own.z * 6.0)));
      vec2 cell;
      float scale = dndScales(q * dndReach / vec2(1.5, 1.9), cell);
      paint *= mix(1.0, 0.35, smoothstep(-2.6, 0.0, edge) * (1.0 - neck));
      paint = mix(paint, tone * mix(1.0, 0.45, ring_ * 0.7) * mix(1.15, 0.7, smoothstep(0.35, 1.0, scale)) * (0.30 + (0.80 * sqrt(max(1.0 - (across * across), 0.0)))), neck);
      lit *= 1.0 - neck;
      // Its head, where x is across it and y is the way it looks
      vec2 h = vec2(dot(q - at, vec2(way.y, -way.x)), dot(q - at, way)) / size;
      float wide = mix(0.40, 0.70, smoothstep(-1.0, -0.30, h.y)) * (1.0 - (0.58 * smoothstep(-0.15, 1.0, h.y))) * sqrt(clamp((1.0 - h.y) / 0.28, 0.0, 1.0)) * smoothstep(-1.05, -0.80, h.y);
      float rim_ = (wide - abs(h.x)) * size * dndReach, head = smoothstep(0.0, 0.5, rim_) * step(h.y, 1.0) * step(-1.05, h.y);
      // A forked tongue, that flicks out now and then
      float flick = fract((now * 0.21) + own.x + (n * 0.37)), out_ = smoothstep(0.0, 0.03, flick) * smoothstep(0.20, 0.16, flick) * 0.85;
      // At another die, they all lean out and taste the air
      out_ = mix(out_, 0.50 + (0.35 * sin((now * 7.0) + (n * 2.1))), prey) * smoothstep(0.25, 0.0, back);
      float reach = h.y - 0.90, fork = abs(abs(h.x - (0.10 * reach * sin(now * 24.0))) - (max(reach - 0.42, 0.0) * 0.55));
      float tongue = smoothstep(0.085, 0.045, fork) * step(0.0, reach) * step(reach, out_);
      paint = mix(paint, #e02c3c, tongue);
      paint *= mix(1.0, 0.35, smoothstep(-2.8, 0.0, rim_) * (1.0 - head) * step(abs(h.y), 1.1) * (1.0 - tongue));
      float dome = clamp(1.0 - (pow(abs(h.x) / max(wide, 0.05), 2.0) * 0.75), 0.0, 1.0);
      vec3 skin = tone * (0.45 + (0.85 * dome)) * mix(1.12, 0.82, smoothstep(0.35, 1.0, scale));
      // Dark marks that run back from its eyes, and a pale snout
      skin = mix(skin, tone * 0.28, smoothstep(0.10, 0.03, abs(abs(h.x) - 0.20 + (h.y * 0.30))) * smoothstep(0.15, -0.05, h.y) * smoothstep(-1.0, -0.6, h.y));
      skin = mix(skin, #e4f0a0, smoothstep(0.45, 0.95, h.y) * 0.35);
      paint = mix(paint, skin, head);
      vec2 eye = vec2(abs(h.x) - 0.37, h.y - 0.16) * vec2(1.10, 0.84);
      float ball = smoothstep(0.205, 0.165, length(eye));
      paint = mix(paint, #0c1808, smoothstep(0.27, 0.23, length(eye)) * head);
      paint = mix(paint, mix(#ffe030, #ff9010, smoothstep(0.02, 0.18, length(eye))), ball);
      paint = mix(paint, #0c0c04, smoothstep(1.10, 0.75, length(eye / vec2(0.060, 0.135))) * ball * (1.0 - stone));
      paint = mix(paint, #ffffff, smoothstep(0.050, 0.030, length(eye - vec2(0.07, 0.06))) * ball);
      paint = mix(paint, #0c1808, smoothstep(0.06, 0.03, length(vec2(abs(h.x) - 0.11, h.y - 0.80))) * head);
      shine = mix(shine, vec3(0.0), max(head, neck));
      shine += #ffc020 * ball * (0.20 + (0.80 * max(prey, dndBest * 1.3))) * (1.0 - smoothstep(1.10, 0.75, length(eye / vec2(0.060, 0.135))));
      shine += #e0ff30 * exp(-dot(eye, eye) * 22.0) * head * dndBest * 0.45;
    }
    float grey = dot(paint, vec3(0.30, 0.59, 0.11));
    vec3 rock = mix(#3c3c3a, #b8b4a8, clamp((grey * 2.2) + (grain * 0.45), 0.0, 1.0));
    rock *= mix(0.40, 1.0, smoothstep(0.004, 0.030, abs(dndCloud(vec3(spot / 19.0, (side.x * 20.0) + 21.0)).x - 0.5)));
    paint = mix(paint, rock, stone);
    shine = mix(shine, vec3(0.0), stone);
    dndDrained = stone;`,
  willowisp: /* glsl */`
    // A marsh at night, still and misty, with a ghostly light hanging over it and others a long way off. Don't follow them. Near another
    // die it drifts that way and beckons. Click one, and they all go out, then come back somewhere else
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    float shy = smoothstep(0.9, 3.0, dndPoke), hop = step(dndPoke, 900.0) * (1.0 + floor(mod(dndPokeAt * 3.0, 7.0)));
    float bright = 1.0 - dndWorst, prey = smoothstep(0.25, 0.50, dndClose);
    vec2 face = q;
    vec3 right = dndAlong, top = dndUp;
    if ( d4 ) {
      // Its numbers are in the corners and go all ways up, so the marsh is up the way the die stands
      vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
      vec3 eye = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, eye), dot(b, eye), dot(c, eye));
      top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
      top = normalize(top - (n * dot(top, n)));
      right = cross(top, n);
      face = vec2(dot(dndSpot, right), dot(dndSpot, top)) / dndReach;
    }
    // Further back in the die, so that it shifts as it's seen from the side
    vec2 into = vec2(dot(dndInto, right), dot(dndInto, top)), far = face + (into * 0.34), near = face + (into * 0.16);
    float shore = d4 ? -0.10 : d2 ? 0.05 : d6 || d12 ? 0.22 : 0.34, depth = shore - far.y, water = smoothstep(-0.010, 0.010, depth);
    // Ripples, longer and wider the nearer they are
    float down = max(depth, 0.0), flat_ = 20.0 / (0.25 + down);
    vec3 wave = dndNoise(vec3(far.x * flat_ * 0.16, log(0.06 + down) * 9.0, (time * 0.45) + (side.x * 20.0)));
    float ripple = (wave.x - 0.5) * (0.05 + (0.28 * down));
    // What's over the water, and the same upside down in it
    float high = abs(depth);
    vec3 fog = dndCloud(vec3((far.x * 1.1) + (time * 0.05), high * 3.2, (time * 0.07) + (side.y * 20.0)));
    vec3 sky = mix(#163c42, #03090e, smoothstep(0.0, 0.95, high + ((fog.x - 0.5) * 0.35)));
    sky += #1c4c4c * smoothstep(0.48, 0.80, fog.y) * smoothstep(0.75, 0.0, high) * 0.55;
    // Trees along the far side
    float line = 0.05 + (0.16 * dndNoise(vec3((far.x + ripple) * 3.2, side.z * 30.0, 1.0)).x) + (0.07 * dndNoise(vec3((far.x + ripple) * 15.0, side.z * 30.0, 6.0)).y);
    sky = mix(sky, #02080a, smoothstep(0.02, -0.02, high - line) * 0.85);
    paint = mix(sky, (sky * 0.62) + (#1c5454 * smoothstep(0.55, 0.85, wave.y) * 0.22), water);
    // The lights a long way off. On its highest number more and more come up, till they're everywhere
    vec3 lit = vec3(0.0);
    for ( int i = 0; i < 12; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n + 3.0, (side.xy * 31.0) + hop)), more = dndHash(vec3(n + 51.0, (side.zx * 31.0) + hop));
      float there = i < 4 ? 1.0 : smoothstep(0.0, 0.25, (dndBest * 1.05) - (0.08 * n) + 0.10) * step(0.01, dndBest);
      if ( there <= 0.0 ) continue;
      vec2 at = vec2((((n + own.x) / (i < 4 ? 4.0 : 8.0)) - (i < 4 ? 0.5 : 1.0)) * 3.2, 0.07 + (own.y * own.y * (d12 || d6 ? 0.50 : 0.80)));
      at += vec2(sin((time * 0.23) + (own.z * 6.28)) * 0.12, sin((time * 0.41) + (more.x * 6.28)) * 0.04);
      float big = mix(0.030, 0.052, more.y) * (1.0 + (0.5 * dndBest)), pulse = 0.70 + (0.30 * sin((time * mix(0.7, 1.5, more.z)) + (own.x * 6.28)));
      vec2 off = (far - vec2(0.0, shore) - at) / big;
      float r2 = dot(off, off), air = exp(-r2 * 0.9) + (exp(-sqrt(r2) * 0.75) * 0.28);
      // Its reflection, drawn out long and broken up
      float across = (far.x + ripple - at.x) / (big * (1.1 + (2.0 * down))), along = (down - (at.y * 0.7)) / (0.10 + (0.35 * down));
      float mirror = exp(-across * across) * exp(-along * along * (along < 0.0 ? 1.0 : 0.22)) * smoothstep(0.34, 0.66, wave.z + 0.06);
      vec3 hue = mix(#48e8d0, #b0ff70, own.z);
      lit += ((mix(hue, #ffffff, exp(-r2 * 1.6) * 0.8) * air * (1.0 - water)) + (hue * mirror * water * 0.75)) * pulse * there;
    }
    // The one that wants you to follow it. It's off to one side where there's room, and above the number where there isn't
    float turn_ = mod(hop, 2.0) < 0.5 ? 1.0 : -1.0;
    vec3 place = d2 ? vec3(0.68 * turn_, 0.40, 0.145) : d4 ? vec3(0.10 * turn_, 0.14, 0.130) : d6 ? vec3(0.70 * turn_, 0.58, 0.170) : d12 ? vec3(0.10 * turn_, 0.84, 0.130) : vec3(0.08 * turn_, 1.00, 0.165);
    vec2 beside = vec2(dot(dndNear, right), dot(dndNear, top));
    place.xy += vec2(sin((time * 0.53) + (side.x * 6.28)), cos((time * 0.71) + (side.z * 6.28))) * 0.035 * (1.0 - prey);
    place.xy += beside * (d2 ? 0.09 : d6 || d12 ? 0.13 : 0.20) * prey / max(length(beside), 0.2);
    place.z *= 1.0 + (prey * (0.16 + (0.16 * sin(time * 3.4))));
    vec2 p = (near - place.xy) / place.z;
    // It licks upwards like a flame
    float lick = max(p.y + 0.2, 0.0);
    p.x += (sin((p.y * 2.6) - (time * 4.3) + (side.x * 9.0)) * 0.17 * lick) + ((dndNoise(vec3(p.x * 1.2, (p.y * 1.3) - (time * 1.9), side.y * 9.0)).x - 0.5) * 0.75 * lick);
    float round_ = length(p * vec2(1.0 + (0.22 * lick), p.y > 0.0 ? 0.56 : 1.0));
    float calm_ = 0.86 + (0.09 * sin(time * 2.1)) + (0.05 * sin(time * 5.3)), call = 0.42 + (0.88 * smoothstep(-0.6, 0.8, sin(time * 3.4)));
    float flame = mix(calm_, call, prey) * (1.0 + (0.5 * dndBest));
    vec3 ghost = mix(#30d8c8, #a0ff78, 0.5 + (0.5 * sin((time * 0.6) + (min(round_, 1.3) * 0.9) + (side.z * 6.28))));
    lit += ((ghost * ((smoothstep(1.15, 0.45, round_) * 0.75) + (exp(-round_ * 1.15) * 0.62))) + (vec3(0.85, 1.0, 0.95) * smoothstep(0.66, 0.16, round_))) * flame;
    float under = shore - far.y, across_ = (far.x + (ripple * 1.5) - place.x) / (place.z * (0.55 + (0.55 * down)));
    lit += ghost * exp(-across_ * across_) * smoothstep(0.0, 0.10, under) * smoothstep(1.7, 0.1, under) * smoothstep(0.32, 0.64, wave.z + 0.08) * water * flame * 0.62;
    // It lights the mist, too
    lit += ghost * exp(-round_ * 0.34) * (0.08 + (0.06 * fog.z)) * flame;
    paint += #2c7868 * dndBest * (0.25 + (0.35 * fog.x)) * (1.0 - (0.4 * water));
    lit *= shy * bright;
    // On its lowest number they've all gone out, and there's someone under the water
    if ( dndWorst > 0.0 ) {
      for ( int i = 0; i < 2; i++ ) {
        float way = i == 0 ? -1.0 : 1.0, slow = float(i) * 0.25;
        vec3 spot_ = d6 ? vec3(0.66, -0.58, 0.30) : d12 ? vec3(0.50, -0.74, 0.22) : vec3(1.02, -0.66, 0.30);
        vec2 f = (face - vec2((way * spot_.x) + (0.02 * sin((time * 0.5) + (way * 2.0))), spot_.y - (0.10 * (1.0 - dndWorst)))) / spot_.z;
        f += vec2(wave.y - 0.5, wave.x - 0.5) * 0.24;
        f = dndTurn(f, way * 0.16);
        float up = smoothstep(0.30 + slow, 0.95, dndWorst);
        float skull = length(vec2(f.x / (0.68 - (0.16 * smoothstep(0.0, -0.9, f.y))), f.y / 0.98)), skin = smoothstep(1.06, 0.66, skull);
        float socket = smoothstep(1.15, 0.55, length(vec2(abs(f.x) - 0.27, f.y - 0.12) / vec2(0.19, 0.17)));
        float mouth = smoothstep(1.20, 0.60, length(vec2(f.x, f.y + 0.50) / vec2(0.15, 0.23))), nose = smoothstep(0.11, 0.03, length(vec2(f.x, (f.y + 0.14) * 0.6)));
        // Hair, spread out round it
        float hair = smoothstep(1.75, 1.0, skull + ((dndNoise(vec3(atan(f.x, f.y) * 4.0, skull * 1.5, time * 0.2)).x - 0.5) * 0.9)) * smoothstep(-0.7, 0.3, f.y);
        paint = mix(paint, #03080a, hair * up * 0.8);
        vec3 pale = mix(#24504c, #84b4a4, smoothstep(1.0, 0.2, skull) * (0.72 + (0.28 * wave.z)));
        pale *= 1.0 - (0.94 * max(socket, mouth)) - (0.35 * nose * (1.0 - mouth));
        paint = mix(paint, pale, skin * up * 0.94);
        lit += #78a898 * skin * up * (1.0 - max(socket, mouth)) * 0.07;
      }
    }
    // Reeds along the bottom, in front of it all
    for ( int i = 0; i < 2; i++ ) {
      float n = float(i), wide = 0.15 + (n * 0.07), x = (near.x + (side.y * 9.0) + (n * 0.05)) / wide, cell = floor(x);
      vec3 own = dndHash(vec3(cell, n, side.z * 9.0));
      float middle = smoothstep(0.35, 1.0, abs(near.x)), tip_ = mix(-0.95, mix(-0.55, 0.18, middle), own.x) - (dndWorst * 0.55), foot = near.y + 1.1;
      float bend_ = ((sin((time * 0.7) + (own.z * 6.28)) * 0.05) + ((own.y - 0.5) * 0.10)) * foot * foot;
      float reed = abs((fract(x) - 0.5 - ((own.y - 0.5) * 0.24)) - bend_) * wide;
      float stem = smoothstep(0.016, 0.008, reed) * step(near.y, tip_), cattail = smoothstep(0.036, 0.026, length(vec2(reed, max(abs(near.y - tip_) - 0.060, 0.0)))) * step(0.35, own.z);
      float dark = max(stem, cattail);
      lit *= 1.0 - (dark * 0.93);
      // The light catches their edges
      paint = mix(paint, #010405 + (ghost * shy * bright * 0.10 * smoothstep(0.004, 0.020, reed)), dark * 0.95);
    }
    paint += lit * 0.55;
    shine = lit * 0.75;
    rim = mix(#58f0c8 * (0.30 + (0.4 * shy)), #1c3c3c, dndWorst);
    glow = lit * 0.60;`,

  /* ---- Out of Legend ---- */
  kraken: /* glsl */`
    // Something very big, turning over in deep water, with shafts of light coming down. Click it, and its eye opens behind the number
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0;
    float light = smoothstep(-40.0, 40.0, spot.y), storm = dndBest, now = time * 0.75;
    // On its highest number the arms thrash, and it calls up a storm. It works up to that, so they don't jump
    if ( dndBest > 0.0 ) now += 1.5 * (dndSince * dndSince) / (dndSince + 1.5);
    vec3 sea = dndCloud(vec3(spot / 24.0, (time * 0.12) + (side.x * 9.0)));
    paint = mix(mix(#02101c, #0c5468, (light * 0.55) + (sea.x * 0.4)), mix(#060820, #2c4c88, (light * 0.5) + (sea.x * 0.5)), storm);
    // Each shaft widens as it goes down, and fades
    float slant = (q.x + (q.y * 0.30)) / (2.6 - (q.y * 0.45));
    float shafts = smoothstep(0.42, 0.85, (dndNoise(vec3((slant * 7.0) + (side.y * 20.0), time * 0.16, 1.0)).x * 0.65) + (dndNoise(vec3((slant * 19.0) + (side.z * 20.0), time * 0.23, 4.0)).y * 0.35));
    float ripple = shafts * smoothstep(-1.1, 1.3, q.y) * (1.0 - (0.7 * storm));
    paint += #48c0c0 * ripple * 0.30;
    // Lightning, every so often, each in its own place. It fades slowly rather than flickering
    float when = ((time - 20.0) / 2.1) + 0.05 + side.x, strike = floor(when), after = fract(when) * 2.1, flash = exp(-after * 2.4) * smoothstep(0.0, 0.05, after) * storm, bolt = 0.0;
    if ( flash > 0.004 ) {
      vec3 own = dndHash(vec3(strike, side.yz * 17.0));
      float fork = mix(-0.75, 0.75, own.x);
      for ( int i = 0; i < 2; i++ ) {
        float n = float(i), path = fork + (q.y * (n - 0.4) * 0.45) + ((dndNoise(vec3(q.y * 2.6, strike, n)).x - 0.5) * 0.85) + ((dndNoise(vec3(q.y * 11.0, strike, n + 5.0)).y - 0.5) * 0.22);
        float away = abs(q.x - path);
        bolt = max(bolt, (smoothstep(0.035, 0.010, away) + (exp(-away * 8.0) * 0.45)) * (1.0 - (0.35 * n)));
      }
      paint += #a8c8ff * flash * (0.20 + (0.34 * sea.y));
      paint = mix(paint, #f0f8ff, clamp(bolt * flash * 2.4, 0.0, 1.0));
    }
    // Its eye, so big that the number's inside its pupil
    float open = smoothstep(0.15, 1.0, dndPoke) * smoothstep(4.6, 3.5, dndPoke), eye = 0.0, iris = 0.0;
    if ( open > 0.0 ) {
      vec2 face = q;
      if ( d4 ) {
        vec3 n = sign(dndFacing) * 0.57735, a = n * vec3(1.0, -1.0, -1.0), b = n * vec3(-1.0, 1.0, -1.0), c = n * vec3(-1.0, -1.0, 1.0);
        vec3 from = normalize(dndEye) + vec3(0.05, 0.03, 0.01), away = vec3(dot(a, from), dot(b, from), dot(c, from));
        vec3 top = away.x < min(away.y, away.z) ? -a : away.y < away.z ? -b : -c;
        top = normalize(top - (n * dot(top, n)));
        face = vec2(dot(dndSpot, cross(top, n)), dot(dndSpot, top)) / dndReach;
      }
      float big = d4 ? 0.56 : d6 || d12 ? 1.12 : d2 ? 1.08 : 1.22;
      vec2 pupil = d4 ? vec2(0.34, 0.11) : d6 ? vec2(0.62, 0.76) : d2 ? vec2(0.60, 0.88) : d12 ? vec2(0.84, 0.70) : vec2(0.92, 0.74);
      vec2 look_ = vec2(sin((dndPoke - 1.0) * 1.9), 0.25 * sin(dndPoke * 1.3)) * (d4 ? 0.12 : 0.09) * smoothstep(0.9, 1.5, dndPoke);
      float lid = (open * big * (d4 ? 0.72 : 0.94) * sqrt(max(1.0 - pow(face.x / (big * 1.45), 2.0), 0.0))) - abs(face.y + (0.10 * (1.0 - open)));
      eye = smoothstep(0.0, 0.05, lid);
      vec2 at = face - look_;
      float far = length(at) / big, hole = smoothstep(1.06, 0.94, length(at / pupil));
      float ray = dndNoise(vec3(atan(at.y, at.x) * 7.0, far * 2.5, 9.0)).x;
      vec3 gold = mix(#ffe070, #d06808, smoothstep(0.55, 1.05, far + ((ray - 0.5) * 0.35)));
      gold = mix(gold, #3c1408, smoothstep(0.96, 1.12, far));
      iris = eye * (1.0 - hole) * smoothstep(1.14, 1.0, far);
      // The lids, thick and wrinkled
      float fold = smoothstep(-0.30, 0.0, lid) * (1.0 - eye) * open;
      paint = mix(paint, mix(#38101c, #a83c38, smoothstep(-0.28, -0.05, lid) * (0.6 + (0.4 * sin((lid * 60.0) + (sea.z * 5.0))))), fold * 0.9);
      paint = mix(paint, mix(gold, #020306, hole), eye);
      paint *= 1.0 - (0.55 * eye * smoothstep(0.16, 0.0, lid));
    }
    for ( int i = 0; i < 3; i++ ) {
      float n = float(i);
      vec3 own = dndHash(vec3(n + 5.0, side.xy * 13.0));
      vec2 p = dndTurn(spot, (own.x * 6.28) + (sin((time * 0.21) + (n * 2.0)) * 0.20));
      p.y += (n - 1.0) * 19.0;
      float along = clamp((p.x + 44.0) / 88.0, 0.0, 1.0);
      // It curls more towards its tip
      float bendy = mix(3.0, 9.0, along) * (1.0 + (0.45 * storm)), curl = sin((p.x / 13.0) - now + (own.y * 6.28)) * bendy;
      float across = p.y - curl, slope = cos((p.x / 13.0) - now + (own.y * 6.28)) * bendy / 13.0;
      across /= sqrt(1.0 + (slope * slope));
      float wide = mix(9.5, 2.0, along) * mix(0.75, 1.1, n / 2.0), edge = wide - abs(across), body = smoothstep(0.0, 0.6, edge);
      // They draw aside from its eye, into the dark
      body *= 1.0 - open;
      float round_ = across / wide;
      vec3 skin = mix(#8c1c30, #f06848, smoothstep(-1.0, 0.7, round_)) * mix(0.8, 1.1, dndNoise(vec3(p.x / 5.0, across / 3.0, n)).x);
      skin *= 0.40 + (0.75 * sqrt(max(1.0 - (round_ * round_), 0.0)));
      // Two rows of suckers along its underside, smaller as it thins
      float step_ = mix(5.6, 2.6, along);
      vec2 cup = vec2((fract((p.x + 60.0) / step_) - 0.5) * step_, across + (wide * 0.42));
      float ring = length(cup) / (wide * 0.30 + 0.2);
      skin = mix(skin, mix(#5c1024, #ffd0b0, smoothstep(0.35, 0.65, ring)), smoothstep(1.05, 0.9, ring));
      paint *= mix(1.0, 0.5, smoothstep(-3.5, 0.0, edge) * (1.0 - body) * (1.0 - open));
      skin += #c0d8ff * flash * (0.25 + (0.5 * smoothstep(0.2, 0.9, round_)));
      paint = mix(paint, mix(#0c3c50, skin, mix(0.45, 1.0, n / 2.0)), body);
    }
    vec3 own;
    float bubble = dndSpeck((dndDeep(5.0) - (dndUp * time * 5.0)) / 12.0, own);
    float skin = smoothstep(0.03, 0.0, abs(bubble - (0.07 + (own.x * 0.08)))) * step(0.45, own.y) * (1.0 - open);
    paint = mix(paint, #c8fff8, skin * 0.75);
    shine = (#30b0c0 * ripple * 0.10) + (#a0ffff * skin * 0.12) + (#a8c8ff * flash * ((bolt * 1.8) + 0.10)) + (#ff9018 * iris * 0.42);
    // On its lowest number it's gone, in a cloud of ink that spreads from the middle until there's nothing else
    if ( dndWorst > 0.0 ) {
      vec3 billow = dndCloud(vec3((spot / 21.0) + (vec2(sea.y, sea.z) * 1.3), (time * 0.10) + (side.z * 9.0)));
      float ink = smoothstep(0.0, 0.26, (dndWorst * 1.75) - (length(q) * 0.42) - (billow.x * 1.15));
      vec3 black = mix(#020206, #2c2848, smoothstep(0.42, 0.85, billow.y) * 0.75);
      black += #483c70 * smoothstep(0.05, 0.0, abs(billow.z - 0.5)) * 0.10;
      paint = mix(paint, black, ink);
      shine *= 1.0 - ink;
    }`,
  tarrasque: /* glsl */`
    // A shell like a mountain range, in great overlapping plates, with curved spikes standing round the number. Click it, and it throws a
    // spell back
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0, kite = dndLow > 0.5;
    // How many plates stand round the middle one, how far out, and where the first is. They suit the shape of the side, with a spike in each
    // corner
    float count = d6 ? 8.0 : d12 ? 5.0 : 6.0, first = d6 ? 0.7854 : d4 || d2 ? 0.5236 : 1.5708, ringed = d4 ? 0.55 : d6 ? 1.15 : d12 ? 1.20 : d2 ? 0.95 : 1.36;
    float from = d4 ? 0.12 : d6 ? 0.84 : d12 ? 0.80 : d2 ? 0.63 : 0.88, long_ = d4 ? 0.48 : d6 ? 0.50 : d12 ? 0.40 : d2 ? 0.33 : 0.98, wide = d4 ? 0.095 : d6 ? 0.155 : d12 ? 0.14 : d2 ? 0.115 : 0.21;
    vec3 grain = dndCloud(vec3(spot / 5.0, side.z * 9.0)), broad = dndNoise(vec3(spot / 17.0, side.x * 9.0));
    // The nearest two plates. They sit in rings round the middle one, a little out of line
    vec2 p = q + ((broad.xy - 0.5) * 0.24) + ((grain.xy - 0.5) * 0.05), home = vec2(0.0), next_ = vec2(0.0);
    float near = length(p), second = 99.0;
    for ( int i = 0; i < 8; i++ ) {
      if ( float(i) >= count ) break;
      vec3 mine = dndHash(vec3(float(i), side.yz * 31.0));
      float angle = first + (float(i) * 6.28318 / count) + ((mine.x - 0.5) * 0.30), reach = ringed * (0.92 + (0.16 * mine.y));
      vec2 cell = vec2(cos(angle), sin(angle)) * reach;
      float far = length(cell - p);
      if ( far < near ) { second = near; next_ = home; near = far; home = cell; }
      else if ( far < second ) { second = far; next_ = cell; }
    }
    vec2 across = (next_ - home) / max(length(next_ - home), 0.001);
    float edge = dot(((home + next_) * 0.5) - p, across);
    vec3 own = dndHash(vec3(home * 5.0, side.z * 23.0));
    // Each lies over the ones further out. Its edge catches the light, and the one under it is in shadow
    float over = smoothstep(-0.1, 0.1, length(next_) - length(home)), wake = dndBest * (0.85 + (0.15 * sin(time * 1.7)));
    float gap = (d4 ? 0.010 : 0.022) + ((d4 ? 0.030 : 0.060) * dndBest), plate = smoothstep(gap, gap + 0.03, edge);
    float rings = 0.5 + (0.5 * sin((edge * 40.0) + (grain.x * 5.0)));
    paint = mix(#4c2c10, #a87440, (0.55 * own.x) + (0.45 * grain.x)) * (0.72 + (0.20 * rings) + (0.25 * (grain.y - 0.5)));
    paint *= mix(0.42 + (0.58 * smoothstep(0.0, 0.42, edge)), 1.0, over);
    paint += #d8a860 * 0.42 * smoothstep(0.10, 0.02, edge - gap) * over * (0.35 + (0.65 * max(dot(across, vec2(-0.5, 0.86)), 0.0)));
    paint *= 0.62 + (0.38 * smoothstep(0.35, 1.25, length(q)));
    // The sun, crossing it slowly
    float sweep = pow(0.5 + (0.5 * sin(((spot.x + (spot.y * 0.6)) / 24.0) - (time * 0.6) + (own.z * 0.9) + (side.x * 6.0))), 6.0);
    paint *= 1.0 + (0.55 * sweep);
    // On its highest number it wakes. The plates heave apart, and it's molten underneath
    vec3 melt = dndCloud(vec3((spot / 9.0) + vec2(time * 0.13, -time * 0.09), (time * 0.16) + (side.y * 9.0)));
    vec3 hot = mix(mix(#c02004, #ff7810, smoothstep(0.30, 0.55, melt.x)), #ffe878, smoothstep(0.52, 0.74, melt.x));
    vec3 under = mix(#100803, hot, dndBest);
    paint = mix(under, paint, plate);
    float lit = (1.0 - plate) * wake, warm = exp(-max(edge - gap, 0.0) * 10.0) * plate * wake;
    paint += #ff6010 * warm * 0.55;
    shine = (hot * lit * 0.75) + (#ff5008 * warm * 0.28);
    // A spell comes in from the top corner, strikes, and is thrown off to another
    float since = dndPoke, flip = side.x < 0.5 ? -1.0 : 1.0, struck = since - 0.55;
    vec2 in_ = vec2(0.0, 1.0), out_ = vec2(0.866 * flip, -0.5);
    float mirror = smoothstep(0.0, 0.25, (struck * 3.2) - length(q)) * smoothstep(3.4, 1.9, since);
    if ( mirror > 0.0 ) {
      // Every plate turns to a mirror, tilted its own way
      float tilt = dot(q, normalize(own.xy - 0.47)) + (own.z * 3.0) + (edge * 0.8);
      float sky = 0.5 + (0.5 * sin((tilt * 3.2) - (since * 1.6)));
      vec3 glass = mix(mix(#283048, #98a8c8, sky), #ffffff, pow(sky, 7.0));
      glass = mix(glass, #c070ff, 0.35 * smoothstep(0.5, 1.0, sin((tilt * 2.1) + (since * 2.3))));
      paint = mix(paint, glass * (0.35 + (0.65 * smoothstep(0.0, 0.16, edge))), mirror * 0.92 * mix(0.25, 1.0, plate));
      float ring = smoothstep(0.10, 0.0, abs(length(q) - (struck * 2.6))) * step(0.0, struck) * smoothstep(1.2, 0.2, struck);
      shine += #b060ff * ring * 0.55;
      paint = mix(paint, #e8c8ff, ring * 0.7);
    }
    // The spikes, every one bending away from the number, with its shadow beside it
    float grass = smoothstep(0.0, 0.25, (dndWorst * 1.5) - (broad.z * 0.9)), tall = 1.0 + (0.22 * dndBest);
    long_ *= tall; wide *= 1.0 + (0.10 * dndBest);
    for ( int i = 0; i < 8; i++ ) {
      // Three on a triangle, four on a square or a kite, five on a pentagon
      if ( float(i) >= count ) break;
      if ( d2 ? i % 3 == 1 : !d12 && i % 2 == 1 && (i != 3 || d4 || d6 || !kite) ) continue;
      float n = float(i);
      vec3 mine = dndHash(vec3(n, side.yx * 19.0));
      float angle = first + (n * 6.28318 / count) + ((mine.x - 0.5) * 0.16);
      vec2 way = vec2(cos(angle), sin(angle));
      float bow = (mine.z < 0.5 ? -1.0 : 1.0) * long_ * (0.16 + (0.10 * mine.y));
      for ( int j = 0; j < 2; j++ ) {
        // First its shadow, then itself
        vec2 at = q - (way * from) - (j == 0 ? vec2(0.50, -0.40) * wide : vec2(0.0));
        float up = dot(at, way) / long_, aside = dot(at, vec2(-way.y, way.x)) - (bow * up * up);
        float thick = up < 0.0 ? wide * sqrt(max(1.0 - pow((up * long_) / (wide * 0.62), 2.0), 0.0)) : wide * pow(max(1.0 - up, 0.0), 0.72);
        float inside = thick - abs(aside);
        if ( j == 0 ) { paint *= 1.0 - (0.55 * smoothstep(-0.02, 0.10, inside) * step(0.001, thick)); continue; }
        float body = smoothstep(0.0, 0.025, inside) * step(0.001, thick);
        if ( body <= 0.0 ) continue;
        float round_ = clamp(aside / max(thick, 0.001), -1.0, 1.0), facing = dot(vec2(-way.y, way.x), vec2(-0.5, 0.86)) * round_;
        vec3 bone = mix(mix(#5c3414, #d0a060, smoothstep(-0.15, 0.25, up)), #fff4d8, smoothstep(0.15, 0.75, up));
        bone *= 0.86 + (0.14 * sin((up * 46.0) + (grain.x * 3.0) + (round_ * round_ * 2.0))) * smoothstep(0.9, 0.3, up);
        bone *= (0.52 + (0.48 * sqrt(max(1.0 - (round_ * round_), 0.0)))) * (0.95 + (0.50 * facing)) * (1.0 + (0.25 * sweep));
        bone = mix(bone, mix(#506080, #f8fcff, pow(0.5 + (0.5 * sin((round_ * 3.0) + (up * 4.0) - (since * 2.0))), 2.0)), mirror * 0.8);
        bone += #ff5008 * dndBest * 0.55 * smoothstep(0.45, -0.15, up);
        paint = mix(paint, bone, body);
        shine *= 1.0 - body;
      }
    }
    if ( since < 1.6 ) {
      float fly = since / 0.55;
      vec2 head = fly < 1.0 ? in_ * 2.6 * (1.0 - fly) : out_ * (since - 0.55) * 4.2, way = fly < 1.0 ? -in_ : out_;
      float back = -dot(q - head, way), off = abs(dot(q - head, vec2(-way.y, way.x)));
      // It can't trail back past where it struck
      float from = fly < 1.0 ? 9.0 : dot(head, way), tail = smoothstep(1.5, 0.0, back) * smoothstep(-0.09, 0.0, back) * smoothstep(0.0, 0.08, from - back);
      float core = smoothstep(0.085, 0.02, off) * tail, halo = exp(-off * 7.0) * tail;
      paint = mix(paint, #b050ff, clamp(halo * 0.9, 0.0, 1.0));
      paint = mix(paint, #fff0ff, core);
      shine += (#a040ff * halo * 0.8) + (#ffe0ff * core * 0.8);
    }
    // On its lowest it goes back to sleep for a few hundred years, and things grow on it. Then it's only a hill
    if ( dndWorst > 0.0 ) {
      float blade = dndNoise(vec3(spot.x / 0.9, spot.y / 2.6, side.x * 9.0)).x;
      vec3 field = mix(mix(#1c3c14, #4c7c24, broad.x), #90a038, smoothstep(0.55, 0.85, broad.y) * 0.7) * (0.70 + (0.45 * blade));
      // You can still see the plates under it, if you know
      field *= (0.66 + (0.34 * smoothstep(0.0, 0.22, edge))) * (0.75 + (0.45 * smoothstep(0.05, 0.5, dot(paint, vec3(0.5)))));
      paint = mix(paint, field, grass * 0.94);
      vec3 flower;
      float bloom = dndSpeck(vec3((spot + (side.zx * 40.0)) / 2.6, 3.0), flower);
      paint = mix(paint, flower.x < 0.5 ? #fff8e0 : #ffc8e0, smoothstep(0.24, 0.17, bloom) * step(0.80, flower.z) * smoothstep(0.6, 0.9, dndWorst));
      // Trees, seen from the sky, each with its shadow. They keep off the number
      for ( int j = 0; j < 2; j++ ) {
        vec3 tree;
        vec2 at = (spot + (j == 0 ? vec2(-1.3, 1.5) : vec2(0.0)) + (side.yz * 50.0)) / 8.0;
        float crown = 0.40 - dndSpeck(vec3(at + ((dndNoise(vec3(spot / 0.9, 2.0)).xy - 0.5) * 0.09), 5.0), tree), wood = step(0.25, tree.z) * smoothstep(0.55, 1.0, dndWorst) * smoothstep(0.60, 0.85, length(q / (d4 ? vec2(0.5) : vec2(1.0, 0.95))));
        float canopy = smoothstep(0.0, 0.04, crown) * wood;
        if ( j == 0 ) { paint *= 1.0 - (0.6 * canopy); continue; }
        // Rounded, and lit from the same side as the shell
        float top = crown * 2.5;
        paint = mix(paint, mix(#0c2c10, #489030, clamp(top + ((dndNoise(vec3(spot / 1.1, 6.0)).x - 0.5) * 0.7), 0.0, 1.0)) * (0.8 + (0.5 * tree.x)), canopy);
      }
      shine *= 1.0 - grass;
    }
    dndRough = mix(mix(0.72, 0.15, mirror), 1.0, grass);`,
  unicorn: /* glsl */`
    // Long locks of a mane like the inside of a shell, and a golden horn rising through them. The horn glows when another die is near.
    // Click it, and it heals
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0, kite = dndLow > 0.5;
    float flip = side.x < 0.5 && !d4 ? -1.0 : 1.0, since = dndPoke, best = dndBest, worst = dndWorst;
    vec2 m = vec2(q.x * flip, q.y);
    // Where the horn starts and ends. It goes beside the number, and how there's room for that depends on the shape of the side
    vec2 root = d4 ? vec2(0.02, -0.92) : d6 ? vec2(-0.80, -0.86) : d12 ? vec2(-0.96, -0.42) : d2 ? vec2(-0.66, -0.52) : kite ? vec2(-0.78, -0.10) : vec2(-1.22, -0.72);
    vec2 point_ = d4 ? vec2(0.0, 0.50) : d6 ? vec2(-0.50, 0.92) : d12 ? vec2(-0.05, 1.08) : d2 ? vec2(-0.50, 0.78) : kite ? vec2(0.02, 1.75) : vec2(-0.06, 1.66);
    float thick = d4 ? 0.13 : d6 ? 0.155 : d12 ? 0.145 : d2 ? 0.11 : 0.19, tall = length(point_ - root);
    vec2 way = (point_ - root) / tall, off = m - root;
    float up = dot(off, way) / tall, aside = dot(off, vec2(way.y, -way.x));
    // The hair sweeps across in curves. How wide each lock is changes along it, so they narrow and run together
    float drift = time * 0.30, along = (m.x * 0.9) - (m.y * 0.35);
    float flow = (m.y * 0.86) + (m.x * 0.42) + (0.30 * sin((along * 1.7) + drift + (side.y * 6.28))) + (0.10 * sin((along * 3.9) - (drift * 1.7) + (side.z * 6.28)));
    float u = (flow * (d4 ? 5.6 : 4.0)) + (side.z * 20.0), row = floor(u);
    float low = row + (0.95 * (dndNoise(vec3(row * 7.3, (along * 1.1) - (time * 0.05), side.y * 9.0)).x - 0.5));
    float high = row + 1.0 + (0.95 * (dndNoise(vec3((row + 1.0) * 7.3, (along * 1.1) - (time * 0.05), side.y * 9.0)).x - 0.5));
    if ( u < low ) { row -= 1.0; high = low; low = row + (0.95 * (dndNoise(vec3(row * 7.3, (along * 1.1) - (time * 0.05), side.y * 9.0)).x - 0.5)); }
    else if ( u > high ) { row += 1.0; low = high; high = row + 1.0 + (0.95 * (dndNoise(vec3((row + 1.0) * 7.3, (along * 1.1) - (time * 0.05), side.y * 9.0)).x - 0.5)); }
    float broad = max(high - low, 0.02), within = clamp((u - low) / broad, 0.0, 1.0);
    vec3 own = dndHash(vec3(row, side.yz * 9.0));
    float fine = dndNoise(vec3(along * 1.6, (within * 5.0) + (row * 9.0), 4.0)).x, finer = dndNoise(vec3(along * 2.5, (within * 15.0) + (row * 9.0), 8.0)).y;
    // Pink to violet to blue to white, and round again. They turn to gold on its highest number, and to ice on its lowest
    float hue = fract((own.x * 0.9) + (along * 0.10) + (time * 0.03)) * 4.0;
    vec3 tone = hue < 1.0 ? mix(#ff9cd0, #b898ff, hue) : hue < 2.0 ? mix(#b898ff, #8cd0ff, hue - 1.0) : hue < 3.0 ? mix(#8cd0ff, #fffaff, hue - 2.0) : mix(#fffaff, #ff9cd0, hue - 3.0);
    vec3 golden = mix(mix(#f0a020, #ffd048, smoothstep(0.0, 0.5, own.x)), #fff4c0, smoothstep(0.45, 1.0, own.x));
    vec3 icy = mix(#b4c8d8, #f0f8ff, own.x);
    float turned = smoothstep(0.0, 0.3, (best * 1.5) - (0.30 * length(q)) - (0.4 * own.y)), chill = smoothstep(0.0, 0.35, (worst * 1.6) - (0.35 * (2.0 - length(q))) - (0.35 * own.y));
    tone = mix(mix(tone, golden, turned), icy, chill);
    // Rounded, with a band of light across it as hair has
    float sheen = pow(0.5 + (0.5 * sin((along * 2.6) + (own.z * 2.2) + (drift * 1.3))), 3.0), round_ = sqrt(max(1.0 - pow((within * 2.0) - 1.0, 2.0), 0.0));
    paint = mix(tone, #ffffff, clamp((0.32 * fine) + (0.45 * sheen * round_), 0.0, 1.0));
    paint *= mix(mix(mix(#8c70b8, #b06c20, turned), #7890a8, chill), vec3(1.0), smoothstep(0.0, 0.55, round_ * min(broad * 1.5, 1.0)) * (0.80 + (0.20 * smoothstep(0.25, 0.6, finer))));
    paint = mix(paint, mix(mix(#f8ecff, #fff0c0, turned), #f4faff, chill), 0.38 * smoothstep(0.85, 0.2, length(q)) * (d4 ? 0.0 : 1.0));
    // Frost creeps in from the edges
    if ( chill > 0.0 ) {
      vec3 flake;
      float crack = dndTiles(spot / 7.0, flake), needle = abs(sin((atan(spot.y - (flake.x * 9.0), spot.x + (flake.y * 9.0)) * 26.0) + (flake.z * 40.0)));
      float frost = max(0.55 * smoothstep(0.035, 0.0, crack), smoothstep(0.45, 0.0, needle) * smoothstep(0.34, 0.0, crack) * 0.8);
      paint = mix(paint, #ffffff, frost * chill * 0.85 * smoothstep(0.35, 1.0, length(q)));
    }
    // The horn. It's wound like a shell, tighter towards its point, and its root is lost in the mane
    float care = smoothstep(0.35, 0.80, dndClose) * (1.0 - worst), heal = smoothstep(0.0, 0.25, since) * smoothstep(4.2, 2.6, since);
    float half_ = thick * pow(clamp(1.0 - up, 0.0, 1.0), 0.80), inside = half_ - abs(aside), across = clamp(aside / max(half_, 0.001), -1.0, 1.0);
    float body = smoothstep(0.0, 0.022, inside) * smoothstep(0.01, 0.15, up + (0.16 * (fine - 0.5)) + (0.05 * (finer - 0.5))) * step(up, 1.0);
    vec2 under = off - (vec2(0.055, -0.045));
    float dark = (thick * pow(clamp(1.0 - (dot(under, way) / tall), 0.0, 1.0), 0.80)) - abs(dot(under, vec2(way.y, -way.x)));
    paint *= mix(vec3(1.0), mix(#a080b8, #c08840, turned), 0.75 * smoothstep(-0.04, 0.06, dark) * smoothstep(0.04, 0.16, up) * step(dot(under, way) / tall, 1.0));
    float coil = fract((7.5 * up * (0.70 + (0.45 * up))) + (0.34 * across) - (0.10 * across * across)), ridge = sin(coil * 3.14159);
    vec3 horn = mix(#a05c08, #ffdc70, pow(ridge, 0.7)) * (0.62 + (0.48 * sqrt(max(1.0 - (across * across), 0.0))));
    horn = mix(horn, #fff8d8, 0.85 * smoothstep(0.55, 1.0, ridge) * smoothstep(0.55, 0.0, abs(across + 0.30)));
    horn = mix(horn, mix(#988c80, #f0e8dc, ridge) * (0.65 + (0.40 * sqrt(max(1.0 - (across * across), 0.0)))), chill);
    // Light runs up it, and stays at the point
    float run = since / 0.8, lit = smoothstep(0.10, 0.0, abs(up - run)) * step(since, 1.2), held = max(max(heal * smoothstep(run, run - 0.3, up), care), best);
    horn = mix(horn, mix(#f07800, #fffad0, smoothstep(0.10, 0.75, ridge)), held * 0.85);
    horn = mix(horn, #fffff0, lit * 0.95);
    paint = mix(paint, horn, body);
    float tip = length(m - point_ + (way * 0.10)), pulse = 0.85 + (0.15 * sin(time * 2.2)), halo = held * pulse;
    // Other dice: the side facing one is lit as well
    float facing = care * smoothstep(0.15, 0.95, dot(normalize(dndSpot), dndNear));
    paint = mix(paint, mix(#ffb020, #ffe070, smoothstep(0.0, 0.30, -inside)), (1.0 - body) * clamp((halo * 0.95 * exp(-max(-inside, 0.0) * 6.5) * smoothstep(-0.10, 0.10, up) * smoothstep(1.10, 0.92, up)) + (facing * 0.50), 0.0, 1.0));
    paint = mix(paint, #fffff0, halo * smoothstep(0.26, 0.0, tip));
    shine = (#ffc040 * body * (0.04 + (0.16 * held) + (0.6 * lit)) * ridge) + (#ffe090 * halo * exp(-tip * 7.0) * 0.45);
    // Flowers open where its light has passed
    float ring = (since - 0.8) * 1.35, gone = length(m - point_);
    if ( since < 6.0 && ring > 0.0 ) {
      float wave = smoothstep(0.16, 0.0, abs(gone - ring)) * smoothstep(3.0, 2.0, since);
      paint = mix(paint, #ffc030, wave * 0.90 * (1.0 - body));
      shine += #ffc860 * wave * 0.30;
      for ( int i = 0; i < 2; i++ ) {
        vec3 which;
        float wide = (d4 || d2 ? 15.0 : 12.5) * (i == 0 ? 1.0 : 0.8);
        vec2 at = dndPlace(spot + (side.zy * 70.0) + (float(i) * vec2(wide * 0.63, wide * 0.55)), wide, which);
        // Each opens when the ring reaches its middle, and they close one by one
        float open = smoothstep(0.0, 0.45, ring - length(m - (at * vec2(flip, 1.0) * wide * 0.40 / dndReach) - point_)) * smoothstep(5.6, 4.6, since + (which.x * 0.9)) * step(0.30, which.z);
        if ( open <= 0.0 ) continue;
        at = dndTurn(at, (which.y * 6.28) + ((1.0 - open) * 1.2)) / (0.95 * open);
        float turn = atan(at.y, at.x), petal = 0.62 + (0.34 * abs(sin(turn * 2.5))), from = length(at);
        float leaf = smoothstep(petal, petal - 0.10, from) * (1.0 - body);
        vec3 colour = which.x < 0.35 ? #ff78b8 : which.x < 0.7 ? #ffffff : #a87cff;
        colour = mix(colour * 0.72, colour, smoothstep(0.10, 0.60, from)) * (0.84 + (0.16 * smoothstep(0.0, 0.5, abs(sin(turn * 2.5)))));
        paint *= 1.0 - (0.30 * smoothstep(petal + 0.18, petal, from) * (1.0 - leaf) * (1.0 - body));
        paint = mix(paint, mix(colour, #ffc830, smoothstep(0.26, 0.18, from)), leaf);
        shine *= 1.0 - leaf;
      }
    }
    // Stars, which pour down it on its highest number, and are put out on its lowest. They take time to get going, so they don't jump
    float pour = best > 0.0 ? 11.0 * (dndSince * dndSince) / (dndSince + 1.5) : 0.0;
    vec3 which;
    vec2 at = dndPlace(spot + (side.xy * 90.0) + vec2(time * 0.8, (time * 1.6) + pour), 17.0, which);
    float twinkle = mix(pow(max(sin((time * mix(0.8, 1.6, which.x)) + (which.y * 6.28)), 0.0), 3.0), 0.75 + (0.25 * sin((time * 4.0) + (which.y * 6.28))), best) * (1.0 - worst);
    float star = dndIcon(@polar-star, at * mix(2.6, 1.2, twinkle)) * twinkle * step(mix(0.40, 0.10, best), which.z);
    paint = mix(paint, #ffffff, star);
    shine += #fff0ff * star * 0.7;
    rim = mix(mix(#ffc0f0, #ffd060, best), #c0e0ff, worst);
    glow = (#ffd8ff * star * 0.8) + (tone * 0.05 * (1.0 - worst)) + (#ffc848 * ((body * held * 0.45) + (halo * exp(-tip * 6.0) * 0.4) + (best * 0.10)));
    dndRough = mix(0.45, 0.85, chill);`,
  slaad: /* glsl */`
    // Pure chaos, as a toad. Its blotches won't keep still, and there are tadpoles in its eggs. There are five kinds to pick from, each with
    // something of its own. Click it, and the eggs hatch
    bool d4 = abs(dndReach - 56.6) < 1.0, d6 = abs(dndReach - 52.0) < 1.0, d12 = abs(dndReach - 44.2) < 1.0, d2 = dndReach > 80.0, kite = dndLow > 0.5;
    float since = dndPoke, kind = floor(dndKind + 0.5), best = dndBest, worst = dndWorst, edging = 0.0, shell = 0.0;
    vec3 n = dndCloud(vec3((spot + (side.xy * 60.0)) / 25.0, time * 0.07)), grain = dndNoise(vec3(spot / 2.4, side.z * 9.0));
    // On its highest number it turns into the next kind up, in a wave from the middle. There's nothing above a death slaad, so that's all five
    if ( best > 0.0 ) {
      float front = (dndSince * 1.15) - 0.25 - length(q) - (0.55 * (n.z - 0.5));
      edging = smoothstep(0.16, 0.0, abs(front)) * smoothstep(4.0, 2.5, dndSince);
      if ( front > 0.0 ) {
        if ( kind < 3.5 ) kind += 1.0;
        else {
          vec3 patch_;
          float seam = dndTiles((spot + ((n.xy - 0.5) * 22.0) + (side.zy * 40.0)) / 19.0, patch_);
          kind = floor(patch_.z * 4.99);
          edging = max(edging, smoothstep(0.045, 0.01, seam) * 0.7);
        }
      }
    }
    bool red = kind < 0.5, blue = kind > 0.5 && kind < 1.5, green = kind > 1.5 && kind < 2.5, gray = kind > 2.5 && kind < 3.5, death = kind > 3.5;
    vec3 dark = red ? #5c0f08 : blue ? #0c2468 : green ? #0f400c : gray ? #2c3034 : #0c0810;
    vec3 light = red ? #e04c28 : blue ? #3c80e0 : green ? #70b428 : gray ? #8c9490 : #3c2c44;
    vec3 spots = red ? #ffb030 : blue ? #a0ecff : green ? #ecf050 : gray ? #d4d8c8 : #a81428;
    // When it's dried up, nothing moves. This goes on from where it was
    float live = worst > 0.0 ? time - max(dndSince - 0.9, 0.0) : time;
    paint = mix(dark, light, smoothstep(0.22, 0.80, n.x)) * (0.90 + (0.20 * grain.x));
    float blot = smoothstep(0.655, 0.670, n.y), ring = smoothstep(0.022, 0.0, abs(n.y - 0.652));
    paint = mix(paint, spots * (0.85 + (0.15 * grain.y)), blot * 0.80);
    paint = mix(paint, dark * 0.5, ring * 0.7);
    // Warts
    vec3 bump;
    vec2 w = dndPlace(spot + (side.zx * 50.0), 12.0, bump) / mix(0.30, 0.70, bump.x);
    float lump = step(0.62, bump.z), far = length(w);
    paint = mix(paint, dark, smoothstep(1.30, 0.95, length(w - vec2(0.12, -0.22))) * lump * 0.6);
    paint = mix(paint, mix(light * 0.8, mix(light, vec3(1.0), 0.45), smoothstep(-0.7, 0.8, w.y - w.x)), smoothstep(1.0, 0.8, far) * lump);
    float slick = pow(0.5 + (0.5 * sin((n.z * 17.0) - (live * 0.6))), 12.0) * (1.0 - worst);
    shine = mix(light, vec3(1.0), 0.4) * slick * 0.12;
    if ( blue ) {
      // The chaos phage, creeping through its veins
      vec3 which;
      float vein = dndTiles((spot + ((n.xy - 0.5) * 16.0) + (side.yx * 60.0)) / 17.0, which), wide = 0.045 + (0.03 * grain.y), spread = smoothstep(0.30, 0.62, n.z + (0.10 * sin(live * 0.5)));
      float pulse = pow(0.5 + (0.5 * sin((length(q) * 5.0) - (live * 2.2) + (side.x * 6.28))), 3.0);
      paint = mix(paint, #180c40, smoothstep(wide + 0.07, wide, vein) * spread * 0.85);
      paint = mix(paint, mix(#7c38d8, #f0a0ff, pulse), smoothstep(wide, wide * 0.3, vein) * spread);
      shine += #b040ff * smoothstep(wide, 0.0, vein) * spread * pulse * 0.45 * (1.0 - worst);
    }
    if ( gray ) {
      // Old sword cuts, in pairs, with a glint of steel that runs along them
      for ( int i = 0; i < 2; i++ ) {
        vec3 mine = dndHash(vec3(float(i) + 3.0, side.xz * 37.0));
        vec2 at = dndTurn(q - (vec2(cos(mine.x * 6.28), sin(mine.x * 6.28)) * (d4 ? 0.35 : 0.72)), (mine.y - 0.5) * 2.4 + (float(i) * 1.57));
        float along = at.x / (d4 ? 0.50 : 0.85), cut = (d4 ? 0.035 : 0.060) * sqrt(max(1.0 - (along * along), 0.0)) * (0.85 + (0.30 * grain.z)), away = abs(abs(at.y + (0.06 * along * along)) - (d4 ? 0.06 : 0.10));
        float gash = smoothstep(cut, cut * 0.55, away) * step(0.001, cut), glint = smoothstep(0.30, 0.0, abs(along - (mod(live * 0.55 + mine.z * 4.0, 4.0) - 2.0)));
        paint = mix(paint, #181a1e, smoothstep(cut + 0.05, cut, away) * step(0.001, cut) * 0.8);
        paint = mix(paint, mix(#a88c8c, #f0f8ff, glint), gash);
        shine += #c0e0ff * gash * glint * 0.7;
      }
    }
    if ( green ) {
      // Fire it has called up, licking round the edges of the side
      vec2 lick = vec2((q.x * 2.6) + (side.x * 30.0) + (0.25 * sin((q.y * 4.0) - (live * 2.0))), (q.y * 1.15) - (live * 0.80));
      float rise = (dndNoise(vec3(lick, live * 0.25)).x * 0.72) + (dndNoise(vec3(lick * 2.7, 4.0 + (live * 0.4))).y * 0.28);
      float flame = rise - 0.50 - (0.34 * (q.y + (d4 ? 0.35 : 0.55))) + (0.16 * smoothstep(0.35, 1.1, abs(q.x))), hot = smoothstep(0.0, 0.07, flame) * (1.0 - worst);
      vec3 fire = mix(mix(#0c5c18, #38c020, smoothstep(0.02, 0.14, flame)), #e0ff80, smoothstep(0.14, 0.34, flame));
      paint = mix(paint, fire, hot * 0.88);
      shine += fire * hot * 0.22;
    }
    if ( death ) shine += #ff1428 * ((blot * 0.06) + (ring * 0.55) + (smoothstep(0.40, 0.18, n.x) * 0.12)) * (0.65 + (0.35 * sin(live * 1.3))) * (1.0 - worst);
    // It's plainer behind the number
    paint *= mix(0.62, 1.0, d4 ? 1.0 : smoothstep(0.30, 0.95, length(q)));
    // The eggs go in the corners of the side, and round its edge. A red one has the most, as it's the one that lays them
    float count = d6 ? 4.0 : d12 ? 5.0 : d2 ? 6.0 : 3.0, first = d6 ? 0.7854 : d4 ? 0.5236 : d2 ? 0.0 : 1.5708, pick = floor(side.y * count);
    float hatched = smoothstep(0.10, 0.45, since) * smoothstep(5.2, 4.4, since), care = smoothstep(0.35, 0.75, dndClose) * (1.0 - worst);
    vec2 beside = vec2(dot(dndNear, dndAlong), dot(dndNear, dndUp));
    vec2 toward_ = beside / max(length(beside), 0.001);
    for ( int i = 0; i < 10; i++ ) {
      float k = float(i), other = step(count, k), which_ = mod(k, count);
      if ( k >= count * 2.0 ) break;
      if ( other > 0.5 && (!red || d2) ) continue;
      vec3 mine = dndHash(vec3(k + 1.0, side.yz * 29.0));
      bool empty = !red && which_ == pick, spike = death && !(which_ == pick);
      if ( empty && !death ) continue;
      float angle = first + (which_ * 6.28318 / count) + (other * (d6 || d12 ? 3.14159 / count : d4 ? 1.0472 : 0.14 * (mine.x < 0.5 ? -1.0 : 1.0)));
      float out_ = other < 0.5 ? (d4 ? 0.60 : d6 ? 1.02 : d12 ? 0.87 : d2 ? 0.76 : kite && which_ < 0.5 ? 1.42 : 1.10) : (d4 ? 0.20 : d6 ? 0.79 : d12 ? 0.82 : kite && which_ < 0.5 ? 2.05 : 1.58);
      float size = other < 0.5 ? (d4 ? 0.235 : d6 ? 0.27 : d12 ? 0.245 : d2 ? 0.185 : 0.39) : (d4 ? 0.11 : d6 ? 0.165 : d12 ? 0.13 : 0.165);
      vec2 way = vec2(cos(angle), sin(angle)), middle = (way * out_) + ((mine.yz - 0.5) * 0.05);
      if ( spike ) {
        // Black bone, which a death slaad has in place of most of its eggs
        float long_ = d4 ? 0.52 : d6 ? 0.58 : d12 ? 0.46 : d2 ? 0.36 : 1.0, wide = size * 0.52;
        vec2 from = q - (way * (out_ - (long_ * (d4 ? 0.75 : 0.32))));
        float up = dot(from, way) / long_, aside = dot(from, vec2(-way.y, way.x)) - ((mine.x - 0.5) * 0.45 * long_ * up * up);
        float thick = up < 0.0 ? wide * sqrt(max(1.0 - pow(up * long_ / (wide * 0.6), 2.0), 0.0)) : wide * pow(max(1.0 - up, 0.0), 0.75), inside = thick - abs(aside), real = step(0.001, thick);
        float round_ = clamp(aside / max(thick, 0.001), -1.0, 1.0), body = smoothstep(0.0, 0.025, inside) * real, rim_ = smoothstep(-0.09, 0.0, inside) * (1.0 - body) * real;
        paint = mix(paint, #98101c, rim_ * 0.8);
        shine += #ff1830 * rim_ * 0.45 * (1.0 - worst);
        vec3 bone = mix(#08060a, #8c7c84, clamp((0.10 + (0.75 * up * up)) * sqrt(max(1.0 - (round_ * round_), 0.0)) * (1.0 + (0.5 * round_ * dot(vec2(-way.y, way.x), vec2(-0.5, 0.86)))), 0.0, 1.0));
        shell = max(shell, body * 0.9);
        paint = mix(paint, bone * (0.88 + (0.12 * sin((up * 40.0) + (grain.x * 2.0)))), body);
        shine *= 1.0 - body;
        continue;
      }
      // Each swells and sinks a little. Clicked, they burst, and grow again once the tadpoles have gone
      float burst = smoothstep(0.0, 0.35, since - (0.25 * mine.x)), grown = since < 20.0 ? smoothstep(4.2, 5.6, since - (0.4 * mine.y)) : 1.0;
      float puff = since < 4.0 ? 1.0 + (0.50 * burst) : max(grown, 0.02), there = since < 4.0 ? 1.0 - burst : step(0.03, grown);
      vec2 at = (q - middle - (toward_ * care * size * 0.25)) / (size * puff * (1.0 + (0.035 * sin((live * 1.6) + (mine.z * 6.28)))));
      float egg = length(at);
      if ( egg > 1.25 || there <= 0.0 ) continue;
      vec3 jelly = mix(mix(spots, vec3(1.0), 0.30), mix(light, dark, 0.25), smoothstep(0.05, 1.0, egg));
      jelly = mix(jelly, mix(#d8d4c8, #84806c, smoothstep(0.1, 1.0, egg)) * (0.85 + (0.3 * grain.x)), worst);
      paint *= 1.0 - (0.45 * smoothstep(1.25, 0.95, length(at - vec2(0.08, -0.12))) * there);
      float in_ = smoothstep(1.0, 0.94, egg) * there;
      paint = mix(paint, jelly, in_ * 0.92);
      shell = max(shell, smoothstep(1.06, 1.0, egg) * there);
      shine *= 1.0 - in_;
      // The tadpole goes round and round in it. The head's at the front, and the tail wriggles behind
      float way_ = mine.y < 0.5 ? 1.0 : -1.0, turn = (live * mix(1.1, 2.0, mine.x) * way_) + (mine.z * 6.28);
      float back = mod(((atan(at.y, at.x) - turn) * way_) + 3.14159, 6.28318) - 3.14159, tail = clamp(-back / 2.5, 0.0, 1.0) * step(back, 0.0);
      float off = egg - 0.50 - (sin((back * 5.0) + (live * 11.0)) * 0.12 * tail * (1.0 - worst));
      float worm = max(smoothstep(0.03, -0.03, length(vec2(off, back * 0.50)) - 0.24), smoothstep(0.02, -0.03, abs(off) - (0.16 * (1.0 - tail))) * step(back, 0.0) * step(tail, 0.99)) * in_ * (since < 4.0 ? 1.0 - smoothstep(0.0, 0.2, burst) : 1.0);
      paint = mix(paint, mix(dark * 0.25, #4c463c, worst), worm * 0.95);
      paint = mix(paint, mix(spots, #2c2820, worst), smoothstep(0.08, 0.05, length(vec2(abs(off) - 0.10, (back - 0.10) * 0.50))) * worm);
      // Its skin, and the light on it
      paint = mix(paint, mix(dark * 0.55, #3c362c, worst), smoothstep(0.10, 0.02, abs(egg - 0.96)) * there * 0.75);
      float gleam = smoothstep(0.24, 0.12, length((at - vec2(-0.42, 0.50)) * vec2(1.0, 1.4))) * in_ * (1.0 - worst);
      paint = mix(paint, #ffffff, gleam * 0.85);
    }
    // Loose tadpoles: those that have just hatched dart about, and when another die is near they come over to see it
    float loose = max(hatched, care);
    if ( loose > 0.01 && worst < 0.5 ) for ( int i = 0; i < 8; i++ ) {
      if ( i > 5 && hatched < 0.01 ) break;
      vec3 mine = dndHash(vec3(float(i) + 31.0, side.zx * 23.0));
      float room = d4 ? 0.62 : d2 ? 0.80 : d12 ? 0.95 : 1.0, scale = d4 ? 0.095 : d2 ? 0.085 : d6 || d12 ? 0.10 : 0.125;
      float angle = first + (mod(float(i), count) * 6.28318 / count);
      vec2 begin = vec2(cos(angle), sin(angle)) * (d4 ? 0.60 : d6 ? 1.02 : d12 ? 0.87 : d2 ? 0.76 : 1.10), now[2];
      for ( int j = 0; j < 2; j++ ) {
        // Where it is, and where it was just before, which says which way it's heading
        float t = live - (float(j) * 0.07), gone = since - (float(j) * 0.07);
        vec2 dart = room * vec2(sin((gone * mix(1.6, 2.8, mine.x)) + (mine.y * 6.28)), sin((gone * mix(1.9, 3.1, mine.z)) + (mine.x * 6.28)));
        vec2 crowd = (toward_ * (room * ((d4 || d2 ? 0.74 : 0.84) + (0.12 * sin((t * 1.7) + (mine.x * 6.28)))))) + (vec2(-toward_.y, toward_.x) * room * (((float(i) - 2.5) * 0.30) + (0.07 * sin((t * 1.3) + (mine.y * 6.28)))));
        now[j] = mix(crowd, mix(begin, dart, smoothstep(0.1, 0.9, gone)), hatched);
      }
      vec2 heading = mix(toward_ * 0.03 * (1.0 - hatched), now[0] - now[1], 0.6);
      heading /= max(length(heading), 0.0001);
      vec2 at = q - now[0];
      at = vec2(dot(at, heading), dot(at, vec2(-heading.y, heading.x))) / scale;
      float tail = clamp(-at.x / 3.4, 0.0, 1.0);
      at.y -= sin((at.x * 2.2) + (live * 15.0) + (mine.z * 6.28)) * 0.42 * tail;
      float body = max(smoothstep(0.08, -0.08, length(at * vec2(0.85, 1.0)) - 0.85), smoothstep(0.08, -0.08, abs(at.y) - (0.55 * (1.0 - tail))) * step(at.x, 0.0) * step(tail, 0.99)) * loose;
      paint = mix(paint, spots, smoothstep(0.35, 0.0, abs(length(at * vec2(0.85, 1.0)) - 0.95)) * loose * 0.45 * step(-0.3, at.x));
      paint = mix(paint, mix(dark * 0.22, #08060a, 0.5), body);
      paint = mix(paint, mix(spots, vec3(1.0), 0.3), smoothstep(0.30, 0.18, length(vec2(at.x - 0.35, abs(at.y) - 0.42))) * body);
      shine *= 1.0 - body;
    }
    // On its lowest it dries out, and cracks
    if ( worst > 0.0 ) {
      vec3 plate, small;
      float crack = dndTiles((spot + ((grain.xy - 0.5) * 2.0) + (side.zy * 50.0)) / 13.0, plate), finer = dndTiles((spot + (side.xz * 50.0)) / 5.0, small);
      float dust = smoothstep(0.0, 0.5, (worst * 1.5) - (n.z * 0.9)) * (1.0 - (0.80 * shell));
      paint = mix(paint, mix(vec3(dot(paint, vec3(0.3, 0.59, 0.11))), mix(light, #b09c78, 0.72), 0.62) * (0.62 + (0.30 * plate.x) + (0.12 * grain.y)) * smoothstep(-0.25, 0.14, crack), dust * 0.80);
      paint = mix(paint, #140e0a, max(smoothstep(0.07 * worst, 0.03 * worst, crack), smoothstep(0.06, 0.02, finer) * 0.35) * dust);
      shine *= 1.0 - dust;
    }
    paint = mix(paint, mix(spots, vec3(1.0), 0.4), edging * 0.85);
    shine += spots * edging * 0.5;
    rim = (red ? #ff9020 : blue ? #4098f0 : green ? #80d028 : gray ? #98a4a8 : #c81428) * (1.0 - (0.75 * worst));
    dndRough = mix(0.35, 0.95, worst);`
};
