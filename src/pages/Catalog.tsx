import Icon from "../components/Icon";
import PropertyCard from "../components/PropertyCard";
import { catalogUrl, filtersFromQuery, SearchBar } from "../components/Search";
import { peso, properties, subdivisionOf, subdivisions, type Status } from "../data";
import { useStore } from "../store";

const sortOptions = [
  { value: "availability", label: "Sort by Availability" },
  { value: "price", label: "Sort by Price" },
  { value: "date", label: "Sort by Date Added" },
  { value: "floor", label: "Sort by Floor Area" },
  { value: "lot", label: "Sort by Lot Area" },
];
const numeric = new Set(["price", "floor", "lot"]);
const statusRank: Record<Status, number> = { Available: 0, Reserved: 1, Sold: 2 };

export default function Catalog() {
  const { query, navigate, statusOf } = useStore();
  const f = filtersFromQuery(query);
  const sort = query.get("sort") || "date";
  const order = query.get("order") || "desc";
  const booking = query.get("book") === "1";

  const update = (patch: Record<string, string>) => navigate(catalogUrl({ ...f, sort, order, ...(booking ? { book: "1" } : {}), ...patch }));

  const q = f.q.trim().toLowerCase();
  const results = properties
    .filter((p) => {
      const sub = subdivisionOf(p);
      if (q && !`${p.name} ${sub.name} ${sub.city} ${sub.region} lot ${p.lot}`.toLowerCase().includes(q)) return false;
      if (f.id && !p.id.includes(f.id)) return false;
      if (f.loc && p.subdivisionId !== f.loc) return false;
      if (f.min && p.price < Number(f.min)) return false;
      if (f.max && p.price > Number(f.max)) return false;
      return true;
    })
    .sort((a, b) => {
      const dir = order === "asc" ? 1 : -1;
      const byDate = (a.dateAdded < b.dateAdded ? -1 : a.dateAdded > b.dateAdded ? 1 : 0) * dir;
      if (sort === "availability") return statusRank[statusOf(a)] - statusRank[statusOf(b)] || byDate;
      if (sort === "price") return (a.price - b.price) * dir;
      if (sort === "floor") return (a.floorArea - b.floorArea) * dir;
      if (sort === "lot") return (a.lotArea - b.lotArea) * dir;
      return byDate;
    });

  const shown = results;

  const chips = [
    f.loc && { key: "loc", label: `Location: ${subdivisions.find((s) => s.id === f.loc)?.name}` },
    f.q && { key: "q", label: `“${f.q}”` },
    f.id && { key: "id", label: `HOMIRA ID: ${f.id}` },
    f.min && { key: "min", label: `Min ${peso(Number(f.min))}` },
    f.max && { key: "max", label: `Max ${peso(Number(f.max))}` },
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <>
      <section className="border-b border-line bg-paper">
        <div className="wrap py-12">
          <p className="eyebrow">Catalog</p>
          <div className="mt-2 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <h1 className="text-3xl font-semibold md:text-[40px]">Browse Our Houses</h1>
            <p className="text-sm text-muted">36 houses across 3 subdivisions · Houses only</p>
          </div>
          <div className="mt-8"><SearchBar variant="page" /></div>
        </div>
      </section>

      <section className="wrap py-10">
        {booking && (
          <div className="mb-8 flex items-center gap-4 rounded-xl border border-sand bg-sand-50 px-5 py-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-gold"><Icon name="calendar" /></span>
            <p className="text-sm text-ink"><b className="font-display text-navy-900">Book a viewing:</b> choose a house below, pick your agent, then select a date and time.</p>
          </div>
        )}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-2 font-display text-[15px] font-semibold text-navy-900">{results.length} {results.length === 1 ? "house" : "houses"} found</p>
            {chips.map((c) => (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 text-xs font-medium text-white" key={c.key}>
                {c.label}
                <button aria-label={`Remove ${c.label}`} className="-mr-1 grid h-4 w-4 place-items-center rounded-full hover:bg-white/20" onClick={() => update({ [c.key]: "" })}>
                  <Icon name="close" size={12} stroke={2.4} />
                </button>
              </span>
            ))}
            {chips.length > 1 && <button className="text-xs font-semibold text-navy underline-offset-2 hover:underline" onClick={() => navigate(catalogUrl({ sort, order }))}>Clear all</button>}
          </div>
          <div className="flex gap-3">
            <select aria-label="Sort by" className="field w-auto min-w-[210px]" onChange={(e) => update({ sort: e.target.value })} value={sort}>
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select aria-label="Order" className="field w-auto min-w-[160px]" onChange={(e) => update({ order: e.target.value })} value={order}>
              {numeric.has(sort) ? (
                <><option value="asc">Low to High</option><option value="desc">High to Low</option></>
              ) : (
                <><option value="desc">Newest first</option><option value="asc">Oldest first</option></>
              )}
            </select>
          </div>
        </div>

        {shown.length ? (
          <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-line px-6 py-20 text-center">
            <Icon className="mx-auto text-muted" name="search" size={32} />
            <p className="mt-4 font-display text-lg font-semibold text-navy-900">No houses match your filters</p>
            <p className="mt-1 text-sm text-muted">Try widening the price range or choosing another location.</p>
            <button className="btn btn-outline mt-6" onClick={() => navigate("catalog")}>Clear filters</button>
          </div>
        )}

      </section>
    </>
  );
}
