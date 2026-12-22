/**
 * The side panel is a stack (docs/superpowers/specs/2026-12-22-rail-stack-design.md): card details,
 * the event log, the coach, then what the player must read or answer. Every section gets its place
 * here, one under the other, so none can be drawn over another. What the player must read never
 * gives way; the log goes first, then the coach shrinks, then the main panel's spare height.
 */
import type { SectionMode } from './sections.ts';

/** A section's title bar: all that is left of a minimized section. */
export const BAR_H = 32;
/** Under this the card details are their title bar only. */
export const DETAILS_MIN = 96;
const GAP = 4;
/** The log's title bar and one line. */
const LOG_MIN = 58;
/** The details give the log a line only while this much is left for them. */
const DETAILS_GOOD = 200;

export interface Span {
  top: number;
  h: number;
}

export interface StackIn {
  /** The column, in the rail's own pixels: under the notice, to the rail's foot. */
  top: number;
  end: number;
  /** The height the card details want; null when no card is shown. */
  details: number | null;
  detailsMax: number;
  log: SectionMode;
  coach: number;
  coachMin: number;
  /** The decision, tutorial, Study or Watch panel, its buttons included. */
  main: number;
  /** What of it must stay in sight. */
  mainMin: number;
}

export interface StackOut {
  /** The most the card details may take, whatever they want. */
  detailsMax: number;
  details: Span | null;
  log: Span;
  coach: Span;
  main: Span;
}

export function railStack(s: StackIn): StackOut {
  const coachMin = Math.min(s.coach, s.coachMin);
  const mainMin = Math.min(s.main, s.mainMin);
  const free = s.end - s.top - mainMin - coachMin - 2 * GAP;
  // The latest move stays in sight while the details still have a readable height.
  const forLog = s.log === 'open' && s.end - s.top > s.main + s.coach ? LOG_MIN : 0;
  const room = Math.min(s.detailsMax, free - forLog >= DETAILS_GOOD ? free - forLog : free);
  const detailsMax = room < DETAILS_MIN ? BAR_H : room;
  const details =
    s.details === null ? null : { top: s.top + GAP, h: Math.min(s.details, detailsMax) };
  const below = details ? details.top + details.h + GAP : s.top;
  const mainTop = Math.min(s.end, Math.max(s.end - s.main, below + coachMin));
  const coachTop = Math.max(mainTop - s.coach, below);
  const spare = Math.max(0, coachTop - below);
  const logH =
    s.log === 'off'
      ? 0
      : s.log === 'min'
        ? spare < BAR_H
          ? 0
          : BAR_H
        : details && spare < LOG_MIN
          ? 0
          : spare;
  return {
    detailsMax,
    details,
    log: { top: below, h: logH },
    coach: { top: coachTop, h: Math.max(0, mainTop - coachTop) },
    main: { top: mainTop, h: s.end - mainTop },
  };
}
