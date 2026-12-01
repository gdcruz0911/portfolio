// A hand-drawn arrow; it draws itself in once its [data-arrive] section arrives.
export function Arrow() {
  return <svg className="arrow" viewBox="0 0 34 14" aria-hidden>
    <path pathLength={1} d="M2 8 C 10 6, 20 9, 30 7 M24 2 l7 5 l-6 5" />
  </svg>;
}
