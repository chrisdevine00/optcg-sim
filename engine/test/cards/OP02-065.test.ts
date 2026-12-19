/** OP02-065 Mr.3(Galdino). */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, pick, play, trash, V } from './helpers.ts';
import { canPick, mk, RED, rested } from './helpers-op08g2.ts';
import { mine } from './helpers-op16g2.ts';

const ID = 'OP02-065';
const endTurn = (g: ReturnType<typeof mk>) => g.act({ type: 'endTurn' });

describe('OP02-065 Mr.3(Galdino)', () => {
  it('has [Blocker]', () => {
    const g = mk(RED, { characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[End of Your Turn]: trash 1 card from hand: sets this Character as active', () => {
    const g = mk(RED, { characters: [rested(ID)], hand: [V.c1, V.c2] });
    endTurn(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('the cost may be declined: the Character stays rested and the hand is kept', () => {
    const g = mk(RED, { characters: [rested(ID)], hand: [V.c1] });
    endTurn(g);
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('while active the cost can still be paid and nothing else happens (Q46)', () => {
    const g = mk(RED, { characters: [ID], hand: [V.c1] });
    endTurn(g);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });

  it('any card in the hand can be chosen for the cost, a card drawn earlier this turn included (Q47)', () => {
    const g = mk(RED, { characters: [rested(ID)], hand: [V.c1, V.c2, V.c3] });
    endTurn(g);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it("QA-OP02 Q47: with Leader [OP02-049 Emporio.Ivankov], a card it drew at the end of the turn can be trashed for Mr.3's cost", () => {
    const g = mk('OP02-049', {
      characters: [rested(ID)],
      hand: [],
      deck: [V.c2, V.c3, V.c4, V.c5, V.c6],
    });
    endTurn(g);
    // Both [End of Your Turn] effects wait: the Leader's draws first, so the hand is 2 drawn cards.
    expectDecision(g, 'order', 'p1');
    const leaderFirst = g
      .legal()
      .find(
        (a) => a.type === 'order' && 'first' in a && String(a.first).startsWith(g.leader('p1')),
      );
    g.act(leaderFirst!);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3]);
    accept(g);
    const drawn = g.find('p1', 'hand', V.c2);
    expect(canPick(g, drawn)).toBe(true);
    pick(g, [drawn]);
    expect(trash(g, 'p1')).toEqual([V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });

  it('with an empty hand the cost cannot be paid', () => {
    const g = mk(RED, { characters: [rested(ID)], hand: [] });
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('the full name [Mr.3(Galdino)] satisfies OP16-040 "If you have [Monkey.D.Luffy] and [Mr.3(Galdino)]"', () => {
    const g = mine({ hand: ['OP16-040'], characters: [ID] }, { characters: [rested(V.c4)] });
    play(g, 'OP16-040');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });
});
