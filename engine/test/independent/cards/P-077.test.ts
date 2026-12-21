/**
 * P-077 Ulti (Purple Character, cost 6, 6000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Once Per Turn] When 2 or more DON!! cards on your field are returned to your DON!! deck, add up
 * to 1 DON!! card from your DON!! deck and rest it. Then, set up to 1 of your purple Stages as
 * active."
 * DON!! returns are made with P-086 Trafalgar Law (DON!! -3), OP18-075 (DON!! -2) and OP16-078
 * (DON!! -1).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  activate,
  at,
  choose,
  decision,
  donOnField,
  kind,
  payDon,
  pos,
  restedDon,
  SC2,
  VN,
} from './helpers-prest-ind-g1.ts';
import type { TestGame } from '../../fixtures/index.ts';

const U = 'P-077';
const LAW = 'P-086';
const restedStage = { card: SC2.purpleStage, rested: true };

function pay(g: TestGame, card: string) {
  if (decision(g)?.purpose === 'cost') choose(g, [at(g, 'p1', 'characters', card)]);
}

/** Law's [Activate: Main]: place VN.c3, play nothing (no Heart Pirates card in hand). */
function lawActivation(g: TestGame) {
  activate(g, g.leader('p1'));
  pay(g, VN.c3);
  // The play step ("up to 1" Heart Pirates Character): none in hand, so only "done" remains.
  if (kind(g) === 'choose' && decision(g)?.purpose === 'target') act(g, { type: 'done' });
}

/** Answer Ulti's "how many DON!! (up to 1)" prompt, then its Stage pick if one is asked. */
function ulti(g: TestGame, n: '1' | '0' = '1') {
  expect(kind(g)).toBe('choose');
  expect(decision(g)?.source?.card).toBe(U);
  act(g, { type: 'pick', choice: { option: n } });
  if (kind(g) === 'choose') {
    const stage = g.zone('p1', 'stage')[0];
    if (stage && g.legal().some((a) => a.type === 'pick' && a.choice === stage.instance)) {
      choose(g, [stage.instance]);
    } else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
  }
}

function game(
  o: { chars?: string[]; stage?: NonNullable<Parameters<typeof pos>[0]>['stage'] } = {},
) {
  return pos({
    leader: LAW,
    characters: o.chars ?? [U, VN.c3],
    stage: o.stage,
    costArea: { active: 10, rested: 0 },
  });
}

describe('P-077 Ulti', () => {
  it('2+ DON!! returned (Law DON!! -3): adds 1 DON!! from the DON!! deck, rested', () => {
    const g = game();
    lawActivation(g);
    ulti(g);
    // 10 on the field, 3 returned, 1 added back (rested).
    expect(donOnField(g, 'p1')).toBe(8);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('without Ulti on the field the DON!! is not added (control)', () => {
    const g = game({ chars: [VN.c3] });
    lawActivation(g);
    expect(kind(g)).toBe('main');
    expect(donOnField(g, 'p1')).toBe(7);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('then sets up to 1 of my purple Stages as active', () => {
    const g = game({ stage: restedStage });
    lawActivation(g);
    ulti(g);
    expect(g.card(g.zone('p1', 'stage')[0]!.instance).rested).toBe(false);
  });

  it('a Stage that is not purple stays rested', () => {
    const g = game({ stage: { card: SC2.redStage, rested: true } });
    lawActivation(g);
    ulti(g);
    expect(g.card(g.zone('p1', 'stage')[0]!.instance).rested).toBe(true);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('the DON!! is still added when there is no Stage to set', () => {
    const g = game();
    lawActivation(g);
    ulti(g);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('[Once Per Turn]: a second return of 2+ DON!! in the same turn does nothing more', () => {
    const g = game({ stage: { card: SC2.sunnyStage } });
    lawActivation(g);
    ulti(g);
    expect(donOnField(g, 'p1')).toBe(8);
    // OP18-075: DON!! -2, you may rest this Stage (a second return of 2 DON!!).
    const stage = g.zone('p1', 'stage')[0]!.instance;
    expect(abilities(g, stage).length).toBeGreaterThan(0);
    activate(g, stage);
    payDon(g, 2);
    for (let i = 0; i < 4 && kind(g) === 'choose' && g.legal().some((a) => a.type === 'done'); i++)
      act(g, { type: 'done' });
    // No second "how many DON!!" prompt from Ulti: back to the Main Phase, 8 - 2 = 6 on the field.
    expect(kind(g)).toBe('main');
    expect(donOnField(g, 'p1')).toBe(6);
  });

  it('exactly 1 DON!! returned (OP16-078 DON!! -1) does not trigger it', () => {
    const g = game({ stage: { card: SC2.marineStage }, chars: [U, VN.c3] });
    const stage = g.zone('p1', 'stage')[0]!.instance;
    activate(g, stage);
    payDon(g, 1);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const a = g.legal().find((x) => x.type === 'done' || x.type === 'pick');
      if (!a) break;
      g.act(a);
    }
    expect(donOnField(g, 'p1')).toBe(9);
    expect(kind(g)).toBe('main');
  });

  it('with the DON!! deck empty and 10 DON!! returned? (only 3 return): the Stage still gets set', () => {
    const g = pos({
      leader: LAW,
      characters: [U, VN.c3],
      stage: restedStage,
      costArea: { active: 10, rested: 0 },
      donDeck: 0,
    });
    lawActivation(g);
    ulti(g);
    expect(g.card(g.zone('p1', 'stage')[0]!.instance).rested).toBe(false);
  });

  it('"up to 1": answering None adds no DON!!', () => {
    const g = game();
    lawActivation(g);
    ulti(g, '0');
    expect(donOnField(g, 'p1')).toBe(7);
    expect(restedDon(g, 'p1')).toBe(0);
  });
});
