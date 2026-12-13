export function LogoMark({ size = 36, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg aria-hidden="true" height={size} viewBox="0 0 40 40" width={size}>
      <rect fill={light ? "#ffffff" : "#062b63"} height="40" rx="10" width="40" />
      <path d="M8 19.5 20 9l12 10.5" fill="none" stroke="#f3d3b6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
      <path d="M11.5 18v13h17V18" fill="none" stroke={light ? "#062b63" : "#ffffff"} strokeLinejoin="round" strokeWidth="2.6" />
      <circle cx="20" cy="22.5" fill={light ? "#062b63" : "#ffffff"} r="2.6" />
      <path d="M18.6 24h2.8l.9 5h-4.6l.9-5Z" fill={light ? "#062b63" : "#ffffff"} />
    </svg>
  );
}

export default function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <button aria-label="HOMIRA home" className="flex items-center gap-2.5" onClick={onClick}>
      <LogoMark light={light} />
      <span className={`font-display text-[22px] font-bold tracking-[0.12em] ${light ? "text-white" : "text-navy"}`}>HOMIRA</span>
    </button>
  );
}
