/**
 * OP07-099 Usopp (Character, Yellow, cost 1, 2000, Counter +2000, Straw Hat Crew / Egghead).
 *
 * Card text (cards/data): no effect text. [Trigger] "Up to 1 of your {Egghead} type Leader or
 * Character cards gains +2000 power until the end of your next turn."
 *
 * Rulings: rulings.md (ST10-016): "until the end of your next turn" lasts until it has become your
 * turn again and that turn has ended.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, fill, passBlock } from '../helpers.ts';
import {
  canFinish,
  chooseIfAsked,
  choiceCards,
  choices,
  choose,
  myTurn,
  settleYes,
  sortedIds,
  theirTurn,
} from './kit.ts';
import { CARD, LEAD, RED, side, VAN } from './helpers-op07-ind-g5.ts';

const YEL = CARD.usopp;

/** p2's Leader hits p1's Leader; the top Life card of p1 is Usopp; p1 reaches the trigger decision. */
function triggerGame(leader: string, chars: string[]) {
  const g = theirTurn(
    side(leader, YEL, { life: [CARD.usopp, ...fill(YEL, 3)], characters: chars }),
    side(LEAD.luffy, RED),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
  return g;
}

describe('OP07-099 Usopp: [Trigger] +2000 to an {Egghead} Leader or Character', () => {
  it('happy path: an Egghead Character gets +2000 and Usopp goes to the trash', () => {
    const g = triggerGame(LEAD.crocodile, [CARD.vega]);
    const vega = g.find('p1', 'characters', CARD.vega);
    act(g, { type: 'trigger', activate: true });
    chooseIfAsked(g, [vega]);
    settleYes(g, 'p1');
    expect(g.power(vega)).toBe(8000);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([CARD.usopp]);
  });

  it('an Egghead Leader is a legal target and gets +2000', () => {
    const g = triggerGame(CARD.vegapunk, [VAN.marco]);
    act(g, { type: 'trigger', activate: true });
    chooseIfAsked(g, [g.leader('p1')]);
    settleYes(g, 'p1');
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(5000);
  });

  it('only {Egghead} cards are candidates: a non-Egghead Character and a non-Egghead Leader are not offered', () => {
    const g = triggerGame(LEAD.crocodile, [CARD.vega, VAN.marco]);
    act(g, { type: 'trigger', activate: true });
    if (decision(g)?.kind === 'choose') {
      expect(choices(g)).toEqual([g.find('p1', 'characters', CARD.vega)]);
      expect(choiceCards(g)).not.toContain(VAN.marco);
    } else {
      // auto-resolved on the single candidate
      expect(g.power(g.find('p1', 'characters', CARD.vega))).toBe(8000);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', VAN.marco))).toBe(5000);
  });

  it('"up to 1": with an Egghead Leader and an Egghead Character only one gets the +2000', () => {
    const g = triggerGame(CARD.vegapunk, [CARD.vega]);
    const vega = g.find('p1', 'characters', CARD.vega);
    act(g, { type: 'trigger', activate: true });
    choose(g, [vega]);
    settleYes(g, 'p1');
    expect(g.power(vega)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to": choosing nobody is allowed and nothing is boosted', () => {
    const g = triggerGame(LEAD.crocodile, [CARD.vega]);
    act(g, { type: 'trigger', activate: true });
    if (decision(g)?.kind === 'choose' && canFinish(g)) act(g, { type: 'done' });
    settleYes(g, 'p1');
    expect(g.power(g.find('p1', 'characters', CARD.vega))).toBe(6000);
  });

  it('declining the [Trigger]: no boost, and Usopp is added to the hand', () => {
    const g = triggerGame(LEAD.crocodile, [CARD.vega]);
    act(g, { type: 'trigger', activate: false });
    expect(g.power(g.find('p1', 'characters', CARD.vega))).toBe(6000);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([CARD.usopp]);
  });

  it('duration: +2000 lasts through p1’s next turn and ends with it', () => {
    const g = triggerGame(LEAD.crocodile, [CARD.vega]);
    const vega = g.find('p1', 'characters', CARD.vega);
    act(g, { type: 'trigger', activate: true });
    chooseIfAsked(g, [vega]);
    settleYes(g, 'p1');
    expect(g.power(vega)).toBe(8000);
    endTurn(g); // p2's turn ends
    expect(decision(g)?.player).toBe('p1');
    expect(g.power(vega)).toBe(8000);
    endTurn(g); // p1's turn ends
    expect(g.power(vega)).toBe(6000);
  });

  it('no effect text: played from hand (cost 1) nothing happens to the other Characters', () => {
    const g = myTurn(
      side(LEAD.crocodile, YEL, {
        hand: [CARD.usopp],
        characters: [CARD.vega],
        costArea: { active: 3, rested: 0 },
      }),
      side(LEAD.luffy, RED),
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', CARD.usopp) });
    settleYes(g, 'p1');
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(g.power(g.find('p1', 'characters', CARD.vega))).toBe(6000);
  });

  it('used as a Counter from hand it gives its printed +2000 and its [Trigger] text does not fire', () => {
    const g = theirTurn(
      side(LEAD.crocodile, YEL, { hand: [CARD.usopp], characters: [CARD.vega] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'counter', card: g.find('p1', 'hand', CARD.usopp), target: g.leader('p1') });
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', CARD.vega))).toBe(6000);
  });
});
