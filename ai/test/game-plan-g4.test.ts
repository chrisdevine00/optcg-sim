/**
 * Game-plan assertions for group 4: Monkey.D.Luffy (EB02-010) and Franky (OP18-021) (M11 Track C).
 * Each test is one "Playbook seed" from the archetype guides (docs/content/archetypes/), planted at
 * the turn the guide names, with the Pirate deciding from its own view under an iteration budget,
 * with the playbook's biases and with search alone. The same assertions are measured over
 * Pirate-vs-Pirate games in the nightly run (`PLAN_GAMES`, wired into `npm run test:plan-g4`).
 * Every assertion is our reasoning (no written source), so the seeds are the guides' own.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { queries, type Action, type DeckSpec, type GameState } from '@optcg/engine';
import { PLAYBOOKS } from '../src/index.ts';
import { playMatch } from './support/match.ts';
import { expectTalliesMeetThresholds } from './support/rate.ts';
import { mergeTallies, type Tally } from './support/plan-tally.ts';
import { G4_LEADERS, PlanTallyG4 } from './support/plan-tally-g4.ts';
import {
  PLAN_TIER,
  PLAN_TIERS,
  setTier,
  type Tier,
  cardOf,
  lifeOf,
  listOf,
  play,
  start,
  type Spec,
} from './support/scenario.ts';
import { metaDecks } from './support.ts';

vi.setConfig({ testTimeout: 60_000 });

/** Pirate-vs-Pirate games for the game-plan assertions (nightly; 0 skips). */
const PLAN_GAMES = Number(process.env.PLAN_GAMES_G4 ?? process.env.PLAN_GAMES ?? 0);

describe('the group 4 playbooks are the guides’ seeds', () => {
  it('every guide seed has an assertion with a threshold', () => {
    for (const leader of G4_LEADERS) {
      const guide = readFileSync(
        new URL(`../../docs/content/archetypes/${leader}.md`, import.meta.url),
        'utf8',
      );
      const seeds = guide
        .slice(guide.indexOf('## Playbook seeds'))
        .split('\n')
        .filter((l) => /^\d+\. /.test(l)).length;
      const pb = PLAYBOOKS.get(leader)!;
      expect(pb.assertions.map((a) => a.seed)).toEqual(
        Array.from({ length: seeds }, (_, i) => i + 1),
      );
      for (const a of pb.assertions) expect(a.threshold).toBeGreaterThan(0);
      // No written source: the playbook says so, and cites no handbook entry.
      expect(pb.mulligan.source).toMatch(/our reasoning/);
      expect(pb.mulligan.source).not.toMatch(/SH-/);
    }
  });
});

const LUFFY = 'EB02-010';
const FRANKY = 'OP18-021';
const ROCKS = 'OP17-039';

/** The AI (p1) on its own turn against a Rocks leader. */
function turnOf(
  leader: string,
  turn: number,
  don: number,
  p1: Partial<Spec['p1']>,
  p2: Partial<Spec['p2']> = {},
  firstPlayer: 'p1' | 'p2' = 'p1',
): GameState {
  return start({
    seed: 5,
    turn,
    activePlayer: 'p1',
    firstPlayer,
    p1: {
      leader,
      life: lifeOf(4, 'OP18-038'),
      costArea: { active: don, rested: 0 },
      decklist: listOf(leader),
      ...p1,
    },
    p2: {
      leader: ROCKS,
      hand: ['OP17-055', 'OP17-056'],
      life: lifeOf(5, 'OP17-050'),
      costArea: { active: Math.min(10, don + 1), rested: 0 },
      decklist: listOf(ROCKS),
      ...p2,
    },
  });
}

const luffy = (...a: [number, number, Partial<Spec['p1']>, Partial<Spec['p2']>?]) =>
  turnOf(LUFFY, ...a);
const franky = (...a: [number, number, Partial<Spec['p1']>, Partial<Spec['p2']>?]) =>
  turnOf(FRANKY, ...a);

type Steps = ReturnType<typeof play>['steps'];
const played = (steps: Steps, ...cards: string[]) =>
  steps.findIndex(
    (s) => s.action.type === 'playCard' && cards.includes(cardOf(s.view, s.action.card) ?? ''),
  );
