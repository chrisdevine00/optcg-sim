/** OP09-081 Marshall.D.Teach (Leader). Held wave G4 (`onPlayNegated`). */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  passBlock,
  pick,
  PLAIN_BLUE,
  play,
  times,
  V,
} from './helpers.ts';
import { activate, offeredPicks, WITH_ON_PLAY } from './helpers-w6c2.ts';

const ID = 'OP09-081';
const SANJI = 'PRB01-001';
/** Lilith: [On Play] look at 4 for a [Trigger] card; [Trigger] activate this card's [On Play]. */
const LILITH = 'OP13-113';
/** Sasaki: [On Play] DON!! −1: draw 1 (an optional cost: a prompt when it activates). */
const SASAKI = 'ST04-006';

type G = ReturnType<typeof game>;
const looked = (g: G): boolean => g.events.some((e) => e.type === 'CardsLooked');

describe('OP09-081 Marshall.D.Teach', () => {
  it('QA-OP09 Q20: its own [On Play] effects are negated (Lilith looks at nothing)', () => {
    const g = game(
      { leader: ID, hand: [LILITH], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, LILITH);
    expect(looked(g)).toBe(false);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    // Control: another Leader, the same play looks at 4.
    const h = game(
      { leader: PLAIN_BLUE, hand: [LILITH], costArea: { active: 3, rested: 0 } },
      { leader: ID },
    );
    play(h, LILITH);
    expect(looked(h)).toBe(true);
  });

  it("QA-OP09 Q21: after the [Activate: Main], the opponent's next-turn [On Play] is negated; then it is back", () => {
    const g = game(
      { leader: ID, hand: [V.c1], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, hand: [SASAKI, SASAKI], costArea: { active: 6, rested: 0 } },
    );
    activate(g, g.leader('p1'), 'negate-opponent');
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toEqual([]);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    play(g, SASAKI);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' }); // no DON!! −1 prompt
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    play(g, SASAKI);
    expectDecision(g, 'optional', 'p2'); // turn 6: the [On Play] activates again
  });

  it('the [Activate: Main] needs a card in hand to trash', () => {
    const g = game({ leader: ID, hand: [] }, { leader: PLAIN_BLUE });
    expect(g.legal().some((a) => a.type === 'activate' && a.card === g.leader('p1'))).toBe(false);
  });

  it('QA-OP09 Q22: [When Attacking] effects still activate', () => {
    const g = game(
      { leader: ID, characters: [V.c1] },
      { leader: PLAIN_BLUE, characters: [{ card: V.c2, rested: true }] },
    );
    const watch = {
      id: 'wa',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [{ do: { draw: 1 } }],
    } as unknown as Ability;
    g.state = withAbilities(g.state, V.c1, [watch]);
    const n = hand(g, 'p1').length;
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', V.c1),
      target: g.find('p2', 'characters', V.c2),
    });
    expect(hand(g, 'p1').length).toBe(n + 1);
  });

  it('QA-OP09 Q19: a [Trigger] "activate this card\'s [On Play]" does nothing; the card is trashed', () => {
    const g = game(
      { leader: ID, life: times(2, LILITH) },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(looked(g)).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([LILITH]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it("QA-OP09 Q23, QA-PRB01 Q6: a negated [On Play] Character still has one for PRB01-001 Sanji's filter", () => {
    const g = game(
      { leader: ID, hand: [V.c1] },
      {
        leader: SANJI,
        hand: [WITH_ON_PLAY],
        characters: [V.c2],
        costArea: { active: 7, rested: 0 },
      },
    );
    activate(g, g.leader('p1'), 'negate-opponent');
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'hand', V.c1)]);
    g.act({ type: 'endTurn' });
    play(g, WITH_ON_PLAY);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    activate(g, g.leader('p2'), 'rush');
    const offered = offeredPicks(g);
    expect(offered).toContain(g.find('p2', 'characters', V.c2));
    expect(offered).not.toContain(g.find('p2', 'characters', WITH_ON_PLAY));
    expect(queries.result(g.state)).toBeNull();
  });

  it('QA-OP09 Q24: a Character with only a negated [On Play] is not "with no base effect"', () => {
    // EB03-007: [On K.O.] play up to 1 Character with 6000 power or less and no base effect from hand.
    const g = game(
      { leader: ID, characters: ['EB03-007'], hand: [SASAKI, V.c1] },
      { leader: PLAIN_BLUE },
    );
    g.state = applyOp(g.state, {
      op: 'ko',
      card: g.find('p1', 'characters', 'EB03-007'),
      by: 'p2',
    }).state;
    const offered = offeredPicks(g);
    expect(offered).toContain(g.find('p1', 'hand', V.c1));
    expect(offered).not.toContain(g.find('p1', 'hand', SASAKI));
  });
});
