/**
 * A card's own words, on every details view and in the mat's bar: the printed keywords in the boxes and
 * colors they have on the card.
 */
import { Fragment } from 'react';
import type { Card } from '@optcg/cards';
import './card-words.css';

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
const toneOf = (word: string) => TONES.find(([re]) => re.test(word))?.[1];

export function CardWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) => {
        const word = /^\[([^\]]+)\]$/.exec(part)?.[1];
        const tone = word && toneOf(word);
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

/** A line of text: the keywords it opens with, and what it says. */
export function splitLine(line: string): { tags: string; words: string } {
  let rest = line.trim();
  let tags = '';
  for (;;) {
    const m = /^(\/?\s*)\[([^\]]+)\]\s*/.exec(rest);
    if (!m || !toneOf(m[2]!)) break;
    tags += `${m[1]!.trim() ? '/' : ''}[${m[2]}]`;
    rest = rest.slice(m[0].length);
  }
  return { tags, words: rest };
}

/** (Some cards are written on one line: an effect that starts with its timing starts a line.) */
export const effectLines = (text: string): string[] =>
  text
    .split(/\n|(?<=[.)])(?<!K\.O\.)\s*(?=\[[^\]]+\])/)
    .reduce<string[]>((all, part, i) => {
      const word = /^\[([^\]]+)\]/.exec(part)?.[1];
      const starts = word && /timing|don/.test(toneOf(word) ?? '');
      const own = i === 0 || starts || text.includes(`\n${part}`);
      return own ? [...all, part] : [...all.slice(0, -1), `${all.at(-1)} ${part}`];
    }, [])
    .filter((l) => l.trim());

/** The whole text, for reading: each effect's keywords stand over its words. */
export function CardText({ card }: { card: Card }) {
  const lines = [
    ...effectLines(card.effectText),
    ...(card.triggerText
      ? `[Trigger] ${card.triggerText.replace(/^\[Trigger\]\s*/, '')}`
      : ''
    ).split('\n'),
  ].filter((l) => l.trim());
  if (lines.length === 0) return <p className="card-none">No effect.</p>;
  return (
    <>
      {lines.map((l, i) => {
        const { tags, words } = splitLine(l);
        return (
          <p key={i}>
            {tags && (
              <span className="card-tags">
                <CardWords text={tags} />{' '}
              </span>
            )}
            {/* A choice of effects is a list. */}
            <CardWords text={words.replace(/ +• */g, '\n• ')} />
          </p>
        );
      })}
    </>
  );
}

export interface CardNumber {
  label: string;
  value: string;
  /** It is more, or less, than the card says. */
  tone?: 'up' | 'down' | undefined;
}

const plus = (n: number) => `+${n}`;
/** What is printed on the card, in the order it is read. */
export function printedNumbers(card: Card): CardNumber[] {
  const n = (label: string, v: number | null, words: (n: number) => string = String) =>
    v === null ? [] : [{ label, value: words(v) }];
  return card.category === 'Leader'
    ? [...n('Power', card.power), ...n('Life', card.life)]
    : [...n('Cost', card.cost), ...n('Power', card.power), ...n('Counter', card.counter, plus)];
}

export function Numbers({ of }: { of: CardNumber[] }) {
  if (of.length === 0) return null;
  return (
    <dl className="card-nums">
      {of.map((n) => (
        <div key={n.label.split(',')[0]} data-tone={n.tone}>
          <dt>{n.label}</dt>
          <dd>{n.value.replace('-', '−')}</dd>
        </div>
      ))}
    </dl>
  );
}
