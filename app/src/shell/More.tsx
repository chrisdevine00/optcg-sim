import type { ReactNode } from 'react';

/**
 * Detail behind a control (owner's slice 9, 2026-12-09): a page says one line, and the rest is
 * here for whoever wants it. A native disclosure, so it works by keyboard and is found by
 * "find in page" in browsers that open it for a match.
 */
export function More({
  label = 'Details',
  children,
  testId,
}: {
  label?: string;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <details className="more" data-testid={testId}>
      <summary>{label}</summary>
      <div className="more-body">{children}</div>
    </details>
  );
}
