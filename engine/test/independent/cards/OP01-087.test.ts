/**
 * OP01-087 Officer Agents (Blue Event, cost 2, {Baroque Works}).
 * Card text: "[Counter] Play up to 1 "Baroque Works" type card with a cost of 3 or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import { isLegal } from '../helpers.ts';
import {
  act,
  at,
  C4,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  L4,
  offered,
  pos,
  restedDon,
  S4,
  toCounterStep,
  trash,
  useCounter,
  VN,
} from './helpers-op01-ind-g4.ts';

const E = C4.agents;
const BW2 = C4.mr1; // Blue, cost 2, {Baroque Works}
const BW3 = C4.zala; // Blue, cost 3, {Baroque Works}

function step(p1hand: string[], leader: string = L4.croc) {
  const g = pos({ leader, hand: [E, ...p1hand] }, { characters: [VN.c4] }, 'p2');
  toCounterStep(g, VN.c4);
  return g;
}
const use = (g: ReturnType<typeof step>) => useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));

describe('OP01-087 Officer Agents', () => {
  it('plays a {Baroque Works} Character of cost 3 or less from the hand onto the field', () => {
    const g = step([BW3]);
    use(g);
    choose(g, [at(g, 'p1', 'hand', BW3)]);
    expect(chars(g, 'p1')).toEqual([BW3]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only {Baroque Works} cards of cost 3 or less are offered', () => {
    const g = step([BW2, BW3, S4.bw4, S4.bw5, VN.c2, VN.c3]);
    use(g);
    expect(offered(g)).toEqual([BW2, BW3].sort());
  });

  it('a {Baroque Works} Event in the hand is not played onto the field', () => {
    const g = step([C4.spada, BW2]);
    use(g);
    expect(offered(g)).toEqual([BW2]);
  });

  it('the Character is played for free: only the Event’s 2 DON!! are rested', () => {
    const g = step([BW3]);
    use(g);
    choose(g, [at(g, 'p1', 'hand', BW3)]);
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('the played Character arrives active', () => {
    const g = step([BW3]);
    use(g);
    choose(g, [at(g, 'p1', 'hand', BW3)]);
    expect(g.card(at(g, 'p1', 'characters', BW3)).rested).toBe(false);
  });

  it('the played Character’s [On Play] resolves (Mr.3 with a {Baroque Works} Leader)', () => {
    const g = step([C4.mr3]);
    use(g);
    choose(g, [at(g, 'p1', 'hand', C4.mr3)]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c4]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
  });

  it('"up to 1": may play nothing, and two candidates play only one', () => {
    const g = step([BW2, BW3]);
    use(g);
    choose(g, [at(g, 'p1', 'hand', BW2)]);
    expect(chars(g, 'p1')).toEqual([BW2]);
    expect(hand(g, 'p1')).toEqual([BW3]);
    const h = step([BW2]);
    use(h);
    chooseNone(h);
    expect(chars(h, 'p1')).toEqual([]);
  });

  it('the Event goes to the trash after use', () => {
    const g = step([BW2]);
    use(g);
    chooseNone(g);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('with nothing to play the Event may still be used and nothing happens', () => {
    const g = step([VN.c2]);
    use(g);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    act(g, { type: 'endCounter' });
  });

  it('cannot be played from the hand in my own Main Phase', () => {
    const g = pos({ hand: [E, BW2] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', E) })).toBe(false);
  });
});
