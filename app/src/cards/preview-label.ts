/** The words on a card that is not out yet, or whose text is from a reveal (design 2026-12-24). */
import { isReleased, type Card } from '@optcg/cards';

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export function previewLabel(
  card: Pick<Card, 'availableFrom' | 'preview'>,
  today: string,
): string | null {
  const early = !isReleased(card, today);
  const unsure = card.preview === 'revealed';
  if (!early && !unsure) return null;
  const date = early ? day.format(new Date(`${card.availableFrom}T00:00:00Z`)) : null;
  return ['Preview', date, unsure ? 'text may change' : null].filter(Boolean).join(' · ');
}
