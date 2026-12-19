/**
 * OP02-027 Inuarashi (Green Character, cost 3, 4000, Counter +1000, {Land of Wano}/{Minks}/
 * {The Akazaya Nine}).
 * "If all of your DON!! cards are rested, this Character cannot be removed from the field by your
 * opponent's effects."
 * Q&A: DON!! given to Characters or the Leader keep the condition from being fulfilled (Q26);
 * "cannot be removed from the field" also stops being moved to hand, deck or trash (rulings RL-15).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  choices,
  finishBattle,
  inZone,
  kind,
  MK,
  N,
  passBlock,
  playFromHand,
  pos,
  rested,
} from './helpers-op02-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const I = MK.inuarashi3;
const KO = 'OP02-046'; // Diable Jambe Venaison Shoot: [Main] K.O. up to 1 rested Character with cost 4 or less
const BOTTOM = 'OP11-061'; // Gum-Gum Jet Culverin: [Main] place up to 1 Character with base cost 4 or less at the bottom
const REST = 'OP02-047'; // Paradise Totsuka: [Main] rest up to 1 Character with cost 4 or less
const allRested = { active: 0, rested: 10 };

/** p2's turn: p2 plays `ev`; p1 has Inuarashi (rested unless said) and the given DON!! situation. */
function theirEffect(ev: string, p1: object = {}, inuRested = true) {
  return pos(
    { characters: [inuRested ? rested(I) : I], costArea: allRested, ...p1 },
    { hand: [ev] },
    'p2',
  );
}

/** p2 plays `ev`; if it asks for a target, the Inuarashi is picked when offered. */
function resolve(g: TestGame, ev: string) {
  playFromHand(g, ev);
  if (kind(g) === 'choose') {
    const t = at(g, 'p1', 'characters', I);
    if (choices(g).includes(t)) choose(g, [t]);
    else if (g.legal().some((a) => a.type === 'done')) g.act({ type: 'done', player: 'p2' });
  }
}

describe('OP02-027 Inuarashi', () => {
  it('all DON!! rested: an opponent K.O. effect does not remove it', () => {
    const g = theirEffect(KO);
    resolve(g, KO);
    expect(inZone(g, 'p1', 'characters', I)).toBe(true);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('control: with 1 active DON!! the same K.O. effect removes it', () => {
    const g = theirEffect(KO, { costArea: { active: 1, rested: 9 } });
    resolve(g, KO);
    expect(inZone(g, 'p1', 'characters', I)).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([I]);
    expect(g.eventsOfType('KO')).toHaveLength(1);
  });

  it('all DON!! rested: it cannot be placed at the bottom of the deck or returned by an opponent effect', () => {
    const g = theirEffect(BOTTOM, {}, false);
    resolve(g, BOTTOM);
    expect(inZone(g, 'p1', 'characters', I)).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('control: with 1 active DON!! the bottom-of-deck effect does move it', () => {
    const g = theirEffect(BOTTOM, { costArea: { active: 1, rested: 9 } }, false);
    resolve(g, BOTTOM);
    expect(inZone(g, 'p1', 'characters', I)).toBe(false);
    expect(g.zone('p1', 'deck')).toHaveLength(11);
  });

  it('Q26: a DON!! given to your Leader means not all DON!! are rested: it can be K.O.ed', () => {
    const g = theirEffect(KO, {
      leader: { card: 'ST01-001', don: 1 },
      costArea: { active: 0, rested: 9 },
    });
    resolve(g, KO);
    expect(inZone(g, 'p1', 'characters', I)).toBe(false);
  });

  it('Q26: a DON!! given to a Character also keeps the condition unfulfilled', () => {
    const g = theirEffect(KO, {
      characters: [rested(I), { card: N.c2, don: 1 }],
      costArea: { active: 0, rested: 9 },
    });
    resolve(g, KO);
    expect(inZone(g, 'p1', 'characters', I)).toBe(false);
  });

  it('it is only protected from effects: losing a battle still K.O.s it', () => {
    const g = pos({ characters: [rested(I)], costArea: allRested }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), at(g, 'p1', 'characters', I));
    passBlock(g);
    finishBattle(g);
    expect(inZone(g, 'p1', 'characters', I)).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([I]);
  });

  it('it is protected from removal only: an opponent effect can still rest it', () => {
    const g = theirEffect(REST, {}, false);
    resolve(g, REST);
    expect(inZone(g, 'p1', 'characters', I)).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', I)).rested).toBe(true);
  });

  it('a prevented removal leaves no K.O. event', () => {
    const g = theirEffect(KO);
    resolve(g, KO);
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });

  it('the protection is on the Character, not the player: another Character of the same player can still be removed', () => {
    const g = theirEffect(KO, { characters: [rested(I), rested(N.c4)] });
    playFromHand(g, KO);
    choose(g, [at(g, 'p1', 'characters', N.c4)]);
    expect(inZone(g, 'p1', 'characters', N.c4)).toBe(false);
    expect(inZone(g, 'p1', 'characters', I)).toBe(true);
  });
});
