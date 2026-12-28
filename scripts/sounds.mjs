/** Gives some sets sounds of their own as they hit the table and each other. Dice So Nice plays them, as loud as each player has it. */

import { MODULE_ID, systemId } from "./dice.mjs";
import { SOUNDS } from "./looks/extras.mjs";

/** The files a set's sounds are in. */
export const soundFiles = ({ name, count }) => Array.from({ length: count }, (_, i) => `modules/${MODULE_ID}/assets/sounds/${name}${i + 1}.ogg`);

/**
 * Add the sounds. If Dice So Nice has changed too much for that, those sets sound like any other dice.
 * @param {object} dice3d   Dice So Nice's API.
 */
export function useSounds(dice3d) {
  if ( !dice3d.addImpactSounds ) return;
  for ( const [set, sound] of Object.entries(SOUNDS) ) {
    const system = dice3d.DiceFactory?.systems?.get(systemId(set));
    if ( !system?.setImpactSounds ) continue;
    const id = `${MODULE_ID}.${sound.name}`;
    const files = soundFiles(sound).map(src => ({ src }));
    // Adding the same sounds again does nothing, so sets can share them
    dice3d.addImpactSounds({ id, dice: files, table: files });
    system.setImpactSounds(id);
  }
}
