/** OP03-013 Marco. QA-OP04 Q17 (the ruling that names this card). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  expectDecision,
  game,
  hand,
  none,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import {
  canPick,
  EVENT,
  ids,
  koByEffect,
  mk,
  OPP,
  PLAIN_BLUE,
  PLAIN_PURPLE,
} from './helpers-op03g1.ts';

const ID = 'OP03-013';
const SUGAR = 'OP04-024'; // [Opponent's Turn][Once Per Turn] when your opponent plays a Character ...
const DP_LEADER = 'OP12-061'; // {Donquixote Pirates}

describe('OP03-013 Marco', () => {
  it('[Your Turn][On Play]: K.O. up to 1 of your opponent’s Characters with 3000 power or less', () => {
    const g = mk({ hand: [ID] }, { leader: PLAIN_BLUE, characters: [V.c1, V.c2] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // 4000
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c2]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk({ hand: [ID] }, { leader: PLAIN_BLUE, characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
  });

  it('[On K.O.]: trash 1 Event from your hand, then play this card from your trash rested', () => {
    const g = mk({ characters: [ID], hand: [EVENT, V.c1] }, { leader: PLAIN_BLUE });
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    expectDecision(g, 'choose', 'p1'); // "you may play": an "up to 1" over the card in the trash
    pick(g, [g.find('p1', 'trash', ID)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([EVENT]);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('the [On K.O.] works on either turn and for a battle K.O.', () => {
    const g = game(
      { leader: PLAIN_BLUE, characters: [{ card: ID, rested: true }], hand: [EVENT] },
      { leader: PLAIN_PURPLE, characters: [V.c7] },
      OPP,
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', ID),
    });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    pick(g, [g.find('p1', 'trash', ID)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('after the cost the play is still optional: declining leaves Marco in the trash and the Event trashed', () => {
    const g = mk({ characters: [ID], hand: [EVENT] }, { leader: PLAIN_BLUE });
    koByEffect(g, 'p1', ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', EVENT)]);
    none(g);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([EVENT, ID].sort());
  });

  it('the cost may be declined: nothing is trashed and Marco stays in the trash', () => {
    const g = mk({ characters: [ID], hand: [EVENT] }, { leader: PLAIN_BLUE });
    koByEffect(g, 'p1', ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([EVENT]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('only an Event may be trashed: with no Event in hand the cost cannot be paid', () => {
    const g = mk({ characters: [ID], hand: [V.c1, V.c2] }, { leader: PLAIN_BLUE });
    koByEffect(g, 'p1', ID);
    if (dec(g)?.kind === 'optional') {
      expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
      decline(g);
    }
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('QA-OP04 Q17: played on its owner’s turn, its [On Play] K.O.s Sugar before Sugar’s [Opponent’s Turn] effect can resolve', () => {
    const g = game(
      { leader: DP_LEADER, characters: [SUGAR] },
      {
        leader: PLAIN_PURPLE,
        hand: [ID],
        characters: [V.c1],
        costArea: { active: 10, rested: 0 },
      },
      OPP,
    );
    play(g, ID);
    // Marco's [On Play] (the turn player's) resolves first: K.O. Sugar.
    expect(g.decider).toBe('p2');
    pick(g, [g.find('p1', 'characters', SUGAR)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    // Sugar is gone, so p1 is never asked to rest anything.
    expect(dec(g)?.kind).toBe('main');
    expect(g.decider).toBe('p2');
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });
});
