import { useState } from "react";
import Icon from "../components/Icon";
import { PageHeader } from "../components/Layout";
import { agents, subdivisions, type Region } from "../data";
import { useStore } from "../store";

const regions: ("All" | Region)[] = ["All", "Luzon", "Visayas", "Mindanao"];

export default function Agents() {
  const { selectedAgent, setSelectedAgent, navigate, query } = useStore();
  const [region, setRegion] = useState<(typeof regions)[number]>(() => (regions as string[]).includes(query.get("region") ?? "") ? (query.get("region") as Region) : "All");
  const chosenAgent = agents.find((a) => a.id === selectedAgent);
  const chosenSub = subdivisions.find((s) => s.region === chosenAgent?.region);
  const list = agents.filter((a) => region === "All" || a.region === region);
  return (
    <>
      <PageHeader eyebrow="Our team" title="Meet Our Agents">
        <p className="mt-3 max-w-xl text-muted">Agents aren't pre-assigned — you choose who you'd like to work with for your viewing and reservation.</p>
      </PageHeader>
      <section className="wrap py-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-semibold text-muted">Region:</span>
          {regions.map((r) => (
            <button className={`rounded-full px-4 py-2 font-display text-sm font-medium transition-colors ${region === r ? "bg-navy text-white" : "bg-white text-ink ring-1 ring-line hover:ring-navy"}`} key={r} onClick={() => setRegion(r)}>{r}</button>
          ))}
        </div>
        {chosenAgent && chosenSub && (
          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl bg-navy-50 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-navy-900">You've chosen <b>{chosenAgent.name}</b>, who handles houses in {chosenAgent.region}. Pick a house in {chosenSub.name} to book your viewing.</p>
            <button className="btn btn-primary btn-sm" onClick={() => navigate(`catalog?book=1&loc=${chosenSub.id}`)}>Browse {chosenAgent.region} Houses</button>
          </div>
        )}
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((a) => {
            const chosen = selectedAgent === a.id;
            return (
              <article className={`card flex flex-col overflow-hidden ${chosen ? "ring-2 ring-navy" : ""}`} key={a.id}>
                <div className="relative aspect-square bg-navy-50">
                  <img alt={a.name} className="h-full w-full object-cover" loading="lazy" src={a.photo} />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-navy">{a.region}</span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-semibold">{a.name}</h3>
                  <p className="text-sm text-gold-600">{a.specialty}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-muted">
                    <span className="flex items-center gap-1"><Icon className="text-[#f2b53a]" fill name="star" size={14} stroke={0} /><b className="text-ink">{a.rating.toFixed(1)}</b> ({a.reviews})</span>
                    <span>{a.years} yrs experience</span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{a.bio}</p>
                  <button className={`btn mt-5 w-full ${chosen ? "btn-primary" : "btn-outline"}`} onClick={() => setSelectedAgent(chosen ? null : a.id)}>
                    {chosen ? <><Icon name="check" size={16} stroke={2.4} />Chosen</> : "Choose This Agent"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
