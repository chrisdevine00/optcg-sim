/** ST05-017 Union Armada. QA-ST05 Q6. */
import { describe, expect, it } from 'vitest';
import {
  acceptTrigger,
  canPick,
  counterGame,
  finishCounter,
  PLAIN_PURPLE,
  triggerGame,
  V,
} from './helpers-st0109g4.ts';
import { don, endCounter, game, none, passBlock, pick, PLAIN_BLUE } from './helpers.ts';
import { rested } from './helpers-a09g1.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'ST05-017';
const FILM_LEADER = 'ST05-001';
const FILM_CHAR = 'ST05-007'; // {FILM} cost 1, 3000
const NOT_FILM = V.c2;

const start = (chars: string[] = [FILM_CHAR, NOT_FILM], leader = FILM_LEADER) =>
  counterGame(ID, { characters: chars }, [], leader);

describe('ST05-017 Union Armada', () => {
  it("[Counter] +4000 to a {FILM} Character, which then cannot be K.O.'d this turn (Q6: effect or battle)", () => {
    const g = start();
    const film = g.find('p1', 'characters', FILM_CHAR);
    expect(canPick(g, film)).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', NOT_FILM))).toBe(false);
    pick(g, [film]);
    expect(g.power(film)).toBe(7000);
    // by an effect of the opponent
    koBy(g, 'p1', FILM_CHAR, 'p2');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(FILM_CHAR);
    finishCounter(g);
  });

  it('Q6: also in battle: the protected Character survives an attack that out-powers it', () => {
    const g = game(
      {
        leader: FILM_LEADER,
        hand: [ID],
        costArea: { active: 5, rested: 0 },
        characters: [rested(FILM_CHAR)],
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    const film = g.find('p1', 'characters', FILM_CHAR);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: film });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
    pick(g, [film]);
    endCounter(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([FILM_CHAR]);
  });

  it("a {FILM} Leader gets the +4000 only (a Leader cannot be K.O.'d anyway)", () => {
    const g = start([FILM_CHAR]);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    // the Character is not protected
    koBy(g, 'p1', FILM_CHAR, 'p2');
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(FILM_CHAR);
    finishCounter(g);
  });

  it('"up to 1": may choose nobody, and then nobody is protected', () => {
    const g = start();
    none(g);
    koBy(g, 'p1', FILM_CHAR, 'p2');
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(FILM_CHAR);
    finishCounter(g);
  });

  it('with no {FILM} card the Leader of another type is not a target', () => {
    const g = start([NOT_FILM], PLAIN_PURPLE);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    finishCounter(g);
  });

  it('[Trigger] adds 1 DON!! from the DON!! deck, set active', () => {
    const g = triggerGame(ID, { costArea: { active: 2, rested: 0 }, donDeck: 8 });
    acceptTrigger(g);
    if (g.legal().some((a) => a.type === 'pick')) g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });
});
