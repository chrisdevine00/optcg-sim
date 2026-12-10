/**
 * A deck's combos, by the turn to look for them (owner, 2026-12-05: "a way to highlight combos that
 * I should be looking for on specific turns"). A combo is a named line of two or three cards, the
 * turn of yours it first comes up, and a check of the player's own view that says whether its
 * pieces are there now.
 *
 * Nothing here decides a rule. A combo is "ready" only when the engine itself offers its first
 * action (`view.actions`: the play, the activation or the attack), so cost, once-per-turn and
 * summoning sickness are the engine's answer; the rest is which cards are where. The coach's Combos
 * tab and the chips on the board read this, and `/train/<deck>` lists it by turn.
 *
 * The lines are our reasoning from card text (no written guide exists for OP18-021), the same lines
 * the board lessons teach (lines/franky.ts).
 */
import type { Action, ProjectedView, ViewCard } from '@optcg/engine';

export interface ComboState {
  ready: boolean;
  /** Handles of the cards to light, in the order the line uses them. */
  pieces: string[];
  /** What is not there yet, in words ("no Stage in hand"). Empty when ready. */
  missing: string[];
}

export interface Combo {
  id: string;
  name: string;
  /** A word or two for the chip on a card. */
  short: string;
  /**
   * The cards whose chip reads `short`. The combo's other cards read "Combo": a chip that names a
   * card type ("Free Stage") must not sit on a card of another type (owner, 2026-12-09).
   */
  shortOn?: readonly string[];
  /** The first turn of yours it can come up. */
  fromTurn: number;
  /** Looked for on the opponent's turn (a defence) rather than yours. */
  defence?: boolean;
  steps: readonly string[];
  why: string;
  /** Cards the combo needs: a list that runs none of one does not see the combo. */
  cards: readonly (string | readonly string[])[];
  /** The board lesson that teaches it (lines/). */
  lesson?: string;
  find(v: ProjectedView): ComboState;
}

// -----------------------------------------------------------------------------------------------
// Reading the view
// -----------------------------------------------------------------------------------------------

type Zone = keyof ProjectedView['zones']['p1'];
const foe = (v: ProjectedView): 'p1' | 'p2' => (v.player === 'p1' ? 'p2' : 'p1');
const mine = (v: ProjectedView, z: Zone): ViewCard[] => v.zones[v.player][z];
const theirs = (v: ProjectedView, z: Zone): ViewCard[] => v.zones[foe(v)][z];
const inZone = (v: ProjectedView, z: Zone, ids: readonly string[]): ViewCard[] =>
  mine(v, z).filter((c) => c.card !== null && ids.includes(c.card));
const offers = (v: ProjectedView, f: (a: Action) => boolean): boolean => v.actions.some(f);
const canPlay = (v: ProjectedView, c: ViewCard | undefined): boolean =>
  !!c && offers(v, (a) => a.type === 'playCard' && a.card === c.handle);
const canActivate = (v: ProjectedView, c: ViewCard | undefined): boolean =>
  !!c && offers(v, (a) => a.type === 'activate' && a.card === c.handle);
const canAttack = (v: ProjectedView, c: ViewCard | undefined): boolean =>
  !!c && offers(v, (a) => a.type === 'attack' && a.attacker === c.handle);
const handles = (...cs: (ViewCard | undefined)[]): string[] =>
  cs.flatMap((c) => (c ? [c.handle] : []));
const state = (pieces: string[], missing: string[]): ComboState => ({
  ready: missing.length === 0,
  pieces,
  missing,
});

/** The words for a combo's chip on one card (`cardId` null: a card whose face is not known). */
export const comboChip = (combo: Combo, cardId: string | null | undefined): string =>
  !combo.shortOn || (!!cardId && combo.shortOn.includes(cardId)) ? combo.short : 'Combo';

/** Your own turn number: turn 1 is your first, whoever went first. */
export const ownTurn = (v: ProjectedView): number => Math.ceil(v.turn.number / 2);

// -----------------------------------------------------------------------------------------------
// Franky (OP18-021)
// -----------------------------------------------------------------------------------------------

