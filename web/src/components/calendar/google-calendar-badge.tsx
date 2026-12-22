export function GoogleCalendarBadge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="6" y="8" width="36" height="34" rx="6" fill="#fff" />
      <path d="M6 14a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v6H6v-6Z" fill="#1a73e8" />
      <rect x="6" y="20" width="9" height="22" fill="#34a853" />
      <rect x="33" y="20" width="9" height="22" fill="#fbbc04" />
      <rect x="15" y="34" width="18" height="8" fill="#ea4335" />
      <text
        x="24"
        y="32"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill="#1a73e8"
        fontFamily="Arial, sans-serif"
      >
        31
      </text>
    </svg>
  );
}

export function GoogleGBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5Z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7 12.9 19.6C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7Z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.6 7.1l6.3 5.3C38.2 37.3 44 32 44 24c0-1.3-.1-2.7-.4-3.5Z"
      />
    </svg>
  );
}

export function GoogleMeetBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <rect x="6" y="12" width="24" height="24" rx="4" fill="#00832d" />
      <path d="M30 20.5 40 14v20l-10-6.5v-7Z" fill="#00ac47" />
      <path d="M18 18h8v4h-8z" fill="#fff" opacity="0.9" />
      <circle cx="16" cy="28" r="3" fill="#ffba00" />
    </svg>
  );
}
