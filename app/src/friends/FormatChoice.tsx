import { useId } from 'react';
import type { ChallengeFormat } from '../../../server/src/protocol.ts';
import { FORMATS } from './lobby.ts';

const ABOUT: Record<ChallengeFormat, string> = {
  standard: 'Cards of the current blocks',
  extra: 'Cards of all blocks',
  sealed: 'A deck built from opened packs',
};

export function FormatChoice({
  legend,
  value,
  onChange,
}: {
  legend: string;
  value: ChallengeFormat | null;
  onChange: (format: ChallengeFormat) => void;
}) {
  const name = useId();
  return (
    <fieldset className="friends-formats">
      <legend>{legend}</legend>
      {(Object.keys(FORMATS) as ChallengeFormat[]).map((f) => (
        <label key={f}>
          <input type="radio" name={name} checked={value === f} onChange={() => onChange(f)} />
          <span>
            {FORMATS[f]} <span className="subtle small">{ABOUT[f]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