const F = {
  LEADER: 'OP18-021',
  FRANKY: 'OP18-034',
  ZAMBAI: 'OP18-066',
  FAMILY: 'OP18-072',
  LUFFY: 'OP18-118',
  SUNNY: 'OP18-075',
  SHARK: 'OP18-076',
  HORSE: 'OP18-077',
  MERRY: 'OP18-078',
  NOLA: 'OP15-069',
} as const;
const STAGES = [F.SUNNY, F.SHARK, F.HORSE, F.MERRY] as const;
const SEARCHERS = ['EB02-017', 'PRB02-012', 'OP09-069', 'OP18-061'] as const;
/** Straw Hat Crew Characters of the Franky lists with 7000 power or less printed. */
const SUNNY_TARGETS = [
  'OP18-034',
  'EB02-061',
  'ST18-004',
  'OP18-031',
  'EB02-017',
  'PRB02-012',
  'OP07-064',
  'EB02-035',
] as const;

const leaderOf = (v: ProjectedView) => mine(v, 'leader')[0];
const stageOut = (v: ProjectedView) => mine(v, 'stage')[0];
const stageInHand = (v: ProjectedView) => inZone(v, 'hand', STAGES)[0];
const theirCharacters = (v: ProjectedView, maxCost?: number) =>
  theirs(v, 'characters').filter((c) => maxCost === undefined || (c.cost ?? 99) <= maxCost);
const blockerFirst = (cs: ViewCard[]): ViewCard | undefined =>
  cs.find((c) => c.keywords.includes('Blocker') && !c.rested) ??
  [...cs].sort((a, b) => (b.power ?? 0) - (a.power ?? 0))[0];

