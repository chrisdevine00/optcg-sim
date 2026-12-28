/** The main deck's two controls: the button on a deck ("Make this my main deck") and Settings' picker. */
import { DECKS, deckById, savedOptions, TRAINING_DECKS } from '../play/setup/decks.ts';
import { DEFAULT_MAIN, setMainDeck, useMainDeck } from './mainDeck.ts';
import { deckTitle } from './names.ts';
import { starterLabel, useStarters } from './starter.ts';
import { PreviewButton } from './PreviewButton.tsx';

/** On a deck's page or preview: makes it the main deck, or says that it is. */
export function MainDeckButton({
  deckId,
  className = 'btn',
}: {
  deckId: string;
  className?: string;
}) {
  const main = useMainDeck();
  if (main === deckId)
    return (
      <span className="main-deck-is" data-testid="main-deck-is">
        ✓ Your main deck
      </span>
    );
  return (
    <button type="button" className={className} onClick={() => setMainDeck(deckId)}>
      Make this my main deck
    </button>
  );
}

/** Settings: choose the main deck from every deck the app has. */
export function MainDeckSetting({ onSaid }: { onSaid: (words: string) => void }) {
  const main = useMainDeck();
  const saved = savedOptions();
  const starters = useStarters();
  // A stored deck that is gone shows as the built-in one, which is what the app then uses.
  const current = deckById(main) ?? deckById(DEFAULT_MAIN);
  return (
    <fieldset className="set-main" aria-describedby="set-main-hint">
      <legend>Main deck</legend>
      <p id="set-main-hint" className="subtle">
        Home, a new game and Train all start from this deck. You can also press “Make this my main
        deck” on a deck’s preview or its Train page.
      </p>
      <label className="field">
        <span>Deck</span>
        <select
          className="input"
          name="main-deck"
          value={current?.id ?? ''}
          onChange={(e) => {
            setMainDeck(e.target.value);
            const d = deckById(e.target.value);
            onSaid(`Main deck: ${d ? deckTitle(d) : e.target.value}.`);
          }}
        >
          <optgroup label="Training decks">
            {TRAINING_DECKS.map((d) => (
              <option key={d.id} value={d.id}>
                {deckTitle(d)}
              </option>
            ))}
          </optgroup>
          {saved.length > 0 && (
            <optgroup label="Your decks">
              {saved.map((d) => (
                <option key={d.id} value={d.id}>
                  {deckTitle(d)}
                </option>
              ))}
            </optgroup>
          )}
          {starters.length > 0 && (
            <optgroup label="Starter decks">
              {starters.map((d) => (
                <option key={d.id} value={d.id}>
                  {starterLabel(d)}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Tournament decks">
            {DECKS.map((d) => (
              <option key={d.id} value={d.id}>
                {deckTitle(d)}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <p>
        <PreviewButton deck={current} label="Preview this deck" />
      </p>
    </fieldset>
  );
}
