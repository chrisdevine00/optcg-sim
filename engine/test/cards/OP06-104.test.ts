/** OP06-104 Kikunojo. */
import { describe, expect, it } from 'vitest';
import { accept, decline, PLAIN_BLUE, PURPLE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { koedInBattle } from './helpers-op15g2.ts';
import { fill, names } from './helpers-op06g4.ts';

const ID = 'OP06-104';
const koed = (oppLife: number) =>
  koedInBattle(
    ID,
    { leader: PLAIN_BLUE, deck: [V.c1, V.c2, V.c3], life: [V.c4, V.c5] },
    { life: fill(oppLife, PURPLE) },
  );

describe('OP06-104 Kikunojo', () => {
  it('[On K.O.] with the opponent at 3 Life, adds the top card of your deck to the top of your Life', () => {
    const g = koed(3);
    accept(g);
    expect(names(g, 'p1', 'life')).toEqual([V.c1, V.c4, V.c5]);
    expect(names(g, 'p1', 'deck')).toEqual([V.c2, V.c3]);
  });
  it('[On K.O.] with the opponent at 4 Life does nothing', () => {
    const g = koed(4);
    expect(names(g, 'p1', 'life')).toEqual([V.c4, V.c5]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });
  it('[On K.O.] "up to 1": the card may be left on the deck', () => {
    const g = koed(2);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });
  it('[Trigger]: plays this card when the opponent has 3 or less Life', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(3, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
  });
  it('[Trigger]: not played with 4 Life on the opponent side', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(4, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
});
