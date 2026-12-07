/**
 * Bandai Q&A audit, OP-17 (qa_op17.pdf): one test per ruling on a card we script. Row numbers `n`
 * follow the order of docs/research/qa-audit/qa_op17.json.
 */
import { describe, expect, it } from 'vitest';
import { queries, type CardId } from '@optcg/engine';
import { withAbilities, type Ability } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import {
  accept,
  BLUE,
  dec,
  decline,
  don,
  endCounter,
  expectDecision,
  game,
  hand,
  KAIDO,
  none,
  option,
  passBlock,
  payDon,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  ROCKS,
  trash,
  V,
} from '../cards/helpers.ts';
import { ids } from '../cards/helpers-hancock-rosi.ts';
import { EAST_BLUE, plantOpponentEffect, RGL, SHC6 } from '../cards/helpers-rgl-penel.ts';
import { koedInBattle } from '../cards/helpers-op17g2.ts';
import { ENEL, triggerHit } from '../cards/helpers-robin.ts';
import { acceptUse } from '../cards/helpers-w57.ts';
import { counterStep, useCounter } from '../cards/helpers-luffyace.ts';
import { LINLIN } from '../cards/helpers-op17g3.ts';
import { ELBAPH, ELBAPH_LEADER, GIANT, negate, setCostMod } from '../cards/helpers-sabo.ts';
import {
  BIG10,
  MULTI_WANO_LEADER,
  NEWGATE_LEADER,
  oppAttack as oppAttack1,
  RED_LEADER,
  ROCKSTAR,
  ATMOS,
} from '../cards/helpers-op17g1.ts';
import { OTHER_LEADER, SHANKS_LEADER } from '../cards/helpers-op17g2.ts';

/** P-900 Monkey.D.Luffy: the sealed-event Leader "treated as a card with all card names, types, and attributes". */
const ALL_LEADER = 'P-900';
const rested = (card: string) => ({ card, rested: true });

/** Give `card`'s owner an [Activate: Main] on their Leader that runs `action`, and use it. */
function plantOwn(g: TestGame, leaderCard: CardId, action: Record<string, unknown>): void {
  g.state = withAbilities(g.state, leaderCard, [
    {
      id: 'planted-own',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: action }],
    } as unknown as Ability,
  ]);
  g.act({ type: 'activate', card: g.leader(g.decider), ability: 'planted-own' });
}

