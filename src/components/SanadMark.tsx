type SanadMarkProps = {
  /** Width and height in pixels. */
  size?: number;
  /** Color of the open palm. */
  hand?: string;
  /** Color of the person the palm is holding. */
  person?: string;
  className?: string;
};

/** Sanad logo mark: an open palm holding a person. Decorative, so hidden from screen readers. */
export function SanadMark({ size = 40, hand = "#2F9E8F", person = "#1E3A5F", className }: SanadMarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className}>
      <path
        d="M8 46 C6 42 11 39 14 42 C20 50 32 62 50 62 C60 62 67 58 71 52 L66 34 C65 30 70 28 72 31 L82 50 C86 58 85 66 79 73 C71 83 60 88 48 88 C28 88 12 72 8 46 Z"
        fill={hand}
      />
      <circle cx="42" cy="34" r="12" fill={person} />
    </svg>
  );
}