export const FRANKY_COMBOS: readonly Combo[] = [
  {
    id: 'free-stage',
    name: 'A free Stage from the Leader',
    short: 'Free Stage',
    shortOn: STAGES,
    fromTurn: 1,
    steps: [
      'Spend DON!! first: a searcher is ideal.',
      'Leader: return a rested DON!!.',
      'Play a Stage from your hand: draw 1, and 1 DON!! comes back rested.',
    ],
    why: 'A card and a Stage for nothing, every turn you hold a Stage.',
    cards: [STAGES],
    lesson: 'free-stage',
    find(v) {
      const leader = leaderOf(v);
      const stage = stageInHand(v);
      const searcher = inZone(v, 'hand', SEARCHERS).find((c) => canPlay(v, c));
      const missing: string[] = [];
      if (!stage) missing.push('no Stage in your hand');
      if (!canActivate(v, leader))
        missing.push('the Leader’s ability is used or has no DON!! to return');
      return state(handles(searcher, leader, stage), missing);
    },
  },
  {
    id: 'zambai-swap',
    name: 'Zambai: trade your Stage for Rush, then replace it',
    short: 'Rush swap',
    fromTurn: 3,
    steps: [
      'Play Zambai.',
      'Zambai: K.O. your Stage. He gains Rush.',
      'Attack with him this turn.',
      'Leader: play the next Stage from your hand.',
    ],
    why: 'A 6000 attacker on the turn it is played, and the Stage is back if you hold another.',
    cards: [F.ZAMBAI],
    lesson: 'zambai-swap',
    find(v) {
      const out = stageOut(v);
      const inHand = inZone(v, 'hand', [F.ZAMBAI])[0];
      const onField = inZone(v, 'characters', [F.ZAMBAI]).find((c) => canActivate(v, c));
      const zambai = onField ?? inHand;
      const missing: string[] = [];
      if (!onField && !inHand) missing.push('no Zambai');
      else if (!onField && !canPlay(v, inHand)) missing.push('not enough DON!! for Zambai (5)');
      if (!out) missing.push('no Stage on the field to K.O.');
      // The replacement is a bonus: shown when it is there, never required.
      const next = canActivate(v, leaderOf(v)) ? stageInHand(v) : undefined;
      return state(handles(zambai, out, next), missing);
    },
  },
  {
    id: 'family-minus',
    name: 'The Franky Family: trade your Stage for −3000',
    short: '−3000 swap',
    fromTurn: 3,
    steps: [
      'Play The Franky Family (a Blocker).',
      'Its ability, the turn it is played: K.O. your Stage, and one of their Characters gets −3000.',
      'Attack that Character, or let the Leader play the next Stage.',
    ],
    why: 'A Blocker, and −3000 turns an even fight into a K.O.',
    cards: [F.FAMILY],
    find(v) {
      const out = stageOut(v);
      const family = inZone(v, 'hand', [F.FAMILY])[0];
      const target = blockerFirst(theirCharacters(v));
      const missing: string[] = [];
      if (!family) missing.push('no The Franky Family in your hand');
      else if (!canPlay(v, family)) missing.push('not enough DON!! for The Franky Family (5)');
      if (!out) missing.push('no Stage on the field to K.O.');
      if (!target) missing.push('they have no Character');
      return state(handles(family, out, target), missing);
    },
  },
  {
    id: 'franky-rest',
    name: 'Franky: a free card, then rest a Character',
    short: 'Rest',
    fromTurn: 3,
    steps: [
      'Play Franky (6).',
      'His free card: a cost-5-or-less body from your hand, or a Stage if none is out.',
      'With a Stage out he rests one of their Characters of cost 6 or less: take their Blocker.',
    ],
    why: 'Two bodies for 6 DON!!, and their Blocker cannot block this turn.',
    cards: [F.FRANKY],
    lesson: 'franky-rest',
    find(v) {
      const franky = inZone(v, 'hand', [F.FRANKY])[0];
      const stage = stageOut(v) ?? stageInHand(v);
      const target = blockerFirst(theirCharacters(v, 6).filter((c) => !c.rested));
      const missing: string[] = [];
      if (!franky) missing.push('no Franky (6 cost) in your hand');
      else if (!canPlay(v, franky)) missing.push('not enough DON!! for Franky (6)');
      if (!stage) missing.push('no Stage on the field or in your hand');
      if (!target) missing.push('they have no active Character of cost 6 or less');
      return state(handles(franky, stage, target), missing);
    },
  },
  {
    id: 'franky-horse',
    name: 'Franky rests it, White Hobby Horse 1 lets him attack it',
    short: 'Rest + attack',
    fromTurn: 3,
    steps: [
      'Play Franky and rest one of their Characters.',
      'White Hobby Horse 1: Franky gains Rush: Character.',
      'Attack the rested Character with Franky (7000).',
    ],
    why: 'Removes a Character of 7000 power or less on the turn Franky comes down.',
    cards: [F.FRANKY, F.HORSE],
    lesson: 'franky-rest',
    find(v) {
      const franky = inZone(v, 'hand', [F.FRANKY])[0];
      const out = stageOut(v);
      // On the field and not used yet, or in hand for Franky to play as his free card.
      const horse =
        out?.card === F.HORSE && !out.rested
          ? out
          : !out
            ? inZone(v, 'hand', [F.HORSE])[0]
            : undefined;
      const target = blockerFirst(
        theirCharacters(v, 6).filter((c) => !c.rested && (c.power ?? 0) <= 7000),
      );
      const missing: string[] = [];
      if (!franky) missing.push('no Franky (6 cost) in your hand');
      else if (!canPlay(v, franky)) missing.push('not enough DON!! for Franky (6)');
      if (!horse)
        missing.push(
          'White Hobby Horse 1 is not ready (active on the field, or in hand with no Stage out)',
        );
      if (!target)
        missing.push('they have no active Character of cost 6 or less and 7000 power or less');
      return state(handles(franky, horse, target), missing);
    },
  },
  {
    id: 'sunny-double',
    name: 'Thousand Sunny: one Character attacks twice',
    short: 'Attack twice',
    fromTurn: 4,
    steps: [
      'Attack with a Straw Hat Crew Character at 7000 power or less: no DON!! on it yet.',
      'Thousand Sunny: return 2 rested DON!! and set it active.',
      'Now give it DON!! and attack again.',
    ],
    why: 'An extra attack for 2 DON!!: the hit that closes a game.',
    cards: [F.SUNNY],
    lesson: 'sunny-double',
    find(v) {
      const sunny = stageOut(v)?.card === F.SUNNY ? stageOut(v) : undefined;
      const attacker = inZone(v, 'characters', SUNNY_TARGETS)
        .filter((c) => (c.power ?? 0) <= 7000 && (canAttack(v, c) || c.rested))
        .sort((a, b) => (b.power ?? 0) - (a.power ?? 0))[0];
      const missing: string[] = [];
      if (!sunny) missing.push('Thousand Sunny is not on the field');
      else if (!canActivate(v, sunny))
        missing.push('Thousand Sunny is used, or you have fewer than 2 DON!!');
      if (!attacker)
        missing.push('no Straw Hat Crew Character at 7000 power or less that can attack');
      return state(handles(attacker, sunny), missing);
    },
  },
  {
    id: 'merry-push',
    name: 'Mini-Merry: +1000 on up to four attackers',
    short: '+1000 each',
    fromTurn: 3,
    steps: [
      'Before you attack, use Mini-Merry.',
      'Give 1 rested DON!! each to up to 4 of your Leader and Characters.',
      'Attack: each is +1000 this turn, with DON!! you had already spent.',
    ],
    why: 'Up to +4000 across the board for free on the turn you push.',
    cards: [F.MERRY],
    find(v) {
      const merry = stageOut(v)?.card === F.MERRY ? stageOut(v) : undefined;
      const attackers = [leaderOf(v), ...mine(v, 'characters')].filter((c) => canAttack(v, c));
      const missing: string[] = [];
      if (!merry) missing.push('Mini-Merry is not on the field');
      else if (!canActivate(v, merry)) missing.push('Mini-Merry is used this turn');
      if (attackers.length < 2) missing.push('fewer than two attackers ready');
      if (merry && v.don[v.player].rested === 0) missing.push('no rested DON!! to give');
      return state(handles(merry, ...attackers.slice(0, 4)), missing);
    },
  },
  {
    id: 'luffy-lock',
    name: 'Monkey.D.Luffy: take their Blocker out of the turn',
    short: 'Lock',
    fromTurn: 5,
    steps: [
      'Play Monkey.D.Luffy (9) and set 3 DON!! active.',
      'Choose their Blocker: it cannot be rested, so it cannot block (or attack next turn).',
      'Attack with the 3 DON!! you got back.',
    ],
    why: 'A 10000 body that costs 6 in effect and removes a Blocker from the turn you win.',
    cards: [F.LUFFY],
    lesson: 'luffy-lock',
    find(v) {
      const luffy = inZone(v, 'hand', [F.LUFFY])[0];
      const target = blockerFirst(theirCharacters(v).filter((c) => !c.rested));
      const missing: string[] = [];
      if (!luffy) missing.push('no Monkey.D.Luffy (9 cost) in your hand');
      else if (!canPlay(v, luffy)) missing.push('not enough DON!! for Monkey.D.Luffy (9)');
      if (!target) missing.push('they have no active Character');
      return state(handles(luffy, target), missing);
    },
  },
  {
    id: 'nola-shield',
    name: 'Nola: 1 DON!! instead of losing a Character',
    short: 'Shield',
    fromTurn: 1,
    steps: [
      'Play Nola (1 DON!!) before you attack into their Life.',
      'When a Trigger or an effect would remove a Character of yours with 7000 base power or less, return 1 DON!! instead: choose a rested one.',
      'One DON!! covers every such Character one effect removes at once.',
    ],
    why: 'It works on your own turn, which is when a Life Trigger fires. It does not stop a Character being rested.',
    cards: [F.NOLA],
    find(v) {
      const out = inZone(v, 'characters', [F.NOLA])[0];
      const inHand = inZone(v, 'hand', [F.NOLA])[0];
      const covered = mine(v, 'characters')
        .filter((c) => c.card !== F.NOLA)
        .slice(0, 3);
      const missing: string[] = [];
      if (!out && inHand)
        missing.push(
          canPlay(v, inHand)
            ? 'Nola is in your hand: play her before you attack'
            : 'Nola is in your hand, and you have no DON!! left to play her',
        );
      else if (!out) missing.push('no Nola');
      if (out && v.don[v.player].active + v.don[v.player].rested + v.don[v.player].given === 0)
        missing.push('no DON!! on your field to return');
      return state(handles(out ?? inHand, ...covered), missing);
    },
  },
  {
    id: 'stage-counter',
    name: 'Stages are +3000 Counters',
    short: '+3000',
    fromTurn: 1,
    defence: true,
    steps: [
      'Shark Submerge 3 on the field: rest it for +1000 when it asks.',
      'Each Stage in your hand is a +3000 Counter.',
      'Beat the attack by 1000, no more: a tie goes to the attacker.',
    ],
    why: 'The cards your engine draws are also your defense.',
    cards: [STAGES],
    lesson: 'stage-counter',
    find(v) {
      const stages = inZone(v, 'hand', STAGES);
      const usable = stages.filter((c) =>
        offers(v, (a) => a.type === 'counter' && a.card === c.handle),
      );
      const missing: string[] = [];
      if (stages.length === 0) missing.push('no Stage in your hand');
      else if (usable.length === 0) missing.push('no Counter Step now');
      return state(handles(...(usable.length ? usable : stages)), missing);
    },
  },
];

