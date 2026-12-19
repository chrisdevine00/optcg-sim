/**
 * OP06-082 Inuppe (Character, Black, cost 2, 3000, Counter +1000, {Thriller Bark Pirates}).
 *
 * Card text: "[On Play] / [On K.O.] If your Leader has the [Thriller Bark Pirates] type, draw 2 cards
 * and trash 2 cards from your hand."
 *
 * Rules: the Leader type is read when the effect resolves; the draw comes first, so the 2 trashed
 * cards may include drawn cards; both effects share one text and apply the same way.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  chars,
  choiceCards,
  deck,
  drive,
  hand,
  kind,
  LD,
  noDefence,
  playCard,
  start,
  startTheirs,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-082';
const TOP = 'OP02-060';

function played(leader: string = LD.tbp, handExtra: string[] = [V.c1, V.c2]) {
  return start({ leader, p1: { hand: [ID, ...handExtra], deck: [TOP, TOP, V.c3, V.c3] } });
}

describe('OP06-082 Inuppe: [On Play] / [On K.O.] with a Thriller Bark Pirates Leader, draw 2 and trash 2', () => {
  it('[On Play]: draws 2 cards then trashes 2 cards from hand', () => {
    const g = played();
    playCard(g, ID);
    drive(g, { cost: [V.c1, V.c2], targets: [V.c1, V.c2] });
    expect(hand(g)).toEqual([TOP, TOP]);
    expect(trash(g)).toEqual([V.c1, V.c2].sort());
    expect(deck(g)).toEqual([V.c3, V.c3]);
  });

  it('the trash happens after the draw: a freshly drawn card is among the candidates', () => {
    const g = played();
    playCard(g, ID);
    drive(g, { stop: true });
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toContain(TOP);
  });

  it('may trash the freshly drawn cards', () => {
    const g = played();
    playCard(g, ID);
    drive(g, { targets: [TOP, TOP], cost: [TOP, TOP] });
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(trash(g)).toEqual([TOP, TOP]);
  });

  it('exactly 2 are drawn and 2 trashed: the hand size is unchanged', () => {
    const g = played();
    playCard(g, ID);
    drive(g, { targets: [V.c1, V.c2], cost: [V.c1, V.c2] });
    expect(hand(g)).toHaveLength(2);
  });

  it('Leader without the Thriller Bark Pirates type: nothing is drawn or trashed', () => {
    const g = played(LD.luffy);
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([V.c1, V.c2].sort());
    expect(deck(g)).toHaveLength(4);
    expect(trash(g)).toEqual([]);
  });

  it('works with the TBP Leader OP06-080 Gecko Moria too', () => {
    const g = played('OP06-080');
    playCard(g, ID);
    drive(g, { targets: [V.c1, V.c2], cost: [V.c1, V.c2] });
    expect(hand(g)).toEqual([TOP, TOP]);
  });

  it("[On K.O.]: when K.O.'d in battle (rested, attacked on the opponent's turn) it draws 2 and trashes 2", () => {
    const g = startTheirs({
      leader: LD.tbp,
      p1: { characters: [{ card: ID, rested: true }], hand: [V.c1, V.c2], deck: [TOP, TOP, V.c3] },
    });
    attack(g, g.leader('p2'), g.find('p1', 'characters', ID));
    noDefence(g);
    expect(trash(g)).toContain(ID);
    drive(g, { cost: [V.c1, V.c2], targets: [V.c1, V.c2] });
    expect(hand(g)).toEqual([TOP, TOP]);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ID, V.c1, V.c2].sort());
  });

  it('[On K.O.] with a non-TBP Leader: nothing is drawn', () => {
    const g = startTheirs({
      leader: LD.kaido,
      p1: { characters: [{ card: ID, rested: true }], hand: [V.c1], deck: [TOP, TOP] },
    });
    attack(g, g.leader('p2'), g.find('p1', 'characters', ID));
    noDefence(g);
    expect(kind(g)).toBe('main');
    expect(hand(g)).toEqual([V.c1]);
    expect(deck(g)).toHaveLength(2);
  });

  it("it does not trigger the [On K.O.] when it is returned or leaves without being K.O.'d (it simply stays in play when played)", () => {
    const g = played();
    playCard(g, ID);
    drive(g, { targets: [V.c1, V.c2], cost: [V.c1, V.c2] });
    expect(chars(g)).toEqual([ID]);
  });
});
