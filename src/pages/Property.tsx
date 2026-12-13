import { useEffect, useState, type ReactNode } from "react";
import Icon from "../components/Icon";
import SiteMap from "../components/SiteMap";
import StatusBadge from "../components/StatusBadge";
import { agents, peso, subdivisionOf, type Agent } from "../data";
import { propertyById, useStore } from "../store";

export default function Property({ id }: { id: string }) {
  const store = useStore();
  const { navigate, statusOf, selectedAgent, setSelectedAgent, requireAuth, setTx, tx } = store;
  const property = propertyById(id);
  const [slide, setSlide] = useState(0);
  const [agentError, setAgentError] = useState(false);
  useEffect(() => setSlide(0), [id]);

  if (!property) {
    return (
      <div className="wrap py-32 text-center">
        <h1 className="text-2xl font-semibold">House not found</h1>
        <button className="btn btn-primary mt-6" onClick={() => navigate("catalog")}>Back to Catalog</button>
      </div>
    );
  }

  const sub = subdivisionOf(property);
  const status = statusOf(property);
  const images = property.images;
  // Only agents serving this property's island group can handle it.
  const panelAgents = agents.filter((a) => a.region === sub.region);
  const chosen = panelAgents.find((a) => a.id === selectedAgent);
  const hasViewing = tx?.propertyId === property.id && !!tx.viewingRef;

  const start = (reserve: boolean) => {
    if (!chosen) return setAgentError(true);
    if (!(hasViewing && tx?.agentId === chosen.id)) setTx({ propertyId: property.id, agentId: chosen.id, option: "term", term: 10 });
    requireAuth(reserve && hasViewing ? "flow/plan" : `flow/schedule${reserve ? "?reserve=1" : ""}`);
  };

  const stats = [
    { icon: "bed", value: property.beds, label: "Bedrooms" },
    { icon: "bath", value: property.baths, label: "Bathrooms" },
    { icon: "car", value: property.carParks, label: "Car Parks" },
    { icon: "floor", value: `${property.floorArea} m²`, label: "Floor Area" },
    { icon: "lot", value: `${property.lotArea} m²`, label: "Lot Area" },
  ];

  return (
    <div className="pb-24">
      <div className="wrap pt-8">
        <button className="flex items-center gap-1.5 text-sm text-muted hover:text-navy" onClick={() => navigate("catalog")}>
          <Icon name="left" size={16} /> Back to Catalog
        </button>
        <div className="mt-6 flex flex-col justify-between gap-4 border-b border-ink/80 pb-6 md:flex-row md:items-end">
          <div>
            <p className="flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              <Icon className="text-gold" name="pin" size={15} /> {sub.label}
            </p>
            <h1 className="mt-2 text-3xl font-semibold md:text-[40px]">{property.name}</h1>
            <p className="mt-1 text-muted">Lot {property.lot}, {sub.name}, {sub.city}</p>
          </div>
          <div className="md:text-right">
            <StatusBadge size="lg" status={status} />
            <p className="mt-2 font-display text-[28px] font-semibold text-navy-900 md:text-[32px]">{peso(property.price)}</p>
          </div>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-xl bg-navy-50">
          <div className="aspect-[4/3] sm:aspect-[16/8]">
            {images.map((src, i) => (
              <img alt={`${property.name} photo ${i + 1}`} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === slide ? "opacity-100" : "opacity-0"}`} key={src} src={src} />
            ))}
          </div>
          <span className="absolute right-4 top-4 rounded-full bg-navy-900/70 px-3 py-1.5 font-display text-xs font-semibold text-white backdrop-blur-sm">
            {slide + 1} / {images.length}
          </span>
          <button aria-label="Previous photo" className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-soft hover:bg-white" onClick={() => setSlide((slide - 1 + images.length) % images.length)}><Icon name="left" stroke={2.2} /></button>
          <button aria-label="Next photo" className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-soft hover:bg-white" onClick={() => setSlide((slide + 1) % images.length)}><Icon name="right" stroke={2.2} /></button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {images.map((_, i) => (
              <button aria-label={`Photo ${i + 1}`} className={`h-2 rounded-full transition-all ${i === slide ? "w-6 bg-white" : "w-2 bg-white/55"}`} key={i} onClick={() => setSlide(i)} />
            ))}
          </div>
        </div>
        <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto">
          {images.map((src, i) => (
            <button className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition ${i === slide ? "ring-navy" : "opacity-65 ring-transparent hover:opacity-100"}`} key={src} onClick={() => setSlide(i)}>
              <img alt="" className="h-full w-full object-cover" src={src} />
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-muted"><b className="font-display text-navy-900">HOMIRA ID No. {property.id}</b> · Added {new Date(property.dateAdded).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}</p>
          <div className="grid grid-cols-3 gap-6 sm:grid-cols-5 sm:gap-10">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="flex items-center gap-2 font-display text-xl font-semibold text-navy-900"><Icon className="text-navy" name={s.icon} size={22} />{s.value}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          <Section title="Description"><p className="leading-relaxed text-muted">{property.description}</p></Section>
          <Section title="Key Features"><List items={property.keyFeatures} /></Section>
          <Section title="Home Features"><List cols items={property.homeFeatures} /></Section>
          <Section title="Neighborhood Features"><List cols items={sub.neighborhood} /></Section>
          <Section title="Nearby Establishments">
            <div className="overflow-hidden rounded-xl border border-line">
              {sub.nearby.map((n, i) => (
                <div className={`flex items-center justify-between px-5 py-3.5 text-sm ${i % 2 ? "bg-paper" : "bg-white"}`} key={n.name}>
                  <span className="flex items-center gap-3"><span className="w-20 rounded-full bg-navy-50 px-2 py-0.5 text-center text-[11px] font-semibold text-navy">{n.type}</span>{n.name}</span>
                  <span className="font-display font-semibold text-navy-900">{n.distance}</span>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Site Map">
            <p className="-mt-2 mb-5 text-sm text-muted">{sub.name} has 12 houses. Every amenity on this map matches the Neighborhood Features listed above.</p>
            <SiteMap currentId={property.id} subdivision={sub} />
          </Section>
        </div>

        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <div className="card overflow-hidden">
            <div className="bg-navy px-6 py-5">
              <h2 className="text-lg font-semibold text-white">Choose Your Agent</h2>
              <p className="mt-0.5 text-xs text-white/70">HOMIRA agents serving {sub.region} — pick who you'd like to work with.</p>
            </div>
            <div className="space-y-2.5 p-4">
              {panelAgents.map((a) => (
                <AgentMini agent={a} key={a.id} onSelect={() => { setSelectedAgent(a.id); setAgentError(false); }} selected={chosen?.id === a.id} />
              ))}
              <button className="w-full py-1 text-center text-xs font-semibold text-navy hover:underline" onClick={() => navigate(`agents?region=${sub.region}`)}>See all {sub.region} agents</button>
            </div>
            <div className="space-y-3 border-t border-line p-5">
              {status === "Available" ? (
                <>
                  {agentError && <p className="rounded-lg bg-warn-50 px-3 py-2 text-xs font-medium text-warn" role="alert">Select an agent first to continue.</p>}
                  <button className="btn btn-primary btn-lg w-full" onClick={() => start(false)}><Icon name="calendar" size={18} />Book a Viewing</button>
                  <button className="btn btn-gold btn-lg w-full" onClick={() => start(true)}><Icon name="shield" size={18} />Reserve This Property</button>
                  <p className="text-center text-[11px] text-muted">{store.user ? `Logged in as ${store.user.name}` : "You'll be asked to log in or sign up first."}</p>
                </>
              ) : (
                <div className="rounded-lg bg-paper px-4 py-4 text-center">
                  <StatusBadge status={status} />
                  <p className="mt-2 text-sm text-muted">This house is no longer open for viewing. Browse similar houses in {sub.name}.</p>
                  <button className="btn btn-outline mt-4 w-full" onClick={() => navigate(`catalog?loc=${sub.id}`)}>View Similar Houses</button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function AgentMini({ agent, selected, onSelect }: { agent: Agent; selected: boolean; onSelect: () => void }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${selected ? "border-navy bg-navy-50" : "border-line"}`}>
      <img alt={agent.name} className="h-12 w-12 rounded-full object-cover" src={agent.photo} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-semibold text-navy-900">{agent.name}</p>
        <p className="flex items-center gap-1 text-xs text-muted"><Icon className="text-[#f2b53a]" fill name="star" size={13} stroke={0} />{agent.rating.toFixed(1)} · {agent.region}</p>
      </div>
      <button className={`btn btn-sm ${selected ? "btn-primary" : "btn-outline"}`} onClick={onSelect}>
        {selected ? <><Icon name="check" size={15} stroke={2.4} />Selected</> : "Select Agent"}
      </button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 font-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function List({ items, cols = false }: { items: string[]; cols?: boolean }) {
  return (
    <ul className={`grid gap-x-8 gap-y-3 ${cols ? "sm:grid-cols-2" : ""}`}>
      {items.map((t) => (
        <li className="flex items-start gap-3 text-[15px] text-ink" key={t}>
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sand-50 text-gold"><Icon name="check" size={13} stroke={2.6} /></span>
          {t}
        </li>
      ))}
    </ul>
  );
}
