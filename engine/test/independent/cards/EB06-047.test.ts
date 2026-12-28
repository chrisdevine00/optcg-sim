/**
 * EB06-047 Monkey.D.Luffy (Black Character, cost 1, 0 power).
 * "[Activate: Main] You may trash this Character: Play up to 1 [Monkey.D.Luffy] with 1000 power from
 *  your trash."
 * No printed Monkey.D.Luffy has 1000 power, so the target is a made-up vanilla copy.
 */
import { describe, expect, it } from 'vitest';
import { createFromScenario, queries, type CardLookup, type PlayerSpec } from '@optcg/engine';
import { cards, TestGame } from '../../fixtures/index.ts';
import { activate, canActivate, choose, chooseNone, kind } from './kit.ts';
import { ids, cardIds } from '../helpers.ts';

const ME = 'EB06-047';
const LUFFY1K = 'T-LUFFY-1000';
const LUFFY0 = 'OP14-013'; // cost 1, 0 power
const LUFFY2K = 'OP10-111'; // cost 1, 2000 power
const GAIMON = 'EB02-012'; // 1000 power, not Luffy
const V = ['P-015', 'ST06-009', 'OP01-023', 'OP01-018', 'OP02-006'];

const lookup: CardLookup = (id) =>
  id === LUFFY1K
    ? { ...cards()(LUFFY0)!, id: LUFFY1K, power: 1000, cost: 6, effectText: '', keywords: [] }
    : cards()(id);

function pos(p1: Partial<PlayerSpec>): TestGame {
  const side = (s: Partial<PlayerSpec>): PlayerSpec => ({
    leader: 'ST01-001',
    deck: Array.from({ length: 10 }, () => 'ST05-007'),
    life: ['OP02-060', 'OP02-060', 'OP02-060'],
    costArea: { active: 3, rested: 0 },
    ...s,
  });
  const step = createFromScenario({
    seed: 1,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: side(p1),
    p2: side({}),
    cards: lookup,
  });
  return new TestGame(step.state, step.events);
}

const me = (g: TestGame) => g.find('p1', 'characters', ME);
const chars = (g: TestGame) => cardIds(g, 'p1', 'characters');
const trash = (g: TestGame) => cardIds(g, 'p1', 'trash');
const pickTrash = (g: TestGame) => choose(g, [g.find('p1', 'trash', LUFFY1K)]);

describe('EB06-047 [Activate: Main]', () => {
  it('trashes itself and plays a 1000-power Luffy from trash, free of cost', () => {
    const g = pos({ characters: [ME], trash: [LUFFY1K], costArea: { active: 0, rested: 0 } });
    activate(g, me(g));
    pickTrash(g);
    expect(chars(g)).toEqual([LUFFY1K]);
    expect(trash(g)).toEqual([ME]);
  });

  it('offers only [Monkey.D.Luffy] with exactly 1000 power', () => {
    const g = pos({ characters: [ME], trash: [LUFFY1K, LUFFY0, LUFFY2K, GAIMON] });
    activate(g, me(g));
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered.map((i) => g.card(i).card)).toEqual([LUFFY1K]);
  });

  it('"up to 1": may play nothing, and the cost stays paid', () => {
    const g = pos({ characters: [ME], trash: [LUFFY1K] });
    activate(g, me(g));
    chooseNone(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g).sort()).toEqual([ME, LUFFY1K].sort());
  });

  it('may be activated with no target in the trash (the trash is public, "up to")', () => {
    const g = pos({ characters: [ME] });
    activate(g, me(g));
    if (kind(g) === 'choose') chooseNone(g);
    expect(trash(g)).toEqual([ME]);
  });

  it('may be used on the turn it was played', () => {
    const g = pos({ characters: [{ card: ME, playedThisTurn: true }], trash: [LUFFY1K] });
    expect(canActivate(g, me(g))).toBe(true);
  });

  it('may be used while rested (the cost does not ask to rest)', () => {
    const g = pos({ characters: [{ card: ME, rested: true }], trash: [LUFFY1K] });
    activate(g, me(g));
    pickTrash(g);
    expect(chars(g)).toEqual([LUFFY1K]);
  });

  it('given DON!! returns to the cost area rested (CR 6-5-5-4)', () => {
    const g = pos({
      characters: [{ card: ME, don: 2 }],
      trash: [LUFFY1K],
      costArea: { active: 1, rested: 0 },
    });
    activate(g, me(g));
    pickTrash(g);
    expect(g.zone('p1', 'characters').length).toBe(1);
    expect(queries.don(g.state, 'p1')).toMatchObject({ active: 1, rested: 2, given: 0 });
  });

  it('works with a full Character area: its own slot is freed first', () => {
    const g = pos({ characters: [ME, ...V.slice(0, 4)], trash: [LUFFY1K] });
    activate(g, me(g));
    pickTrash(g);
    expect(kind(g)).toBe('main');
    expect(chars(g).sort()).toEqual([LUFFY1K, ...V.slice(0, 4)].sort());
    expect(trash(g)).toEqual([ME]);
  });

  it('is not offered while the card is in hand or in the trash', () => {
    const g = pos({ hand: [ME], trash: [ME, LUFFY1K] });
    expect(
      g.legal().some((a) => a.type === 'activate' && ids(g, 'p1', 'hand').includes(a.card)),
    ).toBe(false);
    expect(
      g.legal().some((a) => a.type === 'activate' && ids(g, 'p1', 'trash').includes(a.card)),
    ).toBe(false);
  });
});
