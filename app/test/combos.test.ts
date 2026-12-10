/**
 * Combos by turn (owner, 2026-12-05). A combo is ready only when the engine offers its first move;
 * what is missing is said in words; a list sees only the combos its cards can make. The positions
 * are the board lessons' own (lines/franky.ts), so a lesson and its combo agree.
 */
import { describe, expect, it } from 'vitest';
import {
  createFromScenario,
  project,
  reduce,
  actionFromView,
  type ProjectedView,
} from '@optcg/engine';
import { TRAINING_DECKS } from '../src/decks/training.ts';
import { F, FRANKY_LESSONS, O, idOf } from '../src/lines/franky.ts';
import {
  FRANKY_COMBOS,
  comboChip,
  combosByTurn,
  combosFor,
  combosNow,
  ownTurn,
  turnPlan,
} from '../src/train/combos.ts';
import { lookup } from './support.ts';

const mainOf = (id: string) => TRAINING_DECKS.find((d) => d.id === id)!.main.map(([, c]) => c);
const STANDARD = mainOf('training:franky-base');
const PUDDING = mainOf('training:franky-gp-pudding');

const start = (lesson: string) => {
  const spec = FRANKY_LESSONS.find((l) => l.id === lesson)!.scenario;
  return createFromScenario({ ...spec, cards: lookup }).state;
};
const viewOf = (state: ReturnType<typeof start>) => project(state, 'p1') as ProjectedView;
const now = (v: ProjectedView, main = STANDARD) => combosNow(v, combosFor('OP18-021', main));
const get = (v: ProjectedView, id: string) => now(v).find((c) => c.combo.id === id);
const ids = (v: ProjectedView, handles: string[]) => handles.map((h) => idOf(v, h));

describe('which combos a list sees', () => {
  it('the Standard list sees every Franky combo but Nola’s (it runs no Nola)', () => {
    expect(combosFor('OP18-021', STANDARD).map((c) => c.id)).toEqual(
      FRANKY_COMBOS.map((c) => c.id).filter((id) => id !== 'nola-shield'),
    );
    expect(combosFor('OP18-021', mainOf('training:franky-trigger')).map((c) => c.id)).toContain(
      'nola-shield',
    );
  });
  it('the Sanji & Pudding list has no Zambai, so no Rush swap', () => {
    const seen = combosFor('OP18-021', PUDDING).map((c) => c.id);
    expect(seen).not.toContain('zambai-swap');
    expect(seen).toContain('franky-rest');
  });
  it('a Leader with no combos written has none', () => {
    expect(combosFor('OP17-039', [])).toEqual([]);
    expect(combosFor(null)).toEqual([]);
    expect(turnPlan('OP17-039', 1)).toBeNull();
  });
  it('every combo that names a lesson names a real one', () => {
    const lessons = FRANKY_LESSONS.map((l) => l.id);
    for (const c of FRANKY_COMBOS) if (c.lesson) expect(lessons, c.id).toContain(c.lesson);
    // And every lesson's combo exists.
    for (const l of FRANKY_LESSONS)
      if (l.combo)
        expect(
          FRANKY_COMBOS.map((c) => c.id),
          l.id,
        ).toContain(l.combo);
  });
});

describe('turns', () => {
  it('your own turn number, whoever went first', () => {
    expect(ownTurn(viewOf(start('free-stage')))).toBe(1); // game turn 2, going second
    expect(ownTurn(viewOf(start('franky-rest')))).toBe(4); // game turn 8
  });
  it('the plan for a turn; the last line stands for the later ones', () => {
    expect(turnPlan('OP18-021', 1)).toMatch(/searcher/i);
    expect(turnPlan('OP18-021', 4)).toMatch(/Franky/);
    expect(turnPlan('OP18-021', 9)).toBe(turnPlan('OP18-021', 5));
  });
  it('the table by turn puts each combo on the turn it starts', () => {
    const rows = combosByTurn('OP18-021', STANDARD);
    expect(rows.map((r) => r.turn)).toEqual([1, 2, 3, 4, 5]);
    expect(rows[0]!.combos.map((c) => c.id)).toEqual(['free-stage', 'stage-counter']);
    expect(rows[4]!.combos.map((c) => c.id)).toEqual(['luffy-lock']);
    expect(rows.flatMap((r) => r.combos)).toHaveLength(FRANKY_COMBOS.length - 1);
    expect(
      combosByTurn('OP18-021', mainOf('training:franky-trigger'))[0]!.combos.map((c) => c.id),
    ).toEqual(['free-stage', 'nola-shield', 'stage-counter']);
  });
});

