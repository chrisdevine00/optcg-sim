import { STATUS_WORD, type LessonStatus } from '../progress/derive.ts';
import './status-chip.css';

/** A lesson's status as a drawn shape and a word, never color alone (accessibility §3.16). */
const SHAPE: Record<LessonStatus, string> = {
  'not-started': 'M8 2.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11Z',
  'in-progress': 'M8 2.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11ZM8 2.5v11',
  read: 'M3 4h10M3 8h10M3 12h6',
  passed: 'M3 8.5l3.5 3.5L13 4.5',
  'passed-timed': 'M1 8.5l3 3.5L9 5M7.5 11l1 1L15 5',
};

export function StatusChip({ status, note }: { status: LessonStatus; note?: string }) {
  return (
    <span className={`lesson-status st-${status}`}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        <path d={SHAPE[status]} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      {STATUS_WORD[status]}
      {note ? ` (${note})` : ''}
    </span>
  );
}