describe('OP17-001 Edward.Newgate (Leader)', () => {
  it('Q1: with no cards in hand the trash cost cannot be paid, so no +4000', () => {
    const g = oppAttack1({ leader: 'OP17-001', hand: [] });
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: false });
    expectDecision(g, 'block', 'p1');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP17-005 Edward.Newgate', () => {
  const onPlay = (leader: string) => {
    const g = game(
      { leader, hand: ['OP17-005'], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP17-005');
    return g;
  };
  it('Q2: "monocolored Leader" is a Leader of exactly one color; a two-color Leader is not affected', () => {
    expect(onPlay(RED_LEADER).power(onPlay(RED_LEADER).leader('p1'))).toBe(8000);
    const blue = onPlay(PLAIN_BLUE);
    expect(blue.power(blue.leader('p1'))).toBe(8000);
    const multi = onPlay(MULTI_WANO_LEADER);
    expect(multi.power(multi.leader('p1'))).toBe(5000);
  });
});

describe('OP17-008 Jozu', () => {
  it('Q3: a Leader already set to 7000 by another effect ends up at 8000 (the higher base power applies)', () => {
    const g = game(
      { leader: NEWGATE_LEADER, hand: ['OP17-008'], costArea: { active: 6, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    plantOwn(g, NEWGATE_LEADER, {
      setBasePower: {
        target: { from: 'leader', owner: 'you' },
        value: 7000,
        duration: 'untilEndOfOpponentsNextTurn',
      },
    });
    expect(g.power(g.leader('p1'))).toBe(7000);
    play(g, 'OP17-008');
    expect(g.power(g.leader('p1'))).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});

describe('OP17-010 Fossa', () => {
  it('Q4: a Leader treated as every card name counts as another [Fossa]: no [Blocker], no +2000', () => {
    const g = game(
      { leader: ALL_LEADER, characters: ['OP17-010'] },
      { leader: PLAIN_BLUE, characters: [BIG10] },
    );
    const fossa = g.find('p1', 'characters', 'OP17-010');
    expect(g.isLegal({ type: 'activate', card: fossa, ability: 'blocker', player: 'p1' })).toBe(
      false,
    );
    expect(g.card(fossa).keywords).not.toContain('Blocker');
    expect(g.power(fossa)).toBe(3000);
    // Control: with an ordinary Leader the same position can be activated.
    const h = game(
      { leader: RED_LEADER, characters: ['OP17-010'] },
      { leader: PLAIN_BLUE, characters: [BIG10] },
    );
    expect(
      h.isLegal({
        type: 'activate',
        card: h.find('p1', 'characters', 'OP17-010'),
        ability: 'blocker',
        player: 'p1',
      }),
    ).toBe(true);
  });
});

describe('OP17-015 Marco', () => {
  /** p2 runs a planted effect against p1's field; Marco is on p1's side with `others`. */
  const removal = (action: Record<string, unknown>, others: string[]) => {
    const g = game(
      { leader: RED_LEADER, characters: ['OP17-015', ...others] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, action);
    return g;
  };

  it("Q5: Marco and Character A removed together: Marco's replacement K.O.s only Marco, A stays", () => {
    const g = removal({ ko: { from: 'characters', owner: 'opponent' } }, [ATMOS]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    // The replacement is asked once, not again for Marco himself. What follows is his own
    // [On K.O.] (he was K.O.'d), which cannot be paid with an empty hand.
    const next = expectDecision(g, 'optional', 'p1');
    expect(next.source?.ability).toBe('on-ko');
    decline(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ATMOS]);
    expect(trash(g, 'p1')).toEqual(['OP17-015']);
  });

  it("Q6: a Character placed at the bottom of the deck by the opponent's effect can be saved by K.O.ing Marco", () => {
    const g = removal(
      {
        move: {
          what: { from: 'characters', owner: 'opponent', filter: { name: 'Atmos' } },
          to: { zone: 'deck', position: 'bottom' },
        },
      },
      [ATMOS],
    );
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ATMOS]);
    expect(trash(g, 'p1')).toEqual(['OP17-015']);
    expect(g.zone('p1', 'deck').at(-1)?.card).not.toBe(ATMOS);
  });
});

describe('OP17-020 Shanks (Leader)', () => {
  it('Q7: with no cards in hand the cost can still be paid by resting a DON!!, and the effect applies', () => {
    const g = game(
      { leader: 'OP17-020', hand: [], costArea: { active: 1, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [rested(V.c5)] },
    );
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'hold' });
    // Only the DON!! alternative is payable: it is paid without a choice, then the target is picked.
    if (
      dec(g)?.kind === 'choose' &&
      g
        .legal()
        .some(
          (a) =>
            a.type === 'pick' && typeof a.choice === 'object' && 'option' in (a.choice as object),
        )
    )
      option(g, '1');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
    g.act({ type: 'endTurn' }); // p2's Refresh Phase
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
  });
});

describe('OP17-021 Crone Oil', () => {
  const koByName = (names: string, chars: string[], active = 2) => {
    const g = game(
      { leader: RED_LEADER, characters: chars, costArea: { active, rested: 0 } },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(
      g,
      names
        ? { ko: { from: 'characters', owner: 'opponent', filter: { name: names } } }
        : { ko: { from: 'characters', owner: 'opponent' } },
    );
    return g;
  };

  it('Q8: Crone Oil herself would be removed: she may rest 1 of your cards instead and stays', () => {
    const g = koByName('Crone Oil', ['OP17-021']);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-021']);
  });

  it('Q9: the card rested instead may be Crone Oil herself', () => {
    const g = koByName('Rockstar', ['OP17-021', ROCKSTAR]);
    accept(g);
    pick(g, [g.find('p1', 'characters', 'OP17-021')]);
    expect(g.card(g.find('p1', 'characters', 'OP17-021')).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP17-021', ROCKSTAR].sort());
  });

  it('Q10: two {Red-Haired Pirates} Characters leaving together cost one rest, and neither leaves', () => {
    const g = koByName('', ['OP17-021', ROCKSTAR]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.leader('p1')]);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP17-021', ROCKSTAR].sort());
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });
});

describe('OP17-023 Nami', () => {
  const koNami = (rest: boolean) => {
    const g = game(
      { leader: RED_LEADER, characters: [{ card: 'OP17-023', rested: rest }] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, {
      ko: { from: 'characters', owner: 'opponent', filter: { name: 'Nami' } },
    });
    return g;
  };
  it("Q11: Nami herself would be K.O.'d: she can be rested instead and stays on the field", () => {
    const g = koNami(false);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-023']);
    expect(g.card(g.find('p1', 'characters', 'OP17-023')).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([]);
  });
});

describe('OP17-023 Nami (two Characters at once)', () => {
  it("Q12: one rest of Nami saves two {East Blue} / {Straw Hat Crew} Characters K.O.'d at the same time", () => {
    const g = game(
      { leader: RGL, characters: ['OP17-023', SHC6, EAST_BLUE] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP17-023', SHC6, EAST_BLUE].sort());
    expect(g.card(g.find('p1', 'characters', 'OP17-023')).rested).toBe(true);
    expectDecision(g, 'main', 'p2');
  });
});

describe('OP17-034 Rockstar', () => {
  it('Q13: with an opponent Leader of 5000 power (below 6000) the ability cannot be activated', () => {
    const g = game(
      { leader: SHANKS_LEADER, characters: ['OP17-034'], costArea: { active: 0, rested: 2 } },
      { leader: PLAIN_BLUE },
    );
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(
      g.isLegal({
        type: 'activate',
        card: g.find('p1', 'characters', 'OP17-034'),
        ability: 'rockstar',
        player: 'p1',
      }),
    ).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP17-039 Rocks.D.Xebec (Leader)', () => {
  const attackWith = (deck: string[]) => {
    const g = game({ leader: ROCKS, hand: [BLUE], deck }, { leader: PLAIN_PURPLE });
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    return g;
  };
  it('Q14: a revealed "Rocks Pirates" card is drawn with the next one; any other card goes back face-down on top', () => {
    const hit = attackWith(['OP17-040', BLUE, BLUE]);
    expect(hand(hit, 'p1').sort()).toEqual([BLUE, 'OP17-040'].sort());
    expect(hit.zone('p1', 'deck')).toHaveLength(1);
    const miss = attackWith([BLUE, 'OP17-040']);
    expect(hand(miss, 'p1')).toEqual([]);
    expect(miss.zone('p1', 'deck').map((c) => c.card)).toEqual([BLUE, 'OP17-040']);
  });
});

describe('OP17-043 Ganzui', () => {
  it('Q16: a Leader already set to 7000 by another effect stays at 7000 (the higher base power wins over 6000)', () => {
    const g = game(
      { leader: RED_LEADER, hand: ['OP17-043'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    plantOwn(g, RED_LEADER, {
      setBasePower: {
        target: { from: 'leader', owner: 'you' },
        value: 7000,
        duration: 'untilEndOfOpponentsNextTurn',
      },
    });
    expect(g.power(g.leader('p1'))).toBe(7000);
    play(g, 'OP17-043');
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});

describe('OP17-044 Captain John', () => {
  it('Q17: with a rested [Captain John] and a rested [Eustass"Captain"Kid] the opponent may attack either of them', () => {
    for (const leader of [ROCKS, ALL_LEADER]) {
      const g = game(
        { leader, characters: [rested('OP17-044'), rested('P-067')] },
        { leader: PLAIN_PURPLE, characters: [V.c6] },
        { turn: 4, activePlayer: 'p2' },
      );
      // P-067 is unscripted; give it its printed "if rested, only [Eustass"Captain"Kid] can be attacked".
      g.state = withAbilities(g.state, 'P-067', [
        {
          id: 'kid-lock',
          kind: 'permanent',
          conditions: [{ self: { state: 'rested' } }],
          apply: [
            {
              lockAttackTarget: {
                attacker: 'opponent',
                only: {
                  from: 'characters',
                  owner: 'you',
                  filter: { name: 'Eustass"Captain"Kid' },
                },
              },
            },
          ],
        } as unknown as Ability,
      ]);
      const a = g.find('p2', 'characters', V.c6);
      const targets = g
        .legal()
        .flatMap((x) => (x.type === 'attack' && x.attacker === a ? [x.target] : []));
      expect(targets.sort()).toEqual(
        [g.find('p1', 'characters', 'OP17-044'), g.find('p1', 'characters', 'P-067')].sort(),
      );
      expect(g.isLegal({ type: 'attack', attacker: a, target: g.leader('p1'), player: 'p2' })).toBe(
        false,
      );
    }
  });
});

describe('OP17-045 Kyo', () => {
  it('Q18: with 0 or 1 card in hand "trash 2 cards instead" cannot be chosen and the Character is removed', () => {
    for (const handCards of [[], [BLUE]]) {
      const g = game(
        { leader: ROCKS, characters: ['OP17-045', V.c4], hand: handCards },
        { leader: PLAIN_BLUE },
        { turn: 4, activePlayer: 'p2' },
      );
      const target = g.zone('p1', 'characters').find((c) => c.card === V.c4)!;
      plantOpponentEffect(g, {
        ko: { from: 'characters', owner: 'opponent', filter: { cost: { eq: 4 } } },
      });
      if (dec(g)?.kind === 'optional') {
        expect(() => g.act({ type: 'optional', accept: true })).toThrow();
        g.act({ type: 'optional', accept: false });
      }
      expect(g.zone('p1', 'characters').some((c) => c.instance === target.instance)).toBe(false);
      expect(hand(g, 'p1')).toEqual(handCards);
    }
  });
});

describe('OP17-047 Shiki', () => {
  it("Q19: the opponent of Shiki's player chooses the card from their own hand to put at the bottom", () => {
    const g = game(
      { leader: OTHER_LEADER, characters: ['OP17-047'], hand: [BLUE] },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2, V.c3] },
    );
    g.act({ type: 'endTurn' });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c2)]);
    expect(g.zone('p2', 'deck').at(-1)?.card).toBe(V.c2);
    expect(hand(g, 'p2')).toEqual([V.c1, V.c3, PURPLE]);
  });
});

describe('OP17-049 Charlotte Linlin', () => {
  const onPlay = (oppHand: string[]) => {
    const g = game(
      { leader: ROCKS, hand: ['OP17-049'], costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_PURPLE, hand: oppHand },
    );
    play(g, 'OP17-049');
    expectDecision(g, 'choose', 'p2');
    return g;
  };
  it('Q20: when the opponent picks "Draw 2 cards" the player who played Linlin draws them', () => {
    const g = onPlay([PURPLE, PURPLE]);
    option(g, '0');
    expect(hand(g, 'p1')).toEqual([BLUE, BLUE]);
    expect(hand(g, 'p2')).toEqual([PURPLE, PURPLE]);
  });
  it('Q21: when the opponent picks "trashes 2 cards" the opponent chooses the two from their own hand', () => {
    const g = onPlay([PURPLE, V.c1, V.c2]);
    option(g, '1');
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1), g.find('p2', 'hand', V.c2)]);
    expect(hand(g, 'p2')).toEqual([PURPLE]);
    expect(trash(g, 'p2').sort()).toEqual([V.c1, V.c2].sort());
    expect(hand(g, 'p1')).toEqual([]);
  });
  it('Q22: with 1 card in hand the trash mode is allowed and trashes it; with 0 nothing happens', () => {
    const one = onPlay([PURPLE]);
    option(one, '1');
    if (dec(one)?.kind === 'choose') pick(one, [one.find('p2', 'hand', PURPLE)]);
    expect(hand(one, 'p2')).toEqual([]);
    expect(trash(one, 'p2')).toEqual([PURPLE]);
    const zero = onPlay([]);
    option(zero, '1');
    if (dec(zero)?.kind === 'choose') zero.act({ type: 'done' });
    expect(trash(zero, 'p2')).toEqual([]);
    expectDecision(zero, 'main', 'p1');
  });
});

describe('OP17-050 Streusen', () => {
  it('Q23: the two looked-at cards go together to the top or together to the bottom, never split', () => {
    const g = game(
      {
        leader: ROCKS,
        hand: ['OP17-050'],
        deck: ['OP17-045', 'OP17-052', BLUE, BLUE],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_PURPLE },
    );
    play(g, 'OP17-050');
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['top', 'bottom']);
    // The only choices are the whole group to the top or to the bottom (no per-card choice).
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    option(g, 'bottom');
    g.act(g.legal().find((a) => a.type === 'order')!);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck.slice(-2).sort()).toEqual(['OP17-045', 'OP17-052']);
  });
});

describe('OP17-053 Barbell', () => {
  it('Q24: the opponent chooses 2 cards from their own hand and places them at the bottom of their deck in an order they pick', () => {
    const g = koedInBattle('OP17-053', { leader: OTHER_LEADER }, { hand: [V.c1, V.c2, V.c3] });
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c1), g.find('p2', 'hand', V.c3)]);
    expectDecision(g, 'order', 'p2');
    g.act(g.legal().find((a) => a.type === 'order')!);
    expect(hand(g, 'p2')).toEqual([V.c2]);
    expect(
      g
        .zone('p2', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c1, V.c3].sort());
  });
});

describe('OP17-063 Kaido (Character)', () => {
  const counterOf = (g: TestGame, id: CardId) =>
    queries.card(g.state, g.find('p1', 'hand', id)).counter;

  it('Q26: with [Portgas.D.Ace] OP16-118 on the field an 8000-power Character with no Counter has Counter +2000', () => {
    const g = game(
      { leader: KAIDO, characters: ['OP17-063', 'OP16-118'], hand: ['EB03-026', V.c6] },
      { leader: PLAIN_BLUE },
    );
    // No printed Counter, power 8000: Kaido gives +1000, Ace +2000; the higher one applies.
    expect(counterOf(g, 'EB03-026')).toBe(2000);
    // Printed Counter +1000 and 8000 power: Ace makes it +2000.
    expect(counterOf(g, V.c6)).toBe(2000);
  });

  it('Q64: several Counter effects on one card do not add up: only the highest applies', () => {
    const g = game(
      { leader: KAIDO, characters: ['OP17-063', 'OP16-118'], hand: ['EB03-026', 'EB03-055'] },
      { leader: PLAIN_BLUE },
    );
    // EB03-055 has 8000 power too; neither is +3000 (1000 + 2000).
    expect(counterOf(g, 'EB03-026')).toBe(2000);
    expect(counterOf(g, 'EB03-055')).toBe(2000);
    // Without Ace only Kaido's +1000 applies.
    const h = game(
      { leader: KAIDO, characters: ['OP17-063'], hand: ['EB03-026'] },
      { leader: PLAIN_BLUE },
    );
    expect(counterOf(h, 'EB03-026')).toBe(1000);
  });
});

describe('OP17-072 Black Maria', () => {
  it("Q27: declining on one opponent attack keeps [On Your Opponent's Attack] available for a later attack that turn", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP17-072'], hand: [BLUE, BLUE] },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
    decline(g);
    passBlock(g);
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(true);
  });
});

describe('OP17-075 X.Drake', () => {
  it("Q28: the player who activated it picks the card from the opponent's hand while it is face-down", () => {
    const g = game(
      { leader: KAIDO, hand: ['OP17-075'], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_BLUE, hand: [V.c1, V.c2, V.c3] },
    );
    play(g, 'OP17-075');
    accept(g);
    payDon(g);
    // The opponent is asked nothing, and the picker (p1) gets no list of identifiable cards either.
    expect(g.zone('p2', 'hand')).toHaveLength(2);
    expect(g.zone('p2', 'trash')).toHaveLength(1);
    expectDecision(g, 'main', 'p1');
  });
});

describe('OP17-079 Monkey.D.Luffy (Leader)', () => {
  /** P2 attacks P1's Leader; the Characters P1 may block with. */
  const blockers = (setup: (g: TestGame) => void) => {
    const g = game(
      {
        leader: ELBAPH_LEADER,
        characters: [GIANT, V.c3, ELBAPH],
        life: [BLUE, BLUE, BLUE],
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    setup(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
    expectDecision(g, 'block', 'p1');
    const offered = g.legal().flatMap((a) => (a.type === 'block' && a.blocker ? [a.blocker] : []));
    return { g, offered };
  };

  it('Q29: when the Leader is negated, the cost 12+ Characters lose [Blocker]', () => {
    const { g, offered } = blockers((x) => negate(x, x.leader('p1'), 'p2', 4));
    expect(offered).toEqual([]);
    expect(g.card(g.find('p1', 'characters', GIANT)).keywords).not.toContain('Blocker');
  });

  it('Q30: a negated Character keeps [Blocker] while its cost is still 12+, and loses it when its own +12 is negated', () => {
    // Cost 12+ comes from another card's effect: negating the Character leaves it at 12+.
    const keeps = blockers((x) => {
      const three = x.find('p1', 'characters', V.c3);
      setCostMod(x, three, 9, 'p1', 4);
      negate(x, three, 'p2', 4);
    });
    expect(keeps.offered).toContain(keeps.g.find('p1', 'characters', V.c3));
    // Its own "+12 cost" is negated: the cost falls under 12 and [Blocker] goes.
    const loses = blockers((x) => negate(x, x.find('p1', 'characters', GIANT), 'p2', 4));
    expect(loses.offered).not.toContain(loses.g.find('p1', 'characters', GIANT));
  });
});

describe('the +12 cost cards (Dorry, Saul, Brogy, Rodo)', () => {
  /** On the field the card costs printed + 12; in hand, trash and deck it costs its printed cost. */
  const onlyOnField = (card: CardId, printed: number) => {
    const g = game(
      { leader: ELBAPH_LEADER, hand: [card], trash: [card], deck: [card], characters: [card] },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', card)).cost).toBe(printed + 12);
    expect(g.card(g.find('p1', 'hand', card)).cost).toBe(printed);
    expect(g.card(g.find('p1', 'trash', card)).cost).toBe(printed);
    expect(g.card(g.find('p1', 'deck', card)).cost).toBe(printed);
  };
  it('Q31 OP17-085 Dorry: +12 cost only while on the field', () => onlyOnField('OP17-085', 5));
  it('Q32 OP17-089 Jaguar.D.Saul: +12 cost only while on the field', () =>
    onlyOnField('OP17-089', 4));
  it('Q34 OP17-092 Brogy: +12 cost only while on the field', () => onlyOnField('OP17-092', 5));
  it('Q35 OP17-094 Rodo: +12 cost only while on the field', () => onlyOnField('OP17-094', 1));
});

describe('OP17-091 Brook', () => {
  it('Q33: the opponent chooses the card to trash from their own hand', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP17-091'],
        characters: [GIANT],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE, hand: [BLUE, PURPLE] },
    );
    play(g, 'OP17-091');
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', PURPLE)]);
    expect(trash(g, 'p2')).toEqual([PURPLE]);
    expect(hand(g, 'p2')).toEqual([BLUE]);
  });
});

describe('OP17-095 Roronoa Zoro', () => {
  const koAll = (trashCards: string[], chars: string[]) => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: chars, trash: trashCards },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
    return g;
  };
  const place = (g: TestGame) => {
    accept(g);
    if (g.legal().some((a) => a.type === 'pick'))
      pick(
        g,
        g
          .zone('p1', 'trash')
          .slice(0, 3)
          .map((c) => c.instance),
      );
    while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
  };

  it("Q36: Zoro herself would leave the field by the opponent's effect: place 3 trash cards at the bottom instead", () => {
    const g = koAll([BLUE, BLUE, PURPLE], ['OP17-095']);
    expectDecision(g, 'optional', 'p1');
    place(g);
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-095']);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(13);
  });

  it('Q37: two Characters leaving together cost 3 cards once, not 6, and neither leaves', () => {
    const g = koAll([BLUE, BLUE, PURPLE, V.c1, V.c2, V.c3], ['OP17-095', V.c4]);
    place(g);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP17-095', V.c4].sort());
    expect(trash(g, 'p1')).toHaveLength(3);
  });
});

describe("OP17-097 I'll Feed on This Rage and Use It to Bring the World to Ruin!!!", () => {
  it('Q38: the -1 cost is not given to opponent Characters that enter later in the same turn', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP17-097'],
        characters: [V.c4],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3], life: ['OP17-103', PURPLE, PURPLE] },
    );
    play(g, 'OP17-097');
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
    // The opponent plays a Character during this turn (a [Trigger] from their Life).
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    expect(g.card(g.find('p2', 'characters', 'OP17-103')).cost).toBe(6);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(2);
  });
});