describe('what is ready, from the lessons’ positions', () => {
  it('turn 1: the free Stage is ready, with the searcher first', () => {
    const v = viewOf(start('free-stage'));
    const c = get(v, 'free-stage')!;
    expect(c.state.ready).toBe(true);
    expect(ids(v, c.state.pieces)).toEqual([F.NAMI, F.LEADER, F.SHARK]);
    // Later combos are not looked for on turn 1.
    expect(now(v).map((x) => x.combo.id)).toEqual(['free-stage']);
  });

  it('only a Stage reads "Free Stage" on its chip; the searcher and the Leader read "Combo"', () => {
    const free = get(viewOf(start('free-stage')), 'free-stage')!.combo;
    expect(comboChip(free, F.SHARK)).toBe('Free Stage');
    expect(comboChip(free, F.NAMI)).toBe('Combo');
    expect(comboChip(free, F.LEADER)).toBe('Combo');
    expect(comboChip(free, null)).toBe('Combo');
    // A combo that names no card type keeps its words on every card.
    const swap = FRANKY_COMBOS.find((c) => c.id === 'zambai-swap')!;
    expect(comboChip(swap, F.SHARK)).toBe(swap.short);
  });

  it('once the Leader has been used this turn, the free Stage says so', () => {
    let state = start('free-stage');
    const act = (
      f: (a: ReturnType<typeof viewOf>['actions'][number], v: ProjectedView) => boolean,
    ) => {
      const v = viewOf(state);
      const a = v.actions.find((x) => f(x, v))!;
      expect(a).toBeTruthy();
      state = reduce(state, actionFromView(state, 'p1', a)).state;
    };
    act((a, v) => a.type === 'activate' && idOf(v, a.card) === F.LEADER);
    // The DON!! to return (asked only when there is a choice), the Stage, the DON!! it adds.
    for (let n = 0; n < 6 && viewOf(state).decision?.kind !== 'main'; n++) {
      const v = viewOf(state);
      const shark = v.actions.some(
        (a) => a.type === 'pick' && typeof a.choice === 'string' && idOf(v, a.choice) === F.SHARK,
      );
      act((a, w) =>
        shark
          ? a.type === 'pick' && typeof a.choice === 'string' && idOf(w, a.choice) === F.SHARK
          : a.type === 'pick',
      );
    }
    expect(viewOf(state).zones.p1.stage[0]?.card).toBe(F.SHARK);
    const c = get(viewOf(state), 'free-stage')!;
    expect(c.state.ready).toBe(false);
    // (The Stage's draw put Thousand Sunny in hand, so a Stage is there; the Leader is spent.)
    expect(c.state.missing).toEqual(['the Leader’s ability is used or has no DON!! to return']);
  });

  it('turn 3: the Rush swap is ready and shows the replacement Stage', () => {
    const v = viewOf(start('zambai-swap'));
    const c = get(v, 'zambai-swap')!;
    expect(c.state.ready).toBe(true);
    expect(ids(v, c.state.pieces)).toEqual([F.ZAMBAI, F.SHARK, F.HORSE]);
    // Franky is in hand but costs 6 with 6 DON!!: his combo is ready too; Luffy’s is not listed yet.
    expect(now(v).some((x) => x.combo.id === 'luffy-lock')).toBe(false);
  });

  it('turn 4: Franky’s rest and the attack with White Hobby Horse 1 are ready, on their Blocker', () => {
    const v = viewOf(start('franky-rest'));
    const rest = get(v, 'franky-rest')!;
    const horse = get(v, 'franky-horse')!;
    expect(rest.state.ready).toBe(true);
    expect(horse.state.ready).toBe(true);
    expect(ids(v, horse.state.pieces)).toEqual([F.FRANKY, F.HORSE, O.WANDA]);
    // No Zambai in this hand: said in words, not ready.
    const z = get(v, 'zambai-swap')!;
    expect(z.state.ready).toBe(false);
    expect(z.state.missing).toEqual(['no Zambai']);
    // Ready ones come first.
    const order = now(v).map((x) => x.state.ready);
    expect(order).toEqual([...order].sort((a, b) => Number(b) - Number(a)));
  });

  it('turn 5: Thousand Sunny’s second attack is ready with Franky at 7000', () => {
    const v = viewOf(start('sunny-double'));
    const c = get(v, 'sunny-double')!;
    expect(c.state.ready).toBe(true);
    expect(ids(v, c.state.pieces)).toEqual([F.FRANKY, F.SUNNY]);
  });

  it('a DON!! on Franky takes him out of Thousand Sunny’s reach', () => {
    let state = start('sunny-double');
    const v0 = viewOf(state);
    const give = v0.actions.find((a) => a.type === 'giveDon' && idOf(v0, a.target) === F.FRANKY)!;
    state = reduce(state, actionFromView(state, 'p1', give)).state;
    const v = viewOf(state);
    const c = get(v, 'sunny-double')!;
    // Nami (2000) is still a legal Character for it, so the combo stays ready on her, not on Franky.
    expect(ids(v, c.state.pieces)).not.toContain(F.FRANKY);
  });

  it('turn 5: Luffy’s lock is ready on their Blocker', () => {
    const v = viewOf(start('luffy-lock'));
    const c = get(v, 'luffy-lock')!;
    expect(c.state.ready).toBe(true);
    expect(ids(v, c.state.pieces)).toEqual([F.LUFFY, O.WANDA]);
  });

  it('nothing is judged when it is not the player’s decision', () => {
    // Their turn, their Main Phase: the player owes nothing.
    const v = viewOf(start('stage-counter'));
    expect(v.decision?.player).toBe('p2');
    expect(now(v)).toEqual([]);
  });
});

