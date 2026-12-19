/** OP03-068 Minozebra. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, expectDecision, option, PURPLE } from './helpers.ts';
import { attack, ca, koBy, mk, ID_LEADER, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-068';
const TRIGGER_CARD = 'OP02-068'; // has a [Trigger]
const board = (leader: string) => mk({ leader, characters: [ID], costArea: ca(3) });

describe('OP03-068 Minozebra', () => {
  it('has [Banish]: a hit trashes the Life card without its [Trigger]', () => {
    const g = mk(
      { leader: RED_LEADER, characters: [ID] },
      { life: [TRIGGER_CARD, PURPLE, PURPLE] },
    );
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Banish');
    attack(g, g.find('p1', 'characters', ID));
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([TRIGGER_CARD]);
  });

  it('[On K.O.] with an {Impel Down} Leader: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = board(ID_LEADER);
    koBy(g, 'p1', ID, 'p2');
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = board(ID_LEADER);
    koBy(g, 'p1', ID, 'p2');
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
  });

  it('a Leader without the {Impel Down} type adds nothing', () => {
    const g = board(RED_LEADER);
    koBy(g, 'p1', ID, 'p2');
    expect(don(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expectDecision(g, 'main', 'p1');
  });
});