const activated = (steps: Steps, ability: string) =>
  steps.findIndex((s) => s.action.type === 'activate' && s.action.ability === ability);

/**
 * Which planted seeds the search finds without the playbook's move biases (review M5a-08). These
 * run with `it.fails` on search alone: they pass only because a bias encodes the guide's line, and
 * the test turns red the day search alone finds it (then move it out of this set). Filled in from
 * a run with the biases off (M11 Track C).
 */
const BIAS_ONLY = new Set<string>([
  // A 1-cost searcher is worth little in one rollout beside a held card.
  'seed 2: opens with a Nami searcher on T1',
  'seed 3: opens with a searcher on T1',
  // Search alone spends the DON!! on a searcher, or uses the DON!! -1 with one Pudding already out:
  // one rollout does not see the rested DON!! a Pudding adds (nightly 2026-11-29).
  'seed 5: plays Pudding before spending its DON!! on a searcher',
  'seed 5: never uses the Leader’s DON!! -1 before a second Pudding',
]);

const PLANTED: [Tier, boolean][] = [
  ...PLAN_TIERS.map((t): [Tier, boolean] => [t, true]),
  ['pirate', false],
];

for (const [tier, biases] of PLANTED) {
  const label = `${tier}, ${biases ? 'with the playbook biases' : 'search alone (biases off)'}`;
  const t = (name: string, fn: () => void) =>
    (!biases && BIAS_ONLY.has(name) ? it.fails : it)(name, () => {
      setTier(tier);
      return fn();
    });

  describe(`Luffy (EB02-010) game plan, planted, ${label}`, () => {
    // 2026-11-29: a bonus for the DON!! -2 "on every turn" made the Pirate open each turn with it,
    // returning 2 DON!! with none spent (1 win in 40). If it uses it, it has spent DON!! first.
    t(
      'seed 1: does not open the turn with the Leader’s DON!! -2 while every DON!! is active',
      () => {
        const s = luffy(5, 5, {
          characters: ['ST18-001'],
          hand: ['OP12-037', 'OP13-040'],
          costArea: { active: 5, rested: 0 },
        });
        const { steps } = play(s, 'p1', { biases });
        const act = activated(steps, 'set-active');
        if (act >= 0) {
          const d = steps[act]!.view.don.p1!;
          expect(d.rested + d.given).toBeGreaterThanOrEqual(2);
        }
      },
    );

    t('seed 2: opens with a Nami searcher on T1', () => {
      const s = luffy(1, 1, { hand: ['EB02-017', 'OP12-037', 'OP13-040', 'OP09-078', 'ST18-001'] });
      const { steps } = play(s, 'p1', { biases });
      expect(played(steps, 'EB02-017', 'PRB02-012')).toBeGreaterThanOrEqual(0);
    });

    t('seed 3: plays Sanji & Pudding before the Leader’s DON!! -2', () => {
      const s = luffy(5, 5, {
        characters: ['ST18-001'],
        hand: ['EB02-035', 'OP12-037'],
        costArea: { active: 5, rested: 0 },
      });
      const { steps } = play(s, 'p1', { biases });
      const sp = played(steps, 'EB02-035');
      const act = activated(steps, 'set-active');
      expect(sp).toBeGreaterThanOrEqual(0);
      if (act >= 0) expect(sp).toBeLessThan(act);
    });
  });

  // M11C-R5: the Leader's cost is paid before its condition is read, so the AI must not pay it
  // with no Character on the field, or with a Character that is not Straw Hat Crew.
  describe(`Luffy (EB02-010) never pays DON!! -2 for nothing, planted, ${label}`, () => {
    t('seed 4: no DON!! -2 with an empty board', () => {
      const s = luffy(5, 5, {
        characters: [],
        hand: ['OP12-037', 'OP13-040'],
        costArea: { active: 3, rested: 2 },
      });
      const { steps } = play(s, 'p1', { biases });
      expect(activated(steps, 'set-active')).toBe(-1);
    });

    t('seed 4: no DON!! -2 with a Character that is not Straw Hat Crew', () => {
      const s = luffy(5, 5, {
        characters: ['OP13-006'],
        hand: ['OP12-037', 'OP13-040'],
        costArea: { active: 3, rested: 2 },
      });
      const { steps } = play(s, 'p1', { biases });
      expect(activated(steps, 'set-active')).toBe(-1);
    });
  });

  // M11C-R7: the same for the Franky Leader with no Stage of cost 5 or less to play.
  describe(`Franky (OP18-021) never pays DON!! -1 for nothing, planted, ${label}`, () => {
    t('seed 4: no DON!! -1 with no Stage in hand', () => {
      const s = franky(3, 3, { hand: ['OP18-066', 'OP18-072', 'OP18-034'] });
      const { steps } = play(s, 'p1', { biases });
      expect(activated(steps, 'play-stage')).toBe(-1);
    });
  });

  describe(`Franky (OP18-021) game plan, planted, ${label}`, () => {
    // 2026-11-29: a bonus for the DON!! -1 whenever a Stage was in hand made the Pirate open turns
    // with it, returning an active DON!!. If it uses it, it has spent DON!! first.
    t(
      'seed 1: does not open the turn with the Leader’s DON!! -1 while every DON!! is active',
      () => {
        const s = franky(5, 5, { hand: ['OP18-075', 'OP18-076', 'OP18-072', 'OP18-061'] });
        const { steps } = play(s, 'p1', { biases });
        const act = activated(steps, 'play-stage');
        if (act >= 0) {
          const d = steps[act]!.view.don.p1!;
          expect(d.rested + d.given).toBeGreaterThanOrEqual(1);
        }
      },
    );

    // 2026-11-29: Franky's On Play plays a Straw Hat Crew Stage from hand for free, and the Stage
    // check reads the field after it, so he need not wait for a Stage to be out first.
    t('seed 2: Franky OP18-034 rests a Character, with a Stage on the field by his rest', () => {
      const s = franky(7, 7, { hand: ['OP18-034', 'OP18-077'] }, { characters: ['OP17-041'] });
      const { steps, state } = play(s, 'p1', { biases });
      expect(played(steps, 'OP18-034')).toBeGreaterThanOrEqual(0);
      expect(queries.zone(state, 'p1', 'stage').length).toBe(1);
      // Wang Zhi (cost 4, Blocker) was rested; an active Character cannot be attacked, so if it is
      // gone it was rested first.
      const wang = queries.zone(state, 'p2', 'characters')[0];
      expect(wang === undefined || wang.rested).toBe(true);
    });

    t('seed 5: plays Charlotte Pudding before the Leader’s DON!! -1', () => {
      const s = franky(3, 4, {
        hand: ['OP08-067', 'OP18-075'],
        costArea: { active: 4, rested: 0 },
      });
      const { steps } = play(s, 'p1', { biases });
      const pud = played(steps, 'OP08-067');
      const act = activated(steps, 'play-stage');
      expect(pud).toBeGreaterThanOrEqual(0);
      if (act >= 0) expect(pud).toBeLessThan(act);
    });

    // Nightly 2026-11-29 (23/59): with Pudding playable the search spent the DON!! on a searcher
    // first, then used the Leader's DON!! -1 with Pudding no longer affordable.
    t('seed 5: plays Pudding before spending its DON!! on a searcher', () => {
      const s = franky(3, 4, {
        hand: ['OP08-067', 'OP18-075', 'OP18-061'],
        costArea: { active: 4, rested: 0 },
      });
      const { steps } = play(s, 'p1', { biases });
      const pud = played(steps, 'OP08-067');
      const act = activated(steps, 'play-stage');
      expect(pud).toBeGreaterThanOrEqual(0);
      if (act >= 0) expect(pud).toBeLessThan(act);
    });

    // Each copy on the field adds its own DON!! when the Leader returns one, so a second copy also
    // goes first (the nightly counted these turns; the bias skipped them).
    t('seed 5: never uses the Leader’s DON!! -1 before a second Pudding', () => {
      const s = franky(3, 4, {
        characters: ['OP08-067'],
        hand: ['OP08-067', 'OP18-075'],
        costArea: { active: 4, rested: 0 },
      });
      const { steps } = play(s, 'p1', { biases });
      const pud = played(steps, 'OP08-067');
      const act = activated(steps, 'play-stage');
      expect(pud).toBeGreaterThanOrEqual(0);
      if (act >= 0) expect(pud).toBeLessThan(act);
    });

    t('seed 3: opens with a searcher on T1', () => {
      const s = franky(1, 1, {
        hand: ['EB02-017', 'OP12-037', 'OP18-038', 'OP18-066', 'OP18-072'],
      });
      const { steps } = play(s, 'p1', { biases });
      expect(played(steps, 'EB02-017', 'PRB02-012', 'OP18-061', 'OP18-070')).toBeGreaterThanOrEqual(
        0,
      );
    });
  });
}

