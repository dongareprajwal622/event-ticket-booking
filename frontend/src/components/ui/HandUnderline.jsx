export default function HandUnderline({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 10"
      fill="none"
      preserveAspectRatio="none"
      className={`h-2 w-full text-vermilion ${className}`}
    >
      <path
        d="M2 7.5C28 3.2 72 2.4 118 6.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

