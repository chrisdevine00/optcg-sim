/**
 * Which sections of the side panel are open, minimized to their title bar, or removed (owner,
 * 2026-12-22). Stored in this browser only. The panel the player must read or answer (`main`:
 * Study and Watch) can be minimized, never removed.
 */
import { useSyncExternalStore } from 'react';

export type SectionMode = 'open' | 'min' | 'off';
export interface RailSections {
  details: SectionMode;
  log: SectionMode;
  coach: 'open' | 'off';
  main: 'open' | 'min';
}

export const SECTIONS_KEY = 'optcg.rail.v1';
export const DEFAULT_SECTIONS: RailSections = {
  details: 'open',
  log: 'open',
  coach: 'open',
  main: 'open',
};

export function parseSections(raw: string | null): RailSections {
  type Raw = Partial<Record<keyof RailSections, unknown>> | null;
  let v: Raw = null;
  try {
    v = raw ? (JSON.parse(raw) as Raw) : null;
  } catch {
    /* not ours: the defaults */
  }
  const mode = (x: unknown): SectionMode => (x === 'min' || x === 'off' ? x : 'open');
  return {
    details: mode(v?.details),
    log: mode(v?.log),
    coach: v?.coach === 'off' ? 'off' : 'open',
    main: v?.main === 'min' ? 'min' : 'open',
  };
}

let now: RailSections | null = null;
const subs = new Set<() => void>();

export function getSections(): RailSections {
  if (!now) {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(SECTIONS_KEY);
    } catch {
      /* storage is blocked: the defaults, for this visit */
    }
    now = parseSections(raw);
  }
  return now;
}

export function setSections(p: Partial<RailSections>): void {
  now = { ...getSections(), ...p };
  try {
    window.localStorage.setItem(SECTIONS_KEY, JSON.stringify(now));
  } catch {
    /* blocked or full: it lasts for this visit */
  }
  subs.forEach((f) => f());
}

export const useSections = (): RailSections =>
  useSyncExternalStore((f) => {
    subs.add(f);
    return () => void subs.delete(f);
  }, getSections);
