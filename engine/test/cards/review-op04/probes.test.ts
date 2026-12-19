/**
 * Review m6b-OP-04 probes (docs/reviews/m6b-OP-04.md): the agents' open items and the wave cards
 * against replacements. Each test states the expected reading; none changes a script.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, dec, don, game, hand, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from '../helpers.ts';

type G = ReturnType<typeof game>;
const KYROS = 'OP04-082'; // cost 3, 5000
const ICE_ONI = 'OP04-047'; // cost 8, 0
const CHINJAO = 'OP04-086'; // cost 5, 6000
const CROCODILE = 'OP04-058';
const ROSINANTE = 'OP04-119';

const attack = (g: G, attacker: string, target: string) => {
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: g.find('p2', 'characters', target),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};

describe('review OP-04: OP04-058 Crocodile, "up to 1" answered 0', () => {
  it('choosing 0 still uses [Once Per Turn]: a second return that turn adds nothing', () => {
    const A = V.c3;
    const g = game(
      { leader: CROCODILE, characters: [A], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c4], costArea: { active: 4, rested: 0 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, A, [
      {
        id: 'k',
        kind: 'auto',
        when: ['onOpponentAttack'],
        effect: [{ do: { returnDon: { n: 1 } } }, { do: { returnDon: { n: 1 } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('choose');
    g.act({ type: 'pick', choice: { option: '0' } });
    // The second return does not fire Crocodile again.
    expect(dec(g)?.kind).toBe('block');
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });
});

describe('review OP-04: OP04-082 Kyros replacement against the wave cards', () => {
  const kyrosAttacked = (attacker: string, dons: number) =>
    game(
      { leader: PLAIN_PURPLE, characters: [{ card: attacker, don: dons }] },
      { leader: PLAIN_BLUE, characters: [{ card: KYROS, rested: true }] },
    );

  it('Ice Oni wins, Kyros rests the Leader instead: Kyros is still on the field and goes to the deck bottom', () => {
    const g = kyrosAttacked(ICE_ONI, 6); // 6000 beats 5000
    attack(g, ICE_ONI, KYROS);
    accept(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'deck').at(-1)?.card).toBe(KYROS);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it("Chinjao wins, Kyros's K.O. is replaced: no K.O., so no draw", () => {
    const g = kyrosAttacked(CHINJAO, 1);
    const before = hand(g, 'p1').length;
    attack(g, CHINJAO, KYROS);
    accept(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([KYROS]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p1')).toHaveLength(before);
  });

  it('with the Leader already rested and no [Corrida Coliseum] nothing is offered: Kyros is K.O.d', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: CHINJAO, don: 1 }] },
      { leader: { card: PLAIN_BLUE, rested: true }, characters: [{ card: KYROS, rested: true }] },
    );
    attack(g, CHINJAO, KYROS);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(trash(g, 'p2')).toEqual([KYROS]);
  });
});

describe('review OP-04: OP04-047 Ice Oni reads the current cost at the end of the battle', () => {
  it('a cost-7 Character lowered to 5 by a continuous effect goes to the deck bottom', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ICE_ONI] },
      { leader: PLAIN_BLUE, characters: [{ card: V.c7, rested: true }] },
    );
    g.state = withAbilities(g.state, PLAIN_PURPLE, [
      {
        id: 'down',
        kind: 'permanent',
        apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -2 } }],
      } as unknown as Ability,
    ]);
    attack(g, ICE_ONI, V.c7);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'deck').at(-1)?.card).toBe(V.c7);
  });
});

describe('review OP-04: OP04-119 Rosinante, a protected Character is still a legal target', () => {
  it("an opposing K.O. effect may choose a protected cost-5 Character; it is not K.O.'d (as QA-OP04 Q45)", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ROSINANTE, rested: true }, V.c5] },
      { leader: PLAIN_BLUE, characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'ko',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
      } as unknown as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p2', 'characters', V.c1), ability: 'ko' });
    const target = g.find('p1', 'characters', V.c5);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === target)).toBe(true);
    g.act({ type: 'pick', choice: target });
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(V.c5);
  });
});
