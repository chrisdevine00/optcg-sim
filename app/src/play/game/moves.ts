/**
 * What the screen's player can do with one card right now, as a list of named moves (owner,
 * 2026-12-05: "add the potential moves to the detail card as well as attached to the card").
 *
 * The action bar on a card and the card's preview both read this, so they cannot disagree. Every
 * move is one of the engine's own legal actions for the card (`g.legal`); a move that is not legal
 * now is listed disabled with the engine's reason (`whyNot`). Nothing here decides a rule.
 */
import { SCRIPTS } from '@optcg/cards';
import { counterOptions, toggleCounter } from '../rail/Decision.tsx';
import { num } from './text.ts';
import type { G } from './ui.ts';
import { confirmWaste, unpayable, UNPAYABLE_NOTE } from './unpayable.ts';

export interface CardMove {
  label: string;
  /** The single-key shortcut the action bar gives it. */
  key?: string;
  /** Absent: the move is listed with the reason it cannot be made now. */
  run?: () => void;
  disabled?: string;
}

export interface MoveHooks {
  /** Start aiming an attack from this card. */
  onTarget: (handle: string) => void;
  /** Start giving DON!! to this card. */
  onCount: (handle: string) => void;
  /** Choose or unchoose this card for an effect. */
  onPick: (handle: string) => void;
}

/** A card's scripted [Activate: Main] abilities, in printed order. */
export function activateAbilities(cardId: string | null | undefined) {
  if (!cardId) return [];
  return (SCRIPTS[cardId]?.abilities ?? []).filter(
    (a) =>
      a.kind === 'activate' &&
      (Array.isArray(a.when) ? a.when.includes('activateMain') : a.when === 'activateMain'),
  );
}

/** Your Main Phase: play, attack, give DON!!, each [Activate: Main] (or why not). */
export function mainMoves(g: G, handle: string, on: MoveHooks): CardMove[] {
  const items: CardMove[] = [];
  const c = g.cardOf(handle);
  const play = g.legal.play.get(handle);
  if (play)
    items.push({
      label: `▶ Play · rest ${c?.playCost ?? c?.card?.cost ?? 0} DON!!${unpayable(g, handle, play) ? ` · ${UNPAYABLE_NOTE}` : ''}`,
      key: 'P',
      run: () => confirmWaste(g, handle, play, () => g.act(play)),
    });
  else if (c?.zone === 'hand' && c.owner === g.me) {
    const r = g.ctl.session.whyNot(g.me, { type: 'playCard', card: handle });
    items.push({
      label: 'Play',
      disabled: r ? `${r.text}${r.rule ? ` (${r.rule})` : ''}` : 'Not now',
    });
  }
  if (g.legal.attacks.has(handle))
    items.push({ label: '⚔ Attack', key: 'A', run: () => on.onTarget(handle) });
  else if (c && c.owner === g.me && (c.zone === 'characters' || c.zone === 'leader')) {
    const r = g.ctl.session.whyNot(g.me, {
      type: 'attack',
      attacker: handle,
      target: g.view.zones[g.opp].leader[0]!.handle,
    });
    if (r) items.push({ label: 'Attack', disabled: r.text });
  }
  if (g.legal.give.has(handle))
    items.push({ label: '◆ Give DON!!', key: '+', run: () => on.onCount(handle) });
  // [Activate: Main] abilities (review M4a-03): usable ones run, others say why not.
  if (
    c &&
    c.owner === g.me &&
    (c.zone === 'leader' || c.zone === 'characters' || c.zone === 'stage')
  ) {
    activateAbilities(c.card?.id).forEach((ab, i) => {
      const a = g.legal.activate
        .get(handle)
        ?.find((x) => x.type === 'activate' && x.ability === ab.id);
      const label = `✦ Activate: ${ab.label ?? 'effect'}`;
      if (a) items.push({ label, ...(i === 0 ? { key: 'E' } : {}), run: () => g.act(a) });
      else {
        const r = g.ctl.session.whyNot(g.me, { type: 'activate', card: handle, ability: ab.id });
        items.push({
          label,
          disabled: r ? `${r.text}${r.rule ? ` (${r.rule})` : ''}` : 'Not now',
        });
      }
    });
  }
  return items;
}

/**
 * Every move the card has in the decision the player owes: the Main Phase ones, a Blocker or a
 * Counter while defending (added to the defence, not played, until it is confirmed), or being
 * chosen for an effect. Empty when it is not the player's decision or the card has none.
 */
export function cardMoves(g: G, handle: string, on: MoveHooks): CardMove[] {
  if (!g.mine || g.ctl.readOnly) return [];
  const kind = g.legal.kind;
  if (kind === 'main') return mainMoves(g, handle, on);
  const out: CardMove[] = [];
  if (kind === 'block' || kind === 'counter') {
    const s = g.staging;
    if (kind === 'block' && g.legal.blocks.has(handle))
      out.push({
        label: s.blocker === handle ? 'Stop blocking with this card' : 'Block with this card',
        run: () => g.setStaging({ ...s, blocker: s.blocker === handle ? null : handle }),
      });
    if (!g.ctl.handHidden() && counterOptions(g, s).has(handle)) {
      const on = s.counters.some((x) => x.card === handle);
      const plus = `+${num(g.cardOf(handle)?.counter ?? 0)}`;
      out.push({
        label: on ? `Take out of the Counter (${plus})` : `Add to the Counter: ${plus}`,
        run: () => toggleCounter(g, handle),
      });
    }
    const event = g.legal.activate.get(handle)?.[0];
    if (kind === 'counter' && event && g.cardOf(handle)?.zone === 'hand')
      out.push({
        label: 'Activate [Counter]',
        run: () => confirmWaste(g, handle, event, () => g.act(event)),
      });
  } else if (kind === 'choose' && g.legal.picks.has(handle)) {
    out.push({
      label: g.picks.includes(handle) ? 'Unchoose this card' : 'Choose this card',
      run: () => on.onPick(handle),
    });
  }
  return out;
}
