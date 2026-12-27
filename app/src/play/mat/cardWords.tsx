/**
 * A card's own words, as the bar asks with them: the printed keywords in the boxes and colors they have
 * on the card, all of them, in the printed order.
 */
import { SCRIPTS, type Ability, type Card } from '@optcg/cards';
import { Fragment } from 'react';

/** The printed keyword boxes, by color. A bracketed card name ([Nami]) is none of them. */
const TONES: [RegExp, string][] = [
  [
    /^(On Play|When Attacking|Activate: ?Main|Main|On K\.O\.|On Block|Your Turn|Opponent's Turn|On Your Opponent's Attack|End of Your Turn|End of Your Opponent's Turn)$/,
    'timing',
  ],
  [/^Once Per Turn$/, 'limit'],
  [/^DON!! ?[x×−-]/, 'don'],
  [/^(Blocker|Rush|Rush: Character|Double Attack|Banish|Unblockable)$/, 'ability'],
  [/^Counter$/, 'counter'],
  [/^Trigger$/, 'trigger'],
];

export function CardWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) => {
        const word = /^\[([^\]]+)\]$/.exec(part)?.[1];
        const tone = word && TONES.find(([re]) => re.test(word))?.[1];
        return tone ? (
          <span key={i} className={`kwbox ${tone}`}>
            {word.replace(/^Activate:Main$/, 'Activate: Main')}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </>
  );
}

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
