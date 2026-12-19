/**
 * OP05-099 Amazon (Character, Yellow, cost 3, 0 power, Counter +1000, type Sky Island).
 *
 * Card text (cards/data):
 *   "[On Your Opponent's Attack] You may rest this Character: Your opponent may trash 1 card from the
 *    top of their Life cards. If they do not, give up to 1 of your opponent's Leader or Character
 *    cards -2000 power during this turn."
 *
 * Rules: activates in the Attack Step when the opponent attacks (CR 7-1-1-3), paying "rest this"
 * (needs it active). The opponent chooses: trash the top Life card, or let Amazon's controller give
 * -2000 to one of that opponent's Leader/Characters. "During this turn" lasts to the End Phase.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import { choose, chooseNone, kind, myTurn, side, theirTurn } from './kit.ts';
import { cards, no, optionIds, pickOpt, SC, yes } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const AMA = 'OP05-099';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, { characters: [AMA], deck: fill(SC.mohji, 5), ...p1 }),
    side(SC.luffy, SC.sunny, { characters: [SC.sai], ...p2 }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}

describe("OP05-099 Amazon: [On Your Opponent's Attack] rest it: the opponent trashes a Life card or a card of theirs gets -2000", () => {
  it('the effect is offered to the defender when the opponent attacks', () => {
    const g = game();
    expect(decision(g)).toMatchObject({ kind: 'optional', player: 'p1' });
  });

  it('paying the cost rests Amazon', () => {
    const g = game();
    yes(g);
    expect(g.card(g.find('p1', 'characters', AMA)).rested).toBe(true);
  });

  it('the opponent decides: they are offered both choices (trash Life, or take -2000)', () => {
    const g = game();
    yes(g);
    expect(decision(g)?.player).toBe('p2');
    expect(optionIds(g)).toHaveLength(2);
  });

  it('opponent trashes the top Life card: Life 4 to 3, the card goes to the trash, no power change', () => {
    const g = game({}, { life: [SC.holly, ...fill(SC.sunny, 3)] });
    yes(g);
    pickOpt(g, '0');
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(cards(g, 'p2', 'trash')).toEqual([SC.holly]);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', SC.sai))).toBe(4000);
  });

  it("opponent declines to trash: Amazon's controller gives -2000 to their Leader (5000 to 3000)", () => {
    const g = game();
    yes(g);
    pickOpt(g, '1');
    expect(decider(g)).toBe('p1');
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.zone('p2', 'life')).toHaveLength(4);
  });

  it("the target can be a Character instead (Sai 4000 to 2000); Amazon's controller picks it", () => {
    const g = game();
    yes(g);
    pickOpt(g, '1');
    const sai = g.find('p2', 'characters', SC.sai);
    choose(g, [sai]);
    expect(g.power(sai)).toBe(2000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('"up to 1": the controller may give -2000 to nobody', () => {
    const g = game();
    yes(g);
    pickOpt(g, '1');
    chooseNone(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('with the attacking Leader at 3000 the attack on a 5000 Leader fails', () => {
    const g = game();
    yes(g);
    pickOpt(g, '1');
    choose(g, [g.leader('p2')]);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });

  it('"during this turn": the -2000 is still there after the battle, and gone on the next turn', () => {
    const g = game();
    yes(g);
    pickOpt(g, '1');
    choose(g, [g.leader('p2')]);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p2'))).toBe(3000);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('"You may": declining leaves Amazon active and nothing happens', () => {
    const g = game();
    no(g);
    expect(g.card(g.find('p1', 'characters', AMA)).rested).toBe(false);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.zone('p2', 'life')).toHaveLength(4);
  });

  it('a rested Amazon cannot pay the cost: no prompt when the opponent attacks', () => {
    const g = game({ characters: [{ card: AMA, rested: true }] });
    expect(kind(g)).not.toBe('optional');
  });

  it('opponent with 0 Life cards cannot trash one, so the -2000 applies', () => {
    const g = game({}, { life: [] });
    yes(g);
    if (kind(g) === 'choose' && decision(g)?.player === 'p2') pickOpt(g, '1');
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it("it does not trigger on the controller's own attacks", () => {
    const g = myTurn(
      side(SC.crocodile, SC.mohji, { characters: [AMA], deck: fill(SC.mohji, 5) }),
      side(SC.luffy, SC.sunny),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(decision(g)?.player).toBe('p2');
    expect(kind(g)).not.toBe('optional');
  });
});

function decider(g: ReturnType<typeof game>) {
  return decision(g)?.player;
}
