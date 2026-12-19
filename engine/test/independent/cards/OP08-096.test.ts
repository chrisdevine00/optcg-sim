/**
 * OP08-096 People's Dreams Don't Ever End!! (Black Event, cost 1).
 * "[Counter] Trash 1 card from the top of your deck. If the trashed card has a cost of 6 or more, up
 *  to 1 of your Leader or Character cards gains +5000 power during this battle."
 * "[Trigger] Play up to 1 black Character card with a cost of 3 or less from your trash."
 * Scenery: deck tops are chosen by cost: OP02-007 Thatch (cost 6), OP02-006 Kingdew (cost 5).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, takeDamage } from '../helpers.ts';
import {
  chars,
  choose,
  chooseIfAsked,
  count,
  deck,
  drive,
  fill,
  kind,
  offeredCards,
  sorted,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
} from './helpers-op08-ind-g4.ts';

const DREAMS = 'OP08-096';

/** p2's Thatch (8000) attacks p1's Leader (5000); p1 is in the Counter Step holding the Event. */
function inCounter(deckTop: string[]) {
  const g = theirs(
    { hand: [DREAMS], deck: [...deckTop, ...fill(V.gordon, 10)] },
    { characters: [V.c6] },
  );
  attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
  passBlock(g);
  expect(kind(g)).toBe('counter');
  return g;
}

function use(g: ReturnType<typeof inCounter>) {
  useCounter(g, g.find('p1', 'hand', DREAMS), g.leader('p1'));
  chooseIfAsked(g, [g.leader('p1')]);
}

describe("OP08-096 People's Dreams Don't Ever End!!: [Counter] trash the top card, cost 6+ gives +5000; [Trigger] play a black cost 3 or less Character", () => {
  it('top card cost 6: it is trashed and the Leader gains +5000, so an 8000 attack no longer hits (10000)', () => {
    const g = inCounter([V.c6]);
    use(g);
    expect(trash(g)).toContain(V.c6);
    expect(g.power(g.leader('p1'))).toBe(10000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(g.life('p1')).toBe(4);
  });

  it('top card cost 5 (boundary): it is trashed but there is no boost, the 8000 attack hits', () => {
    const g = inCounter([V.c5]);
    use(g);
    expect(trash(g)).toContain(V.c5);
    expect(g.power(g.leader('p1'))).toBe(5000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(g.life('p1')).toBe(3);
  });

  it('exactly one card leaves the deck', () => {
    const g = inCounter([V.c7]);
    use(g);
    expect(deck(g)).toHaveLength(10);
  });

  it('cost 8 and cost 7 also count ("6 or more")', () => {
    const g = inCounter([V.c8]);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(10000);
  });

  it('the boost may be given to a Character instead of the Leader', () => {
    const g = theirs(
      { hand: [DREAMS], characters: [V.c3], deck: [V.c6, ...fill(V.gordon, 10)] },
      { characters: [V.c6] },
    );
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', DREAMS), g.leader('p1'));
    chooseIfAsked(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(10000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('empty deck: nothing is trashed and no boost is given', () => {
    const g = theirs({ hand: [DREAMS], deck: [] }, { characters: [V.c6] });
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    use(g as never);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: offers black Characters with cost 3 or less from the trash only, and plays the chosen one', () => {
    // ST06-009 Fullbody: black, cost 2. OP08-078 Ulti: black, cost 4. Mohji: blue, cost 1.
    const g = triggerHit({
      life: [DREAMS, V.gordon, V.gordon, V.gordon],
      trash: ['ST06-009', 'OP08-078', V.c1],
    });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted(['ST06-009']));
    choose(g, [g.find('p1', 'trash', 'ST06-009')]);
    expect(chars(g)).toEqual(['ST06-009']);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('[Trigger]: "up to 1", may play nothing', () => {
    const g = triggerHit({ life: [DREAMS, V.gordon, V.gordon, V.gordon], trash: ['ST06-009'] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1');
    expect(chars(g)).toEqual([]);
  });
});
