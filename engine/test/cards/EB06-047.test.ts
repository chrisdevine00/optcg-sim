/** EB06-047 Monkey.D.Luffy (preview). */
import { describe, expect, it } from 'vitest';
import { createFromScenario } from '@optcg/engine';
import { cards, TestGame } from '../fixtures/index.ts';
import { game, pick, PLAIN_BLUE, PLAIN_PURPLE, times, trash, V } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'EB06-047';
const A = 'trash-self';
/** A vanilla [Monkey.D.Luffy]; no card out yet has 1000 power, so one test gives it that. */
const LUFFY = 'P-022';

function withSmallLuffy(): TestGame {
  const all = cards();
  const step = createFromScenario({
    seed: 1,
    turn: 3,
    activePlayer: 'p1',
    firstPlayer: 'p1',
    p1: {
      leader: PLAIN_PURPLE,
      characters: [ID],
      trash: [LUFFY, V.c1],
      deck: times(5, V.c1),
      life: [V.c1],
    },
    p2: { leader: PLAIN_BLUE, deck: times(5, V.c1), life: [V.c1] },
    cards: (id) => {
      const card = all(id);
      return card && id === LUFFY ? { ...card, power: 1000 } : card;
    },
  });
  return new TestGame(step.state, step.events);
}

describe('EB06-047 Monkey.D.Luffy', () => {
  it('trashes itself and plays a 1000-power [Monkey.D.Luffy] from your trash', () => {
    const g = withSmallLuffy();
    activate(g, g.find('p1', 'characters', ID), A);
    expect(canPick(g, g.find('p1', 'trash', LUFFY))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false); // itself: 0 power
    pick(g, [g.find('p1', 'trash', LUFFY)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([LUFFY]);
  });

  it('a [Monkey.D.Luffy] of another power is not offered; the cost is still paid', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID], trash: [LUFFY] },
      { leader: PLAIN_BLUE },
    );
    expect(offeredAb(g, g.find('p1', 'characters', ID), A)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), A);
    expect(g.zone('p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([ID, LUFFY].sort());
  });
});
