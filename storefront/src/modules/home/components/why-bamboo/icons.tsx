// Small line icons for the bamboo benefits. Drawn here because the icon set
// that ships with Medusa UI has no leaf, drop or thermometer.
export type IconName =
  | "feather"
  | "thermo"
  | "drop"
  | "fresh"
  | "skin"
  | "leaf"
  | "truck"
  | "return"
  | "lock"
  | "pin"

const PATHS: Record<IconName, string> = {
  feather: "M20 4c-6 0-11 4-12 10l-3 6m3-6h6m-5-3h5c3-2 4-4 5-7",
  thermo: "M12 14V5a2 2 0 1 0-4 0v9a4 4 0 1 0 4 0Zm4-9h4m-4 4h4m-4 4h2",
  drop: "M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11Z",
  fresh: "M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0m4 0 2 2 4-4",
  skin: "M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15m-1-1 7-7",
  truck: "M3 6h11v9H3zm11 3h4l3 3v3h-7m-9 0a2 2 0 1 0 4 0m6 0a2 2 0 1 0 4 0",
  return: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  lock: "M6 11h12v9H6zm2 0V8a4 4 0 0 1 8 0v3",
  pin: "M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11Zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
}

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "w-5 h-5"}
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
