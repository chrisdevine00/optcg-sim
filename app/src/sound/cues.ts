/**
 * Which moments make a sound (docs/design/sound.md). It reads what the engine said happened, as the
 * screen's player may see it, by its kind, its zones and whose it is; never which card it was. So a
 * sound says nothing that is not on the table: a card drawn sounds the same whatever it is.
 */
import type { GameEvent } from '@optcg/engine';
import type { Heard } from './index.ts';
import type { Cue } from './synth.ts';

/** `rank`: what gives way when too much happens at once. `lead`: ms before another may follow. `small`: only when it is quiet. */
export const CUES: Record<Cue, { rank: number; lead?: number; small?: true }> = {
  win: { rank: 9 },
  loss: { rank: 9 },
  ko: { rank: 8, lead: 200 },
  hitMe: { rank: 7, lead: 240 },
  hitThem: { rank: 7, lead: 240 },
  trigger: { rank: 6, lead: 240 },
  myTurn: { rank: 6, lead: 340 },
  theirTurn: { rank: 6, lead: 340 },
  step: { rank: 6 },
  notYet: { rank: 6 },
  block: { rank: 5 },
  counter: { rank: 5 },
  attack: { rank: 4, lead: 200 },
  play: { rank: 3, lead: 160, small: true },
  don: { rank: 2, small: true },
  draw: { rank: 1, small: true },
  rest: { rank: 0, small: true },
};

/** One thing that happened makes this many sounds at most: the ones that matter, in their order. */
const MOST = 2;

export function cuesFor(m: Heard): Cue[] {
  if (m.k === 'over') return [m.won ? 'win' : 'loss'];
  if (m.k === 'judged') return [m.good ? 'step' : 'notYet'];
  if (m.k === 'byHand')
    return [
      m.chore === 'draw' || m.chore === 'life'
        ? 'draw'
        : m.chore === 'stand' || m.chore === 'turn' || m.chore === 'move'
          ? 'rest'
          : 'don',
    ];

  const { events, me } = m;
  // Two players at one screen: the turn that starts is always "yours", and a hit is a hit.
  const mine = (p: unknown) => m.shared || p === me;
  const out: Cue[] = [];
  const add = (c: Cue) => {
    if (!out.includes(c)) out.push(c);
  };
  const hit = (p: unknown) => add(!m.shared && p === me ? 'hitMe' : 'hitThem');
  const turn = events.findLast((e) => e.type === 'TurnStarted');
  if (m.skipping) {
    // Skipped to the player's own turn: that alone is heard. A watched game skips to its end.
    if (turn && mine(turn.player) && !m.watching) add('myTurn');
    return out;
  }
  for (const e of events) {
    const c = cueOf(e);
    if (c === 'hit') hit(e.owner ?? e.player);
    // What the start of a turn does (refresh, draw, DON!!) is the turn's own sound; yours is
    // followed by the card you draw.
    else if (c === 'draw' && turn && e.owner !== me) continue;
    // Steps the player does by hand sound as they are done.
    else if (c && !(m.held && (c === 'draw' || c === 'rest') && isOwn(e, me))) add(c);
    else if (e === turn) add(mine(e.player) ? 'myTurn' : 'theirTurn');
  }
  // The hit at 0 Life takes no card: it ends the game.
  const last = events.find((e) => e.type === 'DamageDealt');
  if (last && events.some((e) => e.type === 'GameEnded')) hit(last.player);
  if (out.length <= MOST) return out;
  const keep = [...out].sort((a, b) => CUES[b].rank - CUES[a].rank).slice(0, MOST);
  return out.filter((c) => keep.includes(c));
}

/** (A rested card is named, not its owner: by hand, what is rested by an effect waits either way.) */
const isOwn = (e: GameEvent, me: string) => e.type === 'Rested' || e.owner === me;

function cueOf(e: GameEvent): Cue | 'hit' | null {
  switch (e.type) {
    case 'CardMoved':
      if (e.from === 'life' && ['damage', 'banish', 'trigger'].includes(String(e.reason)))
        return 'hit';
      return e.from === 'deck' && e.to === 'hand' && e.reason !== 'setup' ? 'draw' : null;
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
