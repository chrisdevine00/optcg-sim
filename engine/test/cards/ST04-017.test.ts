/** ST04-017 Onigashima Island. QA-ST01-04 Q65, Q66 (ledger numbers; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { addMost, canAccept } from './helpers-a10g3.ts';
import { accept, AKP_LEADER, don, mk, NEUTRAL_LEADER } from './helpers-st0109g3.ts';
import { dec } from './helpers.ts';

const ID = 'ST04-017';
const start = (leader: string, active = 5) =>
  mk({ leader, stage: ID, costArea: { active, rested: 0 } } as never);
const use = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'stage', ID), ability: 'activate' });

describe('ST04-017 Onigashima Island', () => {
  it('[Activate: Main] rest this Stage: with an {Animal Kingdom Pirates} Leader adds 1 DON!! rested', () => {
    const g = start(AKP_LEADER);
    use(g);
    if (dec(g)?.kind === 'optional') accept(g);
    addMost(g);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 1, deck: 4 });
  });

  it('Q65: with another Leader the Stage is rested and nothing is added', () => {
    const g = start(NEUTRAL_LEADER);
    use(g);
    if (dec(g)?.kind === 'optional') accept(g);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0, deck: 5 });
  });

  it('Q66: with an empty DON!! deck it can still be activated, nothing is added', () => {
    const g = start(AKP_LEADER, 10);
    use(g);
    if (dec(g)?.kind === 'optional') accept(g);
    expect(g.card(g.find('p1', 'stage', ID)).rested).toBe(true);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('a rested Stage cannot be activated again', () => {
    const g = start(AKP_LEADER);
    use(g);
    if (dec(g)?.kind === 'optional') accept(g);
    addMost(g);
    expect(
      g.isLegal({
        type: 'activate',
        card: g.find('p1', 'stage', ID),
        ability: 'activate',
        player: 'p1',
      }),
    ).toBe(false);
    void canAccept;
  });
});
