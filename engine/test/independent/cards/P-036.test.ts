/**
 * P-036 Monkey.D.Luffy (Yellow Character, cost 3, 4000, Counter +1000, Strike, {Land of Wano}/{Straw Hat Crew}).
 * "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand:
 * This Character and up to 1 of your Leader gain +1000 power during this turn."
 * Q&A: both this Character and the Leader can get +1000; once the cost is paid you cannot decline the +1000.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  choices,
  attackLeader,
  choose,
  decline,
  hand,
  kind,
  optionChoices,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const L = 'P-036';
const LIFE = [VN.c2, VN.c3, VN.c4]; // top first: c2 top, c4 bottom

function swing(life: string[] = LIFE) {
  const g = pos({ characters: [L], life }, {});
  attackLeader(g, at(g, 'p1', 'characters', L));
  return g;
}

/** After accepting: take the top or the bottom Life card, if the engine asks which. */
function take(g: ReturnType<typeof pos>, end: 'top' | 'bottom') {
  if (kind(g) !== 'choose') return;
  const opts = optionChoices(g);
  if (opts.length) {
    const pick = opts.find((o) => o.toLowerCase().includes(end));
    act(g, {
      type: 'pick',
      choice: { option: pick ?? opts[end === 'top' ? 0 : opts.length - 1]! },
    });
    return;
  }
  const ids = choices(g);
  const life = g.zone('p1', 'life').map((c) => c.instance);
  const want = end === 'top' ? life[0]! : life[life.length - 1]!;
  if (ids.includes(want)) choose(g, [want]);
}

/** If the engine asks which Leader to boost (the "up to 1 of your Leader"), choose it. */
function leaderIfAsked(g: ReturnType<typeof pos>) {
  if (kind(g) === 'choose' && choices(g).includes(g.leader('p1'))) choose(g, [g.leader('p1')]);
}

describe('P-036 Monkey.D.Luffy', () => {
  it('asks whether to pay the cost when attacking', () => {
    const g = swing();
    expect(kind(g)).toBe('optional');
  });

  it('paying with the top Life card: it goes to the hand and Luffy gets +1000 (4000 -> 5000)', () => {
    const g = swing();
    accept(g);
    take(g, 'top');
    leaderIfAsked(g);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VN.c3, VN.c4]);
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(5000);
  });

  it('paying with the bottom Life card instead', () => {
    const g = swing();
    accept(g);
    take(g, 'bottom');
    leaderIfAsked(g);
    expect(hand(g, 'p1')).toEqual([VN.c4]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VN.c2, VN.c3]);
  });

  it('Q&A: this Character and the Leader both gain +1000 (Luffy 5000, Leader 6000)', () => {
    const g = swing();
    accept(g);
    take(g, 'top');
    leaderIfAsked(g);
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('Q&A: Luffy gets +1000 even when the Leader is not chosen ("up to 1" Leader)', () => {
    const g = swing();
    accept(g);
    take(g, 'top');
    if (kind(g) === 'choose') g.act({ type: 'done' });
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(5000);
  });

  it('declining the cost: no Life card is taken and nobody gains power', () => {
    const g = swing();
    decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(4000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('no Life cards: the cost cannot be paid, no bonus', () => {
    const g = swing([]);
    if (kind(g) === 'optional') {
      decline(g);
    }
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(4000);
    expect(kind(g)).toBe('block');
  });

  it('with 1 Life card it can still be paid (top and bottom are the same card)', () => {
    const g = swing([VN.c3]);
    accept(g);
    take(g, 'top');
    leaderIfAsked(g);
    expect(hand(g, 'p1')).toEqual([VN.c3]);
    expect(g.zone('p1', 'life')).toHaveLength(0);
    expect(g.power(at(g, 'p1', 'characters', L))).toBe(5000);
  });

  it("the opponent's Leader gains nothing", () => {
    const g = swing();
    accept(g);
    take(g, 'top');
    leaderIfAsked(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});
