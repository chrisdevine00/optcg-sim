/** The star on a deck (design 2026-12-28): favorites come first when you change your deck. */
import { toggleFavorite, useFavorites } from './favorites.ts';

export function FavoriteButton({
  deckId,
  title,
  words = false,
}: {
  deckId: string;
  /** The deck's name, for the button's spoken name. */
  title: string;
  /** "Favorite" beside the star, where there is room for a button. */
  words?: boolean;
}) {
  const on = useFavorites().includes(deckId);
  return (
    <button
      type="button"
      className={words ? 'btn star-btn' : 'star'}
      aria-pressed={on}
      aria-label={`Favorite: ${title}`}
      title={words ? undefined : 'Favorite'}
      onClick={() => toggleFavorite(deckId)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
      </svg>
      {words && 'Favorite'}
    </button>
  );
}
