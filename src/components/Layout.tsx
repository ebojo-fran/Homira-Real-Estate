import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { propertyById, useStore } from "../store";
import Icon from "./Icon";
import Logo from "./Logo";

const links = [
  { label: "Home", to: "" },
  { label: "Catalog", to: "catalog" },
  { label: "Agents", to: "agents" },
  { label: "About", to: "about" },
];

export function Navbar() {
  const { path, navigate, user, openAuth, logout, receipts } = useStore();
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = path[0] === "property" ? "catalog" : (path[0] ?? "");

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (to: string) => {
    navigate(to);
    setMobile(false);
  };
  const initials = user?.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-md">
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <Logo onClick={() => go("")} />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button className={`relative rounded-lg px-4 py-2 font-display text-[15px] font-medium transition-colors ${current === l.to ? "text-navy" : "text-ink/75 hover:text-navy"}`} key={l.label} onClick={() => go(l.to)}>
              {l.label}
              {current === l.to && <span className="absolute inset-x-4 -bottom-[17px] h-[3px] rounded-full bg-navy" />}
            </button>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <button className="btn btn-gold-outline" onClick={() => go("catalog?book=1")}>
            <Icon name="calendar" size={17} />
            Book a Viewing
          </button>
          {user ? (
            <div className="relative" ref={ref}>
              <button aria-label="Account menu" className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-paper" onClick={() => setMenu(!menu)}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-navy font-display text-sm font-semibold text-sand">{initials}</span>
                <Icon className="text-muted" name="down" size={16} />
              </button>
              {menu && (
                <div className="anim-pop absolute right-0 top-[calc(100%+10px)] w-72 overflow-hidden rounded-xl border border-line bg-white shadow-lift">
                  <div className="border-b border-line bg-paper px-5 py-4">
                    <p className="font-display font-semibold text-navy-900">{user.name}</p>
                    <p className="text-xs text-muted">{user.email}</p>
                  </div>
                  <div className="max-h-56 overflow-y-auto p-2">
                    <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">My receipts</p>
                    {receipts.length === 0 && <p className="px-3 py-2 text-sm text-muted">No transactions yet.</p>}
                    {receipts.map((r) => (
                      <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-paper" key={r.no} onClick={() => { setMenu(false); navigate(`flow/receipt?no=${r.no}`); }}>
                        <Icon className="text-navy" name="receipt" size={18} />
                        <span className="flex-1 truncate">{propertyById(r.propertyId)?.name}</span>
                        <span className="text-[11px] text-muted">{r.status}</span>
                      </button>
                    ))}
                  </div>
                  <button className="flex w-full items-center gap-3 border-t border-line px-5 py-3.5 text-sm text-ink hover:bg-paper" onClick={() => { setMenu(false); logout(); }}>
                    <Icon name="logout" size={18} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-primary" onClick={() => openAuth("signup")}>Sign Up</button>
          )}
        </div>
        <button aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-lg border border-line lg:hidden" onClick={() => setMobile(true)}>
          <Icon name="menu" />
        </button>
      </div>
      {mobile && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="anim-fade absolute inset-0 bg-navy-900/40" onClick={() => setMobile(false)} />
          <div className="anim-slide absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white p-6">
            <div className="flex items-center justify-between">
              <Logo onClick={() => go("")} />
              <button aria-label="Close menu" className="grid h-10 w-10 place-items-center" onClick={() => setMobile(false)}><Icon name="close" /></button>
            </div>
            <nav className="mt-10 flex flex-col">
              {links.map((l) => (
                <button className={`border-b border-line py-4 text-left font-display text-lg font-medium ${current === l.to ? "text-navy" : "text-ink"}`} key={l.label} onClick={() => go(l.to)}>{l.label}</button>
              ))}
            </nav>
            <div className="mt-auto grid gap-3">
              <button className="btn btn-gold-outline btn-lg" onClick={() => go("catalog?book=1")}>Book a Viewing</button>
              {user ? (
                <button className="btn btn-outline btn-lg" onClick={() => { logout(); setMobile(false); }}>Log out ({user.name.split(" ")[0]})</button>
              ) : (
                <button className="btn btn-primary btn-lg" onClick={() => { setMobile(false); openAuth("signup"); }}>Sign Up</button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { navigate } = useStore();
  return (
    <footer className="bg-navy-900 text-white/75">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light onClick={() => navigate("")} />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Houses only. Honest guidance. HOMIRA helps Filipino families find, reserve, and own the home they'll grow in.</p>
          <div className="mt-6 flex gap-2.5">
            {["facebook", "instagram", "youtube", "linkedin"].map((s) => (
              <a aria-label={s} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-sand hover:text-sand" href="#" key={s} onClick={(e) => e.preventDefault()}>
                <Icon name={s} size={18} />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">Quick Links</p>
          <ul className="mt-5 space-y-3 text-sm">
            {links.map((l) => <li key={l.label}><button className="hover:text-sand" onClick={() => navigate(l.to)}>{l.label}</button></li>)}
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">Subdivisions</p>
          <ul className="mt-5 space-y-3 text-sm">
            <li><button className="hover:text-sand" onClick={() => navigate("catalog?loc=verdana")}>Verdana Heights, Tagaytay</button></li>
            <li><button className="hover:text-sand" onClick={() => navigate("catalog?loc=costa")}>Costa Alta, Cebu</button></li>
            <li><button className="hover:text-sand" onClick={() => navigate("catalog?loc=narra")}>Narra Ridge, Davao</button></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">Contact Us</p>
          <ul className="mt-5 space-y-3.5 text-sm">
            <li className="flex gap-3"><Icon className="mt-0.5 shrink-0 text-sand" name="pin" size={18} />28/F HOMIRA Tower, 6789 Ayala Avenue, Makati City</li>
            <li className="flex gap-3"><Icon className="shrink-0 text-sand" name="phone" size={18} />+63 2 8888 4664</li>
            <li className="flex gap-3"><Icon className="shrink-0 text-sand" name="mail" size={18} />hello@homira.ph</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col justify-between gap-2 py-6 text-xs text-white/50 sm:flex-row">
          <span>© 2025 HOMIRA Realty Inc. All rights reserved.</span>
          <span>Privacy Policy · Terms of Use · DHSUD License No. 2025-0147</span>
        </div>
      </div>
    </footer>
  );
}

export function AuthModal() {
  const { auth, closeAuth, openAuth, login, signup, navigate } = useStore();
  const [form, setForm] = useState({ id: "", password: "", name: "", phone: "", email: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setError("");
    setInfo("");
  }, [auth?.mode]);
  if (!auth) return null;
  const isLogin = auth.mode === "login";
  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setInfo("");
    if (!isLogin) {
      if (form.password.length < 6) return setError("Password must be at least 6 characters.");
      if (!/^(\+63|0)9\d{9}$/.test(form.phone.replace(/[\s-]/g, ""))) return setError("Enter a valid PH mobile number, e.g. 0917 123 4567.");
    }
    setBusy(true);
    try {
      const err = isLogin
        ? await login(form.id, form.password)
        : await signup({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), password: form.password });
      if (err) {
        if (err.startsWith("CONFIRM_REQUIRED:")) {
          setInfo(err.slice("CONFIRM_REQUIRED:".length));
          setForm({ ...form, password: "" });
          return;
        }
        return setError(err);
      }
      const next = auth.next;
      closeAuth();
      setForm({ id: "", password: "", name: "", phone: "", email: "" });
      if (next) navigate(next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div className="anim-fade absolute inset-0 bg-navy-900/50 backdrop-blur-[2px]" onClick={closeAuth} />
      <div className="anim-pop relative grid w-full max-w-[880px] overflow-hidden rounded-2xl bg-white shadow-lift md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden bg-navy md:block">
          <img alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" src="/images/house-7.jpg" />
          <div className="relative flex h-full flex-col justify-between p-9 text-white">
            <Logo light />
            <div>
              <p className="font-display text-[26px] font-semibold leading-tight text-white">Your next home is one viewing away.</p>
              <ul className="mt-6 space-y-3 text-sm text-white/85">
                {["Pick your own HOMIRA agent", "Book viewings without double-booking", "Transparent plans & payment breakdowns"].map((t) => (
                  <li className="flex items-center gap-2.5" key={t}><Icon className="text-sand" name="check" size={18} />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <form className="relative p-7 sm:p-10" onSubmit={submit}>
          <button aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-paper" onClick={closeAuth} type="button"><Icon name="close" /></button>
          <h2 className="text-2xl font-semibold">{isLogin ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-1.5 text-sm text-muted">{isLogin ? "Log in to your HOMIRA account to book viewings and reserve houses." : "Join HOMIRA to schedule viewings and reserve your house."}</p>
          <div className="mt-7 space-y-4">
            {isLogin ? (
              <>
                <div><label className="field-label" htmlFor="a-id">Username or Email</label><input autoComplete="username" className="field" id="a-id" onChange={set("id")} required value={form.id} /></div>
                <div><label className="field-label" htmlFor="a-pw">Password</label><input autoComplete="current-password" className="field" id="a-pw" onChange={set("password")} required type="password" value={form.password} /></div>
              </>
            ) : (
              <>
                <div><label className="field-label" htmlFor="a-name">Full Name</label><input autoComplete="name" className="field" id="a-name" onChange={set("name")} required value={form.name} /></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="field-label" htmlFor="a-phone">Contact Number</label><input autoComplete="tel" className="field" id="a-phone" onChange={set("phone")} placeholder="0917 123 4567" required value={form.phone} /></div>
                  <div><label className="field-label" htmlFor="a-email">Email</label><input autoComplete="email" className="field" id="a-email" onChange={set("email")} required type="email" value={form.email} /></div>
                </div>
                <div><label className="field-label" htmlFor="a-pw2">Password</label><input autoComplete="new-password" className="field" id="a-pw2" onChange={set("password")} placeholder="At least 6 characters" required type="password" value={form.password} /></div>
              </>
            )}
          </div>
          {error && <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700" role="alert">{error}</p>}
          {info && <p className="mt-4 rounded-lg bg-ok-50 px-3.5 py-2.5 text-sm text-ok" role="status">{info}</p>}
          <button className="btn btn-primary btn-lg mt-6 w-full" disabled={busy} type="submit">
            {busy ? "Please wait…" : isLogin ? "Log In" : "Create Account"}
          </button>
          <p className="mt-5 text-center text-sm text-muted">
            {isLogin ? "New to HOMIRA? " : "Already have an account? "}
            <button className="font-semibold text-navy underline-offset-2 hover:underline" onClick={() => openAuth(isLogin ? "signup" : "login", auth.next)} type="button">
              {isLogin ? "Create an account" : "Log in"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

const steps = ["Agent & Schedule", "Viewing Summary", "Reservation Plan", "Computation", "Payment", "Receipt"];

export function Stepper({ current }: { current: number }) {
  return (
    <div className="border-b border-line bg-paper">
      <ol className="wrap no-scrollbar flex items-center gap-2 overflow-x-auto py-5">
        {steps.map((s, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          return (
            <li className="flex shrink-0 items-center gap-2" key={s}>
              <span className={`grid h-8 w-8 place-items-center rounded-full font-display text-sm font-semibold ${done ? "bg-navy text-white" : active ? "bg-sand text-navy-900 ring-4 ring-sand/40" : "bg-white text-muted ring-1 ring-line"}`}>
                {done ? <Icon name="check" size={16} stroke={2.4} /> : n}
              </span>
              <span className={`font-display text-sm ${active ? "font-semibold text-navy-900" : done ? "font-medium text-navy" : "text-muted"} ${active ? "" : "hidden md:inline"}`}>{s}</span>
              {n < steps.length && <span className={`mx-1 h-px w-6 lg:w-12 ${done ? "bg-navy" : "bg-line"}`} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <section className="border-b border-line bg-paper">
      <div className="wrap py-12 md:py-14">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-semibold md:text-[40px]">{title}</h1>
        {children}
      </div>
    </section>
  );
}
