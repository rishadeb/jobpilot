type JobDetailsIconName =
  | "briefcase"
  | "building"
  | "calendar"
  | "check"
  | "chevron-left"
  | "dollar-sign"
  | "external-link"
  | "file"
  | "map-pin"
  | "search"
  | "sparkles"
  | "x";

type JobDetailsIconProps = {
  name: JobDetailsIconName;
  className?: string;
};

export function JobDetailsIcon({
  name,
  className = "size-5",
}: JobDetailsIconProps): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {name === "briefcase" ? (
        <>
          <path d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1" />
          <path d="M4 8h16v11H4z" />
          <path d="M8 8v11M16 8v11" />
        </>
      ) : null}
      {name === "building" ? (
        <>
          <path d="M5 21V7h6v14M13 21V3h6v18M3 21h18" />
          <path d="M7.5 11h1M7.5 14h1M7.5 17h1M15.5 7h1M15.5 10h1M15.5 13h1M15.5 16h1" />
        </>
      ) : null}
      {name === "calendar" ? (
        <>
          <path d="M7 3v4M17 3v4" />
          <path d="M4 7h16v13H4z" />
          <path d="M4 11h16" />
        </>
      ) : null}
      {name === "check" ? <path d="m6 12 4 4 8-8" /> : null}
      {name === "chevron-left" ? <path d="m15 18-6-6 6-6" /> : null}
      {name === "dollar-sign" ? (
        <>
          <path d="M12 3v18" />
          <path d="M17 7.5c-1-1-2.5-1.5-4.5-1.5-2.5 0-4 1.1-4 3 0 4.2 8.5 1.7 8.5 6 0 1.9-1.7 3-4.5 3-2 0-3.7-.6-4.7-1.7" />
        </>
      ) : null}
      {name === "external-link" ? (
        <>
          <path d="M14 4h6v6" />
          <path d="m10 14 10-10" />
          <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
        </>
      ) : null}
      {name === "file" ? (
        <>
          <path d="M7 3h7l4 4v14H7z" />
          <path d="M14 3v5h5" />
          <path d="M10 13h6M10 17h5" />
        </>
      ) : null}
      {name === "map-pin" ? (
        <>
          <path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      ) : null}
      {name === "search" ? (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="m16 16 4 4" />
        </>
      ) : null}
      {name === "sparkles" ? (
        <>
          <path d="m12 3 1.4 5.2L18 10l-4.6 1.8L12 17l-1.4-5.2L6 10l4.6-1.8L12 3Z" />
          <path d="m5 15 .7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15Z" />
          <path d="m19 14 .6 1.9 1.9.6-1.9.6L19 19l-.6-1.9-1.9-.6 1.9-.6L19 14Z" />
        </>
      ) : null}
      {name === "x" ? <path d="m8 8 8 8M16 8l-8 8" /> : null}
    </svg>
  );
}
