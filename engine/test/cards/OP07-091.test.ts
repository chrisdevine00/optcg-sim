/** OP07-091 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, EVENT, EGG, ids, mk } from './helpers-op07g4.ts';
import { orderAll } from './helpers-w3s.ts';

const ID = 'OP07-091';
/** Cost 4 or more Characters (V.c4, V.c5, V.c6, EGG.c4 ...); V.c3 and the Event do not qualify. */
const bigTrash = [V.c4, V.c5, V.c6, V.c7, EGG.c4, EGG.c5];

const start = (p1: object = {}, p2: object = {}) => {
  const g = mk({ characters: [ID], ...p1 }, { characters: [V.c1, V.c2, V.c3], ...p2 });
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};
/** Answer the opponent-Character pick with nothing, then see the trash pick. */
const skipTrashPick = (g: ReturnType<typeof start>) => {
  none(g);
  expectDecision(g, 'choose', 'p1');
};

describe('OP07-091 Monkey.D.Luffy', () => {
  it("[When Attacking]: trashes up to 1 of the opponent's Characters with cost 2 or less (a trash, not a K.O.)", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c2]);
    expect(g.events.map((e) => e.type)).not.toContain('KO');
  });

  it('places any number of cost 4+ Characters from your trash at the bottom of your deck and gains +1000 per 3', () => {
    const g = start({ trash: [...bigTrash, V.c3, EVENT], deck: [V.c1] });
    none(g);
    const here = [V.c4, V.c5, V.c6, EGG.c4, EGG.c5, V.c7].map((c) => g.find('p1', 'trash', c));
    for (const id of here) expect(canPick(g, id)).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c3))).toBe(false); // cost 3
    expect(canPick(g, g.find('p1', 'trash', EVENT))).toBe(false); // an Event
    pick(g, here);
    orderAll(g);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(ids(g, 'p1', 'trash').sort()).toEqual([EVENT, V.c3].sort());
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000); // 6 cards: +2000
  });

  it('5 cards placed give +1000 only (QA-OP07 Q23); 2 cards give nothing', () => {
    const g = start({ trash: bigTrash });
    skipTrashPick(g);
    pick(
      g,
      bigTrash.slice(0, 5).map((c) => g.find('p1', 'trash', c)),
    );
    orderAll(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);

    const h = start({ trash: bigTrash });
    skipTrashPick(h);
    pick(
      h,
      bigTrash.slice(0, 2).map((c) => h.find('p1', 'trash', c)),
    );
    orderAll(h);
    expect(h.power(h.find('p1', 'characters', ID))).toBe(6000);
  });

  it('"any number": may place none, and then there is no bonus', () => {
    const g = start({ trash: bigTrash });
    none(g);
    none(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
    expect(g.zone('p1', 'trash')).toHaveLength(6);
  });

  it('the placing does not depend on the trash step: with no target the Characters can still be placed', () => {
    const g = start({ trash: bigTrash.slice(0, 3) }, { characters: [V.c3] });
    // nothing at cost 2 or less to trash: the first pick is not asked, the placing is
    pick(
      g,
      bigTrash.slice(0, 3).map((c) => g.find('p1', 'trash', c)),
    );
    orderAll(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
    expect(dec(g)?.kind).toBe('block');
  });
});
