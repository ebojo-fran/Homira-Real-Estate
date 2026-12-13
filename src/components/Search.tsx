import { useEffect, useState } from "react";
import { subdivisions } from "../data";
import { useStore } from "../store";
import Icon from "./Icon";

export type Filters = { q: string; id: string; loc: string; min: string; max: string };
export const emptyFilters: Filters = { q: "", id: "", loc: "", min: "", max: "" };

export const priceOptions = [8, 10, 12, 15, 18, 20, 25, 30].map((m) => ({ value: String(m * 1_000_000), label: `₱${m}M` }));

export function filtersFromQuery(query: URLSearchParams): Filters {
  return { q: query.get("q") ?? "", id: query.get("id") ?? "", loc: query.get("loc") ?? "", min: query.get("min") ?? "", max: query.get("max") ?? "" };
}

export function catalogUrl(f: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && params.set(k, v));
  const s = params.toString();
  return "catalog" + (s ? "?" + s : "");
}

export function SearchBar({ variant = "hero" }: { variant?: "hero" | "page" }) {
  const { navigate, query } = useStore();
  const [filters, setFilters] = useState<Filters>(() => filtersFromQuery(query));
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (variant === "page") setFilters(filtersFromQuery(query));
  }, [query, variant]);

  const submit = (f: Filters, live = false) => {
    navigate(catalogUrl({ ...f, sort: query.get("sort") ?? "", order: query.get("order") ?? "", book: query.get("book") ?? "" }), { replace: live });
    setOpen(false);
  };
  const activeCount = [filters.id, filters.loc, filters.min, filters.max].filter(Boolean).length;

  return (
    <>
      <form
        className={`flex flex-col gap-2.5 rounded-xl bg-white p-2.5 sm:flex-row ${variant === "hero" ? "shadow-lift" : "border border-line shadow-soft"}`}
        onSubmit={(e) => {
          e.preventDefault();
          submit(filters);
        }}
      >
        <label className="flex h-12 flex-1 items-center gap-2.5 rounded-lg border border-sand bg-white px-3.5 focus-within:border-navy">
          <Icon className="shrink-0 text-gold" name="pin" size={19} />
          <input aria-label="Search location" className="w-full bg-transparent text-[15px] outline-none placeholder:text-[#9a9a9a]" enterKeyHint="search" onChange={(e) => { const next = { ...filters, q: e.target.value }; setFilters(next); if (variant === "page") submit(next, true); }} placeholder="City, subdivision, or address" value={filters.q} />
        </label>
        <div className="flex">
          <button className="relative flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-sand px-5 font-display text-sm font-medium text-navy-900 hover:bg-sand-50 sm:flex-none" onClick={() => setOpen(true)} type="button">
            <Icon name="filter" size={18} />
            Filters
            {activeCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-navy text-[11px] text-white">{activeCount}</span>}
          </button>
        </div>
      </form>
      {open && <FiltersPanel filters={filters} onClose={() => setOpen(false)} onSubmit={submit} />}
    </>
  );
}

function FiltersPanel({ filters, onClose, onSubmit }: { filters: Filters; onClose: () => void; onSubmit: (f: Filters) => void }) {
  const [f, setF] = useState(filters);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="anim-fade absolute inset-0 bg-navy-900/30" onClick={onClose} />
      <aside aria-label="Filters" className="anim-slide absolute right-0 top-0 flex h-full w-full max-w-[400px] flex-col bg-white shadow-lift sm:right-4 sm:top-4 sm:h-auto sm:max-h-[calc(100%-2rem)] sm:rounded-xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold">Filters</h2>
            <p className="text-xs text-muted">Refine your house search</p>
          </div>
          <button aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <div>
            <label className="field-label" htmlFor="f-id">HOMIRA ID No.</label>
            <input className="field" id="f-id" onChange={(e) => setF({ ...f, id: e.target.value.replace(/\D/g, "") })} placeholder="Any" value={f.id} />
          </div>
          <div>
            <label className="field-label" htmlFor="f-loc">Location</label>
            <select className="field" id="f-loc" onChange={(e) => setF({ ...f, loc: e.target.value })} value={f.loc}>
              <option value="">Any</option>
              {subdivisions.map((s) => (
                <option key={s.id} value={s.id}>{s.name} — {s.city}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label" htmlFor="f-min">Min. Price</label>
              <select className="field" id="f-min" onChange={(e) => setF({ ...f, min: e.target.value })} value={f.min}>
                <option value="">Any</option>
                {priceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="f-max">Max. Price</label>
              <select className="field" id="f-max" onChange={(e) => setF({ ...f, max: e.target.value })} value={f.max}>
                <option value="">Any</option>
                {priceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <p className="rounded-lg bg-sand-50 px-4 py-3 text-xs leading-relaxed text-muted">
            HOMIRA lists <b className="text-navy-900">houses only</b>, so every result is a ready-to-own home in one of our three subdivisions.
          </p>
        </div>
        <div className="flex gap-3 border-t border-line px-6 py-4">
          <button className="btn btn-outline flex-1" onClick={() => setF({ ...emptyFilters, q: f.q })}>Clear</button>
          <button className="btn btn-primary flex-1" onClick={() => onSubmit(f)}><Icon name="search" size={17} />Search</button>
        </div>
      </aside>
    </div>
  );
}