const PAIRS: [string, string][] = [
  ['EB02-010', 'OP18-021'],
  ['OP18-021', 'OP17-039'],
  ['OP17-039', 'EB02-010'],
];

describe('group 4 game plans over Pirate-vs-Pirate games', () => {
  it.runIf(PLAN_GAMES > 0)(
    `game-plan assertions over ${PLAN_GAMES} games, with and without the biases`,
    () => {
      const all = metaDecks();
      const deck = (leader: string): DeckSpec => all.find((d) => d.leader === leader)!;
      const run = (biases: boolean) => {
        const tallies: Tally[] = [];
        const results: Record<string, number> = {};
        const exempt: Record<string, { finishing: number; turns: number }> = {};
        for (let g = 0; g < PLAN_GAMES; g++) {
          const [x, y] = PAIRS[g % PAIRS.length]!;
          const swap = Math.floor(g / PAIRS.length) % 2 === 1;
          const bySeat = swap ? { p1: deck(y), p2: deck(x) } : { p1: deck(x), p2: deck(y) };
          const t1 = new PlanTallyG4('p1', PLAN_TIER, bySeat.p1.leader);
          const t2 = new PlanTallyG4('p2', PLAN_TIER, bySeat.p2.leader);
          const r = playMatch({
            seed: 60_000 + g,
            decks: bySeat,
            tiers: { p1: PLAN_TIER, p2: PLAN_TIER },
            seats: { p1: { biases }, p2: { biases } },
            onDecision: (d) => {
              t1.observe(d);
              t2.observe(d);
            },
          });
          tallies.push(
            ...(PLAYBOOKS.has(bySeat.p1.leader) && G4_LEADERS.includes(bySeat.p1.leader as never)
              ? t1.finish()
              : []),
            ...(PLAYBOOKS.has(bySeat.p2.leader) && G4_LEADERS.includes(bySeat.p2.leader as never)
              ? t2.finish()
              : []),
          );
          for (const [t, d] of [
            [t1, bySeat.p1],
            [t2, bySeat.p2],
          ] as const) {
            const e = (exempt[d.leader] ??= { finishing: 0, turns: 0 });
            e.finishing += t.exempt.finishing;
            e.turns += t.exempt.turns;
          }
          const w = r.result && 'winner' in r.result ? bySeat[r.result.winner].leader : 'draw';
          results[w] = (results[w] ?? 0) + 1;
        }
        return {
          results,
          finishingTurnsExempted: exempt,
          plan: mergeTallies(tallies).map((t) => ({
            ...t,
            rate: t.total ? t.hits / t.total : null,
          })),
        };
      };
      const withBias = run(true);
      const noBias = PLAN_TIER === 'pirate' ? run(false) : null;
      mkdirSync('test-results', { recursive: true });
      writeFileSync(
        `test-results/game-plan-g4-${PLAN_GAMES}${PLAN_TIER === 'pirate' ? '' : `-${PLAN_TIER}`}.json`,
        JSON.stringify({ date: new Date().toISOString(), withBias, noBias }, null, 2),
      );
      expectTalliesMeetThresholds(withBias.plan);
    },
    PLAN_TIER === 'pirate' ? 3_600_000 : 10_800_000,
  );
});

export type { Action };
