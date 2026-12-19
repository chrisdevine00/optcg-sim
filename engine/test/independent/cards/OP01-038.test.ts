/**
 * OP01-038 Kanjuro (Green Character, cost 2, 3000, Counter +1000, Slash, {Land of Wano}/{The Akazaya Nine}).
 * "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less.
 * [On K.O.] Your opponent chooses 1 card from your hand; trash that card."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  at,
  chars,
  choices,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  NF,
  pos,
  SC1,
  trash,
} from './helpers-op01-ind-g2.ts';

const KJ = 'OP01-038';
const rested = (card: string) => ({ card, rested: true });

function swing(don: number, p2chars: (string | object)[]) {
  const g = pos({ characters: [{ card: KJ, don }] }, { characters: p2chars as never });
  attack(g, at(g, 'p1', 'characters', KJ), g.leader('p2'));
  return g;
}

/** p2's 6000 Character attacks my rested Kanjuro; I hold `hand`. */
function koKanjuro(h: string[]) {
  const g = pos({ characters: [rested(KJ)], hand: h }, { characters: [SC1.c4] }, 'p2');
  attack(g, at(g, 'p2', 'characters', SC1.c4), at(g, 'p1', 'characters', KJ));
  endBattle(g);
  return g;
}

describe('OP01-038 Kanjuro', () => {
  it('[When Attacking] with 1 DON!!: K.O.s a rested opposing Character with cost 2', () => {
    const g = swing(1, [rested(SC1.c2)]);
    choose(g, [at(g, 'p2', 'characters', SC1.c2)]);
    expect(trash(g, 'p2')).toEqual([SC1.c2]);
  });

  it('cost 1 rested is fine; cost 3 rested is not offered', () => {
    const g = swing(1, [rested(SC1.c1), rested(SC1.c3)]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', SC1.c1)]);
  });

  it('an active Character with cost 2 is not offered (it must be rested)', () => {
    const g = swing(1, [SC1.c2, rested(SC1.c1)]);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', SC1.c1)]);
  });

  it('without DON!! given there is no effect', () => {
    const g = swing(0, [rested(SC1.c2)]);
    expect(kind(g)).not.toBe('choose');
    expect(chars(g, 'p2')).toEqual([SC1.c2]);
  });

  it('"up to 1": only one is K.O.’d when two qualify; choosing none K.O.s nothing', () => {
    const g = swing(1, [rested(SC1.c1), rested(SC1.c2)]);
    choose(g, [at(g, 'p2', 'characters', SC1.c1)]);
    expect(trash(g, 'p2')).toEqual([SC1.c1]);
    const h = swing(1, [rested(SC1.c1)]);
    chooseNone(h);
    expect(chars(h, 'p2')).toEqual([SC1.c1]);
  });

  it('[On K.O.]: when Kanjuro is K.O.\u2019d in battle, exactly 1 card of my hand is trashed (my opponent picks it face-down)', () => {
    const h = [NF.p3000, NF.p4000, NF.p5000];
    const g = koKanjuro(h);
    // The opponent chooses without seeing the cards: the engine either asks p2 or picks for them at random.
    if (kind(g) === 'choose') {
      expect(g.decider).toBe('p2');
      choose(g, [at(g, 'p1', 'hand', NF.p4000)]);
    }
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toHaveLength(2);
    const lost = trash(g, 'p1').filter((c) => c !== KJ);
    expect(lost).toHaveLength(1);
    expect(h).toContain(lost[0]);
    expect([...hand(g, 'p1'), ...lost].sort()).toEqual([...h].sort());
    expect(trash(g, 'p1')).toContain(KJ);
  });

  it('[On K.O.] trashes only 1 card from a hand of 3, never more, and the turn goes on for my opponent', () => {
    const g = koKanjuro([NF.p3000, NF.p4000, NF.p5000]);
    if (kind(g) === 'choose') choose(g, [choices(g)[0]!]);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('main');
  });

  it('[On K.O.] with an empty hand nothing happens', () => {
    const g = koKanjuro([]);
    expect(trash(g, 'p1')).toEqual([KJ]);
    expect(kind(g)).toBe('main');
  });

  it('[On K.O.] with a single card in hand that card is trashed', () => {
    const g = koKanjuro([NF.p3000]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', NF.p3000)]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([KJ, NF.p3000].sort());
  });

  it('[On K.O.] does not fire if Kanjuro survives the battle (a 1000-power attacker)', () => {
    const g = pos(
      { characters: [rested(KJ)], hand: [NF.p3000] },
      { characters: ['OP07-006'] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', 'OP07-006'), at(g, 'p1', 'characters', KJ));
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([KJ]);
    expect(hand(g, 'p1')).toEqual([NF.p3000]);
  });
});
