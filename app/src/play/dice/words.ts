/** What the bar and the side panel say while the players roll and choose. */
import type { FootBtn } from '../rail/Decision.tsx';
import type { G } from '../game/ui.ts';

/** The question or the news, and its button (none where the winner chooses). Null: no dice now. */
export function diceAsk(g: G): { text: string; button?: FootBtn } | null {
  const { ctl, view, names } = g;
  const d = view.decision;
  if (!view.rolls || (d?.kind !== 'roll' && d?.kind !== 'chooseFirst')) return null;
  const name = names.player;
  const last = view.rolls.at(-1);
  const [a, b] = [last?.p1, last?.p2];
  // (One id: the button keeps the focus as it turns from Roll to Skip and on.)
  const button = (label: string, onClick: () => void): FootBtn => ({
    label,
    key: 'Enter',
    id: 'roll-btn',
    autoFocus: true,
    onClick,
  });
  if (d.kind === 'chooseFirst') {
    const won = `${name[d.player]} won the roll, ${Math.max(a!, b!)} to ${Math.min(a!, b!)}`;
    if (!ctl.dice?.verdict) return { text: g.mine ? won : `${won}, and is choosing` };
    const [x, y] = ctl.dice?.verdict.first === d.player ? ['first', 'second'] : ['second', 'first'];
    return {
      text: `${won}, and goes ${x}. You go ${y}.`,
      button: button('Continue', () => ctl.dice?.hurry()),
    };
  }
  const tie = a !== undefined && b !== undefined;
  const rolled = a !== undefined ? `${name.p1} rolled ${a}` : '';
  // (On its way to the server: the die is shaken, and the button is there already for the throw.)
  if (ctl.dice?.inAir() || (ctl.sending && d.player === g.me))
    return {
      text: tie ? 'Rolling again' : rolled || 'Rolling',
      button: button('Skip', () => ctl.dice?.hurry()),
    };
  const so = tie ? `Both rolled ${a}. ` : rolled ? `${rolled}. ` : '';
  if (!g.mine) return { text: `${so}${name[d.player]} is rolling` };
  const ask = names.hotseat
    ? `${name[d.player]}, roll${tie ? ' again' : ''}`
    : tie
      ? 'Roll again'
      : rolled
        ? 'Your roll'
        : 'High roll chooses who goes first';
  return { text: so + ask, button: button('Roll', () => void ctl.roll()) };
}
