/** ST13-013 Monkey.D.Garp (Character, cost 1). */
import { mk, play } from './helpers-a09g4.ts';
import { lookTests } from './helpers-st13-look.ts';

const ID = 'ST13-013';

lookTests((deck) => {
  const g = mk({ hand: [ID], deck, costArea: { active: 3, rested: 0 } }, {});
  play(g, ID);
  return g;
}, 'ST13-013 Monkey.D.Garp [On Play]');