describe('OP17-099 Charlotte Linlin (Leader)', () => {
  const attack = (p1Hand: string[], p2Hand: string[]) => {
    const g = game(
      { leader: 'OP17-099', hand: p1Hand, deck: [V.c1, V.c2, V.c3], life: [V.c5, V.c5] },
      { leader: PLAIN_BLUE, hand: p2Hand },
    );
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    return g;
  };

  it('Q39: when the opponent picks mode 1, the Linlin player trashes the extra card from their own hand, then adds the Life card', () => {
    const g = attack([BLUE, PURPLE, V.c4], [V.c7]);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expectDecision(g, 'choose', 'p2');
    option(g, '0');
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', PURPLE)]);
    accept(g);
    expect(trash(g, 'p1').sort()).toEqual([BLUE, PURPLE].sort());
    expect(hand(g, 'p2')).toEqual([V.c7]);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c1);
  });

  it('Q40: with the hand empty after paying the cost, mode 1 trashes nothing and still adds the Life card', () => {
    const g = attack([BLUE], [V.c7]);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    option(g, '0');
    accept(g);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(g.life('p1')).toBe(3);
  });

  it("Q41: mode 2 trashes a card of the opponent's hand chosen by the Linlin player without seeing it", () => {
    const g = attack([BLUE, PURPLE], [V.c6, V.c7]);
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    option(g, '1');
    // No list of the opponent's cards is shown: the card is chosen blind and the opponent loses it.
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(hand(g, 'p2')).toHaveLength(1);
    expect(trash(g, 'p2')).toHaveLength(1);
    expect(hand(g, 'p1')).toEqual([PURPLE]);
    expect(g.life('p1')).toBe(2);
  });
});

