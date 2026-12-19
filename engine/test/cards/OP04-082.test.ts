/** OP04-082 Kyros. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  endCounter,
  expectDecision,
  game,
  none,
  passBlock,
  pick,
  play,
  PLAIN_PURPLE,
  trash,
  V,
} from './helpers.ts';
import { koBy } from './helpers-op04g3.ts';
import { canPick, DRESS_LEADER, OTHER_LEADER, mk } from './helpers-op04g4.ts';

const ID = 'OP04-082';
const COLISEUM = 'OP04-096';
const kyros = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);

describe('OP04-082 Kyros', () => {
  it("if K.O.'d by an effect you may rest your Leader instead: Kyros stays", () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID] });
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with a [Corrida Coliseum] too, the choice is between the Leader and the Stage', () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID], stage: COLISEUM });
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'stage', COLISEUM))).toBe(true);
    pick(g, [g.find('p1', 'stage', COLISEUM)]);
    expect(g.card(g.find('p1', 'stage', COLISEUM)).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it("declining: Kyros is K.O.'d and nothing is rested", () => {
    const g = mk({ leader: OTHER_LEADER, characters: [ID] });
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('a battle K.O. is replaced too (any cause)', () => {
    const g = game(
      { leader: OTHER_LEADER, characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_PURPLE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: kyros(g) });
    passBlock(g);
    endCounter(g);
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it("with a rested Leader and no Stage it is not offered: Kyros is K.O.'d", () => {
    const g = mk({ leader: { card: OTHER_LEADER, rested: true }, characters: [ID] });
    koBy(g, 'p1', ID, 'p2');
    if (dec(g)?.kind === 'optional')
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[On Play] with a [Rebecca] Leader: K.O. a Character with cost 1 or less, then trash 1 from the deck', () => {
    const g = mk(
      { leader: DRESS_LEADER, hand: [ID], deck: [V.c1, V.c2] },
      { characters: [V.c1, V.c2] },
    );
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('QA-OP04 Q49: "up to 1" may take nobody, but the deck trash is mandatory', () => {
    const g = mk({ leader: DRESS_LEADER, hand: [ID], deck: [V.c1, V.c2] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('[On Play] with another Leader does nothing: no K.O. and no deck trash', () => {
    const g = mk({ leader: OTHER_LEADER, hand: [ID], deck: [V.c1, V.c2] }, { characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([]);
  });
});
