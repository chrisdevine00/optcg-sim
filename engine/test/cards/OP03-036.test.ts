/** OP03-036 Out-of-the-Bag. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, damageGame, EB, EB_LEADER, gone, mk, opp } from './helpers-op03g2.ts';

const ID = 'OP03-036';
const KURO = 'OP04-023'; // a vanilla {East Blue} [Kuro] Character, cost 6
const rested = (card: string) => ({ card, rested: true });

describe('OP03-036 Out-of-the-Bag', () => {
  it('[Main] rest 1 of your {East Blue} Characters: set up to 1 of your [Kuro] cards as active (a Character [Kuro])', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID], characters: [EB.c1, rested(KURO)] });
    play(g, ID);
    accept(g); // the only active {East Blue} Character is the cost
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'characters', EB.c1))).toBe(false); // not named [Kuro]
    pick(g, [g.find('p1', 'characters', KURO)]);
    expect(g.card(g.find('p1', 'characters', KURO)).rested).toBe(false);
  });

  it('QA-OP03 Q15: "your [Kuro] cards" includes your Leader [Kuro]', () => {
    const g = mk({ leader: { card: EB_LEADER, rested: true }, hand: [ID], characters: [EB.c1] });
    play(g, ID);
    accept(g); // the only active {East Blue} Character is the cost
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('the cost may rest the [Kuro] Character itself, which is then set active again', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID], characters: [KURO] });
    play(g, ID);
    accept(g); // the only active {East Blue} Character is the cost
    expect(g.card(g.find('p1', 'characters', KURO)).rested).toBe(true);
    pick(g, [g.find('p1', 'characters', KURO)]);
    expect(g.card(g.find('p1', 'characters', KURO)).rested).toBe(false);
  });

  it('the cost needs an active {East Blue} Character (another type, or a rested one, is no cost)', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID], characters: [V.c3, rested(EB.c1)] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('optional');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(dec(g)?.kind).toBe('main');
  });

  it('the cost may be declined: nothing is rested or set active', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID], characters: [EB.c1, rested(KURO)] });
    play(g, ID);
    decline(g);
    expect(g.card(g.find('p1', 'characters', EB.c1)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', KURO)).rested).toBe(true);
  });

  it('[Trigger]: K.O. up to 1 rested opponent Character with a cost of 3 or less', () => {
    const g = damageGame(
      ID,
      { leader: EB_LEADER },
      { characters: [rested(V.c3), rested(V.c4), V.c1] },
    );
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, opp(g, V.c4))).toBe(false);
    expect(canPick(g, opp(g, V.c1))).toBe(false);
    pick(g, [opp(g, V.c3)]);
    expect(gone(g, V.c3)).toBe(true);
  });
});
