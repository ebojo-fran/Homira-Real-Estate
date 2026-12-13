import Icon from "../components/Icon";
import { useStore } from "../store";

const values = [
  { icon: "shield", title: "Integrity", text: "Clean titles, honest pricing, and no hidden fees — every time." },
  { icon: "growth", title: "Growth", text: "We measure success by how our clients and communities grow." },
  { icon: "handshake", title: "Partnership", text: "You choose your agent, and they stay with you beyond handover." },
  { icon: "sparkle", title: "Excellence", text: "A performance-driven team held to the highest service standards." },
];

export default function About() {
  const { navigate } = useStore();
  return (
    <>
      <section className="wrap grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="eyebrow">About HOMIRA</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-[52px]">Empowering homeowners. Growing together.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            HOMIRA began with a simple belief: with combined work ethic and genuine care, we can help Filipino families own homes they're proud of — and grow alongside them for years to come.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-primary btn-lg" onClick={() => navigate("catalog")}>Explore Our Houses</button>
            <button className="btn btn-outline btn-lg" onClick={() => navigate("agents")}>Meet Our Agents</button>
          </div>
        </div>
        <div className="relative">
          <img alt="HOMIRA house exterior" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lift" src="/images/house-1.jpg" />
          <div className="absolute -bottom-6 left-6 rounded-xl bg-white p-5 shadow-lift">
            <p className="font-display text-3xl font-semibold text-navy">Since 2014</p>
            <p className="text-sm text-muted">Serving families nationwide</p>
          </div>
        </div>
      </section>

      <section className="bg-navy-900 py-16">
        <div className="wrap grid gap-10 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[["1,240+", "Houses sold"], ["1,100+", "Happy families"], ["3", "Subdivisions"], ["4.9★", "Client rating"]].map(([n, l]) => (
            <div key={l}><p className="font-display text-4xl font-semibold text-sand md:text-5xl">{n}</p><p className="mt-2 text-sm uppercase tracking-[0.14em] text-white/70">{l}</p></div>
          ))}
        </div>
      </section>

      <section className="wrap grid gap-12 py-24 lg:grid-cols-2">
        <div className="card p-10">
          <p className="eyebrow">Our mission</p>
          <h2 className="mt-3 text-2xl font-semibold md:text-3xl">The best service in Philippine real estate</h2>
          <p className="mt-4 leading-relaxed text-muted">To empower every homeowner with the guidance, transparency, and care they deserve — from the first viewing to the final payment, and every milestone after.</p>
        </div>
        <div className="rounded-xl bg-sand-50 p-10 ring-1 ring-sand">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy text-sand"><Icon name="home" size={24} /></span>
          <h2 className="mt-5 text-2xl font-semibold md:text-3xl">Houses only. Nothing else.</h2>
          <p className="mt-4 leading-relaxed text-muted">Unlike brokers who juggle condos, lots, and commercial spaces, HOMIRA focuses entirely on houses. That focus makes our agents true specialists in family homes, subdivisions, and the communities around them.</p>
        </div>
      </section>

      <section className="bg-paper py-24">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">What drives us</p>
            <h2 className="section-title mt-3">Our Values</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div className="card p-7" key={v.title}>
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-50 text-navy"><Icon name={v.icon} size={24} /></span>
                <h3 className="mt-5 text-lg font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-24">
        <div className="flex flex-col items-center justify-between gap-8 rounded-2xl bg-[linear-gradient(105deg,#062b63,#0d3a7d_55%,#7d8aa6)] px-8 py-14 text-center md:flex-row md:px-14 md:text-left">
          <div>
            <h2 className="text-3xl font-semibold text-white">Ready to find your house?</h2>
            <p className="mt-2 text-white/75">Browse 36 houses across Tagaytay, Cebu, and Davao.</p>
          </div>
          <button className="btn btn-gold btn-lg" onClick={() => navigate("catalog")}>Browse Catalog <Icon name="arrow" size={18} /></button>
        </div>
      </section>
    </>
  );
}
