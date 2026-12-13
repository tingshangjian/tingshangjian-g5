/* 全站唯一的圖示來源。線條圖示，粗細 1.8。不要用 emoji 或其他圖示庫。
   name 只能用下面列出的名稱，打錯時 npm run check 會報錯。 */
const PATHS = {
  back: ['M15 5l-7 7 7 7'],
  next: ['M9 5l7 7-7 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  help: ['M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5', 'M12 17h.01', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z'],
  hint: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'],
  mic: ['M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  send: ['M4 12l16-8-6 16-2-7z'],
  check: ['M5 12l5 5 9-10'],
  alert: ['M12 8v5', 'M12 16h.01', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z'],
  home: ['M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
  book: ['M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z', 'M4 21V5'],
  quiz: ['M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8 9l2 2 4-4', 'M8 16h8'],
  user: ['M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M4 21c0-4 4-6 8-6s8 2 8 6'],
  doc: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 13h6', 'M10 17h6'],
  scale: ['M12 4v16', 'M5 20h14', 'M6 8h12', 'M6 8l-3 6h6z', 'M18 8l-3 6h6z'],
  clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7v5l3 2'],
  people: ['M9 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6z', 'M3 20c0-3 3-5 6-5s6 2 6 5', 'M16 5a3 3 0 0 1 0 6', 'M18 15c2 .5 3 2 3 5'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M3 20h18'],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {(PATHS[name] ?? []).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