describe('Nola’s shield (the Trigger-proof tech list)', () => {
  const TECH = mainOf('training:franky-trigger');
  const position = (nola: 'hand' | 'field') =>
    createFromScenario({
      seed: 9,
      turn: 4,
      activePlayer: 'p1',
      firstPlayer: 'p2',
      p1: {
        leader: F.LEADER,
        life: [F.NAMI, F.NAMI],
        hand: nola === 'hand' ? ['OP15-069', F.SHARK] : [F.SHARK],
        characters: nola === 'field' ? ['OP15-069', F.ZORO] : [F.ZORO],
        deck: [F.GIANT, F.GIANT, F.GIANT],
        costArea: { active: 2, rested: 2 },
      },
      p2: { leader: O.LEADER, life: [O.ELMY], deck: [O.ELMY, O.ELMY, O.ELMY] },
      cards: lookup,
    }).state;
  const shield = (v: ProjectedView) =>
    combosNow(v, combosFor('OP18-021', TECH)).find((c) => c.combo.id === 'nola-shield')!;

  it('in hand: not ready, and it says to play her before attacking', () => {
    const c = shield(viewOf(position('hand')));
    expect(c.state.ready).toBe(false);
    expect(c.state.missing).toEqual(['Nola is in your hand: play her before you attack']);
  });
  it('on the field with DON!!: ready, on Nola and the Characters she covers', () => {
    const v = viewOf(position('field'));
    const c = shield(v);
    expect(c.state.ready).toBe(true);
    expect(ids(v, c.state.pieces)).toEqual(['OP15-069', F.ZORO]);
  });
});
