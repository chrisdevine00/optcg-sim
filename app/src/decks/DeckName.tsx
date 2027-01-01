/**
 * A deck's name with its pencil: a press on either changes it where it stands (owner, 2026-12-31: "easy
 * and obvious"). Enter or leaving keeps the new name; Escape, or nothing typed, keeps the old one.
 */
import { useEffect, useRef, useState } from 'react';
import { cleanDeckName, MAX_NAME } from '@optcg/cards/deckcode';
import { Icon } from '../art/Icon.tsx';

/** The field, there only while the name is being changed. */
function NameField({
  name,
  onDone,
}: {
  name: string;
  /** The new name, or null to keep the old one; `key` when a key ended it, so the focus has a place to go. */
  onDone: (name: string | null, key: boolean) => void;
}) {
  const [typed, setTyped] = useState(name);
  const input = useRef<HTMLInputElement>(null);
  /** The field is being put away: what the browser says about its focus no longer counts. */
  const done = useRef(false);
  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, []);
  const end = (keep: boolean, key: boolean) => {
    if (done.current) return;
    done.current = true;
    const next = cleanDeckName(typed);
    onDone(keep && next && next !== name ? next : null, key);
  };
  return (
    <input
      ref={input}
      className="input deck-name-input"
      aria-label="Deck name"
      enterKeyHint="done"
      autoComplete="off"
      maxLength={MAX_NAME}
      value={typed}
      onChange={(e) => setTyped(e.target.value)}
      onKeyDown={(e) => {
        // (Enter also ends a word on a Japanese keyboard: that one is not ours.)
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault();
          end(e.key === 'Enter', true);
        }
      }}
      onBlur={() => end(true, false)}
    />
  );
}

export function DeckName({
  name,
  onRename,
  as: Tag = 'p',
  editing,
  onEditing,
}: {
  name: string;
  onRename: (name: string) => void;
  as?: 'h1' | 'p';
  editing: boolean;
  onEditing: (on: boolean) => void;
}) {
  const pencil = useRef<HTMLButtonElement>(null);
  if (editing)
    return (
      <NameField
        name={name}
        onDone={(next, key) => {
          if (next) onRename(next);
          onEditing(false);
          if (key) requestAnimationFrame(() => pencil.current?.focus());
        }}
      />
    );
  return (
    <div className="deck-name">
      <Tag data-testid="deck-name">{name}</Tag>
      <button
        ref={pencil}
        type="button"
        aria-label={`Rename: ${name}`}
        title="Rename"
        onClick={() => onEditing(true)}
      >
        <Icon name="pencil" size={18} />
      </button>
    </div>
  );
}
