/** OP06-092 Brook. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick, play, V } from './helpers.ts';
import { fill, LOLA, CERBERUS, mk, mode, names, orderAll, canPick } from './helpers-op06g4.ts';

const ID = 'OP06-092';
const start = (p2: Parameters<typeof mk>[1] = {}) => {
  const g = mk({ hand: [ID] }, p2);
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};

describe('OP06-092 Brook', () => {
  it('[On Play] mode 1 trashes up to 1 opponent Character with cost 4 or less', () => {
    const g = start({ characters: [V.c4, V.c5] });
    mode(g, 0);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(names(g, 'p2', 'trash')).toEqual([V.c4]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c5]);
  });

  it('mode 1 is a trash, not a K.O.: it works on a Character that cannot be K.O.d (Q&A OP06 Q46)', () => {
    const g = start({ characters: ['OP02-114'] });
    mode(g, 0);
    pick(g, [g.find('p2', 'characters', 'OP02-114')]);
    expect(names(g, 'p2', 'trash')).toEqual(['OP02-114']);
  });

  it('mode 1 does not fire the trashed Character [On K.O.] (Q&A OP06 Q45)', () => {
    const g = start({ characters: ['OP06-089'], deck: fill(6, V.c1) });
    mode(g, 0);
    pick(g, [g.find('p2', 'characters', 'OP06-089')]);
    // Taralan has an [On K.O.] that would trash 3 from the deck: it must not run.
    expect(names(g, 'p2', 'trash')).toEqual(['OP06-089']);
    expect(g.zone('p2', 'deck')).toHaveLength(6);
  });

  it('mode 2: your opponent places 3 cards from their trash at the bottom of their deck', () => {
    const g = start({ trash: [V.c1, V.c2, V.c3, V.c4] });
    mode(g, 1);
    // The opponent chooses which 3.
    expectDecision(g, 'choose', 'p2');
    pick(g, [
      g.find('p2', 'trash', V.c1),
      g.find('p2', 'trash', V.c2),
      g.find('p2', 'trash', V.c3),
    ]);
    orderAll(g);
    expect(names(g, 'p2', 'trash')).toEqual([V.c4]);
    expect(names(g, 'p2', 'deck')).toHaveLength(13);
    expect(names(g, 'p2', 'deck').slice(-3).sort()).toEqual([V.c1, V.c2, V.c3].sort());
  });

  it('mode 2 with fewer than 3 cards in the trash places all of them (Q&A OP06 Q47)', () => {
    const g = start({ trash: [V.c1, V.c2] });
    mode(g, 1);
    orderAll(g);
    expect(names(g, 'p2', 'trash')).toEqual([]);
    expect(names(g, 'p2', 'deck')).toHaveLength(12);
  });

  it('mode 2 does not touch your own trash', () => {
    const g = mk({ hand: [ID], trash: [LOLA, CERBERUS] }, { trash: [V.c1, V.c2, V.c3] });
    play(g, ID);
    mode(g, 1);
    orderAll(g);
    expect(names(g, 'p1', 'trash').sort()).toEqual([CERBERUS, LOLA].sort());
  });
});
