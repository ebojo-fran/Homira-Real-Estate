import { useState, type ReactNode } from "react";
import Icon from "../components/Icon";
import PropertyCard from "../components/PropertyCard";
import { SearchBar } from "../components/Search";
import { peso, properties, subdivisions, testimonials } from "../data";
import { useStore } from "../store";

// Two per island group, chosen to show every status state.
const featuredIds = [0, 2, 12, 17, 25, 27].map((i) => properties[i]);

export default function Home() {
  const { navigate, statusOf } = useStore();
  return (
    <>
      <Hero />

      <section className="wrap py-24">
        <SectionHead eyebrow="Handpicked for you" title="Featured Properties">
          Two standout houses from each island group — Luzon, Visayas, and Mindanao.
        </SectionHead>
        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {featuredIds.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
        <div className="mt-12 text-center">
          <button className="btn btn-outline btn-lg" onClick={() => navigate("catalog")}>View All Houses <Icon name="arrow" size={18} /></button>
        </div>
      </section>

      <section className="bg-paper py-24">
        <div className="wrap">
          <SectionHead eyebrow="Three communities · 36 houses" title="Our Subdivisions">
            Every HOMIRA house sits in one of three planned, gated subdivisions — one in each island group.
          </SectionHead>
          <div className="mt-12 grid gap-7 lg:grid-cols-3">
            {subdivisions.map((s) => {
              const homes = properties.filter((p) => p.subdivisionId === s.id);
              const open = homes.filter((p) => statusOf(p) === "Available").length;
              const from = Math.min(...homes.map((p) => p.price));
              return (
                <article className="card group flex flex-col overflow-hidden" key={s.id}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img alt={s.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" src={s.image} />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-navy-900/10 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-navy">{s.region}</span>
                    <div className="absolute inset-x-5 bottom-4 text-white">
                      <h3 className="text-xl font-semibold text-white">{s.name}</h3>
                      <p className="flex items-center gap-1 text-sm text-white/80"><Icon name="pin" size={14} />{s.city}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 divide-x divide-line border-b border-line text-center">
                    {[[String(homes.length), "Houses"], [String(open), "Available"], [peso(from / 1_000_000, 1) + "M", "Starts at"]].map(([v, l]) => (
                      <div className="px-2 py-4" key={l}><p className="font-display text-lg font-semibold text-navy-900">{v}</p><p className="text-[11px] uppercase tracking-wider text-muted">{l}</p></div>
                    ))}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted">{s.description}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.neighborhood.slice(1, 4).map((f) => (
                        <li className="rounded-full bg-sand-50 px-3 py-1 text-xs text-ink ring-1 ring-sand" key={f}>{f}</li>
                      ))}
                    </ul>
                    <button className="btn btn-outline mt-7 self-start" onClick={() => navigate(`catalog?loc=${s.id}`)}>View Listings Here <Icon name="arrow" size={16} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="wrap py-24">
        <div className="grid overflow-hidden rounded-2xl shadow-lift lg:grid-cols-[1.15fr_1fr]">
          <img alt="Double-height living room of a HOMIRA house" className="h-72 w-full object-cover sm:h-96 lg:h-full" loading="lazy" src="/images/interior-living.jpg" />
          <div className="relative flex flex-col justify-center bg-navy-900 px-8 py-14 sm:px-14 lg:py-20">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-bl-full bg-sand/10" />
            <p className="eyebrow text-sand">We are HOMIRA</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-white md:text-[38px]">Your Trusted House Brokerage in the Philippines</h2>
            <p className="mt-5 max-w-md leading-relaxed text-white/75">
              We empower homeowners with the best service in real estate — honest advice, transparent payment plans, and agents who grow with you long after you get your keys.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <button className="btn btn-ghost-white btn-lg" onClick={() => navigate("about")}>About Us</button>
              <button className="btn btn-gold btn-lg" onClick={() => navigate("catalog")}>View Listings</button>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />
    </>
  );
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title mt-3">{title}</h2>
      {children && <p className="mt-4 text-muted">{children}</p>}
    </div>
  );
}

function Hero() {
  const { navigate } = useStore();
  return (
    <section className="wrap pt-6 lg:pt-8">
      <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(105deg,#062b63_0%,#0d3a7d_38%,#7d8aa6_66%,#f3d3b6_100%)]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay [background-image:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%22.9%22 numOctaves=%222%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="relative grid items-center gap-6 px-6 pb-8 pt-12 sm:px-12 lg:grid-cols-[1.08fr_1fr] lg:px-16 lg:pb-16 lg:pt-16">
          <div className="relative z-10">
            <h1 className="text-[44px] font-bold leading-[1.05] text-white sm:text-6xl lg:text-[68px]">Find Your<br />Perfect Home</h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/80">Discover exceptional properties and unlock the door to your dream home.</p>
            <div className="mt-8 max-w-[620px]">
              <SearchBar />
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
              <button className="btn btn-white btn-lg shadow-soft" onClick={() => navigate("catalog")}>Browse Catalog <Icon name="arrow" size={18} /></button>
              <div className="flex gap-7 text-white">
                {[["36", "Houses"], ["3", "Subdivisions"], ["8", "Expert agents"]].map(([n, l]) => (
                  <div key={l}><p className="font-display text-2xl font-semibold">{n}</p><p className="text-xs text-white/65">{l}</p></div>
                ))}
              </div>
            </div>
          </div>
          <div className="relative -mb-4 lg:-mr-8 lg:-mb-10">
            <img alt="Modern two-storey house rendered in 3D" className="relative z-0 mx-auto w-full max-w-[600px] drop-shadow-[0_30px_40px_rgba(4,28,66,0.35)]" src="/images/hero-house.png" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const [page, setPage] = useState(0);
  const pages = 4;
  const items = testimonials.slice(page * 3, page * 3 + 3);
  return (
    <section className="bg-paper py-24">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title">What Clients Are Saying</h2>
          <div aria-label="5 out of 5 stars" className="mt-4 flex justify-center gap-1 text-[#f2b53a]">
            {Array.from({ length: 5 }).map((_, i) => <Icon fill key={i} name="star" size={24} stroke={0} />)}
          </div>
          <p className="mt-2 text-sm text-muted">4.9 average from 1,100+ HOMIRA homeowners</p>
        </div>
        <div className="mt-12 flex items-center gap-4 lg:gap-6">
          <ArrowButton dir="left" onClick={() => setPage((page - 1 + pages) % pages)} />
          <div className="grid flex-1 gap-6 md:grid-cols-3" key={page}>
            {items.map((t, i) => (
              <figure className={`card anim-pop flex flex-col p-7 ${i > 0 ? "hidden md:flex" : ""}`} key={t.name}>
                <span className="font-display text-5xl leading-none text-sand">“</span>
                <blockquote className="mt-1 flex-1 italic leading-relaxed text-muted">{t.quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-50 font-display text-sm font-semibold text-navy">{t.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                  <span className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-navy-900">{t.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <ArrowButton dir="right" onClick={() => setPage((page + 1) % pages)} />
        </div>
        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => (
            <button aria-label={`Page ${i + 1}`} className={`h-2 rounded-full transition-all ${i === page ? "w-7 bg-navy" : "w-2 bg-[#cfd3db] hover:bg-navy/40"}`} key={i} onClick={() => setPage(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArrowButton({ dir, onClick, className = "" }: { dir: "left" | "right"; onClick: () => void; className?: string }) {
  return (
    <button aria-label={dir === "left" ? "Previous" : "Next"} className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-white text-navy shadow-soft transition-colors hover:border-navy hover:bg-navy hover:text-white ${className}`} onClick={onClick}>
      <Icon name={dir} size={20} stroke={2} />
    </button>
  );
}
