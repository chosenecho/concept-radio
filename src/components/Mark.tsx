// Four open leaves form a book and the two halves of a sound wave.
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M2 12q5 0 8 3v13l8 6Q8 29 2 29zm36 0q-5 0-8 3v13l-8 6q10-5 16-5z" />
      <path d="M12 5q4 1 7 5v22l-7-6zm16 0q-4 1-7 5v22l7-6z" />
    </svg>
  );
}
