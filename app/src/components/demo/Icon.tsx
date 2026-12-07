/** Inline stroke icons, 20px grid. No icon font, no emoji. */

const PATHS: Record<string, string> = {
  home: "M3.5 9.5 10 4l6.5 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-4V17H4.5a1 1 0 0 1-1-1z",
  box: "M3.5 6.5 10 3l6.5 3.5v7L10 17l-6.5-3.5zM3.5 6.5 10 10l6.5-3.5M10 10v7",
  receipt: "M5 3h10v14l-2-1.3-1.5 1.3L10 15.7 8.5 17 7 15.7 5 17zM7.5 7h5M7.5 10h5",
  users: "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 16.5c.6-2.6 2.6-4 5-4s4.4 1.4 5 4M13.5 9.2a2.5 2.5 0 1 0 0-5M14.5 12.6c1.6.4 2.6 1.7 3 3.9",
  brush: "M12.5 3.5 16.5 7.5 9 15H5v-4zM10.5 5.5l4 4",
  megaphone: "M3.5 8v4h3l6 3.5v-11L6.5 8zM6.5 12l1 4.5",
  chart: "M3.5 16.5h13M6 13.5V9M10 13.5V5.5M14 13.5v-6",
  gear: "M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM10 2.8v2M10 15.2v2M17.2 10h-2M4.8 10h-2M15.1 4.9l-1.4 1.4M6.3 13.7l-1.4 1.4M15.1 15.1l-1.4-1.4M6.3 6.3 4.9 4.9",
  store: "M3.5 7.5 5 3.5h10l1.5 4M3.5 7.5c0 1.4 1.1 2.5 2.4 2.5S8.3 8.9 8.3 7.5c0 1.4 1.1 2.5 2.4 2.5s2.4-1.1 2.4-2.5c0 1.4 1 2.5 2.3 2.5 1.2 0 2.1-1.1 2.1-2.5M4.5 10v6.5h11V10M8 16.5v-4h4v4",
  ext: "M11 3.5h5.5V9M16.5 3.5 9 11M14 12v3.5a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H8",
  plus: "M10 4v12M4 10h12",
  check: "m4.5 10.5 3.5 3.5 7.5-8",
  x: "m5 5 10 10M15 5 5 15",
  chevron: "m7.5 5 5 5-5 5",
  chevronDown: "m5 7.5 5 5 5-5",
  up: "m5 12.5 5-5 5 5",
  down: "m5 7.5 5 5 5-5",
  grip: "M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01",
  eye: "M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5ZM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  eyeOff: "M3 3l14 14M8.6 5.2A7.4 7.4 0 0 1 10 5c4.8 0 7.5 5 7.5 5a12.8 12.8 0 0 1-2.2 2.8M12.2 14.6A7 7 0 0 1 10 15c-4.8 0-7.5-5-7.5-5a12.6 12.6 0 0 1 3-3.5M8.5 8.6a2 2 0 0 0 2.9 2.8",
  trash: "M4 6h12M8 6V4h4v2M5.5 6l.8 10.5h7.4L14.5 6",
  desktop: "M3 4.5h14v9H3zM7.5 16.5h5M10 13.5v3",
  mobile: "M6.5 2.5h7v15h-7zM9.5 15h1",
  bag: "M5 7h10l-.8 9.5H5.8zM7.5 7V5.5a2.5 2.5 0 0 1 5 0V7",
  search: "M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM17 17l-3.8-3.8",
  lock: "M5.5 9h9v7.5h-9zM7.5 9V6.5a2.5 2.5 0 0 1 5 0V9",
  truck: "M2.5 5.5h9v8h-9zM11.5 8.5h3l3 3v2h-6M5.5 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM14.5 15.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  undo: "M7 5.5 3.5 9 7 12.5M3.5 9H12a4.5 4.5 0 0 1 0 9h-2",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.5-2.5a3 3 0 0 0-4.2-4.2l-.7.7M11.5 8.5a3 3 0 0 0-4.2 0L4.8 11a3 3 0 0 0 4.2 4.2l.7-.7",
  copy: "M7 7h9v9H7zM4 13V4h9",
  tag: "M3.5 3.5h6l7 7-6 6-7-7zM7 7h.01",
  spark: "M10 3v3M10 14v3M3 10h3M14 10h3M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2",
  arrowLeft: "M16 10H4M8.5 5.5 4 10l4.5 4.5",
  menu: "M3.5 6h13M3.5 10h13M3.5 14h13",
  info: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 9v4.5M10 6.5h.01",
  warn: "M10 3.5 17.5 16.5h-15zM10 8.5v3.5M10 14.3h.01",
  history: "M3.5 10a6.5 6.5 0 1 0 2-4.7M3.5 3.5v3.5H7M10 6.5V10l2.5 1.5",
  globe: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM3 10h14M10 3c2 2 2.8 4.4 2.8 7s-.8 5-2.8 7c-2-2-2.8-4.4-2.8-7S8 5 10 3Z",
  card: "M2.5 5h15v10h-15zM2.5 8.5h15M5.5 12.5h3",
  mail: "M3 5h14v10H3zM3 5.5l7 5.5 7-5.5",
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, className, label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6}
      strokeLinecap="round" strokeLinejoin="round" className={className}
      aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
