/**
 * "Preview": opens a deck's preview (DeckPreview.tsx, fetched on the first press) and gives the
 * focus back to this button when it closes.
 */
import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { DeckOption } from '../play/setup/decks.ts';
import type { DeckPreviewProps } from './DeckPreview.tsx';
import { deckTitle } from './names.ts';

const DeckPreview = lazy(() => import('./DeckPreview.tsx'));

export function PreviewButton({
  deck,
  onChoose,
  chooseLabel,
  label = 'Preview',
  where,
  className = 'btn small',
  children,
  ...more
}: Pick<DeckPreviewProps, 'among' | 'words' | 'actions'> & {
  deck: DeckOption | undefined;
  /** Where the preview can also pick the deck. */
  onChoose?: (() => void) | undefined;
  chooseLabel?: string;
  label?: string;
  /** Tells two buttons for one deck apart ("Your deck", "The AI’s deck"); spoken, not shown. */
  where?: string;
  className?: string;
  /** Drawn in the button in place of the label (a deck's card). */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  if (!deck) return null;
  const name = `${label}${where ? ` (${where})` : ''}: ${deckTitle(deck)}`;
  const close = () => {
    setOpen(false);
    btn.current?.focus();
  };
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={className}
        aria-haspopup="dialog"
        aria-label={children ? undefined : name}
        data-testid="deck-preview-open"
        onClick={() => setOpen(true)}
      >
        {children ? (
          <>
            <span className="sr-only">{name}</span>
            <span aria-hidden="true">{children}</span>
          </>
        ) : (
          label
        )}
      </button>
      {/* In the page body, not beside the button: the button may sit in a paragraph or a table cell. */}
      {open &&
        createPortal(
          <Suspense fallback={null}>
            <DeckPreview
              {...more}
              deck={deck}
              onClose={close}
              chooseLabel={chooseLabel}
              onChoose={
                onChoose
                  ? () => {
                      onChoose();
                      close();
                    }
                  : undefined
              }
            />
          </Suspense>,
          document.body,
        )}
    </>
  );
}
