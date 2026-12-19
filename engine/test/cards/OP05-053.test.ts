/** OP05-053 Mozambia ([Your Turn][Once Per Turn] when you draw outside your Draw Phase, +2000). */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';

const ID = 'OP05-053';
const drawer = (n: number, player?: 'opponent') =>
  ({
    id: 'd',
    kind: 'activate',
    when: 'activateMain',
    effect: [{ do: { draw: n, ...(player ? { player } : {}) } }],
  }) as unknown as Ability;
const mk = () => {
  const g = game({ leader: PLAIN_PURPLE, characters: [ID] }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, PLAIN_PURPLE, [drawer(1)]);
  g.state = withAbilities(g.state, PLAIN_BLUE, [drawer(1, 'opponent')]);
  return g;
};
type G = ReturnType<typeof mk>;
const pw = (g: G) => g.power(g.find('p1', 'characters', ID));
const drawMine = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'd' });

describe('OP05-053 Mozambia', () => {
  it('a draw by an effect on your turn gives +2000', () => {
    const g = mk();
    expect(pw(g)).toBe(2000);
    drawMine(g);
    expect(pw(g)).toBe(4000);
  });

  it('[Once Per Turn]: a second draw that turn gives nothing more', () => {
    const g = mk();
    drawMine(g);
    drawMine(g);
    expect(pw(g)).toBe(4000);
  });

  it('the +2000 lasts this turn only', () => {
    const g = mk();
    drawMine(g);
    g.act({ type: 'endTurn' });
    expect(pw(g)).toBe(2000);
  });

  it('your Draw Phase draw does not count', () => {
    const g = mk();
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(pw(g)).toBe(2000);
  });

  it("[Your Turn]: a draw on your opponent's turn (by their effect) does not count", () => {
    const g = mk();
    g.act({ type: 'endTurn' });
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'd' });
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(pw(g)).toBe(2000);
  });
});
