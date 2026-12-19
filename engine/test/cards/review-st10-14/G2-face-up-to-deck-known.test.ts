/**
 * Review m6b-ST-10-14 R3: G2 (ST13-016 Yamato, ST13-004 Newgate) "place 1 card at the top of your
 * deck". A face-up Life card is public; when it goes to the deck top (face-down, QA-ST13 Q8) the
 * opponent has seen it leave, so both players know the new deck top. G1 marks its deck-bottom card
 * known to both players for that reason (OPEN-QUESTIONS, ST13-003 "known to both players (it was
 * face-up)"); G2 marks only the controller, so the opponent's view forgets a public card.
 */
import { describe, expect, it } from 'vitest';
import { canSee } from '../../../src/project.ts';
import { internals } from '../../../src/testing.ts';
import { dec, mk, play, V } from '../helpers-a09g4.ts';

const YAMATO = 'ST13-016';
const up = (card: string) => ({ card, faceUp: true });

function yamatoPutsOnDeck(life: (string | { card: string; faceUp: boolean })[], chosen: string) {
  const g = mk({ hand: [YAMATO], life });
  play(g, YAMATO);
  if (dec(g)?.kind === 'choose') g.act({ type: 'pick', choice: g.find('p1', 'life', chosen) });
  if (dec(g)?.kind === 'order') g.act({ type: 'order', first: g.zone('p1', 'life')[0]!.instance });
  const top = g.zone('p1', 'deck')[0]!;
  expect(top.card).toBe(chosen);
  return { g, top: top.instance };
}

describe('R3 G2: a face-up Life card placed on the deck top', () => {
  it('control: a face-down card placed on the deck is known to its owner only', () => {
    const { g, top } = yamatoPutsOnDeck([V.c1, up(V.c2)], V.c1);
    expect(canSee(internals(g.state), top, 'p1')).toBe(true);
    expect(canSee(internals(g.state), top, 'p2')).toBe(false);
  });

  it.fails('a face-up (public) card placed on the deck stays known to the opponent', () => {
    const { g, top } = yamatoPutsOnDeck([V.c1, up(V.c2)], V.c2);
    expect(canSee(internals(g.state), top, 'p1')).toBe(true);
    expect(canSee(internals(g.state), top, 'p2')).toBe(true);
  });
});
