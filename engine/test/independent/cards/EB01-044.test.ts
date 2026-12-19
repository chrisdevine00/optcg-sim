/**
 * EB01-044 Funkfreed (Character, Black, cost 1, 1000, Counter +1000, {Slash}, {CP9}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your [Spandam] Characters gains +3000
 *  power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  canActivate,
  choose,
  chooseNone,
  game,
  kind,
  LD,
  offeredCards,
  VN,
} from './helpers-eb01-ind-g2.ts';

const F = 'EB01-044';
const SPANDAM = VN.spandam; // OP03-086 Spandam: Black, cost 1, 2000, {CP9}

function funk(p1: Record<string, unknown> = {}, p2: Record<string, unknown> = {}) {
  return game(LD.cp9, { characters: [F, SPANDAM], ...p1 }, p2);
}

describe('EB01-044 Funkfreed', () => {
  it('rests itself and gives your [Spandam] Character +3000 power (2000 → 5000)', () => {
    const g = funk();
    activate(g, g.find('p1', 'characters', F));
    expect(g.card(g.find('p1', 'characters', F)).rested).toBe(true);
    choose(g, [g.find('p1', 'characters', SPANDAM)]);
    expect(g.power(g.find('p1', 'characters', SPANDAM))).toBe(5000);
  });

  it('only [Spandam] Characters are offered: other CP9 Characters (Nero) and Funkfreed herself are not', () => {
    const g = funk({ characters: [F, SPANDAM, VN.cp3] });
    activate(g, g.find('p1', 'characters', F));
    expect(offeredCards(g)).toEqual([SPANDAM]);
  });

  it('a [Spandam] Leader is not a Character: the Leader is not offered', () => {
    const g = game(LD.cp9, { characters: [F, SPANDAM] });
    activate(g, g.find('p1', 'characters', F));
    expect(offeredCards(g)).toEqual([SPANDAM]);
    expect(offeredCards(g)).toHaveLength(1);
  });

  it("only your own [Spandam]: an opponent's [Spandam] is not offered", () => {
    const g = funk({}, { characters: [SPANDAM] });
    activate(g, g.find('p1', 'characters', F));
    expect(offeredCards(g)).toEqual([SPANDAM]);
    const theirs = g.find('p2', 'characters', SPANDAM);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === theirs)).toBe(false);
  });

  it('"up to 1": may choose nothing; Funkfreed is still rested (cost paid)', () => {
    const g = funk();
    activate(g, g.find('p1', 'characters', F));
    chooseNone(g);
    expect(g.power(g.find('p1', 'characters', SPANDAM))).toBe(2000);
    expect(g.card(g.find('p1', 'characters', F)).rested).toBe(true);
  });

  it('cannot be activated while Funkfreed is already rested (the rest cost cannot be paid)', () => {
    const g = funk({ characters: [{ card: F, rested: true }, SPANDAM] });
    expect(canActivate(g, g.find('p1', 'characters', F))).toBe(false);
  });

  it('the +3000 lasts only this turn', () => {
    const g = funk();
    activate(g, g.find('p1', 'characters', F));
    choose(g, [g.find('p1', 'characters', SPANDAM)]);
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', SPANDAM))).toBe(2000);
  });

  it('gives only +3000 to one Character even with two [Spandam] Characters', () => {
    const g = funk({ characters: [F, SPANDAM, SPANDAM] });
    activate(g, g.find('p1', 'characters', F));
    choose(g, [g.find('p1', 'characters', SPANDAM, 0)]);
    const powers = [0, 1].map((n) => g.power(g.find('p1', 'characters', SPANDAM, n)));
    expect(powers.sort()).toEqual([2000, 5000]);
    expect(kind(g)).toBe('main');
  });

  it('Funkfreed is not a [Spandam] himself: with no [Spandam] Character the pick is empty (nothing to gain)', () => {
    const g = funk({ characters: [F] });
    if (canActivate(g, g.find('p1', 'characters', F))) {
      activate(g, g.find('p1', 'characters', F));
      if (kind(g) === 'choose') expect(offeredCards(g)).toEqual([]);
    }
    expect(g.power(g.find('p1', 'characters', F))).toBe(1000);
  });
});
