import type { SVGProps } from 'react';
import { MARK_PATHS } from './wordmarkPaths';

/**
 * The Brain Media brain mark — the exact mark that closes the footer
 * wordmark, exported on its own so it can also open the footer rule.
 */
export default function BrainMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="308 756 468 480"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {MARK_PATHS.map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
