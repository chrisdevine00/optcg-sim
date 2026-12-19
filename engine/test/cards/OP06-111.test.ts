/** OP06-111 Braham. */
import { describe, expect, it } from 'vitest';
import { dec, game, PLAIN_BLUE, PLAIN_PURPLE, pick, PURPLE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { canPick, offeredAb } from './helpers-w4sb.ts';

const ID = 'OP06-111';
/** Cost-1 Stage (inert without a {Dressrosa} Leader) and a cost-2 Stage. */
const STAGE1 = 'OP04-096';
const STAGE2 = 'OP09-021';

const mk = (myStage?: string, theirStage?: string) =>
  game(
    { leader: PLAIN_BLUE, characters: [ID], ...(myStage ? { stage: myStage } : {}) },
    {
      leader: PLAIN_PURPLE,
      characters: [V.c3, V.c5],
      ...(theirStage ? { stage: theirStage } : {}),
    },
  );
type G = ReturnType<typeof mk>;
const me = (g: G) => g.find('p1', 'characters', ID);
const use = (g: G) => g.act({ type: 'activate', card: me(g), ability: 'activate' });

describe('OP06-111 Braham', () => {
  it("Q52: the opponent's cost-1 Stage may pay; then rest up to 1 opponent Character with a cost of 4 or less", () => {
    const g = mk(undefined, STAGE1);
    expect(offeredAb(g, me(g), 'activate')).toBe(true);
    use(g);
    expect(g.zone('p2', 'stage')).toEqual([]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(STAGE1);
    expect(dec(g)?.kind).toBe('choose');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });

  it('your own cost-1 Stage pays too; [Once Per Turn]', () => {
    const g = mk(STAGE1);
    use(g);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(STAGE1);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
    expect(offeredAb(g, me(g), 'activate')).toBe(false);
  });

  it('not usable without a cost-1 Stage on either field (a cost-2 Stage does not count)', () => {
    const none = mk();
    expect(offeredAb(none, me(none), 'activate')).toBe(false);
    const g = mk(STAGE2, STAGE2);
    expect(offeredAb(g, me(g), 'activate')).toBe(false);
  });

  it('[Trigger]: plays this card with 2 or less Life; not with 3', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    const h = damageGame(ID, { leader: PLAIN_BLUE, life: [ID, PURPLE, PURPLE, PURPLE] });
    h.act({ type: 'trigger', activate: true });
    expect(h.zone('p1', 'characters')).toEqual([]);
  });
});
