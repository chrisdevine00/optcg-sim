/** OP03-090 Blueno. */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { none, pick, V, game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';
import { battleOn, canPick, CP, CP_BLACK5, cardsIn, mk } from './helpers-op03g4.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP03-090';
const TRASH = [CP.c5, CP.c4, CP.c2, V.c1];
const rested = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p1', 'characters', card)).rested;

describe('OP03-090 Blueno', () => {
  it('[DON!! x1] gains [Blocker]; without a DON!! given it has none', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], costArea: { active: 9, rested: 0 } });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    const h = mk({ characters: [ID] });
    expect(h.card(h.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
  });

  it('[On K.O.] plays up to 1 Character with a type including "CP" and a cost of 4 or less from the trash, rested', () => {
    const g = mk({ characters: [ID], trash: TRASH });
    koBy(g, 'p1', ID, 'p2');
    expect(canPick(g, g.find('p1', 'trash', CP.c4))).toBe(true); // cost 4: the boundary
    expect(canPick(g, g.find('p1', 'trash', CP.c2))).toBe(true); // {CP6}
    expect(canPick(g, g.find('p1', 'trash', CP.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false); // not "CP"
    pick(g, [g.find('p1', 'trash', CP.c4)]);
    expect(rested(g, CP.c4)).toBe(true);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([CP.c4]);
  });

  it("works when it is K.O.'d in battle", () => {
    const g = battleOn({ card: ID }, PLAIN_PURPLE, { trash: TRASH });
    pick(g, [g.find('p1', 'trash', CP.c2)]);
    expect(rested(g, CP.c2)).toBe(true);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([CP.c2]);
  });

  it('QA-OP03 Q36: a "CP" Character K.O.\'d at the same time as Blueno may be played', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, CP.c3] },
      { leader: PLAIN_BLUE, characters: [V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'k',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          { do: { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 2 } } } },
        ],
      } as Ability,
    ]);
    g.act({ type: 'activate', card: g.find('p2', 'characters', V.c1), ability: 'k' });
    expect(cardsIn(g, 'p1', 'trash')).toContain(CP.c3);
    pick(g, [g.find('p1', 'trash', CP.c3)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([CP.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('"up to 1": may play nothing; nothing eligible plays nothing', () => {
    const g = mk({ characters: [ID], trash: TRASH });
    koBy(g, 'p1', ID, 'p2');
    none(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    const h = mk({ characters: [ID], trash: [CP_BLACK5, V.c1] });
    koBy(h, 'p1', ID, 'p2');
    expect(cardsIn(h, 'p1', 'characters')).toEqual([]);
  });
});
