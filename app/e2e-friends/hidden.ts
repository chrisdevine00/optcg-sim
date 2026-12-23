/** Nothing hidden reached a player over the wire, nor their page (wire-check.ts). */
import { execFileSync } from 'node:child_process';
import { expect } from '@playwright/test';
import type { PlayerId } from '@optcg/engine';
import type { SessionRecord } from '../src/session/index.ts';
import type { GameServerMsg } from '../../server/src/protocol.ts';
import type { Frame, Look, Player } from './player.ts';

export interface Question {
  me: PlayerId;
  frames: Frame[];
  looks: Look[];
  record: SessionRecord;
}
export interface Answer {
  problems: string[];
  /** Positions compared, and names looked for in the pages. */
  states: number;
  names: number;
  /** In the other hand when this frame came: a card never shown so far, and one of which only a copy was. */
  secret: { frame: number; card: string } | null;
  copy: { frame: number; card: string } | null;
}

const ask = (question: Question): Answer =>
  JSON.parse(
    execFileSync('node', ['--import', 'tsx', 'app/e2e-friends/wire-check.ts'], {
      input: JSON.stringify(question),
      maxBuffer: 1 << 28,
    }).toString(),
  ) as Answer;

/** The same frames, but for one position in which the first hidden card of the other hand is named. */
function withLeak(frames: Frame[], { frame, card }: { frame: number; card: string }): Frame[] {
  const out = [...frames];
  const msg = JSON.parse(out[frame]!.text) as Extract<GameServerMsg, { t: 'state' }>;
  const hand = msg.snapshot.view.zones[msg.seat === 'p1' ? 'p2' : 'p1'].hand;
  (hand.find((c) => c.card === null)! as { card: string | null }).card = card;
  out[frame] = { ...out[frame]!, text: JSON.stringify(msg) };
  return out;
}

/** Of a whole game without rewinds: all frames from its start on, whatever browser they came to. */
export function expectNothingHidden({ name, frames, looks, over }: Player): void {
  const messages = frames.map(({ text }) => JSON.parse(text) as GameServerMsg);
  const { seat } = messages.find((msg) => msg.t === 'state')!;
  const question = { me: seat, frames, looks, record: over!.record };
  const { problems, states, names, secret, copy } = ask(question);
  expect(problems, `what ${name} was not to know`).toEqual([]);
  expect(states).toBeGreaterThan(20);
  if (looks.length) expect(names).toBeGreaterThan(20);
  // And it would have been found: a new card, and one more copy of a card that was shown.
  for (const leak of [secret, copy]) {
    if (!leak) continue;
    const found = ask({ ...question, frames: withLeak(frames, leak) }).problems;
    expect(found.join('\n')).toContain(`frame ${leak.frame} (game, state): ${leak.card} in `);
  }
  expect(secret).not.toBeNull();
}
