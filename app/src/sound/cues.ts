/**
 * Which moments make a sound (docs/design/sound.md). It reads what the engine said happened, as the
 * screen's player may see it, by its kind, its zones and whose it is; never which card it was. So a
 * sound says nothing that is not on the table: a card drawn sounds the same whatever it is.
 */
import type { GameEvent } from '@optcg/engine';
import type { DiceMoment } from '../play/dice/moments.ts';
import type { Heard } from './index.ts';

/** Every sound, by its moment. Each has one to four recordings in files/ (`<cue>.<n>.m4a`). */
export type Cue =
  | ('win' | 'loss' | 'ko' | 'hit' | 'trigger' | 'turn' | 'step' | 'notYet' | 'block' | 'counter')
  | ('attack' | 'effect' | 'play' | 'flip' | 'shuffle' | 'deal' | 'don' | 'draw' | 'rest')
  | ('dicePick' | 'diceThrow' | 'diceHit' | 'diceSettle');

interface Rule {
  /** What gives way when too much happens at once. */
  rank: number;
  /** Milliseconds before another may follow, and before the same one again. */
  lead?: number;
  again?: number;
  /** Only when it is quiet. */
  small?: true;
}
export const CUES: Record<Cue, Rule> = {
  win: { rank: 9 },
  loss: { rank: 9 },
  ko: { rank: 8, lead: 200 },
  hit: { rank: 7, lead: 240 },
  trigger: { rank: 6, lead: 240 },
  turn: { rank: 6, lead: 340 },
  step: { rank: 6 },
  notYet: { rank: 6 },
  block: { rank: 5 },
  counter: { rank: 5 },
  attack: { rank: 4, lead: 200 },
  play: { rank: 3, lead: 160, small: true },
  effect: { rank: 2.5, lead: 160 },
  // (Long: what follows starts while the cards still riffle.)
  shuffle: { rank: 2.2, lead: 450, again: 1500 },
  deal: { rank: 2.1, lead: 300 },
  don: { rank: 2, small: true },
  flip: { rank: 1.5, small: true },
  draw: { rank: 1, small: true },
  rest: { rank: 0, small: true },
  // Two dice bounce at once, and a bounce is over in a tenth of a second.
  dicePick: { rank: 1 },
  diceThrow: { rank: 1, lead: 40, again: 120 },
  diceHit: { rank: 1, lead: 35, again: 60 },
  diceSettle: { rank: 1, lead: 60, again: 150 },
};

/** One thing that happened makes this many sounds at most: the ones that matter, in their order. */
const MOST = 2;

const DICE: Record<DiceMoment['k'], Cue[]> = {
  lift: ['dicePick'],
  throw: ['diceThrow'],
  hit: ['diceHit'],
  rest: ['diceSettle'],
  // (Who won is said, not sounded.)
  result: [],
};

export function cuesFor(m: Heard): Cue[] {
  if (m.k === 'over') return [m.won ? 'win' : 'loss'];
  if (m.k === 'judged') return [m.good ? 'step' : 'notYet'];
  if (m.k === 'dice') return DICE[m.m.k];
  if (m.k === 'byHand')
    return [
      m.chore === 'draw' || m.chore === 'life'
        ? 'draw'
        : m.chore === 'stand' || m.chore === 'move'
          ? 'rest'
          : m.chore === 'turn'
            ? 'flip'
            : 'don',
    ];

  const { events, me } = m;
  // Two players at one screen: the turn that starts is always "yours".
  const mine = (p: unknown) => m.shared || p === me;
  const out: Cue[] = [];
  const add = (c: Cue) => {
    if (!out.includes(c)) out.push(c);
  };
  const turn = events.findLast((e) => e.type === 'TurnStarted');
  if (m.skipping) {
    // Skipped to the player's own turn: that alone is heard. A watched game skips to its end.
    if (turn && mine(turn.player) && !m.watching) add('turn');
    return out;
  }
  // A first hand, or a new one, is dealt; to the engine its cards are drawn like any other.
  const first = events.some((e) => e.type === 'FirstPlayerChosen' || e.type === 'Mulligan');
  for (const e of events) {
    const kind = cueOf(e);
    const c = first && kind === 'draw' ? 'deal' : kind;
    // What the start of a turn does (refresh, draw, DON!!) is the turn's own sound; yours is
    // followed by the card you draw.
    if (c === 'draw' && turn && e.owner !== me) continue;
    // Steps the player does by hand sound as they are done.
    else if (c && !(m.held && (c === 'draw' || c === 'rest') && isOwn(e, me))) add(c);
    else if (e === turn) add('turn');
  }
  // The hit at 0 Life takes no card: it ends the game.
  const last = events.find((e) => e.type === 'DamageDealt');
  if (last && events.some((e) => e.type === 'GameEnded')) add('hit');
  // A Counter's or a Trigger's effect is that Counter or Trigger, already heard.
  const heard = out.filter(
    (c) => c !== 'effect' || !(out.includes('counter') || out.includes('trigger')),
  );
  if (heard.length <= MOST) return heard;
  const keep = [...heard].sort((a, b) => CUES[b].rank - CUES[a].rank).slice(0, MOST);
  return heard.filter((c) => keep.includes(c));
}

/** (A rested card is named, not its owner: by hand, what is rested by an effect waits either way.) */
const isOwn = (e: GameEvent, me: string) => e.type === 'Rested' || e.owner === me;

function cueOf(e: GameEvent): Cue | null {
  switch (e.type) {
    case 'CardMoved':
      if (e.from === 'life' && ['damage', 'banish', 'trigger'].includes(String(e.reason)))
        return 'hit';
      if (e.from !== 'deck' || e.to !== 'hand') return null;
      return 'draw';
    // The decks are shuffled before the first hands are dealt.
    case 'FirstPlayerChosen':
    case 'Shuffled':
      return 'shuffle';
    case 'LifePlaced':
      return 'deal';
    case 'CardRevealed':
    case 'LifeTurnedFaceDown':
      return 'flip';
    case 'EffectActivated':
      return 'effect';
    case 'CardPlayed':
      return 'play';
    case 'EventActivated':
      return e.timing === 'counter' ? 'counter' : 'play';
    case 'DonGiven':
    case 'DonMoved':
      return 'don';
    case 'DonPlaced':
      return e.by === 'effect' ? 'don' : null;
    case 'Rested':
      // An attack, a Blocker and a cost rest their card too: those have their own sound.
      return e.reason === 'effect' ? 'rest' : null;
    case 'AttackDeclared':
      return 'attack';
    case 'BlockerActivated':
      return 'block';
    case 'CounterPlayed':
      return 'counter';
    case 'KO':
      return 'ko';
    case 'TriggerRevealed':
      return 'trigger';
    default:
      return null;
  }
}
