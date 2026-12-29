/** What the drills' addresses say, for the page that starts one and the one that runs it. */
import { archetypeIdOf } from '../meta/model.ts';
import { isDrillId, SESSION_COUNTS, type DrillId, type DrillQuery } from './types.ts';

/** What `DrillRun` reads from the address: the drill, the filters, the count, the timer, the session id. */
export function queryOf(search: string): DrillQuery & { sid?: string } {
  const p = new URLSearchParams(search);
  const num = (k: string): number | undefined => {
    const v = Number(p.get(k));
    return p.get(k) !== null && Number.isFinite(v) ? v : undefined;
  };
  const count = num('count');
  const seat = p.get('seat');
  const source = p.get('source');
  // `?leader=OP18-021` (M11 Track C: "Practise with Franky") is the player's own Leader: every item of
  // every drill names it in `mine`, so it is the archetype of that Leader. An explicit `archetype` wins.
  const leader = p.get('leader');
  const archetype = p.get('archetype') ?? (leader ? archetypeIdOf(leader) : null);
  return {
    ...(archetype ? { archetype } : {}),
    ...(seat === 'first' || seat === 'second' ? { seat } : {}),
    ...(source === 'mine' || source === 'bank' ? { source } : {}),
    ...((SESSION_COUNTS as readonly number[]).includes(count ?? -1) ? { count: count! } : {}),
    ...(num('timer') !== undefined ? { timer: num('timer')! } : {}),
    ...(p.get('flag') ? { flag: p.get('flag')! } : {}),
    ...(p.get('deck') ? { deck: p.get('deck')! } : {}),
    ...(p.get('vs') ? { vs: p.get('vs')! } : {}),
    ...(p.get('sid') ? { sid: p.get('sid')! } : {}),
  };
}

export const drillOfPath = (path: string): DrillId | null => {
  const seg = path.split('/').filter(Boolean);
  return seg[1] && isDrillId(seg[1]) ? seg[1] : null;
};
