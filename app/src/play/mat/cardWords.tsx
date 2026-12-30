/** The printed line of one of a card's effects, as the bar asks with it. */
import { SCRIPTS, type Ability, type Card } from '@optcg/cards';

export { CardWords } from '../../cards/CardWords.tsx';

const PRINTED: Record<string, RegExp> = {
  onPlay: /\[On Play\]/,
  whenAttacking: /\[When Attacking\]/,
  onOpponentAttack: /\[On Your Opponent's Attack\]/,
  onBlock: /\[On Block\]/,
  onKO: /\[On K\.O\.\]/,
  endOfYourTurn: /\[End of Your Turn\]/,
  activateMain: /\[Activate: ?Main\]/,
  main: /\[Main\]/,
  counter: /\[Counter\]/,
};

/** The printed line of one of a card's effects, or null when the print does not say which it is. */
export function printedEffect(
  card: Card | undefined,
  abilityId: string | undefined,
): string | null {
  const ability: Ability | undefined = SCRIPTS[card?.id ?? '']?.abilities.find(
    (a) => a.id === abilityId,
  );
  if (!card || !ability) return null;
  if (ability.kind === 'trigger')
    return card.triggerText ? `[Trigger] ${card.triggerText.replace(/^\[Trigger\]\s*/, '')}` : null;
  const lines = card.effectText.split('\n').filter((l) => l.trim());
  const whens = 'when' in ability ? [ability.when].flat() : [];
  const fits = (l: string) =>
    ability.kind === 'replacement'
      ? /\binstead\b/.test(l)
      : whens.some((w) => typeof w === 'string' && PRINTED[w]?.test(l));
  const found = lines.filter(fits);
  if (found.length === 1) return found[0]!;
  // An effect whose timing is said in a sentence ("When your Leader attacks…"): the one line that no
  // printed timing and no keyword claims.
  if (found.length > 1 || ability.kind !== 'auto') return null;
  const rest = lines.filter(
    (l) => !Object.values(PRINTED).some((re) => re.test(l)) && !/^\s*\[(Blocker|Rush)/.test(l),
  );
  return rest.length === 1 && lines.length > 0 ? rest[0]! : null;
}