/** What the turn is for, in a line: the guide's plan by turn, cut to what to look for. */
const FRANKY_TURNS: readonly string[] = [
  'A searcher, then a free Stage from the Leader.',
  'Iceburg or a second searcher. Replace the Stage for another card if you hold two.',
  'Zoro-Juurou or Nico Robin. The Franky Family or Zambai once a Stage is out.',
  'Franky: his free card, and rest their Blocker.',
  'Monkey.D.Luffy, and count for the win. Hold two Stages as Counters.',
];

const BY_LEADER: Record<string, { combos: readonly Combo[]; turns: readonly string[] }> = {
  'OP18-021': { combos: FRANKY_COMBOS, turns: FRANKY_TURNS },
};

/**
 * The combos of a Leader that a list can make: with `main` (the list's card ids), a combo whose
 * cards the list does not run is left out. An alternative group (`[a, b]`) needs one of them.
 */
export function combosFor(leaderId: string | null | undefined, main?: readonly string[]): Combo[] {
  const all = BY_LEADER[leaderId ?? '']?.combos ?? [];
  if (!main) return [...all];
  return all.filter((c) =>
    c.cards.every((need) =>
      typeof need === 'string' ? main.includes(need) : need.some((id) => main.includes(id)),
    ),
  );
}

/** The line for one of your turns ("turn 4: Franky…"); the last line stands for every later turn. */
export function turnPlan(leaderId: string | null | undefined, turn: number): string | null {
  const t = BY_LEADER[leaderId ?? '']?.turns;
  if (!t || t.length === 0 || turn < 1) return null;
  return t[Math.min(turn, t.length) - 1]!;
}

