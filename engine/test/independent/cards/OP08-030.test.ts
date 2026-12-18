/**
 * OP08-030 Pedro (Character, Green, cost 4, 5000, Counter +1000, {Minks}, Slash, [Blocker]).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 * target of the attack.) [On K.O.] Choose one: - Rest up to 1 of your opponent's DON!! cards.
 * - K.O. up to 1 of your opponent's rested Characters with a cost of 6 or less."
 *
 * Rules: [On K.O.] fires when this Character is K.O.'d (CR 10-2-?; a battle K.O. counts); "choose one"
 * picks a mode (CR 8-4-3); "up to 1" may pick none (CR 8-4-4-1); only rested opposing Characters are
 * eligible for the K.O. mode, cost limit 6 inclusive; only active DON!! can be rested.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  attack,
  blockers,
  choiceCards,
  choose,
  chooseNone,
  decision,
  donOf,
  drive,
  kind,
  passCounter,
  theirs,
  act,
  trash,
} from './helpers-op08-ind-g2.ts';

const PEDRO = 'OP08-030';

function game(p2Chars: (string | { card: string; rested?: boolean })[] = []) {
  return theirs(LD.kid, { characters: [PEDRO] }, { characters: p2Chars });
}

/** p2's Leader (5000) attacks p1's Leader; Pedro blocks and is K.O.'d (5000 vs 5000). Stops at Pedro's [On K.O.] decision. */
function pedroDies(g: ReturnType<typeof game>) {
  attack(g, g.leader('p2'), g.leader('p1'));
  act(g, { type: 'block', blocker: g.find('p1', 'characters', PEDRO) });
  act(g, { type: 'endCounter' });
}
const label = (g: ReturnType<typeof game>, text: string) =>
  decision(g)!.options!.find((o) => o.label.includes(text))!.id;

describe('OP08-030 Pedro: [Blocker]; [On K.O.] choose one: rest an opposing DON!! / K.O. an opposing rested Character cost <=6', () => {
  it('[Blocker]: Pedro can be chosen to block', () => {
    const g = game();
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', PEDRO)]);
  });

  it("when K.O.'d in battle the controller is offered the two modes", () => {
    const g = game();
    pedroDies(g);
    expect(kind(g)).toBe('choose');
    expect(decision(g)!.player).toBe('p1');
    expect(decision(g)!.options).toHaveLength(2);
    expect(trash(g)).toEqual([PEDRO]);
  });

  it("mode 1: one of the opponent's active DON!! is rested", () => {
    const g = game();
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'DON!!') }, player: 'p1' });
    drive(g, 'p1', { picks: [['DON']] });
    expect(donOf(g, 'p2')).toMatchObject({ active: 9, rested: 1 });
  });

  it('mode 1 "up to 1": choosing no DON!! rests nothing', () => {
    const g = game();
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'DON!!') }, player: 'p1' });
    drive(g, 'p1', { picks: [[]] });
    expect(donOf(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('mode 2: K.O. an opposing rested Character with cost 6 or less', () => {
    const g = game([
      { card: CH.thatch, rested: true },
      { card: CH.zoroG7, rested: true },
      CH.marco,
    ]);
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'K.O.') }, player: 'p1' });
    choose(g, [g.find('p2', 'characters', CH.thatch)]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([CH.zoroG7, CH.marco].sort());
    expect(trash(g, 'p2')).toEqual([CH.thatch]);
  });

  it('mode 2 candidates: rested only, cost <= 6 (the cost-7 rested and the active Character are not offered)', () => {
    const g = game([
      { card: CH.thatch, rested: true },
      { card: CH.sai, rested: true },
      { card: CH.zoroG7, rested: true },
      CH.marco,
    ]);
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'K.O.') }, player: 'p1' });
    expect(choiceCards(g)).toEqual([CH.thatch, CH.sai].sort());
  });

  it('mode 2 "up to 1": may K.O. nothing', () => {
    const g = game([{ card: CH.thatch, rested: true }]);
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'K.O.') }, player: 'p1' });
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('only one mode is applied: choosing the DON!! mode does not K.O. the rested Character', () => {
    const g = game([{ card: CH.sai, rested: true }]);
    pedroDies(g);
    g.act({ type: 'pick', choice: { option: label(g, 'DON!!') }, player: 'p1' });
    drive(g, 'p1', { picks: [['DON']] });
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('no [On K.O.] when Pedro blocks and survives (a 3000 attacker)', () => {
    const g = theirs(LD.kid, { characters: [PEDRO] }, { characters: [CH.sunny] });
    attack(g, g.find('p2', 'characters', CH.sunny), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', PEDRO) });
    passCounter(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([PEDRO]);
  });
});
