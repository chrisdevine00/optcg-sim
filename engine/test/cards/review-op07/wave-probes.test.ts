/**
 * Review m6b-OP-07: probes of the OP-07 engine wave on the five wave cards, for paths their author
 * tests do not take (the five have no independent tests, R3). Planted abilities on vanillas act for
 * the opponent; every test passes on the batch head.
 */
import { describe, expect, it } from 'vitest';
import { project, type GameState, type ProjectedView } from '@optcg/engine';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, dec, game, PLAIN_BLUE, PLAIN_PURPLE, play, V } from '../helpers.ts';

const HAWKINS = 'OP07-029';
const BARTOLOMEO = 'OP07-031';
const MORGANS = 'OP07-090';
const SUPERNOVAS = 'ST01-001';

/** "[Activate: Main] <move> up to 1 of your opponent's Characters to <zone>" (an effect of p2). */
const mover = (zone: 'hand' | 'trash' | 'deck'): Ability =>
  ({
    id: 'mv',
    kind: 'activate',
    when: 'activateMain',
    effect: [
      {
        do: {
          move: {
            what: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
            to: zone === 'deck' ? { zone: 'deck', position: 'bottom' } : { zone },
          },
        },
      },
    ],
  }) as unknown as Ability;

describe('G3 OP07-029 Basil Hawkins: every removal by the opponent’s effect, not only a K.O.', () => {
  for (const zone of ['hand', 'trash', 'deck'] as const) {
    it(`moved to the ${zone} by the opponent's effect: the replacement is offered and keeps it`, () => {
      const g = game(
        { leader: SUPERNOVAS, characters: [HAWKINS] },
        {
          leader: PLAIN_PURPLE,
          characters: [V.c2, V.c3],
          costArea: { active: 3, rested: 0 },
        },
        { turn: 4, activePlayer: 'p2' },
      );
      g.state = withAbilities(g.state, V.c3, [mover(zone)]);
      g.act({ type: 'activate', card: g.find('p2', 'characters', V.c3), ability: 'mv' });
      g.act({ type: 'pick', choice: g.find('p1', 'characters', HAWKINS) });
      if (dec(g)?.kind === 'choose' && dec(g)?.player === 'p2') g.act({ type: 'done' });
      expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
      accept(g);
      if (dec(g)?.kind === 'choose')
        g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c2) });
      expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([HAWKINS]);
      expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    });
  }
});

describe('G3 + G4: Hawkins rests by your effect, so on your turn Bartolomeo counts it (readings R2, R4)', () => {
  const run = (turn: number, active: 'p1' | 'p2') => {
    const g = game(
      { leader: SUPERNOVAS, characters: [HAWKINS, BARTOLOMEO], hand: [V.c1] },
      { leader: PLAIN_PURPLE, characters: [V.c2] },
      { turn, activePlayer: active },
    );
    // A removal by p2's effect (a [Counter] or [Trigger] of p2's on p1's turn).
    const step = applyOp(g.state, {
      op: 'ko',
      card: g.find('p1', 'characters', HAWKINS),
      by: 'p2',
    });
    g.state = step.state;
    accept(g);
    // A single candidate is rested without a question.
    if (!g.card(g.find('p2', 'characters', V.c2)).rested)
      g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c2) });
    return g;
  };
  it('on your turn: Bartolomeo draws 1 and trashes 1', () => {
    const g = run(3, 'p1');
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(2); // drew 1
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' }); // then trashes 1
  });
  it('on the opponent’s turn: [Your Turn] stops it', () => {
    const g = run(4, 'p2');
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });
});

describe('G2 OP07-090 Morgans: duplicates and a later discard', () => {
  const view = (s: GameState) => project(s, 'p1') as unknown as ProjectedView;
  const known = (s: GameState) =>
    Object.entries(view(s).known)
      .filter(([k]) => k.startsWith('p2.hand'))
      .map(([, v]) => v)
      .sort();

  it('two copies of one card: both known; the trashed card is not; the draw is not', () => {
    const g = game(
      { leader: PLAIN_BLUE, hand: [MORGANS], costArea: { active: 2, rested: 0 } },
      { leader: PLAIN_PURPLE, hand: [V.c2, V.c2, V.c3, V.c4], deck: Array(10).fill(V.c5) },
    );
    play(g, MORGANS);
    // p2 trashes 1 card of its choice: V.c4.
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p2' });
    g.act({ type: 'pick', choice: g.find('p2', 'hand', V.c4) });
    if (dec(g)?.kind === 'choose' && dec(g)?.player === 'p2') g.act({ type: 'done' });
    expect(
      g
        .zone('p2', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c2, V.c2, V.c3, V.c5].sort());
    expect(known(g.state)).toEqual([V.c2, V.c2, V.c3].sort());
    // The placeholders of the view: the known ones first, the drawn card last.
    expect(view(g.state).zones.p2.hand.map((c) => c.card)).toEqual([null, null, null, null]);
    expect(Object.keys(view(g.state).known).filter((k) => k.startsWith('p2.hand'))).toEqual([
      'p2.hand.0',
      'p2.hand.1',
      'p2.hand.2',
    ]);
  });
});
