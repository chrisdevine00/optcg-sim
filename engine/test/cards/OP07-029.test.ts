/** OP07-029 Basil Hawkins (Character, cost 6, 7000). */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import {
  accept,
  dec,
  decline,
  endCounter,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  takeDamage,
  V,
} from './helpers.ts';

const ID = 'OP07-029';
/** ST01-001 Monkey.D.Luffy: a {Supernovas} Leader with only an [Activate: Main]. */
const SUPERNOVAS = 'ST01-001';

type Chars = NonNullable<Parameters<typeof game>[1]['characters']>;
const setup = (o: { leader?: string; p2Chars?: Chars; rested?: boolean } = {}) =>
  game(
    {
      leader: o.leader ?? SUPERNOVAS,
      characters: [o.rested ? { card: ID, rested: true } : ID],
      costArea: { active: 2, rested: 0 },
    },
    { leader: PLAIN_PURPLE, characters: o.p2Chars ?? [V.c2], costArea: { active: 2, rested: 0 } },
  );
type G = ReturnType<typeof setup>;
const hawkins = (g: G) => g.find('p1', 'characters', ID);
const onField = (g: G) => g.zone('p1', 'characters').some((c) => c.card === ID);
const koBy = (g: G, by: 'p1' | 'p2') => {
  const step = applyOp(g.state, { op: 'ko', card: hawkins(g), by });
  g.state = step.state;
  g.events.push(...step.events);
};
const guard = (g: G, card: string, scope?: 'opponentEffect') => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cannotBeRested',
      ...(scope ? { scope } : {}),
      target: card,
      duration: { kind: 'thisTurn', turn: 3 },
      controller: 'p2',
    },
  }).state;
};

describe('OP07-029 Basil Hawkins', () => {
  it('gains [Blocker] only with a {Supernovas} Leader', () => {
    expect(setup().zone('p1', 'characters')[0]!.keywords).toContain('Blocker');
    expect(setup({ leader: PLAIN_BLUE }).zone('p1', 'characters')[0]!.keywords).not.toContain(
      'Blocker',
    );
  });

  it('removed by the opponent’s effect: may rest 1 of the opponent’s Characters instead and stay', () => {
    const g = setup();
    koBy(g, 'p2');
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
    accept(g);
    expect(onField(g)).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.events.some((e) => e.type === 'Rested' && e.reason === 'effect')).toBe(true);
  });

  it('owner (OP-07.21, 2026-12-21): PRB02-006 Zoro’s own "would be rested" replacement is offered; Hawkins stays saved', () => {
    const ZORO = 'PRB02-006';
    const g = setup({ p2Chars: [ZORO, V.c3] });
    koBy(g, 'p2');
    accept(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', ZORO) });
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p2' });
    accept(g);
    if (dec(g)?.kind === 'choose')
      g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c3) });
    expect(g.card(g.find('p2', 'characters', ZORO)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(onField(g)).toBe(true);
  });

  it('owner (OP-07.21): PRB02-006 Zoro declines his replacement: he is rested', () => {
    const ZORO = 'PRB02-006';
    const g = setup({ p2Chars: [ZORO, V.c3] });
    koBy(g, 'p2');
    accept(g);
    g.act({ type: 'pick', choice: g.find('p2', 'characters', ZORO) });
    decline(g);
    expect(g.card(g.find('p2', 'characters', ZORO)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(onField(g)).toBe(true);
  });

  it('the controller chooses which opponent Character to rest; declining lets it go', () => {
    const g = setup({ p2Chars: [V.c2, V.c3] });
    koBy(g, 'p2');
    accept(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c3) });
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(onField(g)).toBe(true);

    const h = setup();
    koBy(h, 'p2');
    decline(h);
    expect(onField(h)).toBe(false);
    expect(h.card(h.find('p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('QA-OP07 Q12: with no active opponent Character it cannot be used', () => {
    for (const p2Chars of [[], [{ card: V.c2, rested: true }]] as Chars[]) {
      const g = setup({ p2Chars });
      koBy(g, 'p2');
      expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
      expect(onField(g)).toBe(false);
    }
  });

  it('QA-OP07 Q33: an opponent Character that cannot be rested cannot be chosen', () => {
    // "Cannot be rested", and "cannot be rested by your opponent's effects" (reading R2).
    for (const scope of [undefined, 'opponentEffect'] as const) {
      const g = setup();
      guard(g, g.find('p2', 'characters', V.c2), scope);
      koBy(g, 'p2');
      expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
      expect(onField(g)).toBe(false);
    }
    const g = setup({ p2Chars: [V.c2, V.c3] });
    guard(g, g.find('p2', 'characters', V.c2));
    koBy(g, 'p2');
    accept(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true); // the only candidate
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('not for your own effect, nor a K.O. in battle', () => {
    const own = setup();
    koBy(own, 'p1');
    expect(dec(own)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(onField(own)).toBe(false);

    const battle = game(
      { leader: PLAIN_BLUE, characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_PURPLE, characters: [V.c7, V.c2] },
      { turn: 4, activePlayer: 'p2' },
    );
    battle.act({
      type: 'attack',
      attacker: battle.find('p2', 'characters', V.c7),
      target: battle.find('p1', 'characters', ID),
    });
    if (dec(battle)?.kind === 'block') battle.act({ type: 'block', blocker: null });
    endCounter(battle);
    takeDamage(battle);
    expect(battle.zone('p1', 'characters')).toEqual([]);
    expect(battle.events.some((e) => e.type === 'ReplacementApplied')).toBe(false);
  });

  it('[Once Per Turn]: a second removal in the same turn is not replaced', () => {
    const g = setup({ p2Chars: [V.c2, V.c3] });
    koBy(g, 'p2');
    accept(g);
    if (dec(g)?.kind === 'choose')
      g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c2) });
    expect(onField(g)).toBe(true);
    koBy(g, 'p2');
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(onField(g)).toBe(false);
  });
});
