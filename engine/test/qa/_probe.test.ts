import { it } from 'vitest';
import {
  BLUE,
  dec,
  endCounter,
  game,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  takeDamage,
} from '../cards/helpers.ts';
it('probe59', () => {
  for (const n of [1, 2]) {
    const g = game(
      { leader: PLAIN_PURPLE, characters: Array(n).fill('OP12-099'), deck: [BLUE, BLUE, BLUE] },
      { leader: PLAIN_BLUE, life: [PURPLE, PURPLE, PURPLE] },
    );
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    console.log(
      n,
      JSON.stringify(dec(g)),
      g.zone('p1', 'hand').length,
      g.zone('p1', 'deck').length,
      g.life('p2'),
    );
    console.log(g.events.map((e) => e.type).join(','));
  }
});
