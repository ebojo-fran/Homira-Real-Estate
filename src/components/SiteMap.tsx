import { useEffect, useRef, useState, type CSSProperties } from "react";
import { peso, properties, siteMaps, type MapAmenity, type MapShape, type Subdivision } from "../data";
import { useStore } from "../store";
import Icon from "./Icon";
import StatusBadge from "./StatusBadge";

const H = 62; // canvas height in map units (width is 100)
const box = (s: MapShape): CSSProperties => ({ left: `${s.x}%`, top: `${(s.y / H) * 100}%`, width: `${s.w}%`, height: `${(s.h / H) * 100}%` });

const tile = {
  Available: "bg-[#e3f3e8] border-[#8fcaa4] text-[#17663a] hover:bg-[#d3ecdb]",
  Reserved: "bg-[#fdf0d8] border-[#e9bf72] text-[#8d5608] hover:bg-[#fae6c2]",
  Sold: "bg-[#eceef1] border-[#c4c9d1] text-[#5d6470] hover:bg-[#e2e5e9]",
};

const amenityStyle: Record<MapAmenity["kind"], { cls: string; icon: string }> = {
  park: { cls: "bg-[#d6ecd9] border-[#9fcda9] text-[#2f6b44]", icon: "tree" },
  play: { cls: "bg-[#fbe8d9] border-[#efc4a0] text-[#94592a]", icon: "sparkle" },
  club: { cls: "bg-navy-50 border-[#b7c4dc] text-navy", icon: "home" },
  court: { cls: "bg-[#f4e6cf] border-[#dcc093] text-[#7a5a26]", icon: "floor" },
  pool: { cls: "bg-[#d9ecf7] border-[#9cc9e6] text-[#215f86]", icon: "sparkle" },
  chapel: { cls: "bg-[#efe9f5] border-[#cdbfe0] text-[#5d4688]", icon: "heart" },
  sea: { cls: "bg-[linear-gradient(180deg,#9fd0ea,#c9e6f4)] border-transparent text-[#1d5b80]", icon: "sparkle" },
};

