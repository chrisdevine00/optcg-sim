/**
 * Review m6b-OP-05: probes of the OP-05 wave G6 (OP05-119 Monkey.D.Luffy, "take an extra turn after
 * this one") for paths the author and independent tests do not take: a grant made on the
 * opponent's turn (R1, `it.fails`), Once Per Turn across the extra turn, durations created by the
 * other player around it, the views, the scenario refusal, and OP05-119 with OP05-100 Enel and
 * OP05-074 Kid. Planted abilities on vanillas stand in for cards no OP-05 card prints.
 */
import { describe, expect, it } from 'vitest';
import {
  NotExpressible,
  checkInvariants,
  project,
  queries,
  scenarioOf,
  type GameState,
} from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { cards } from '../../fixtures/index.ts';
import { accept, addMost, dec, don, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';

const LUFFY = 'OP05-119';
const ENEL = 'OP05-100';
const KID = 'OP05-074';

const turn = (g: { state: GameState }) => queries.turn(g.state);
const end = (g: { act: (a: { type: 'endTurn' }) => void }) => g.act({ type: 'endTurn' });

/** Luffy in p1's hand at 10 DON!!, p1's turn 9 (as the author test). */
const luffyGame = (chars: string[] = [V.c1]) =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [LUFFY],
      characters: chars,
      costArea: { active: 10, rested: 0 },
      deck: Array.from({ length: 20 }, () => V.c1),
    },
    { leader: PLAIN_BLUE, characters: [V.c3], costArea: { active: 4, rested: 0 } },
    { turn: 9, activePlayer: 'p1' },
  );
type G = ReturnType<typeof luffyGame>;
const orderAll = (g: G) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};
const playLuffy = (g: G) => {
  g.act({ type: 'playCard', card: g.find('p1', 'hand', LUFFY) });
  accept(g);
  orderAll(g);
};

describe('R1 (latent): an extra turn granted on the opponent’s turn', () => {
  // No printed card can do this today (OP05-119 is an [On Play] and no card plays a cost-10
  // {Straw Hat Crew} Character on the opponent's turn), so a planted [On Your Opponent's Attack]
  // ability stands in. "Take an extra turn after this one" on the opponent's turn: after their turn
  // comes your extra turn, then your normal turn. The hand-off gives only one.
  const grantOnTheirAttack = (): G => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c5] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'x',
        kind: 'auto',
        when: ['onOpponentAttack'],
        effect: [{ do: { extraTurn: true } }],
      } as unknown as Ability,
    ]);
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c5),
      target: g.leader('p1'),
    });
    // Settle the battle: no block, no counter, take the damage.
    for (let i = 0; i < 20 && turn(g).activePlayer === 'p2' && dec(g)?.kind !== 'main'; i++) {
      const d = dec(g)!;
      if (d.kind === 'block') g.act({ type: 'block', blocker: null });
      else if (d.kind === 'counter') g.act({ type: 'endCounter' });
      else if (d.kind === 'trigger') g.act({ type: 'trigger', activate: false });
      else if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
      else break;
    }
    expect(g.events.some((e) => e.type === 'ExtraTurnGranted' && e.player === 'p1')).toBe(true);
    return g;
  };

  it('the grant is made and the next turn is p1’s, marked extra (control)', () => {
    const g = grantOnTheirAttack();
    end(g);
    expect(turn(g)).toMatchObject({ number: 5, activePlayer: 'p1', extra: true });
  });

  it.fails('p1 then takes their normal turn too: two turns in a row before p2 plays again', () => {
    const g = grantOnTheirAttack();
    end(g); // p1's extra turn 5
    end(g);
    expect(turn(g)).toMatchObject({ number: 6, activePlayer: 'p1' });
  });
});

