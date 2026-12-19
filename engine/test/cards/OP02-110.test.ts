/** OP02-110 Hina. */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, type Ability } from '../../src/testing.ts';
import { game, none, PLAIN_BLUE } from './helpers.ts';
import { canAttack, canPick, choose, finishBattle, RED, rested, V } from './helpers-op02g5.ts';

const ID = 'OP02-110';

/** p2 attacks p1's Leader with V.c5; Hina blocks; the [On Block] choice is open. */
const block = (p2: PlayerChars = []) => {
  const g = game(
    { leader: RED, characters: [ID] },
    { leader: PLAIN_BLUE, characters: [V.c5, ...p2] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c5),
    target: g.leader('p1'),
  });
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
  return g;
};
type PlayerChars = NonNullable<Parameters<typeof game>[1]['characters']>;
const hit = (g: ReturnType<typeof block>, card: string) =>
  canAttack(g, 'p2', g.find('p2', 'characters', card), g.leader('p1'));

describe('OP02-110 Hina', () => {
  it('has [Blocker]', () => {
    const g = game({ leader: RED, characters: [ID] }, { leader: PLAIN_BLUE });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block]: the chosen Character (cost 6 or less) cannot attack this turn', () => {
    const g = block([V.c3, V.c4]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    choose(g, g.find('p2', 'characters', V.c3));
    finishBattle(g);
    expect(hit(g, V.c3)).toBe(false);
    expect(hit(g, V.c4)).toBe(true);
  });

  it('a Character with a cost of 7 cannot be chosen (boundary 6 can)', () => {
    const g = block([V.c6, V.c7]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
  });

  it('Q74: a chosen active Character with [Rush] cannot attack', () => {
    const g = game(
      { leader: RED, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withKeywords(g.state, V.c3, ['Rush']);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    choose(g, g.find('p2', 'characters', V.c3));
    finishBattle(g);
    expect(hit(g, V.c3)).toBe(false);
  });

  it('Q75: a rested Character chosen still cannot attack after it is set active', () => {
    const g = block([rested(V.c3), V.c1]);
    choose(g, g.find('p2', 'characters', V.c3));
    finishBattle(g);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'a',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { setActive: { from: 'characters', owner: 'you', pick: { exactly: 1 } } } }],
      } as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p2', 'characters', V.c1), ability: 'a' });
    choose(g, g.find('p2', 'characters', V.c3));
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(hit(g, V.c3)).toBe(false);
  });

  it('Q76: choosing the attacker itself: the declared attack goes on and Hina is K.O.d by the 7000', () => {
    const g = block();
    choose(g, g.find('p2', 'characters', V.c5));
    finishBattle(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(ID);
  });

  it('"up to 1": may choose nobody', () => {
    const g = block([V.c3]);
    none(g);
    finishBattle(g);
    expect(hit(g, V.c3)).toBe(true);
  });
});