export interface ComboNow {
  combo: Combo;
  state: ComboState;
}

/**
 * What to look for now: on your turn, the combos from this turn's number or earlier; on theirs, the
 * defences. Ready ones first, then in the list's order. Empty when the view is not the player's
 * decision (nothing is judged from a position the player cannot act in).
 */
export function combosNow(v: ProjectedView, combos: readonly Combo[]): ComboNow[] {
  if (v.result || v.decision?.player !== v.player) return [];
  const myTurn = v.turn.activePlayer === v.player;
  const kind = v.decision.kind;
  if (myTurn ? kind !== 'main' || v.battle !== null : kind !== 'counter' && kind !== 'block')
    return [];
  const turn = ownTurn(v);
  return combos
    .filter((c) => (myTurn ? !c.defence && c.fromTurn <= turn : !!c.defence))
    .map((combo) => ({ combo, state: combo.find(v) }))
    .sort((a, b) => Number(b.state.ready) - Number(a.state.ready));
}

/** The combos a list can make, grouped by the turn they first come up (the Train page's table). */
export function combosByTurn(
  leaderId: string,
  main: readonly string[],
): { turn: number; plan: string | null; combos: Combo[] }[] {
  const combos = combosFor(leaderId, main);
  const turns = BY_LEADER[leaderId]?.turns.length ?? 0;
  const out: { turn: number; plan: string | null; combos: Combo[] }[] = [];
  for (let t = 1; t <= turns; t++)
    out.push({
      turn: t,
      plan: turnPlan(leaderId, t),
      combos: combos.filter((c) => c.fromTurn === t),
    });
  return out;
}
