/**
 * OP07-003 Outlook III (Character, Red, cost 2, 0 power, Counter +1000, type Goa Kingdom).
 *
 * Card text (cards/data):
 *   "[Activate:Main] You may trash this Character: Give up to 2 of your opponent's Characters
 *    −2000 power during this turn."
 *
 * Rules relied on: "You may" + cost (CR 8-3); "up to 2" may be 0, 1 or 2 (CR 8-4-4-1); "during this
 * turn" ends at the End Phase (RL-09); a Character placed on the field may use [Activate: Main] at once.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn, isLegal, noDefence } from '../helpers.ts';
import {
  abilities,
  accept,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  game,
  kind,
  offered,
  SC,
  sortedIds,
  activate,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-003';

function setup() {
  return game(
    { characters: [ME] },
    { characters: [SC.c3p5, SC.c2p4, { card: SC.c1p3, rested: true }] },
  );
}

describe('OP07-003 Outlook III: [Activate:Main] trash this: up to 2 opposing Characters −2000', () => {
  it('happy path: both chosen Characters get −2000 and Outlook III is trashed', () => {
    const g = setup();
    const marco = g.find('p2', 'characters', SC.c3p5);
    const sai = g.find('p2', 'characters', SC.c2p4);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [marco, sai]);
    expect(g.power(marco)).toBe(3000);
    expect(g.power(sai)).toBe(2000);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(kind(g)).toBe('main');
  });

  it('"up to 2": one target is enough, the other Characters are untouched', () => {
    const g = setup();
    const marco = g.find('p2', 'characters', SC.c3p5);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.c2p4))).toBe(4000);
    expect(g.power(g.find('p2', 'characters', SC.c1p3))).toBe(3000);
  });

  it('"up to 2": choosing none still pays the cost (Outlook III is trashed), no power changes', () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ME));
    chooseNone(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(g.power(g.find('p2', 'characters', SC.c3p5))).toBe(5000);
  });

  it('a third target cannot be added: at most 2 picks', () => {
    const g = setup();
    activate(g, g.find('p1', 'characters', ME));
    const [a, b, c] = ['p2', 'p2', 'p2'].map((_, i) =>
      g.find('p2', 'characters', [SC.c3p5, SC.c2p4, SC.c1p3][i]!),
    );
    act(g, { type: 'pick', choice: a! });
    act(g, { type: 'pick', choice: b! });
    // After two picks the choice is over or the third is not offered.
    const third = g.legal().some((x) => x.type === 'pick' && x.choice === c);
    expect(third).toBe(false);
  });

  it('only the opponent’s Characters are offered (not their Leader, not mine)', () => {
    const g = game({ characters: [ME, SC.c1p3] }, { characters: [SC.c3p5, SC.c2p4] });
    activate(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g)).toEqual([SC.c3p5, SC.c2p4].sort());
  });

  it('the trash is a cost: Outlook III is already in the trash while the targets are being chosen', () => {
    const g = setup();
    const me = g.find('p1', 'characters', ME);
    const [ability] = abilities(g, me);
    act(g, { type: 'activate', card: me, ability: ability! });
    if (offered(g, 'p1')) accept(g);
    expect(kind(g)).toBe('choose');
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('a rested opposing Character can be chosen too (rested Sai −2000 lets a 3000 attacker K.O. it)', () => {
    const g = game(
      { characters: [ME, SC.c1p3] },
      { characters: [{ card: SC.c2p4, rested: true }] },
    );
    const sai = g.find('p2', 'characters', SC.c2p4);
    const komachiyo = g.find('p1', 'characters', SC.c1p3);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [sai]);
    expect(g.power(sai)).toBe(2000);
    attack(g, komachiyo, sai);
    noDefence(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('"during this turn": the −2000 is gone on the next turn', () => {
    const g = setup();
    const marco = g.find('p2', 'characters', SC.c3p5);
    activate(g, g.find('p1', 'characters', ME));
    choose(g, [marco]);
    expect(g.power(marco)).toBe(3000);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });

  it('is an [Activate: Main]: not offered while the Character is in hand', () => {
    const g = game({ hand: [ME] });
    const inHand = g.find('p1', 'hand', ME);
    expect(canActivate(g, inHand)).toBe(false);
    expect(isLegal(g, { type: 'activate', card: inHand, ability: 'x' })).toBe(false);
  });

  it('with no opposing Characters the cost can still be paid and nothing happens', () => {
    const g = game({ characters: [ME] });
    activate(g, g.find('p1', 'characters', ME));
    if (kind(g) === 'choose') chooseNone(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
    expect(kind(g)).toBe('main');
  });
});
