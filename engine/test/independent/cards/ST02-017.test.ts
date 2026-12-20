/**
 * ST02-017 Straw Sword (Event, Green, cost 2, {Hawkins Pirates}/{Supernovas}).
 * "[Main] Rest up to 1 of your opponent's Characters. [Trigger] Play up to 1 {Supernovas} type card
 * with a cost of 2 or less from your hand."
 * Official Q&A (ledger Q37-Q39): a Character that is already rested may be chosen and nothing happens.
 * Scenery: ST02-004 Capone"Gang"Bege (cost 1, {Firetank Pirates}/{Supernovas}, [Blocker]).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  choose,
  chooseNone,
  chars,
  choices,
  kind,
  offered,
  passBlock,
  playFromHand,
  pos,
  restedDon,
  SC,
  settleChooses,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST02-017';
const BEGE = 'ST02-004';

describe('ST02-017 Straw Sword', () => {
  it('[Main] offers only the opponent’s Characters', () => {
    const g = pos({ hand: [U], characters: [VN.c1] }, { characters: [VN.c3, VN.c5] });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c5].sort());
  });

  it('rests the chosen opponent Character; the others stay active', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3, VN.c5] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(false);
  });

  it('works on any cost: a cost 6 Character can be rested', () => {
    const g = pos({ hand: [U] }, { characters: [SC.warlord6] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', SC.warlord6)]);
    expect(g.card(at(g, 'p2', 'characters', SC.warlord6)).rested).toBe(true);
  });

  it('"up to 1": may choose nothing, nothing is rested', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('(Q&A) an already rested Character can be chosen; nothing happens to it', () => {
    const g = pos({ hand: [U] }, { characters: [{ card: VN.c3, rested: true }] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c3]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('the cost 2 is paid and the Event goes to my trash', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    playFromHand(g, U);
    settleChooses(g);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([U]);
  });

  it('[Trigger]: plays a {Supernovas} card with cost 2 or less from hand (Bege, cost 1)', () => {
    const g = pos({ hand: [BEGE], life: [U, VN.c1, VN.c1] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([BEGE]);
    choose(g, [g.find('p1', 'hand', BEGE)]);
    expect(chars(g, 'p1')).toEqual([BEGE]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('[Trigger] does not offer Supernovas cards that cost 3 or more, nor non-Supernovas cards of cost 2', () => {
    const g = pos(
      { hand: ['ST02-005', SC.navy2, SC.nova4], life: [U, VN.c1, VN.c1] },
      { characters: [VN.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(choices(g)).toEqual([]);
    settleChooses(g);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = pos({ hand: [BEGE], life: [U, VN.c1, VN.c1] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([BEGE]);
  });
});
