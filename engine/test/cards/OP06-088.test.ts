/** OP06-088 Sai. */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../src/testing.ts';
import { PLAIN_BLUE } from './helpers.ts';
import { attackLeader, DRESS_L, mk } from './helpers-op06g4.ts';

const ID = 'OP06-088';
const power = (leader: string | { card: string; rested?: boolean }) => {
  const g = mk({ leader, characters: [ID] });
  return g.power(g.find('p1', 'characters', ID));
};

describe('OP06-088 Sai', () => {
  it('gains +2000 power while your Leader is {Dressrosa} and active', () => {
    expect(power(DRESS_L)).toBe(6000);
  });
  it('is 4000 when the Dressrosa Leader is rested', () => {
    expect(power({ card: DRESS_L, rested: true })).toBe(4000);
  });
  it('is 4000 with a Leader of another type', () => {
    expect(power(PLAIN_BLUE)).toBe(4000);
  });
  it('applies on the opponent turn too (no turn condition)', () => {
    const g = mk({ leader: DRESS_L, characters: [ID] }, {}, { turn: 4, activePlayer: 'p2' });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });
  it('the bonus follows the Leader live: once the Leader attacks and rests it is gone', () => {
    const g = mk({ leader: DRESS_L, characters: [ID] });
    // OP04-039 Rebecca "cannot attack": strip her abilities so the Leader can attack and rest.
    g.state = withAbilities(g.state, DRESS_L, []);
    const sai = g.find('p1', 'characters', ID);
    attackLeader(g, g.leader('p1'));
    expect(g.power(sai)).toBe(4000);
  });
});
