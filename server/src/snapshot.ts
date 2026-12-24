/** What one seat is sent of a game: its projections, and nothing else from the session. */
import type { PlayerId } from '@optcg/engine';
import type { GameSession } from '../../app/src/session/index.ts';
import type { SeatSnapshot } from './protocol.ts';

export function snapshotFor(
  session: GameSession,
  seat: PlayerId,
  names: Record<PlayerId, string>,
): SeatSnapshot {
  return {
    view: session.view(seat),
    search: session.searchView(seat),
    actionCount: session.actionCount,
    decider: session.decider(),
    log: session.log(seat),
    slots: { p1: session.characterSlots('p1'), p2: session.characterSlots('p2') },
    rewound: session.rewound,
    names,
    turns: session.turns(),
  };
}
