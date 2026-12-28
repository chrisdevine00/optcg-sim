/**
 * Reading what a client sends to a game room. Nothing in a message is trusted: each is rebuilt from
 * the fields its type has, with their types and lengths checked, so nothing else reaches the engine
 * or the saved game. Whether a move is legal is the engine's question, not this file's.
 */
import type { Action, CardId } from '@optcg/engine';
import { bool, fieldsOf, isObject, text, type Fields } from './message.ts';
import type { GameClientMsg, RefusalCode } from './protocol.ts';

/**
 * An `intentId` is shown to the other player (it names a move in the log), so it is short and plain.
 * The app's `newIntentId` makes about a dozen letters and digits.
 */
const INTENT_ID = /^[A-Za-z0-9_-]{1,40}$/;

/** A handle, or `<handle>#<ability>`. */
const ref = (v: unknown): v is string => text(v, 200);

type ActionType = Action['type'];
/** Each action's own fields, or null when one is missing or of the wrong type. */
const ACTIONS: Record<ActionType, (a: Fields) => Fields | null> = {
  roll: () => ({}),
  chooseFirst: ({ goFirst }) => (bool(goFirst) ? { goFirst } : null),
  mulligan: ({ redraw }) => (bool(redraw) ? { redraw } : null),
  playCard: ({ card }) => (ref(card) ? { card } : null),
  giveDon: ({ target }) => (ref(target) ? { target } : null),
  activate: ({ card, ability }) => (ref(card) && ref(ability) ? { card, ability } : null),
  attack: ({ attacker, target }) => (ref(attacker) && ref(target) ? { attacker, target } : null),
  endTurn: () => ({}),
  block: ({ blocker }) => (blocker === null || ref(blocker) ? { blocker } : null),
  counter: ({ card, target }) => (ref(card) && ref(target) ? { card, target } : null),
  endCounter: () => ({}),
  trigger: ({ activate }) => (bool(activate) ? { activate } : null),
  optional: ({ accept }) => (bool(accept) ? { accept } : null),
  pick: ({ choice }) => {
    const c = pickOf(choice);
    return c === null ? null : { choice: c };
  },
  done: () => ({}),
  order: ({ first }) => (ref(first) ? { first } : null),
  concede: () => ({}),
};

function pickOf(c: unknown): string | Fields | null {
  if (ref(c)) return c;
  if (!isObject(c)) return null;
  if (ref(c.option)) return { option: c.option };
  if (c.from === 'costActive' || c.from === 'costRested') return { from: c.from };
  if (c.from === 'given' && ref(c.card)) return { from: 'given', card: c.card };
  return null;
}

function actionOf(v: unknown): Action | null {
  if (!isObject(v) || typeof v.type !== 'string' || !Object.hasOwn(ACTIONS, v.type)) return null;
  const type = v.type as ActionType;
  const fields = ACTIONS[type](v);
  // The room sets `player` from the socket's seat, never from the message.
  return fields && ({ type, ...fields } as Action);
}

const cardIds = (v: unknown, max: number): v is CardId[] =>
  Array.isArray(v) && v.length <= max && v.every((id) => text(id, 20));

/**
 * One message: what it says; the refusal to answer with, when its type is known but its contents are
 * not right; or null for anything else, which gets no answer.
 */
export function readGameMessage(raw: string | ArrayBuffer): GameClientMsg | RefusalCode | null {
  const m = fieldsOf(raw);
  if (!m) return null;
  switch (m.t) {
    case 'hello': {
      if (!text(m.token, 200)) return 'not-a-player';
      const s = isObject(m.stamp) ? m.stamp : {};
      // A stamp of another shape is another build's: it matches nothing.
      const part = (v: unknown) => (text(v, 100) ? v : '');
      const protocol = Number.isSafeInteger(s.protocol) ? (s.protocol as number) : 0;
      return {
        t: 'hello',
        token: m.token,
        stamp: { engine: part(s.engine), data: part(s.data), protocol },
      };
    }
    case 'deck': {
      const d = m.deck;
      if (!isObject(d) || !text(d.leader, 20) || !cardIds(d.main, 100)) return 'bad-deck';
      if (m.pool !== undefined && !cardIds(m.pool, 500)) return 'bad-deck';
      if (d.allowPreview !== undefined && !bool(d.allowPreview)) return 'bad-deck';
      return {
        t: 'deck',
        deck: {
          leader: d.leader,
          main: d.main,
          ...(d.allowPreview === true ? { allowPreview: true } : {}),
        },
        ...(m.pool === undefined ? {} : { pool: m.pool }),
      };
    }
    case 'act': {
      const action = actionOf(m.action);
      const { intentId, at } = m;
      if (!action || typeof intentId !== 'string' || !INTENT_ID.test(intentId)) return 'illegal';
      if (!Number.isSafeInteger(at) || (at as number) < 0) return 'illegal';
      return { t: 'act', action, intentId, at: at as number };
    }
    case 'rewind-answer':
      return bool(m.accept) ? { t: 'rewind-answer', accept: m.accept } : null;
    case 'end':
      return m.unstarted === true ? { t: 'end', unstarted: true } : { t: 'end' };
    case 'rewind-ask':
    case 'rematch':
    case 'saved':
      return { t: m.t };
    default:
      return null;
  }
}
