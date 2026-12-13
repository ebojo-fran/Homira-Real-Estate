import { useMemo, useState, type ReactNode } from "react";
import AgentChatBox from "../components/AgentChatBox";
import Icon from "../components/Icon";
import { Stepper } from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import { amortization, computeBreakdown } from "../compute";
import { agents, peso, plans, subdivisionOf, TIME_SLOTS, termRates } from "../data";
import { downloadReceiptPdf } from "../pdf";
import { propertyById, useStore } from "../store";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const longDate = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export default function Flow({ step }: { step: string }) {
  const { user, tx, openAuth, navigate, path, query } = useStore();
  const order = ["schedule", "summary", "plan", "computation", "payment", "receipt"];
  const index = order.indexOf(step) + 1;

  let body: ReactNode;
  if (step === "receipt") body = <ReceiptStep />;
  else if (!user)
    body = (
      <Notice action={() => openAuth("login", path.join("/") + (query.toString() ? "?" + query : ""))} actionLabel="Log In or Sign Up" icon="user" title="Please log in to continue">
        Browsing is free, but booking a viewing or reserving a house requires a HOMIRA account.
      </Notice>
    );
  else if (!tx || !propertyById(tx.propertyId))
    body = <Notice action={() => navigate("catalog")} actionLabel="Browse Catalog" icon="home" title="No house selected yet">Choose a house and an agent first to start your booking.</Notice>;
  else if (index > 2 && !tx.viewingRef)
    body = <Notice action={() => navigate("flow/schedule")} actionLabel="Schedule a Viewing" icon="calendar" title="Schedule a viewing first">A confirmed viewing is required before you can reserve this house.</Notice>;
  else if (index > 3 && !tx.planId)
    body = <Notice action={() => navigate("flow/plan")} actionLabel="Choose a Plan" icon="shield" title="Choose a reservation plan">Pick how you'd like to secure the house before continuing.</Notice>;
  else
    body = { schedule: <ScheduleStep />, summary: <SummaryStep />, plan: <PlanStep />, computation: <ComputationStep />, payment: <PaymentStep /> }[step] ?? null;

  const [chatOpen, setChatOpen] = useState(false);
  const currentProp = tx ? propertyById(tx.propertyId) : undefined;
  const currentAgent = tx ? agents.find((a) => a.id === tx.agentId) : undefined;
  const showFloatingChat = step !== "schedule" && step !== "receipt" && !!user && !!tx && !!currentProp && !!currentAgent;

  return (
    <div className="min-h-[70vh] bg-white pb-24">
      <Stepper current={index} />
      {body}
      {showFloatingChat && (
        <div className="fixed bottom-5 right-5 z-40">
          {chatOpen ? (
            <div className="w-[min(390px,calc(100vw-2rem))] shadow-lift">
              <AgentChatBox agent={currentAgent!} onClose={() => setChatOpen(false)} property={currentProp!} />
            </div>
          ) : (
            <button
              className="btn btn-primary btn-lg rounded-full shadow-lift"
              onClick={() => setChatOpen(true)}
              type="button"
            >
              <Icon name="chat" size={18} />
              Chat with {currentAgent!.name.split(" ")[0]}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Notice({ icon, title, children, action, actionLabel }: { icon: string; title: string; children: ReactNode; action: () => void; actionLabel: string }) {
  return (
    <div className="wrap py-24">
      <div className="card mx-auto max-w-lg p-10 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-navy-50 text-navy"><Icon name={icon} size={26} /></span>
        <h1 className="mt-5 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-muted">{children}</p>
        <button className="btn btn-primary btn-lg mt-7" onClick={action}>{actionLabel}</button>
      </div>
    </div>
  );
}

function StepHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-semibold md:text-[34px]">{title}</h1>
      <p className="mt-1.5 text-muted">{subtitle}</p>
    </div>
  );
}

function PropertyStrip() {
  const { tx } = useStore();
  const p = propertyById(tx!.propertyId)!;
  const sub = subdivisionOf(p);
  return (
    <div className="flex items-center gap-4">
      <img alt="" className="h-16 w-20 rounded-lg object-cover" src={p.images[0]} />
      <div className="min-w-0">
        <p className="truncate font-display font-semibold text-navy-900">{p.name}</p>
        <p className="text-xs text-muted">HOMIRA ID No. {p.id} · {sub.label}</p>
        <p className="font-display text-sm font-semibold text-gold-600">{peso(p.price)}</p>
      </div>
    </div>
  );
}

/* ---------- 1. Agent & Schedule ---------- */
function ScheduleStep() {
  const { tx, setTx, takenSlots, confirmViewing, navigate, query, setSelectedAgent, hasChattedWithAgent } = useStore();
  const t = tx!;
  const p = propertyById(t.propertyId)!;
  const region = subdivisionOf(p).region;
  const regionAgents = agents.filter((a) => a.region === region);
  const agent = regionAgents.find((a) => a.id === t.agentId) ?? regionAgents[0];
  const chatted = hasChattedWithAgent(p.id, agent.id);
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1);

  const days = useMemo(() => {
    const first = month.getDay();
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);

  const taken = t.date ? takenSlots(agent.id, t.date) : [];

  return (
    <div className="wrap py-10">
      {query.get("reserve") === "1" && (
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-sand bg-sand-50 px-5 py-4 text-sm">
          <Icon className="text-gold" name="shield" />
          A viewing comes first — once it's scheduled, you'll continue straight to your reservation plan.
        </div>
      )}
      <StepHeader subtitle="Chat with your chosen agent, then pick a date and time. Fully booked dates and taken slots are blocked to avoid double booking." title="Schedule Your Viewing" />
      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        <aside className="space-y-5">
          <div className="card p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Your agent</p>
            <div className="mt-4 flex items-center gap-4">
              <img alt={agent.name} className="h-16 w-16 rounded-full object-cover" src={agent.photo} />
              <div>
                <p className="font-display font-semibold text-navy-900">{agent.name}</p>
                <p className="flex items-center gap-1 text-xs text-muted"><Icon className="text-[#f2b53a]" fill name="star" size={13} stroke={0} />{agent.rating.toFixed(1)} · {agent.years} yrs · {agent.region}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">{agent.bio}</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-ink"><Icon className="text-navy" name="phone" size={16} />{agent.phone}</p>
            <label className="field-label mt-5" htmlFor="chg-agent">Change agent ({region} agents)</label>
            <select className="field" id="chg-agent" onChange={(e) => { setSelectedAgent(e.target.value); setTx({ ...t, agentId: e.target.value, time: undefined }); }} value={agent.id}>
              {regionAgents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <AgentChatBox agent={agent} property={p} />
          <div className="card p-5"><PropertyStrip /></div>
        </aside>

        <div className="card p-6 md:p-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{month.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</h2>
            <div className="flex gap-2">
              <button aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-lg border border-line disabled:opacity-35" disabled={month <= new Date(today.getFullYear(), today.getMonth(), 1)} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><Icon name="left" size={17} /></button>
              <button aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-lg border border-line disabled:opacity-35" disabled={month >= maxMonth} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><Icon name="right" size={17} /></button>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span className="pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted" key={d}>{d}</span>)}
            {days.map((d, i) => {
              if (!d) return <span key={i} />;
              const key = iso(d);
              const past = d < minDate;
              const full = !past && takenSlots(agent.id, key).length >= TIME_SLOTS.length;
              const sel = t.date === key;
              return (
                <button
                  className={`flex h-12 flex-col items-center justify-center rounded-lg text-sm transition-colors sm:h-14 ${sel ? "bg-navy font-semibold text-white" : full ? "bg-sold-50 text-[#a3a8b1]" : past ? "text-[#c5c8ce]" : "text-ink ring-1 ring-line hover:bg-navy-50 hover:ring-navy"}`}
                  disabled={past || full}
                  key={key}
                  onClick={() => setTx({ ...t, date: key, time: undefined })}
                >
                  <span className="font-display">{d.getDate()}</span>
                  {full && <span className="text-[9px] font-semibold uppercase tracking-wide">Full</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded ring-1 ring-line" />Open</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sold-50" />Fully booked</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-navy" />Selected</span>
          </div>

          <div className="mt-8 border-t border-line pt-7">
            <h3 className="font-display text-base font-semibold">{t.date ? `Available times · ${longDate(t.date)}` : "Select a date to see available times"}</h3>
            {t.date && (
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-9">
                {TIME_SLOTS.map((slot) => {
                  const isTaken = taken.includes(slot);
                  const sel = t.time === slot;
                  return (
                    <button className={`h-11 rounded-lg font-display text-sm transition-colors ${sel ? "bg-navy font-semibold text-white" : isTaken ? "bg-paper text-[#a3a8b1] line-through" : "text-ink ring-1 ring-line hover:ring-navy"}`} disabled={isTaken} key={slot} onClick={() => setTx({ ...t, time: slot })}>
                      {slot}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
            <button className="btn btn-outline" onClick={() => navigate(`property/${t.propertyId}`)}>Back to House</button>
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
              {!chatted ? (
                <p className="flex items-center gap-1.5 rounded-lg bg-warn-50 px-3 py-2 text-xs font-medium text-warn">
                  <Icon name="chat" size={14} />
                  Chat with {agent.name.split(" ")[0]} first before confirming your booking.
                </p>
              ) : (
                t.date && t.time && <p className="hidden text-sm text-muted md:block">{longDate(t.date)} · <b className="text-navy-900">{t.time}</b></p>
              )}
              <button className="btn btn-primary btn-lg" disabled={!t.date || !t.time || !chatted} onClick={async () => { await confirmViewing(); navigate("flow/summary"); }}>Confirm Schedule</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Viewing Summary ---------- */
function SummaryStep() {
  const { tx, user, navigate } = useStore();
  const t = tx!;
  const p = propertyById(t.propertyId)!;
  const sub = subdivisionOf(p);
  const agent = agents.find((a) => a.id === t.agentId)!;
  if (!t.viewingRef) return <Notice action={() => navigate("flow/schedule")} actionLabel="Schedule a Viewing" icon="calendar" title="No viewing scheduled">Please pick a date and time first.</Notice>;
  const rows = [
    ["House", `${p.name} · HOMIRA ID No. ${p.id}`],
    ["Agent", `${agent.name} · ${agent.phone}`],
    ["Date", longDate(t.date!)],
    ["Time", t.time!],
    ["Meeting location", sub.meetingPoint],
  ];
  return (
    <div className="wrap py-12">
      <div className="mx-auto max-w-2xl">
        <div className="card overflow-hidden">
          <div className="flex flex-col items-center bg-navy px-8 py-10 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-sand text-navy"><Icon name="check" size={28} stroke={2.6} /></span>
            <h1 className="mt-5 text-2xl font-semibold text-white md:text-3xl">Your viewing is confirmed</h1>
            <p className="mt-2 text-sm text-white/75">{agent.name.split(" ")[0]} will meet you on {longDate(t.date!)} at {t.time}.</p>
            <span className="mt-5 rounded-full bg-white/10 px-4 py-1.5 font-display text-sm font-semibold tracking-wider text-sand ring-1 ring-white/20">Ref. No. {t.viewingRef}</span>
          </div>
          <div className="p-7 md:p-9">
            <dl className="divide-y divide-line">
              {rows.map(([k, v]) => (
                <div className="grid gap-1 py-3.5 sm:grid-cols-[160px_1fr]" key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-medium text-ink">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-6 rounded-xl bg-paper p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Client details</p>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <span className="flex items-center gap-2"><Icon className="text-navy" name="user" size={16} />{user!.name}</span>
                <span className="flex items-center gap-2"><Icon className="text-navy" name="phone" size={16} />{user!.phone}</span>
                <span className="flex min-w-0 items-center gap-2"><Icon className="shrink-0 text-navy" name="mail" size={16} /><span className="truncate">{user!.email}</span></span>
              </div>
            </div>
            <p className="mt-5 text-xs text-muted">Please bring a valid government ID. Your agent will message you a day before the viewing.</p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button className="btn btn-outline btn-lg" onClick={() => navigate(`property/${p.id}`)}>Back to House</button>
              <button className="btn btn-primary btn-lg" onClick={() => navigate("flow/plan")}>Proceed to Reservation <Icon name="arrow" size={18} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Reservation Plan ---------- */
function PlanStep() {
  const { tx, setTx, navigate } = useStore();
  const t = tx!;
  const p = propertyById(t.propertyId)!;
  return (
    <div className="wrap py-10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <StepHeader subtitle="Choose how you'd like to secure this house. Whatever you pay now is deducted from the total price and paid online." title="Choose a Reservation Plan" />
        <div className="card mb-8 p-4"><PropertyStrip /></div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((plan) => {
          const b = computeBreakdown(p.price, plan.id, "term", 10);
          const sel = t.planId === plan.id;
          return (
            <article className={`card relative flex flex-col p-7 transition-shadow ${sel ? "ring-2 ring-navy" : "hover:shadow-lift"}`} key={plan.id}>
              <p className="eyebrow">Plan {plan.id}</p>
              <h2 className="mt-2 text-xl font-semibold">{plan.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{plan.blurb}</p>
              <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Reservation fee</dt><dd className="font-medium">{b.reservation ? peso(b.reservation) : "—"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Downpayment {plan.dpRate ? `(${plan.dpRate * 100}%)` : ""}</dt><dd className="font-medium">{b.downpayment ? peso(b.downpayment) : "—"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Est. monthly (10 yrs)</dt><dd className="font-medium">{peso(b.monthly)}</dd></div>
              </dl>
              <div className="mt-6 rounded-xl bg-paper px-5 py-4">
                <p className="text-xs text-muted">Amount due now</p>
                <p className="font-display text-2xl font-semibold text-navy-900">{peso(b.dueNow)}</p>
              </div>
              <button className={`btn btn-lg mt-6 w-full ${sel ? "btn-primary" : "btn-outline"}`} onClick={() => { setTx({ ...t, planId: plan.id }); navigate("flow/computation"); }}>
                {sel ? "Continue with Plan " + plan.id : "Choose Plan"}
              </button>
            </article>
          );
        })}
      </div>
      <button className="btn btn-outline mt-10" onClick={() => navigate("flow/summary")}><Icon name="left" size={16} />Back to Viewing Summary</button>
    </div>
  );
}

/* ---------- 4. Computation ---------- */
function ComputationStep() {
  const { tx, setTx, navigate } = useStore();
  const t = tx!;
  const p = propertyById(t.propertyId)!;
  const b = computeBreakdown(p.price, t.planId!, t.option, t.term);
  const [year, setYear] = useState(1);
  const rows = useMemo(() => (t.option === "term" ? amortization(b.balance, b.rate, b.months, b.monthly) : []), [t.option, b.balance, b.rate, b.months, b.monthly]);
  const years = t.term;
  const pageRows = rows.slice((year - 1) * 12, year * 12);

  return (
    <div className="wrap py-10">
      <StepHeader subtitle={`Plan ${b.plan.id} · ${b.plan.name}. See exactly what you'll pay to fully own ${p.name}.`} title="Payment Computation" />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              ["full", "Full Payment", "Pay the remaining balance in one go — no interest.", "cash"],
              ["term", "Term Payment", "Spread the balance over 5 to 20 years.", "calendar"],
            ] as const).map(([id, title, text, icon]) => (
              <button className={`card flex items-start gap-4 p-5 text-left transition-shadow ${t.option === id ? "ring-2 ring-navy" : "hover:shadow-lift"}`} key={id} onClick={() => { setTx({ ...t, option: id }); setYear(1); }}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${t.option === id ? "bg-navy text-white" : "bg-navy-50 text-navy"}`}><Icon name={icon} /></span>
                <span className="flex-1">
                  <span className="block font-display font-semibold text-navy-900">{title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{text}</span>
                </span>
                <span className={`mt-1 grid h-5 w-5 place-items-center rounded-full border-2 ${t.option === id ? "border-navy" : "border-line"}`}>{t.option === id && <span className="h-2.5 w-2.5 rounded-full bg-navy" />}</span>
              </button>
            ))}
          </div>

          {t.option === "full" ? (
            <div className="card p-7">
              <h2 className="text-lg font-semibold">Full Payment (one go)</h2>
              <p className="mt-1 text-sm text-muted">Your {b.reservation && b.downpayment ? "reservation fee and downpayment are" : b.reservation ? "reservation fee is" : "downpayment is"} deducted. The remaining balance is paid online today, and the house is marked <b>Sold</b> to you.</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <Kpi label="Balance after deductions" value={peso(b.balance)} />
                <Kpi label="Interest" value={peso(0)} />
                <Kpi highlight label="Total due today" value={peso(b.payToday)} />
              </div>
            </div>
          ) : (
            <div className="card p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <h2 className="text-lg font-semibold">Choose your term</h2>
                <div className="flex gap-2">
                  {Object.keys(termRates).map((y) => (
                    <button className={`h-10 rounded-lg px-4 font-display text-sm font-semibold ${t.term === Number(y) ? "bg-navy text-white" : "text-ink ring-1 ring-line hover:ring-navy"}`} key={y} onClick={() => { setTx({ ...t, term: Number(y) }); setYear(1); }}>
                      {y} yrs
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Kpi label="Interest rate (p.a.)" value={`${(b.rate * 100).toFixed(1)}%`} />
                <Kpi highlight label="Monthly payment" value={peso(b.monthly, 2)} />
                <Kpi label="Total interest" value={peso(b.totalInterest)} />
                <Kpi label="Total payable" value={peso(b.totalPayable)} />
              </div>

              <div className="mt-8 flex items-center justify-between">
                <h3 className="font-display font-semibold">Amortization schedule</h3>
                <div className="flex items-center gap-2">
                  <button aria-label="Previous year" className="grid h-8 w-8 place-items-center rounded-lg border border-line disabled:opacity-35" disabled={year === 1} onClick={() => setYear(year - 1)}><Icon name="left" size={15} /></button>
                  <span className="w-28 text-center font-display text-sm font-medium">Year {year} of {years}</span>
                  <button aria-label="Next year" className="grid h-8 w-8 place-items-center rounded-lg border border-line disabled:opacity-35" disabled={year === years} onClick={() => setYear(year + 1)}><Icon name="right" size={15} /></button>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="bg-paper text-left text-[11px] uppercase tracking-wider text-muted">
                    <tr>{["Month", "Payment", "Principal", "Interest", "Remaining Balance"].map((h) => <th className={`px-4 py-3 font-semibold ${h !== "Month" ? "text-right" : ""}`} key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {pageRows.map((r) => (
                      <tr className="hover:bg-paper/60" key={r.month}>
                        <td className="px-4 py-2.5 font-display font-medium text-navy-900">{r.month}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{peso(r.payment, 2)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{peso(r.principal, 2)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted">{peso(r.interest, 2)}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-medium">{peso(r.remaining, 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <div className="card overflow-hidden">
            <div className="border-b border-line p-5"><PropertyStrip /></div>
            <div className="p-6">
              <h2 className="font-display text-base font-semibold">Summary</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Line label="Property price" value={peso(p.price)} />
                <Line label="Reservation fee" sign="−" value={b.reservation ? peso(b.reservation) : "Not included"} />
                <Line label={`Downpayment${b.plan.dpRate ? ` (${b.plan.dpRate * 100}%)` : ""}`} sign="−" value={b.downpayment ? peso(b.downpayment) : "Not included"} />
                <Line bold label="Balance" sign="=" value={peso(b.balance)} />
                <Line label={t.option === "term" ? `Interest (${t.term} yrs)` : "Interest"} sign="+" value={peso(b.totalInterest)} />
                <Line bold label="Total payable" sign="=" value={peso(b.totalPayable)} />
              </dl>
              <div className="mt-5 rounded-xl bg-navy px-5 py-4 text-white">
                <p className="text-xs text-white/70">Due today, paid online ({[b.reservation > 0 && "reservation", b.downpayment > 0 && "downpayment", t.option === "full" && "full balance"].filter(Boolean).join(" + ")})</p>
                <p className="font-display text-2xl font-semibold">{peso(b.payToday)}</p>
                {t.option === "term" && <p className="mt-1 text-xs text-sand">then {peso(b.monthly, 2)} / month for {b.months} months (cash or online)</p>}
              </div>
              <button className="btn btn-primary btn-lg mt-5 w-full" onClick={() => navigate("flow/payment")}>Continue to Payment <Icon name="arrow" size={18} /></button>
              <button className="btn mt-2 w-full text-muted hover:text-navy" onClick={() => navigate("flow/plan")}>Change plan</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Kpi({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-4 ${highlight ? "bg-sand-50 ring-1 ring-sand" : "bg-paper"}`}>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-lg font-semibold text-navy-900">{value}</p>
    </div>
  );
}

function Line({ label, value, sign, bold = false }: { label: string; value: string; sign?: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "border-t border-line pt-3 font-semibold text-navy-900" : "text-ink"}`}>
      <dt className="flex items-center gap-2">{sign && <span className="w-3 text-muted">{sign}</span>}{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/* ---------- 5. Payment ---------- */
const online = [
  { id: "GCash", icon: "wallet", note: "Pay via the GCash app" },
  { id: "Maya", icon: "wallet", note: "Pay via the Maya app" },
  { id: "Credit/Debit Card", icon: "card", note: "Visa, Mastercard, JCB" },
  { id: "Bank Transfer", icon: "bank", note: "BDO, BPI, Metrobank" },
];

function PaymentStep() {
  const { tx, user, navigate, completePayment, hasChattedWithAgent } = useStore();
  const t = tx!;
  const p = propertyById(t.propertyId)!;
  const agent = agents.find((a) => a.id === t.agentId) ?? agents[0];
  const chatted = hasChattedWithAgent(p.id, agent.id);
  const b = computeBreakdown(p.price, t.planId!, t.option, t.term);
  const isTerm = t.option === "term";
  const [channel, setChannel] = useState("GCash");
  const [monthly, setMonthly] = useState<"cash" | "online">("cash");
  const [stage, setStage] = useState<"form" | "processing" | "done">("form");
  const [payError, setPayError] = useState("");
  const [receiptNo, setReceiptNo] = useState("");
  const [ref] = useState(() => Math.random().toString(36).slice(2, 8).toUpperCase());
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvc: "" });
  const [mobile, setMobile] = useState(user?.phone ?? "");

  const todayItems = [b.reservation > 0 && "reservation fee", b.downpayment > 0 && "downpayment", !isTerm && "full balance"].filter(Boolean).join(" + ");
  const ready = channel === "Bank Transfer" || (channel === "Credit/Debit Card" ? card.number.replace(/\s/g, "").length >= 15 && card.name && card.exp.length >= 4 && card.cvc.length >= 3 : mobile.replace(/\D/g, "").length >= 10);
  const monthlyLabel = monthly === "cash" ? `Cash at HOMIRA office · Ref. CSH-${ref}` : `Online · ${channel}`;

  const pay = async () => {
    setPayError("");
    setStage("processing");
    try {
      const r = await completePayment(`Online · ${channel}`, b.payToday, b.remaining, isTerm ? monthlyLabel : undefined);
      setReceiptNo(r.no);
      setStage("done");
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Payment could not be recorded. Please try again.");
      setStage("form");
    }
  };

  if (stage === "done") {
    return (
      <div className="wrap py-20">
        <div className="card anim-pop mx-auto max-w-md p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok-50 text-ok"><Icon name="check" size={32} stroke={2.6} /></span>
          <h1 className="mt-5 text-2xl font-semibold">Payment successful</h1>
          <p className="mt-2 text-muted">{peso(b.payToday)} received online for {p.name}. The house is now marked <b>{isTerm ? "Reserved" : "Sold"}</b> under your name.</p>
          {isTerm && <p className="mt-3 rounded-lg bg-paper px-4 py-3 text-sm text-muted">Monthly amortization: {peso(b.monthly, 2)} via {monthly === "cash" ? "cash at the HOMIRA office" : `online (${channel})`}.</p>}
          <button className="btn btn-primary btn-lg mt-7 w-full" onClick={() => navigate(`flow/receipt?no=${receiptNo}`)}>View Receipt</button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-10">
      <StepHeader subtitle="Your reservation and downpayment are paid online to secure the house. Cash is accepted for monthly amortization only." title="Payment" />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <div className="flex items-start gap-4 border-b border-line p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-white"><Icon name="shield" /></span>
              <div className="flex-1">
                <p className="eyebrow">Step 1 · Pay today</p>
                <h2 className="mt-1 text-lg font-semibold">Secure the house online · {peso(b.payToday)}</h2>
                <p className="mt-0.5 text-sm text-muted">Covers your {todayItems}. Online payment is required to secure the property.</p>
              </div>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {online.map((o) => (
                  <button className={`rounded-xl p-4 text-left transition-colors ${channel === o.id ? "bg-navy-50 ring-2 ring-navy" : "ring-1 ring-line hover:ring-navy"}`} key={o.id} onClick={() => setChannel(o.id)}>
                    <Icon className="text-navy" name={o.icon} />
                    <p className="mt-2 font-display text-sm font-semibold text-navy-900">{o.id}</p>
                    <p className="text-[11px] text-muted">{o.note}</p>
                  </button>
                ))}
              </div>
              <div className="mt-5">
                {channel === "Credit/Debit Card" ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2"><label className="field-label" htmlFor="cn">Card number</label><input className="field" id="cn" inputMode="numeric" onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 19) })} placeholder="4242 4242 4242 4242" value={card.number} /></div>
                    <div className="sm:col-span-2"><label className="field-label" htmlFor="cname">Name on card</label><input className="field" id="cname" onChange={(e) => setCard({ ...card, name: e.target.value })} value={card.name} /></div>
                    <div><label className="field-label" htmlFor="cexp">Expiry (MM/YY)</label><input className="field" id="cexp" onChange={(e) => setCard({ ...card, exp: e.target.value.slice(0, 5) })} placeholder="08/28" value={card.exp} /></div>
                    <div><label className="field-label" htmlFor="ccvc">CVC</label><input className="field" id="ccvc" inputMode="numeric" onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="123" value={card.cvc} /></div>
                  </div>
                ) : channel === "Bank Transfer" ? (
                  <div className="rounded-xl bg-paper p-5 text-sm">
                    <p className="font-display font-semibold text-navy-900">Transfer to HOMIRA Realty Inc.</p>
                    <div className="mt-3 grid gap-1.5 text-muted sm:grid-cols-2">
                      <span>BDO · 0012 3456 7890</span><span>BPI · 4410 2233 98</span>
                      <span>Metrobank · 123-7-45678-9</span><span>Reference: <b className="text-ink">BNK-{ref}</b></span>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-sm"><label className="field-label" htmlFor="mob">{channel} mobile number</label><input className="field" id="mob" onChange={(e) => setMobile(e.target.value)} placeholder="0917 123 4567" value={mobile} /></div>
                )}
              </div>
            </div>
          </section>

          {isTerm ? (
            <section className="card overflow-hidden">
              <div className="border-b border-line p-5">
                <p className="eyebrow">Step 2 · Monthly amortization</p>
                <h2 className="mt-1 text-lg font-semibold">How will you pay {peso(b.monthly, 2)} each month?</h2>
                <p className="mt-0.5 text-sm text-muted">Starting next month, for {b.months} months. You can change this anytime with your agent.</p>
              </div>
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                {([
                  ["cash", "Cash", "Pay in person at the HOMIRA office every month.", "cash"],
                  ["online", "Online", `Pay monthly through ${channel}, with reminders before each due date.`, "card"],
                ] as const).map(([id, title, text, icon]) => (
                  <button className={`flex items-start gap-3 rounded-xl p-4 text-left transition-colors ${monthly === id ? "bg-navy-50 ring-2 ring-navy" : "ring-1 ring-line hover:ring-navy"}`} key={id} onClick={() => setMonthly(id)}>
                    <Icon className="mt-0.5 text-navy" name={icon} />
                    <span className="flex-1"><span className="block font-display font-semibold text-navy-900">{title}</span><span className="block text-sm text-muted">{text}</span></span>
                    <span className={`mt-1 grid h-5 w-5 place-items-center rounded-full border-2 ${monthly === id ? "border-navy" : "border-line"}`}>{monthly === id && <span className="h-2.5 w-2.5 rounded-full bg-navy" />}</span>
                  </button>
                ))}
              </div>
              {monthly === "cash" && (
                <div className="px-5 pb-5">
                  <div className="grid gap-5 rounded-xl bg-paper p-5 text-sm sm:grid-cols-[1fr_auto]">
                    <div className="space-y-2 text-muted">
                      <p className="font-display font-semibold text-navy-900">Paying your monthly in cash</p>
                      <p>1. Visit the HOMIRA office at 28/F HOMIRA Tower, 6789 Ayala Avenue, Makati City.</p>
                      <p>2. Office hours: Monday–Saturday, 9:00 AM – 6:00 PM, on or before your due date.</p>
                      <p>3. Present your reference code and a valid ID to the cashier.</p>
                    </div>
                    <div className="self-start rounded-lg bg-white px-5 py-4 text-center ring-1 ring-line">
                      <p className="text-[11px] uppercase tracking-wider text-muted">Reference code</p>
                      <p className="mt-1 font-display text-xl font-semibold tracking-wider text-navy">CSH-{ref}</p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <p className="flex items-start gap-3 rounded-xl bg-sand-50 px-5 py-4 text-sm text-ink ring-1 ring-sand">
              <Icon className="mt-0.5 shrink-0 text-gold" name="cash" />
              You chose Full Payment, so the entire amount is settled online today. Cash is available only for monthly amortization on term payments.
            </p>
          )}
          <button className="btn btn-outline" onClick={() => navigate("flow/computation")}><Icon name="left" size={16} />Back to Computation</button>
        </div>

        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <div className="card overflow-hidden">
            <div className="border-b border-line p-5"><PropertyStrip /></div>
            <div className="p-6">
              <h2 className="font-display text-base font-semibold">Order Summary</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Line label="Plan" value={`Plan ${b.plan.id}`} />
                <Line label="Payment option" value={isTerm ? `${t.term}-year term` : "Full payment"} />
                {b.reservation > 0 && <Line label="Reservation fee" value={peso(b.reservation)} />}
                {b.downpayment > 0 && <Line label="Downpayment" value={peso(b.downpayment)} />}
                {!isTerm && <Line label="Remaining balance" value={peso(b.balance)} />}
                <Line bold label="Due today (online)" value={peso(b.payToday)} />
              </dl>
              {isTerm && <p className="mt-3 text-xs text-muted">Then {peso(b.monthly, 2)} monthly for {b.months} months · {monthly === "cash" ? "Cash" : "Online"}</p>}
              {!chatted && (
                <div className="mb-4 rounded-xl border border-warn/25 bg-warn-50 p-3.5 text-xs text-warn">
                  <p className="font-semibold">Agent chat required</p>
                  <p className="mt-0.5">Please send a message to {agent.name.split(" ")[0]} using the chat box before completing your reservation.</p>
                </div>
              )}
              {payError && (
                <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700" role="alert">
                  {payError}
                </p>
              )}
              <button className="btn btn-primary btn-lg mt-6 w-full" disabled={!ready || !chatted || stage === "processing"} onClick={pay}>
                {stage === "processing" ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Processing…</> : <><Icon name="shield" size={18} />Pay Now · {peso(b.payToday)}</>}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted"><Icon name="shield" size={13} />Secured, encrypted payment</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---------- 6. Receipt ---------- */
function ReceiptStep() {
  const { receipts, query, navigate } = useStore();
  const r = receipts.find((x) => x.no === query.get("no")) ?? receipts[0];
  const [busy, setBusy] = useState(false);
  if (!r) return <Notice action={() => navigate("catalog")} actionLabel="Browse Catalog" icon="receipt" title="No receipt found">Complete a payment to see your receipt here.</Notice>;
  const p = propertyById(r.propertyId)!;
  const sub = subdivisionOf(p);
  const agent = agents.find((a) => a.id === r.agentId);
  const plan = plans.find((x) => x.id === r.planId);
  const rows = [
    ["Client name", r.clientName],
    ["Property", `${p.name} — Lot ${p.lot}, ${sub.name}`],
    ["HOMIRA ID No.", p.id],
    ["Agent", agent?.name ?? ""],
    ["Reservation plan", `Plan ${r.planId} · ${plan?.name}`],
    ["Payment option", r.option === "full" ? "Full payment" : `Term payment · ${r.term} years`],
    ["Paid today via", r.method],
    ...(r.monthlyMethod ? [["Monthly payments via", r.monthlyMethod]] : []),
    ["Remaining balance", peso(r.remaining, 2)],
  ];
  return (
    <div className="wrap py-12">
      <div className="mx-auto max-w-2xl">
        <article className="card overflow-hidden">
          <header className="flex items-center justify-between bg-navy px-8 py-7">
            <div className="flex items-center gap-2.5">
              <svg aria-hidden="true" height="36" viewBox="0 0 40 40" width="36"><rect fill="#f3d3b6" height="40" rx="10" width="40" /><path d="M8 19.5 20 9l12 10.5" fill="none" stroke="#062b63" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" /><path d="M11.5 18v13h17V18" fill="none" stroke="#062b63" strokeWidth="2.6" /><circle cx="20" cy="22.5" fill="#062b63" r="2.6" /><path d="M18.6 24h2.8l.9 5h-4.6l.9-5Z" fill="#062b63" /></svg>
              <span className="font-display text-xl font-bold tracking-[0.12em] text-white">HOMIRA</span>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Official Receipt</p>
              <p className="font-display font-semibold text-sand">{r.no}</p>
            </div>
          </header>
          <div className="p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs text-muted">Date issued</p>
                <p className="font-medium">{new Date(r.issued).toLocaleString("en-PH", { dateStyle: "long", timeStyle: "short" })}</p>
              </div>
              <StatusBadge size="lg" status={r.status} />
            </div>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {rows.map(([k, v]) => (
                <div className="grid gap-1 py-3 text-sm sm:grid-cols-[170px_1fr]" key={k}><dt className="text-muted">{k}</dt><dd className="font-medium text-ink sm:text-right">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-sand-50 px-6 py-5 ring-1 ring-sand">
              <span className="font-display text-sm font-semibold uppercase tracking-[0.12em] text-muted">Amount paid</span>
              <span className="font-display text-2xl font-semibold text-navy-900 md:text-3xl">{peso(r.amountPaid, 2)}</span>
            </div>
            <p className="mt-6 text-center text-xs text-muted">HOMIRA Realty Inc. · hello@homira.ph · +63 2 8888 4664<br />Thank you for choosing HOMIRA. Welcome home.</p>
          </div>
        </article>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button className="btn btn-primary btn-lg flex-1" disabled={busy} onClick={async () => { setBusy(true); await downloadReceiptPdf(r); setBusy(false); }}>
            <Icon name="download" size={18} />{busy ? "Preparing PDF…" : "Download PDF"}
          </button>
          <button className="btn btn-outline btn-lg flex-1" onClick={() => navigate("")}>Back to Home</button>
        </div>
      </div>
    </div>
  );
}
