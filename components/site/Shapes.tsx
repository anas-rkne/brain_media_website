import type { SVGProps } from 'react';

export type ShapeName = 'sceau' | 'fleur' | 'etoile' | 'trefle';

type ShapeProps = SVGProps<SVGSVGElement> & {
  name: ShapeName;
};

/**
 * The four decorative marks that open and index the footer. Paths are the
 * classic seal / four-petal / eight-point / clover shapes, drawn inline so
 * they take the current colour and need no requests.
 */
export default function Shape({ name, ...props }: ShapeProps) {
  if (name === 'sceau') {
    return (
      <svg viewBox="0 0 55 55" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
        <path d="M39.7414 0.848271L44.3535 11.8706L55 17.3056L50.4691 28.3686L54.1517 39.7363L43.1243 44.3535L37.6893 55L26.6314 50.4641L15.2586 54.1517L10.6465 43.1243L0 37.6893L4.53084 26.6314L0.848255 15.2586L11.8757 10.6414L17.3107 0L28.3686 4.53085L39.7414 0.848271Z" />
      </svg>
    );
  }

  if (name === 'fleur') {
    return (
      <svg viewBox="-4 -4 20 20" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
        <path d="M6.97976 4.46596C10.7835 -1.48865 1.21655 -1.48865 5.02024 4.46596C1.21655 -1.48865 -3.56826 6 4.04048 6C-3.56826 6 1.21655 13.4887 5.02024 7.53404C1.21655 13.4887 10.7835 13.4887 6.97976 7.53404C10.7835 13.4887 15.5683 6 7.95952 6C15.5683 6 10.7835 -1.48865 6.97976 4.46596Z" />
      </svg>
    );
  }

  if (name === 'etoile') {
    return (
      <svg viewBox="0 0 82 82" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
        <path d="M82 32.1724L58.567 44.2058L76.2327 63.742L51.1578 55.6885L49.8276 82L37.7942 58.5669L18.258 76.2326L26.3115 51.1577L0 49.8276L23.433 37.7942L5.76733 18.258L30.8422 26.3115L32.1723 0L44.2058 23.433L63.742 5.76731L55.6885 30.8422L82 32.1724Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 55 55" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M4.09612 21.7838C7.67214 25.3577 17.7154 26.8951 23.5334 27.5C17.7154 28.1049 7.66706 29.6423 4.09612 33.2162C-1.0574 38.3678 -1.43275 46.6648 3.45193 51.5493C8.33662 56.4338 16.6299 56.0557 21.7834 50.9041C25.3595 47.3302 26.8913 37.279 27.5 31.462C28.1036 37.284 29.6405 47.3302 33.2166 50.9041C38.3701 56.0557 46.6634 56.4338 51.5481 51.5493C56.4328 46.6648 56.0523 38.3678 50.9039 33.2162C47.3279 29.6423 37.2846 28.1049 31.4666 27.5C37.2846 26.8951 47.3329 25.3577 50.9039 21.7838C56.0574 16.6322 56.4328 8.33516 51.5481 3.4507C46.6634 -1.43376 38.3701 -1.05571 33.2166 4.09591C29.6405 7.66978 28.1087 17.721 27.5 23.538C26.8964 17.716 25.3595 7.66978 21.7834 4.09591C16.6299 -1.05571 8.33662 -1.43376 3.45193 3.4507C-1.43275 8.33516 -1.05233 16.6322 4.09612 21.7838Z" />
    </svg>
  );
}
