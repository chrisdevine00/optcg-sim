/** What is done to a whole deck now and then, behind ⋮: the page keeps Play, the search and the cards. */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Icon } from '../../art/Icon.tsx';

export interface MenuItem {
  label: string;
  run: () => void;
  /** It is a setting: on or off. */
  on?: boolean;
  danger?: boolean;
  off?: boolean;
}

export function DeckMenu({
  items,
  button,
}: {
  items: MenuItem[];
  button: RefObject<HTMLButtonElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const each = () => [
    ...(box.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? []),
  ];
  useEffect(() => {
    if (!open) return;
    each()[0]?.focus();
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return (
    <div
      ref={box}
      className="deck-menu"
      onBlur={(e) => {
        if (e.relatedTarget && !box.current?.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (!open) return;
        const all = each();
        const at = all.indexOf(document.activeElement as HTMLElement);
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
        if (to !== undefined) {
          e.preventDefault();
          all.at(to % all.length)?.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className="cd-btn"
        aria-label="Deck menu"
        title="Deck menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="dots" size={26} />
      </button>
      {open && (
        <div role="menu" aria-label="Deck menu" className="deck-menu-list">
          {items.map((i) => (
            <button
              key={i.label}
              type="button"
              role={i.on === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={i.on}
              className={i.danger ? 'danger' : undefined}
              disabled={i.off}
              tabIndex={-1}
              onClick={() => {
                setOpen(false);
                button.current?.focus();
                i.run();
              }}
            >
              {i.label}
              {i.on && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