describe('G6 around the extra turn', () => {
  it('[Once Per Turn] is fresh in the extra turn: Luffy’s (1) add-DON!! works in both turns', () => {
    const g = luffyGame([]);
    playLuffy(g);
    end(g); // extra turn 10: 2 DON!!
    const luffy = g.find('p1', 'characters', LUFFY);
    g.act({ type: 'activate', card: luffy, ability: 'add-don' });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    expect(g.isLegal({ type: 'activate', card: luffy, ability: 'add-don', player: 'p1' })).toBe(
      false,
    );
    end(g); // p2's turn 11
    end(g); // p1's turn 12
    expect(g.isLegal({ type: 'activate', card: luffy, ability: 'add-don', player: 'p1' })).toBe(
      true,
    );
  });

  it('the extra turn’s Draw Phase draws 1 and its DON!! Phase places 2', () => {
    const g = luffyGame([]);
    playLuffy(g);
    const handBefore = g.zone('p1', 'hand').length;
    const deckBefore = g.zone('p1', 'deck').length;
    end(g);
    expect(g.zone('p1', 'hand')).toHaveLength(handBefore + 1);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 0 });
  });

  it('an "until the end of your next turn" made by the other player on the Luffy turn lasts to the end of their own next turn, past the extra turn', () => {
    const g = luffyGame([]);
    g.state = withAbilities(g.state, V.c3, [
      {
        id: 'buff',
        kind: 'auto',
        when: ['endOfOpponentsTurn'],
        effect: [
          {
            do: {
              power: {
                target: { from: 'self', owner: 'you' },
                amount: 1000,
                duration: 'untilEndOfYourNextTurn',
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    playLuffy(g);
    const c3 = () => g.power(g.find('p2', 'characters', V.c3));
    end(g); // p2's end-of-opponent's-turn buff, then p1's extra turn 10
    expect(turn(g)).toMatchObject({ activePlayer: 'p1', extra: true });
    // The buff fired at the end of turn 9 and again at the end of turn 10 is p1's: only once so far.
    expect(c3()).toBe(6000);
    end(g); // p2's buff fires again at the end of the extra turn; p2's turn 11 begins
    expect(c3()).toBe(7000);
    end(g); // end of p2's turn 11: both buffs end
    expect(c3()).toBe(5000);
  });

  it('the other player’s view shows the extra turn while it is under way, and only then', () => {
    const g = luffyGame([]);
    playLuffy(g);
    expect(project(g.state, 'p2').turn.extra).toBeUndefined();
    end(g);
    expect(project(g.state, 'p2').turn).toMatchObject({ activePlayer: 'p1', extra: true });
    end(g);
    expect(project(g.state, 'p2').turn.extra).toBeUndefined();
  });

  it('a position after a grant is not a scenario (NotExpressible extra-turn), before it is', () => {
    const g = luffyGame([]);
    const lookup = cards();
    expect(() => scenarioOf(g.state, lookup)).not.toThrow();
    playLuffy(g);
    end(g);
    end(g);
    expect(() => scenarioOf(g.state, lookup)).toThrow(NotExpressible);
  });
});

describe('OP05-119 with other OP-05 cards', () => {
  it('OP05-100 Enel is negated by Luffy on the field: it goes to the deck with no offer', () => {
    const g = luffyGame([ENEL, V.c1]);
    playLuffy(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([LUFFY]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([ENEL, V.c1].sort());
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it('OP05-074 Kid on the field: the DON!! −10 return fires it; the game goes on to the extra turn', () => {
    const g = luffyGame([KID]);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', LUFFY) });
    accept(g);
    for (let i = 0; i < 10 && dec(g)?.kind !== 'main'; i++) {
      const d = dec(g)!;
      if (d.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else if (d.kind === 'choose') addMost(g);
      else if (d.kind === 'optional') accept(g);
      else break;
    }
    expect(checkInvariants(g.state)).toEqual([]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([LUFFY]);
    end(g);
    expect(turn(g)).toMatchObject({ activePlayer: 'p1', extra: true });
  });
});
