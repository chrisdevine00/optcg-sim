/** OP03-037 Tooth Attack. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, EB, EB_LEADER, gone, mk, opp, TRIG_CHAR } from './helpers-op03g2.ts';

const ID = 'OP03-037';
const TRIG5 = 'OP07-102'; // [Jinbe], cost 5, has a [Trigger]
const rested = (card: string) => ({ card, rested: true });

describe('OP03-037 Tooth Attack', () => {
  it('[Main] rest 1 of your {East Blue} Characters: K.O. up to 1 rested opponent Character with a cost of 3 or less', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID], characters: [EB.c1] },
      { characters: [rested(V.c3), rested(V.c4), V.c1] },
    );
    play(g, ID);
    accept(g); // the only active {East Blue} Character is the cost
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c4))).toBe(false); // cost 4
    expect(canPick(g, opp(g, V.c1))).toBe(false); // active
    pick(g, [opp(g, V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('with several active {East Blue} Characters the player chooses which one is rested', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID], characters: [EB.c1, EB.c5] },
      { characters: [rested(V.c3)] },
    );
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', EB.c5)]);
    expect(g.card(g.find('p1', 'characters', EB.c5)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(false);
    pick(g, [opp(g, V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
  });

  it('the cost may be declined, and cannot be paid without an active {East Blue} Character', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID], characters: [EB.c1] },
      { characters: [rested(V.c3)] },
    );
    play(g, ID);
    decline(g);
    expect(gone(g, V.c3)).toBe(false);
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(false);
    const h = mk(
      { leader: EB_LEADER, hand: [ID], characters: [V.c3] },
      { characters: [rested(V.c3)] },
    );
    play(h, ID);
    expect(dec(h)?.kind).toBe('optional');
    expect(h.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
  });

  it('"up to 1": may K.O. nobody after the cost (the Character stays rested)', () => {
    const g = mk(
      { leader: EB_LEADER, hand: [ID], characters: [EB.c1] },
      { characters: [rested(V.c3)] },
    );
    play(g, ID);
    accept(g);
    none(g);
    expect(gone(g, V.c3)).toBe(false);
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(true);
  });

  it('[Trigger]: plays up to 1 Character with a cost of 4 or less and a [Trigger] from your hand', () => {
    const g = damageGame(ID, { leader: 'ST01-001', hand: [V.c3, TRIG5, TRIG_CHAR] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // no [Trigger]
    expect(canPick(g, g.find('p1', 'hand', TRIG5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'hand', TRIG_CHAR))).toBe(true);
    pick(g, [g.find('p1', 'hand', TRIG_CHAR)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([TRIG_CHAR]);
  });

  it('[Trigger]: "up to 1" may play nothing, and with no qualifying card the pick is empty', () => {
    const g = damageGame(ID, { leader: 'ST01-001', hand: [TRIG_CHAR] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    const h = damageGame(ID, { leader: 'ST01-001', hand: [V.c3] });
    h.act({ type: 'trigger', activate: true });
    while (dec(h)?.kind === 'choose') h.act({ type: 'done' });
    expect(h.zone('p1', 'characters')).toHaveLength(0);
  });
});
