/** OP07-112 Lucy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, none, option, pick, V } from './helpers.ts';
import { attackLeader, canPick, finishBattle, mk, plant, times } from './helpers-op07g4.ts';

const ID = 'OP07-112';
const deck = [V.c6, V.c5, V.c4];

const start = (p1: object = {}, p2: object = {}) => {
  const g = mk(
    { characters: [ID], life: times(3, V.c1), deck, ...p1 },
    { characters: [V.c3, V.c5], ...p2 },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
const isRested = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p2', 'characters', card)).rested;

describe('OP07-112 Lucy', () => {
  it("[When Attacking] [Once Per Turn]: add 1 Life card to your hand: rest up to 1 of the opponent's Characters with cost 4 or less", () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(isRested(g, V.c3)).toBe(true);
    expect(g.life('p1')).toBe(2); // 2 Life cards left: nothing is added
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('then with 1 or less Life cards (after the cost) adds up to 1 card from the top of your deck to your Life', () => {
    const g = start({ life: times(2, V.c1) });
    accept(g);
    option(g, 'top');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expectDecision(g, 'optional', 'p1'); // "add up to 1": taken or left
    accept(g);
    expect(g.life('p1')).toBe(2); // 1 left + the card from the deck
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c6);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('the add does not depend on the rest (R12): with nothing rested it is still made', () => {
    const g = start({ life: times(2, V.c1) });
    accept(g);
    option(g, 'bottom');
    none(g); // the rest: up to 1
    accept(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c6);
    expect(isRested(g, V.c3)).toBe(false);
  });

  it('with 1 Life card the cost leaves 0 and the add is made', () => {
    const g = start({ life: [V.c2] });
    accept(g);
    none(g);
    accept(g);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('may be declined: no Life card is taken and nothing is rested or added', () => {
    const g = start({ life: times(2, V.c1) });
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(isRested(g, V.c3)).toBe(false);
    expect(dec(g)?.kind).toBe('block');
  });

  it('"up to 1": the card from the deck may be left', () => {
    const g = start({ life: times(2, V.c1) });
    accept(g);
    option(g, 'top');
    none(g);
    decline(g);
    expect(g.life('p1')).toBe(1);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('with no Life cards the cost cannot be paid: the effect does not happen', () => {
    const g = start({ life: [] });
    expect(dec(g)?.kind).toBe('block');
    expect(g.life('p1')).toBe(0);
  });

  it('[Once Per Turn]: a second attack in the same turn does not offer it again', () => {
    const g = start({ life: times(3, V.c1) });
    accept(g);
    option(g, 'top');
    none(g);
    finishBattle(g);
    plant(g, 'p1', { setActive: { from: 'characters', owner: 'you', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', ID)]);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });
});
