/** OP02-018 Marco. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, expectDecision, hand, pick, times, trash, V } from './helpers.ts';
import { boost, mk } from './helpers-op15g1.ts';
import { ids, koByEffect } from './helpers-op14g4.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-018';
const WB = 'OP02-003'; // Atmos, {Whitebeard Pirates}, vanilla
const start = (life = 2, h: string[] = [WB, V.c1]) =>
  mk({ characters: [ID], hand: h, life: times(life, BLUE) });

describe('OP02-018 Marco', () => {
  it('[On K.O.]: trash a "Whitebeard Pirates" card from hand; with 2 or less Life he is played from the trash rested', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', WB)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([WB]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('reading (R7): with 3 or more Life the cost may be paid for nothing and he stays in the trash', () => {
    const g = start(3);
    koByEffect(g, 'p1', ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WB)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([WB, ID]);
  });

  it('the cost card must have a type including "Whitebeard Pirates"', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', WB))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
  });

  it('"you may": declining leaves him in the trash and the hand untouched', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    decline(g);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([WB, V.c1]);
  });

  it('without a Whitebeard Pirates card in hand the cost cannot be paid', () => {
    const g = start(2, [V.c1]);
    koByEffect(g, 'p1', ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-OP02 Q12: the returned card is a new card (an earlier -2000 power is gone)', () => {
    const g = start();
    boost(g, g.find('p1', 'characters', ID), -2000, 3);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
    koByEffect(g, 'p1', ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', WB)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(5000);
  });
});
