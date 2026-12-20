/**
 * ST08-014 Gum-Gum Bell (Black Event, cost 2, {Straw Hat Crew}).
 * "[Main] You may add 1 card from the top of your Life cards to your hand: Give up to 1 of your opponent's
 *  Characters -7 cost during this turn.
 *  [Trigger] Add up to 1 black Character card with a cost of 2 or less from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  attack,
  choose,
  chooseNone,
  decline,
  endTurn,
  hand,
  kind,
  LIFE,
  offered,
  passBlock,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-014';
const BLACK2 = 'ST06-009'; // Fullbody: Black, cost 2
const BLACK1 = 'ST08-008'; // Higuma: Black, cost 1
const BLACK4 = 'ST08-004'; // Koby: Black, cost 4
const BLACK_EVENT = 'ST08-015';
const lifeIds = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

function play(p2chars: string[] = [VN.c8]) {
  const g = pos({ hand: [U], life: [...LIFE] }, { characters: p2chars });
  playFromHand(g, U);
  return g;
}

describe('ST08-014 Gum-Gum Bell', () => {
  it('[Main]: the top Life card goes to hand, then an opponent Character gets -7 cost', () => {
    const g = play();
    if (kind(g) === 'optional') accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.c8)]);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(g.card(at(g, 'p2', 'characters', VN.c8)).cost).toBe(1);
  });

  it('the Life card taken is the TOP one (not bottom)', () => {
    const g = play();
    if (kind(g) === 'optional') accept(g);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(lifeIds(g)).not.toContain(LIFE[0]);
  });

  it('"you may": declining the Life cost leaves Life and cost unchanged', () => {
    const g = play();
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(g.life('p1')).toBe(3);
    expect(g.card(at(g, 'p2', 'characters', VN.c8)).cost).toBe(8);
    expect(atMain(g)).toBe(true);
  });

  it('offers only opponent Characters', () => {
    const g = pos(
      { hand: [U], life: [...LIFE], characters: [VN.c1] },
      { characters: [VN.c8, VN.c5] },
    );
    playFromHand(g, U);
    if (kind(g) === 'optional') accept(g);
    expect(offered(g)).toEqual([VN.c5, VN.c8].sort());
  });

  it('"up to 1": may choose nobody (the Life card is already in hand)', () => {
    const g = play();
    if (kind(g) === 'optional') accept(g);
    chooseNone(g);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(g.card(at(g, 'p2', 'characters', VN.c8)).cost).toBe(8);
  });

  it('only 1 Character is reduced', () => {
    const g = play([VN.c8, VN.c7]);
    if (kind(g) === 'optional') accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.c8)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c7)).cost).toBe(7);
  });

  it('a cost below 0 shows as 0 (cost 5 -7)', () => {
    const g = play([VN.c5]);
    if (kind(g) === 'optional') accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(0);
  });

  it('the -7 cost lasts only this turn', () => {
    const g = play();
    if (kind(g) === 'optional') accept(g);
    choose(g, [at(g, 'p2', 'characters', VN.c8)]);
    endTurn(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c8)).cost).toBe(8);
  });

  it('with 0 Life the Life cost cannot be paid, so no Character is reduced', () => {
    const g = pos({ hand: [U], life: [] }, { characters: [VN.c8] });
    playFromHand(g, U);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.card(at(g, 'p2', 'characters', VN.c8)).cost).toBe(8);
  });

  it('[Trigger]: offers only black Characters with cost 2 or less from the trash', () => {
    const g = pos(
      { life: [U, ...LIFE], trash: [BLACK2, BLACK1, BLACK4, VN.c1, BLACK_EVENT, VN.mohji] },
      { characters: [VN.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offered(g)).toEqual([BLACK1, BLACK2].sort());
    choose(g, [at(g, 'p1', 'trash', BLACK2)]);
    expect(hand(g)).toEqual([BLACK2]);
    expect(trash(g, 'p1')).not.toContain(BLACK2);
  });

  it('[Trigger] "up to 1": may take nothing; the Event ends up in the trash, not the hand', () => {
    const g = pos({ life: [U, ...LIFE], trash: [BLACK2] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g, 'p1')).toContain(U);
  });
});