describe('OP17-103 Charlotte Katakuri', () => {
  it('Q42: with a {Big Mom Pirates} Leader and no opposing Characters the Life card can still be added', () => {
    const g = game(
      {
        leader: LINLIN,
        hand: ['OP17-103'],
        deck: [V.c1, V.c2, V.c3],
        life: [V.c5, V.c5],
        costArea: { active: 6, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP17-103');
    accept(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c1);
  });

  it('Q43: played from [Trigger] on the opponent turn, the [Your Turn] [On Play] does not activate', () => {
    const g = triggerHit('OP17-103', { leader: LINLIN, deck: [V.c1, V.c2] }, [V.c6]);
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-103']);
    expectDecision(g, 'main', 'p2');
    expect(g.life('p1')).toBe(1);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
  });
});

describe('OP17-104 Charlotte Cracker', () => {
  it('Q44: played from [Trigger] on the opponent turn, the [Your Turn] [On Play] does not activate', () => {
    const g = triggerHit('OP17-104', {
      leader: LINLIN,
      deck: [V.c1, V.c2],
      costArea: { active: 2, rested: 0 },
    });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-104']);
    expectDecision(g, 'main', 'p2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
    expect(g.life('p1')).toBe(1);
  });
});

describe('OP17-105 Charlotte Chiffon', () => {
  const WITH_TRIGGER = 'OP17-107';
  it('Q45: a Character whose text only mentions "a [Trigger]" has no [Trigger] and cannot be returned', () => {
    // The opposing Chiffon's text contains "[Trigger]" but it has no [Trigger] effect of its own.
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP17-105', WITH_TRIGGER],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: ['OP17-105', WITH_TRIGGER] },
    );
    play(g, 'OP17-105');
    accept(g);
    pick(g, [g.find('p1', 'hand', WITH_TRIGGER)]);
    // Only the opposing card with a real [Trigger] is a candidate.
    expect(
      g
        .legal()
        .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : [])),
    ).toEqual([g.find('p2', 'characters', WITH_TRIGGER)]);
  });

  // ENGINE GAP: the `hasTrigger` filter (engine/src/effects/eval.ts, matchesOf) reads the printed
  // card (`def.hasTrigger`) and ignores negation, so a negated Character is still offered as a
  // target. The ruling: a negated Character is no longer treated as having a [Trigger].
  it.fails(
    'Q67: a Character whose effects are negated no longer counts as having a [Trigger]',
    () => {
      const g = game(
        {
          leader: PLAIN_PURPLE,
          hand: ['OP17-105', WITH_TRIGGER],
          costArea: { active: 5, rested: 0 },
        },
        { leader: PLAIN_BLUE, characters: [WITH_TRIGGER] },
      );
      negate(g, g.find('p2', 'characters', WITH_TRIGGER), 'p1', 3);
      play(g, 'OP17-105');
      accept(g);
      pick(g, [g.find('p1', 'hand', WITH_TRIGGER)]);
      expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
      expect(ids(g, 'p2', 'characters')).toEqual([WITH_TRIGGER]);
    },
  );
});

describe('OP17-106 Charlotte Smoothie', () => {
  it('Q46: the opponent chooses the card to trash from their own hand', () => {
    const g = game(
      {
        leader: ENEL,
        hand: ['OP17-106'],
        deck: [PURPLE, BLUE, BLUE],
        costArea: { active: 7, rested: 0 },
      },
      { leader: PLAIN_BLUE, hand: [BLUE, PURPLE] },
    );
    play(g, 'OP17-106');
    accept(g);
    payDon(g);
    accept(g);
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', PURPLE)]);
    expect(trash(g, 'p2')).toEqual([PURPLE]);
    expect(hand(g, 'p2')).toEqual([BLUE]);
  });

  it('Q47: played from [Trigger] on the opponent turn, the [Your Turn] [On Play] does not activate', () => {
    const g = triggerHit('OP17-106', { deck: [V.c1, V.c2], costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-106']);
    expectDecision(g, 'main', 'p2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
    expect(g.life('p1')).toBe(1);
  });
});

describe('OP17-110 Charlotte Perospero', () => {
  const BMP = 'OP03-103';
  const BMP6 = 'OP03-106';
  it('Q48: [Rush] goes to Perospero himself, not to the Character he plays', () => {
    const g = game(
      { leader: ENEL, hand: ['OP17-110', BMP6], costArea: { active: 7, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    const pero = g.find('p1', 'hand', 'OP17-110');
    play(g, 'OP17-110');
    pick(g, [g.find('p1', 'hand', BMP6)]);
    expect(g.card(pero).keywords).toContain('Rush');
    expect(g.card(g.find('p1', 'characters', BMP6)).keywords).not.toContain('Rush');
  });

  it('Q49: played from [Trigger] on the opponent turn, the [Your Turn] [On Play] does not activate', () => {
    const g = triggerHit('OP17-110', { hand: [BMP] });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-110']);
    expect(hand(g, 'p1')).toEqual([BMP]);
    expectDecision(g, 'main', 'p2');
    expect(g.card(g.find('p1', 'characters', 'OP17-110')).keywords).not.toContain('Rush');
  });
});

describe('OP17-112 Charlotte Linlin', () => {
  const TRIG = 'OP17-107';
  const BMP = 'OP03-103';
  it('Q50: the player who plays Linlin chooses between the two modes', () => {
    const g = game(
      {
        leader: ENEL,
        hand: ['OP17-112'],
        deck: [PURPLE, BLUE, BLUE, BLUE],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE, life: [V.c1, PURPLE, BLUE] },
    );
    play(g, 'OP17-112');
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options).toHaveLength(2);
    g.act(g.legal().filter((a) => a.type === 'pick')[1]!);
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: true });
    expect(g.life('p2')).toBe(2);
    expect(hand(g, 'p2')).toEqual([V.c1]);
  });

  it('Q51: a Character raised to 8000 base power by Linlin does not count as having 4000 base power', () => {
    const g = game({ leader: ENEL, characters: ['OP17-112', TRIG, BMP] }, { leader: PLAIN_BLUE });
    // Both are printed 4000; Linlin makes only the one with a [Trigger] 8000.
    expect(g.power(g.find('p1', 'characters', TRIG))).toBe(8000);
    // "Characters with 4000 base power gain +1000": only the one still at 4000 base is affected.
    plantOwn(g, ENEL, {
      power: {
        target: { from: 'characters', owner: 'you', filter: { basePower: { eq: 4000 } } },
        amount: 1000,
        duration: 'thisTurn',
      },
    });
    expect(g.power(g.find('p1', 'characters', BMP))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', TRIG))).toBe(8000);
    // And it does count as 8000 base power.
    plantOwn(g, ENEL, {
      power: {
        target: { from: 'characters', owner: 'you', filter: { basePower: { eq: 8000 } } },
        amount: 2000,
        duration: 'thisTurn',
      },
    });
    expect(g.power(g.find('p1', 'characters', TRIG))).toBe(10000);
  });

  // ENGINE GAP: same `hasTrigger` filter. The negated Character still counts as "with a [Trigger]",
  // so Linlin keeps it at 8000 base power; the ruling says it has no [Trigger] and stays at 4000.
  it.fails(
    'Q68: a Character with a [Trigger] whose effects are negated keeps its printed 4000 base power',
    () => {
      const g = game({ leader: ENEL, characters: ['OP17-112', TRIG] }, { leader: PLAIN_BLUE });
      expect(g.power(g.find('p1', 'characters', TRIG))).toBe(8000);
      negate(g, g.find('p1', 'characters', TRIG), 'p2', 3);
      expect(g.power(g.find('p1', 'characters', TRIG))).toBe(4000);
    },
  );
});

describe('OP17-114 Sweet 3 Generals', () => {
  it('Q52: played from [Trigger] on the opponent turn, the [Your Turn] [On Play] does not activate', () => {
    const g = triggerHit('OP17-114', { deck: [V.c1, V.c2], costArea: { active: 2, rested: 0 } }, [
      V.c6,
    ]);
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-114']);
    expectDecision(g, 'main', 'p2');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
  });
});

describe('OP17-116 Fulgora', () => {
  // ENGINE GAP: same `hasTrigger` filter. The negated Character is still counted, so "2 or more
  // Characters with a [Trigger]" holds and the +4000 is given; the ruling says it is not counted.
  it.fails(
    'Q69: a Character with a [Trigger] whose effects are negated does not count toward "2 or more"',
    () => {
      const BIG1 = 'OP03-100';
      const BIG2 = 'OP15-103';
      const g = counterStep({
        leader: PLAIN_PURPLE,
        hand: ['OP17-116'],
        characters: [BIG1, BIG2],
        costArea: { active: 1, rested: 0 },
      });
      negate(g, g.find('p1', 'characters', BIG1), 'p2', 4);
      useCounter(g, 'OP17-116');
      if (g.legal().some((a) => a.type === 'pick')) pick(g, [g.leader('p1')]);
      expect(g.power(g.leader('p1'))).toBe(5000);
    },
  );
});

describe('OP17-117 Maser Saber', () => {
  /** p2's 7000 attacker hits p1's Leader; the top Life card is Maser Saber and p1 activates its [Trigger]. */
  const trig = (oppHand: string[], oppChars: string[] = [V.c5, V.c6]) => {
    const g = game(
      { leader: ENEL, life: ['OP17-117', PURPLE] },
      { leader: PLAIN_BLUE, characters: [V.c7, ...oppChars], hand: oppHand },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    return g;
  };

  it('Q53: the opponent decides whether to trash 3 cards from their own hand; if they do not, the Trigger player K.O.s', () => {
    const trash3 = trig([BLUE, BLUE, PURPLE, PURPLE]);
    expectDecision(trash3, 'choose', 'p2');
    option(trash3, '0');
    expectDecision(trash3, 'choose', 'p2'); // the opponent picks their own 3 cards
    pick(trash3, [
      trash3.find('p2', 'hand', PURPLE, 0),
      trash3.find('p2', 'hand', PURPLE, 1),
      trash3.find('p2', 'hand', BLUE, 0),
    ]);
    expect(trash(trash3, 'p2')).toHaveLength(3);
    expect(trash3.zone('p2', 'characters')).toHaveLength(3); // nothing K.O.'d

    const koed = trig([BLUE, BLUE, PURPLE]);
    expectDecision(koed, 'choose', 'p2');
    option(koed, '1');
    expectDecision(koed, 'choose', 'p1'); // the Trigger player picks the K.O. target
    pick(koed, [koed.find('p2', 'characters', V.c6)]);
    expect(hand(koed, 'p2')).toHaveLength(3);
    expect(koed.zone('p2', 'characters')).toHaveLength(2);
  });

  it('Q62: with 2 cards or less the opponent may trash their hand instead, but the K.O. still happens', () => {
    const g = trig([BLUE, PURPLE]);
    // The opponent is offered the choice to trash what they have.
    const d = expectDecision(g, 'choose', 'p2');
    expect(d.options).toHaveLength(2);
    option(g, '0');
    pick(
      g,
      g.zone('p2', 'hand').map((c) => c.instance),
    );
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2').sort()).toEqual([BLUE, PURPLE].sort());
    // Not 3 cards trashed, so the K.O. goes ahead.
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});

describe('OP17-118 Rocks.D.Xebec', () => {
  const xebecCounter = (p1: Partial<Parameters<typeof game>[0]>) => {
    const g = game({ leader: ROCKS, hand: ['OP17-118'], ...p1 }, { leader: PLAIN_PURPLE });
    return queries.card(g.state, g.find('p1', 'hand', 'OP17-118')).counter ?? null;
  };

  it('Q54: with no Characters at all it has no Counter +2000', () => {
    expect(xebecCounter({ characters: [] })).toBe(null);
    expect(xebecCounter({ characters: ['OP17-040'] })).toBe(2000);
  });

  it('Q55: it may play just 1 card with its [On Play]', () => {
    const g = game(
      {
        leader: ROCKS,
        hand: ['OP17-118', 'OP17-045'],
        deck: [BLUE, BLUE],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_PURPLE, characters: [V.c1] },
    );
    play(g, 'OP17-118');
    pick(g, [g.find('p1', 'hand', 'OP17-045')]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual(['OP17-045', 'OP17-118']);
  });

  it('Q61: Character cards in the Life area or trash do not count: only Characters on the field', () => {
    // Life (default: three Characters with a Counter) and the trash hold Characters with a Counter.
    const g = game(
      { leader: ROCKS, hand: ['OP17-118'], characters: ['OP17-040'], trash: [BLUE, BLUE] },
      { leader: PLAIN_PURPLE },
    );
    expect(g.zone('p1', 'life').every((c) => c.card === BLUE)).toBe(true);
    expect(queries.card(g.state, g.find('p1', 'hand', 'OP17-118')).counter).toBe(2000);
  });

  it('Q65: with a Counter +1000 effect from Kaido as well, only the highest value applies (+2000, not +3000)', () => {
    const g = game(
      { leader: KAIDO, hand: ['OP17-118'], characters: ['OP17-063'] },
      { leader: PLAIN_PURPLE },
    );
    expect(queries.card(g.state, g.find('p1', 'hand', 'OP17-118')).counter).toBe(2000);
  });
});

describe('OP17-119 Loki', () => {
  const setup = (opp: (string | { card: string; rested?: boolean })[]) =>
    game(
      { leader: PLAIN_PURPLE, hand: ['OP17-119'], costArea: { active: 6, rested: 0 } },
      { leader: PLAIN_BLUE, characters: opp },
    );

  it('Q56: a Character whose cost was reduced to 0 can be K.O.d with the [On Play]', () => {
    const g = setup([V.c1]);
    setCostMod(g, g.find('p2', 'characters', V.c1), -1, 'p1', 3);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
    play(g, 'OP17-119');
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(trash(g, 'p2')).toEqual([V.c1]);
  });

  it('Q57: two or more opposing Characters can be K.O.d together while their total cost stays at 4 or less', () => {
    const g = setup([V.c1, V.c1, V.c2]);
    play(g, 'OP17-119');
    pick(g, [
      g.find('p2', 'characters', V.c1, 0),
      g.find('p2', 'characters', V.c1, 1),
      g.find('p2', 'characters', V.c2),
    ]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(trash(g, 'p2')).toHaveLength(3);
  });

  it('Q58: the +12 cost applies only while Loki is on the field, not in hand, trash or deck', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP17-119'],
        trash: ['OP17-119'],
        deck: ['OP17-119'],
        characters: ['OP17-119'],
      },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', 'OP17-119')).cost).toBe(18);
    expect(g.card(g.find('p1', 'hand', 'OP17-119')).cost).toBe(6);
    expect(g.card(g.find('p1', 'trash', 'OP17-119')).cost).toBe(6);
    expect(g.card(g.find('p1', 'deck', 'OP17-119')).cost).toBe(6);
  });

  it('Q63: the player may choose no Character to K.O. at all (a total cost of 0)', () => {
    const g = setup([V.c1, V.c3]);
    play(g, 'OP17-119');
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('Q66: a Character reduced below 0 counts as cost 0, so it cannot be K.O.d together with a cost 6 Character', () => {
    const g = setup([V.c1, V.c6]);
    const a = g.find('p2', 'characters', V.c1);
    setCostMod(g, a, -3, 'p1', 3); // Tempest Kick: cost 1 - 3, treated as 0
    play(g, 'OP17-119');
    // The cost 6 Character is never a candidate (6 > 4), before or after picking A.
    const offered = () =>
      g
        .legal()
        .flatMap((x) => (x.type === 'pick' && typeof x.choice === 'string' ? [x.choice] : []));
    expect(offered()).toEqual([a]);
    pick(g, [a]);
    expect(offered()).not.toContain(g.find('p2', 'characters', V.c6));
    expect(ids(g, 'p2', 'characters')).toEqual([V.c6]);
  });
});

describe('OP16-040 Gum-Gum Hammer Rifle', () => {
  it('Q59: a Leader treated as every name counts as both [Monkey.D.Luffy] and [Mr.3(Galdino)]', () => {
    const g = game(
      { leader: ALL_LEADER, hand: ['OP16-040'], costArea: { active: 1, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [rested(V.c6)] },
    );
    play(g, 'OP16-040');
    pick(g, [g.find('p2', 'characters', V.c6)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
  });
});

describe('OP16-048 Buggy', () => {
  it('Q60: a Leader treated as every name can gain [Blocker] from the [Once Per Turn] effect', () => {
    const g = game(
      { leader: ALL_LEADER, characters: ['OP16-048'] },
      { leader: PLAIN_BLUE, characters: [V.c6] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    acceptUse(g, 'OP16-048');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).keywords).toContain('Blocker');
  });
});

describe('OP17-040 Edward.Newgate (Character)', () => {
  it("Q15: when a Rocks Leader is attacked, the effect is asked before the Block Step (same timing as [On Your Opponent's Attack])", () => {
    const g = game(
      { leader: ROCKS, characters: ['OP17-040'], hand: [BLUE] },
      { leader: PLAIN_PURPLE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p1', 'hand', BLUE)]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expectDecision(g, 'block', 'p1');
  });
});

describe('OP17-058 Kaido (Leader)', () => {
  it("Q25: declining on one attack keeps [On Your Opponent's Attack] for a later attack that turn, then once per turn", () => {
    const g = game(
      { leader: KAIDO, costArea: { active: 2, rested: 0 }, donDeck: 8 },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c6, V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const attack = (card: string) =>
      g.act({ type: 'attack', attacker: g.find('p2', 'characters', card), target: g.leader('p1') });
    const finish = () => {
      passBlock(g);
      endCounter(g);
      while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    };
    attack(V.c5);
    decline(g);
    finish();
    attack(V.c6);
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(6000);
    finish();
    attack(V.c7);
    expectDecision(g, 'block', 'p1');
  });
});