export default function SiteMap({ subdivision, currentId }: { subdivision: Subdivision; currentId: string }) {
  const { statusOf, navigate } = useStore();
  const layout = siteMaps[subdivision.id];
  const lots = properties.filter((p) => p.subdivisionId === subdivision.id);
  const [selected, setSelected] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const counts = { Available: 0, Reserved: 0, Sold: 0 };
  lots.forEach((p) => counts[statusOf(p)]++);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setSelected(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  useEffect(() => setSelected(null), [currentId]);

  return (
    <div ref={ref}>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
        <Legend className="border-[#8fcaa4] bg-[#e3f3e8]" label={`Available (${counts.Available})`} />
        <Legend className="border-[#e9bf72] bg-[#fdf0d8]" label={`Reserved (${counts.Reserved})`} />
        <Legend className="border-[#c4c9d1] bg-[#eceef1]" label={`Sold (${counts.Sold})`} />
        <Legend className="border-navy bg-white" label="Selected" />
        <span className="ml-auto hidden sm:inline">Tap a lot to preview the house</span>
      </div>
      <div className="no-scrollbar overflow-x-auto rounded-xl md:overflow-visible">
        <div className={`relative aspect-[100/62] min-w-[720px] rounded-xl border bg-[#f6f4ef] [background-image:radial-gradient(#e2ded5_1px,transparent_1px)] [background-size:18px_18px] ${layout.fence ? "border-2 border-dashed border-[#b9b1a2]" : "border-line"}`}>
          {layout.roads.map((r, i) => (
            <div className={`absolute flex items-center justify-center bg-[#d9d4c8] ${r.round ? "rounded-full" : "rounded-sm"}`} key={i} style={box(r)}>
              {r.bike && <div className={`absolute border-dashed border-[#5aa36f]/70 ${r.vertical ? "inset-y-1 left-1/2 border-l-2" : "inset-x-1 top-1/2 border-t-2"}`} />}
              {!r.bike && !r.round && <div className={`absolute border-dashed border-white/85 ${r.vertical ? "inset-y-2 left-1/2 border-l-2" : "inset-x-2 top-1/2 border-t-2"}`} />}
              {r.label && (
                <span className={`relative z-[1] whitespace-nowrap rounded bg-[#d9d4c8] px-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6f685a] ${r.vertical ? "[writing-mode:vertical-rl]" : ""}`}>{r.label}</span>
              )}
            </div>
          ))}

          {layout.amenities.map((a) => {
            const st = amenityStyle[a.kind];
            return (
              <div className={`absolute flex flex-col items-center justify-center rounded-lg border-2 px-1 text-center ${st.cls} ${a.kind === "park" && a.w < 40 ? "rounded-[40%]" : ""}`} key={a.label} style={box(a)}>
                <span className="flex items-center gap-1.5 font-display text-[12px] font-semibold leading-tight">
                  <Icon name={st.icon} size={15} />
                  {a.label}
                </span>
                {a.sub && <span className="text-[10px] leading-tight opacity-80">{a.sub}</span>}
              </div>
            );
          })}

          <span className="absolute z-[2] flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-md bg-navy px-2 py-1 font-display text-[10px] font-semibold uppercase tracking-wider text-white shadow-soft" style={{ left: `${layout.gate.x}%`, top: `${((layout.gate.y + 3.5) / H) * 100}%` }}>
            <Icon name="gate" size={13} /> {layout.gate.label}
          </span>

          {layout.note && (
            <span className="absolute bottom-2 left-2 rounded bg-white/85 px-2 py-0.5 text-[10px] font-medium text-muted ring-1 ring-line">{layout.note}</span>
          )}

          {lots.map((p, i) => {
            const shape = layout.lots[i];
            if (!shape) return null;
            const status = statusOf(p);
            const isSel = selected === p.id;
            const isCurrent = currentId === p.id;
            const cx = shape.x + shape.w / 2;
            const below = shape.y + shape.h / 2 < H / 2;
            const align = cx < 28 ? "md:left-0" : cx > 72 ? "md:right-0" : "md:left-1/2 md:-translate-x-1/2";
            const arrow = cx < 28 ? "left-6" : cx > 72 ? "right-6" : "left-1/2 -translate-x-1/2";
            return (
              <div className={`absolute ${isSel ? "z-30" : "z-[3]"}`} key={p.id} style={box(shape)}>
                {isCurrent && (
                  <span className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy px-2 py-0.5 font-display text-[9px] font-semibold text-white">You're viewing</span>
                )}
                <button
                  aria-label={`Lot ${p.lot}, ${p.name}, ${status}`}
                  className={`flex h-full w-full flex-col items-center justify-center rounded-md border-2 transition-all ${tile[status]} ${isSel ? "!border-navy ring-4 ring-navy/15" : ""} ${isCurrent && !isSel ? "!border-navy/60 border-dashed" : ""}`}
                  onClick={() => setSelected(isSel ? null : p.id)}
                >
                  <span className="font-display text-[13px] font-semibold leading-none">Lot {p.lot}</span>
                  <span className="mt-1 text-[10px] leading-none opacity-80">{p.lotArea} m²</span>
                </button>
                {isSel && (
                  <div className={`anim-pop fixed inset-x-4 bottom-4 z-[65] md:absolute md:inset-x-auto md:w-[268px] ${align} ${below ? "md:bottom-auto md:top-[calc(100%+12px)]" : "md:bottom-[calc(100%+12px)]"}`}>
                    <span className={`absolute hidden h-3.5 w-3.5 rotate-45 bg-white shadow-[0_0_0_1px_var(--color-line)] md:block ${arrow} ${below ? "-top-1.5" : "-bottom-1.5"}`} />
                    <div className="relative overflow-hidden rounded-xl border border-line bg-white text-left shadow-lift">
                      <div className="relative h-28">
                        <img alt="" className="h-full w-full object-cover" src={p.images[0]} />
                        <button aria-label="Close" className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-ink" onClick={() => setSelected(null)}><Icon name="close" size={15} /></button>
                        <span className="absolute bottom-2 left-2"><StatusBadge size="sm" status={status} /></span>
                      </div>
                      <div className="p-4">
                        <p className="font-display text-[15px] font-semibold leading-snug text-navy-900">{p.name}</p>
                        <p className="font-display text-sm font-semibold text-gold">{peso(p.price)}</p>
                        <div className="mt-2 grid grid-cols-2 gap-y-1 text-xs text-muted">
                          <span>{p.beds} beds · {p.baths} baths</span>
                          <span>Lot {p.lot}</span>
                          <span>Floor {p.floorArea} m²</span>
                          <span>Lot area {p.lotArea} m²</span>
                        </div>
                        {isCurrent ? (
                          <p className="mt-3 rounded-md bg-navy-50 py-2 text-center text-xs font-semibold text-navy">You're viewing this house</p>
                        ) : (
                          <button className="btn btn-primary btn-sm mt-3 w-full" onClick={() => navigate(`property/${p.id}`)}>View Property</button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-3.5 w-3.5 rounded border-2 ${className}`} />
      {label}
    </span>
  );
}
