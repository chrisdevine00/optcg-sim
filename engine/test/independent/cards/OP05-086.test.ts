/**
 * OP05-086 Nefeltari Vivi (Character, Black, cost 1, 1000, Counter +1000, Alabasta).
 *
 * Card text: "If you have 10 or more cards in your trash, this Character gains [Blocker]."
 * Official Q&A: played with 10 in the trash, once the trash has 9 or fewer it cannot [Blocker].
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import { blockers, fillN, LD, mine, SC, theirs } from './helpers-op05-ind-g3.ts';

const ME = 'OP05-086';
const def = (trash: number, me: string | object = ME) =>
  theirs(
    { characters: [me as never], trash: fillN(SC.c2, trash) },
    { characters: [SC.c5] },
    LD.black,
    'OP02-097',
  );
const hit = (g: ReturnType<typeof def>) =>
  attack(g, g.find('p2', 'characters', SC.c5), g.leader('p1'));

describe('OP05-086 Nefeltari Vivi', () => {
  it('10 cards in the trash: it can block', () => {
    const g = def(10);
    hit(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('9 cards: no [Blocker]', () => {
    const g = def(9);
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('Q&A: played when the trash had 10, with 9 left it cannot block', () => {
    const g = def(9, { card: ME, playedThisTurn: true });
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('12 cards also qualify ("10 or more")', () => {
    const g = def(12);
    hit(g);
    expect(blockers(g)).toHaveLength(1);
  });

  it('the Character view lists [Blocker] only with 10+ cards', () => {
    const a = def(10);
    const b = def(9);
    expect(a.card(a.find('p1', 'characters', ME)).keywords).toContain('Blocker');
    expect(b.card(b.find('p1', 'characters', ME)).keywords).not.toContain('Blocker');
  });

  it('my own trash counts, not the opponent trash', () => {
    const g = theirs(
      { characters: [ME], trash: fillN(SC.c2, 5) },
      { characters: [SC.c5], trash: fillN(SC.c2, 8) },
      LD.black,
      'OP02-097',
    );
    hit(g);
    expect(blockers(g)).toEqual([]);
  });

  it('works on my own turn too (keyword is present)', () => {
    const g = mine({ characters: [ME], trash: fillN(SC.c2, 10) }, {}, LD.black, 'OP02-097');
    expect(g.card(g.find('p1', 'characters', ME)).keywords).toContain('Blocker');
  });

  it('a rested Vivi cannot block even with 10 cards in the trash', () => {
    const g = def(10, { card: ME, rested: true });
    hit(g);
    expect(blockers(g)).toEqual([]);
  });
});
