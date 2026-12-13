import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  pin: <><path d="M12 21s-7-6.1-7-11.5a7 7 0 1 1 14 0C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  filter: <path d="M4 5h16l-6.2 7.4V19l-3.6-1.8v-4.8L4 5Z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  bed: <><path d="M3 19v-8m18 8v-5a3 3 0 0 0-3-3H10v5" /><path d="M3 15h18" /><circle cx="6.5" cy="11.5" r="1.8" /></>,
  bath: <><path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2Z" /><path d="M7 12V6.5a2.5 2.5 0 0 1 5 0M6 19l-1 2m13-2 1 2" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 11h18v5H3zM6 16v2.5M18 16v2.5" /><circle cx="7.5" cy="13.5" r=".6" /><circle cx="16.5" cy="13.5" r=".6" /></>,
  floor: <><rect x="3.5" y="3.5" width="17" height="17" rx="1.5" /><path d="M3.5 12h8V3.5M11.5 20.5V16h9" /></>,
  lot: <><path d="M3 20.5h18M4 20.5V7l5-3.5 5 3.5v13.5" /><path d="M14 11h6v9.5M7.5 10h3M7.5 14h3" /></>,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  down: <path d="m6 9 6 6 6-6" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4m8-4v4" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  phone: <path d="M5 4h4l1.5 4.5-2.3 1.6a11 11 0 0 0 5.7 5.7l1.6-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></>,
  download: <path d="M12 4v11m-5-5 5 5 5-5M4.5 19.5h15" />,
  shield: <><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.3-4.4" /></>,
  home: <><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5M10 20v-6h4v6" /></>,
  cash: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.8" /><path d="M6 9.5v5M18 9.5v5" /></>,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 9.5h19M6 15h4" /></>,
  wallet: <><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" /><rect x="4" y="8" width="16.5" height="11" rx="2" /><circle cx="16" cy="13.5" r="1.2" /></>,
  bank: <><path d="M3 9.5 12 4l9 5.5H3ZM5 10v7.5m4.7-7.5v7.5m4.6-7.5v7.5M19 10v7.5M3 20h18" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6m-6 4h6m-6 4h3" /></>,
  logout: <path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15M10 16l-4-4 4-4m-4 4h10" />,
  star: <path d="m12 3.5 2.6 5.5 6 .7-4.5 4.1 1.2 5.9L12 16.8l-5.3 2.9 1.2-5.9-4.5-4.1 6-.7L12 3.5Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  tree: <><circle cx="12" cy="9" r="5.5" /><path d="M12 14.5V21" /></>,
  gate: <path d="M4 20V8m16 12V8M2.5 8h19M7 8v12m5-12v12m5-12v12" />,
  sparkle: <path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" />,
  growth: <path d="M4 19 10 13l4 4 6.5-7.5M15 9.5h5.5V15" />,
  handshake: <path d="m3 11 3.5-3.5 4 1.5 2-1.5h3L21 13l-3.5 3.5-3-.5-2.5 2.5-3-2.5L5.5 15 3 11Zm9.5-3 3 3" />,
  chat: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />,
  send: <><path d="M22 2 11 13" /><path d="m22 2-7 20-4-9-9-4 20-7Z" /></>,
  facebook: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V8.5Z" />,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17.2" cy="6.8" r=".6" /></>,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" /><path d="m10 9.2 5 2.8-5 2.8V9.2Z" /></>,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><path d="M8 10.5V16m0-8.2v.2M11.5 16v-5.5m0 2.3c0-1.6 1-2.5 2.3-2.5S16 11.2 16 12.8V16" /></>,
};

export default function Icon({ name, size = 20, className = "", fill = false, stroke = 1.7 }: { name: string; size?: number; className?: string; fill?: boolean; stroke?: number }) {
  return (
    <svg aria-hidden="true" className={className} fill={fill ? "currentColor" : "none"} height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={stroke} viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
}
