import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { properties, seededTakenSlots, type Property, type Status } from "./data";
import { supabase } from "./lib/supabaseClient";
import type { PayOption } from "./compute";

export type User = { id?: string; name: string; phone: string; email: string };
export type SignupPayload = { name: string; phone: string; email: string; password: string };
export type Transaction = {
  propertyId: string;
  agentId: string;
  date?: string;
  time?: string;
  viewingRef?: string;
  planId?: string;
  option: PayOption;
  term: number;
};
export type Receipt = {
  no: string;
  issued: string;
  propertyId: string;
  agentId: string;
  planId: string;
  option: PayOption;
  term: number;
  method: string;
  monthlyMethod?: string;
  amountPaid: number;
  remaining: number;
  status: Status;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  viewing: string;
};
export type ChatMessage = {
  id: string;
  sender: "agent" | "client";
  text: string;
  time: string;
};

type AuthRequest = { mode: "login" | "signup"; next?: string } | null;

type Store = {
  path: string[];
  query: URLSearchParams;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  user: User | null;
  login: (id: string, password: string) => Promise<string | null>;
  signup: (u: SignupPayload) => Promise<string | null>;
  logout: () => Promise<void>;
  auth: AuthRequest;
  openAuth: (mode: "login" | "signup", next?: string) => void;
  closeAuth: () => void;
  requireAuth: (next: string) => void;
  statusOf: (p: Property) => Status;
  selectedAgent: string | null;
  setSelectedAgent: (id: string | null) => void;
  takenSlots: (agentId: string, date: string) => string[];
  tx: Transaction | null;
  setTx: (tx: Transaction | null) => void;
  confirmViewing: () => Promise<void>;
  completePayment: (method: string, amountPaid: number, remaining: number, monthlyMethod?: string) => Promise<Receipt>;
  receipts: Receipt[];
  getChat: (propertyId: string, agentId: string) => ChatMessage[];
  appendChatMessage: (propertyId: string, agentId: string, msg: ChatMessage) => void;
  hasChattedWithAgent: (propertyId: string, agentId: string) => boolean;
};

const Ctx = createContext<Store | null>(null);

function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem("homira:" + key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem("homira:" + key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [p, q] = raw.split("?");
  return { path: p ? p.split("/") : [], query: new URLSearchParams(q ?? "") };
}

const code = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(Math.random() * 90 + 10)}`;

function toAppUser(su: SupabaseUser | null | undefined): User | null {
  if (!su || !su.email) return null;
  const meta = (su.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: su.id,
    name: typeof meta.name === "string" && meta.name.trim() ? meta.name.trim() : su.email.split("@")[0],
    phone: typeof meta.phone === "string" ? meta.phone : "",
    email: su.email,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(parseHash);
  const [user, setUser] = useState<User | null>(null);
  const [statuses, setStatuses] = usePersisted<Record<string, Status>>("statuses", {});
  const [bookings, setBookings] = usePersisted<Record<string, string[]>>("bookings", {});
  const [selectedAgent, setSelectedAgent] = usePersisted<string | null>("agent", null);
  const [tx, setTx] = usePersisted<Transaction | null>("tx", null);
  const [receipts, setReceipts] = usePersisted<Receipt[]>("receipts", []);
  const [chats, setChats] = usePersisted<Record<string, ChatMessage[]>>("chats", {});
  const [auth, setAuth] = useState<AuthRequest>(null);

  useEffect(() => {
    localStorage.removeItem("homira:users");
    localStorage.removeItem("homira:user");

    const loadSharedAndUser = async (su: SupabaseUser | null | undefined) => {
      const [{ data: statusRows }, { data: bookingRows }] = await Promise.all([
        supabase.from("property_statuses").select("property_id, status"),
        supabase.from("homira_bookings").select("agent_id, viewing_date, viewing_time"),
      ]);

      if (statusRows && statusRows.length > 0) {
        setStatuses((prev) => {
          const next = { ...prev };
          for (const row of statusRows) {
            if (row.property_id && (row.status === "Available" || row.status === "Reserved" || row.status === "Sold")) {
              next[row.property_id] = row.status;
            }
          }
          return next;
        });
      }

      if (bookingRows && bookingRows.length > 0) {
        setBookings((prev) => {
          const next = { ...prev };
          for (const row of bookingRows) {
            const key = `${row.agent_id}|${row.viewing_date}`;
            const existing = next[key] ?? [];
            if (!existing.includes(row.viewing_time)) {
              next[key] = [...existing, row.viewing_time];
            }
          }
          return next;
        });
      }

      if (su?.id) {
        const { data: txRows } = await supabase
          .from("transactions")
          .select("*")
          .eq("client_id", su.id)
          .order("issued_at", { ascending: false });

        if (txRows) {
          setReceipts(
            txRows.map((r) => ({
              no: r.receipt_no,
              issued: r.issued_at,
              propertyId: r.property_id,
              agentId: r.agent_id,
              planId: r.plan_id,
              option: r.pay_option,
              term: r.term,
              method: r.method,
              monthlyMethod: r.monthly_method ?? undefined,
              amountPaid: Number(r.amount_paid),
              remaining: Number(r.remaining),
              status: r.status,
              clientName: r.client_name,
              clientEmail: r.client_email,
              clientPhone: r.client_phone,
              viewing: r.viewing,
            })),
          );
        }
      } else {
        setReceipts([]);
      }
    };

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const appUser = toAppUser(data.session?.user);
      setUser(appUser);
      if (data.session?.user && appUser) {
        void supabase.from("homira_clients").upsert(
          { id: data.session.user.id, name: appUser.name, phone: appUser.phone, email: appUser.email },
          { onConflict: "id" },
        );
      }
      void loadSharedAndUser(data.session?.user);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const appUser = toAppUser(session?.user);
      setUser(appUser);
      if (session?.user && appUser) {
        void supabase.from("homira_clients").upsert(
          { id: session.user.id, name: appUser.name, phone: appUser.phone, email: appUser.email },
          { onConflict: "id" },
        );
      }
      void loadSharedAndUser(session?.user);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let lastPath = parseHash().path.join("/");
    const onHash = () => {
      const next = parseHash();
      setLoc(next);
      if (next.path.join("/") !== lastPath) window.scrollTo({ top: 0 });
      lastPath = next.path.join("/");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const store = useMemo<Store>(() => {
    const navigate = (to: string, opts?: { replace?: boolean }) => {
      const hash = "#/" + to.replace(/^\//, "");
      if (opts?.replace) {
        history.replaceState(null, "", hash);
        setLoc(parseHash());
      } else window.location.hash = hash;
    };
    return {
      ...loc,
      navigate,
      user,
      login: async (id, password) => {
        const identifier = id.trim();
        let email = identifier;
        if (!identifier.includes("@")) {
          const { data: row, error: lookupErr } = await supabase
            .from("homira_clients")
            .select("email")
            .ilike("name", identifier)
            .maybeSingle();
          if (lookupErr || !row?.email) {
            return "Please log in with the email address registered in your HOMIRA account.";
          }
          email = row.email;
        }
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) {
          if (error?.message.toLowerCase().includes("email not confirmed")) {
            return "Please confirm your email address before logging in.";
          }
          return "Invalid email or password, or no matching account found in the database.";
        }
        const appUser = toAppUser(data.user);
        if (appUser) {
          const { error: syncErr } = await supabase.from("homira_clients").upsert(
            { id: data.user.id, name: appUser.name, phone: appUser.phone, email: appUser.email },
            { onConflict: "id" },
          );
          if (syncErr) {
            console.error("Failed to sync client profile:", syncErr.message);
          }
        }
        setUser(appUser);
        return null;
      },
      signup: async (u) => {
        const { data, error } = await supabase.auth.signUp({
          email: u.email,
          password: u.password,
          options: { data: { name: u.name, phone: u.phone } },
        });
        if (error) return error.message;
        if (!data.user) return "Could not create your account. Please try again.";
        // Supabase returns an empty identities array when the email is already registered and email confirmation is enabled.
        if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return "An account with this email already exists.";
        }
        if (data.session) {
          const { error: clientErr } = await supabase.from("homira_clients").upsert(
            { id: data.user.id, name: u.name, phone: u.phone, email: u.email },
            { onConflict: "id" },
          );
          if (clientErr) {
            return `Account created in Auth, but saving to homira_clients table failed: ${clientErr.message}`;
          }
          setUser(toAppUser(data.user));
          return null;
        }
        return "CONFIRM_REQUIRED:Account created! Please check your email to confirm your address, then log in.";
      },
      logout: async () => {
        await supabase.auth.signOut();
        setUser(null);
      },
      auth,
      openAuth: (mode, next) => setAuth({ mode, next }),
      closeAuth: () => setAuth(null),
      requireAuth: (next) => (user ? navigate(next) : setAuth({ mode: "login", next })),
      statusOf: (p) => statuses[p.id] ?? p.status,
      selectedAgent,
      setSelectedAgent,
      takenSlots: (agentId, date) => Array.from(new Set([...seededTakenSlots(agentId, date), ...(bookings[`${agentId}|${date}`] ?? [])])),
      tx,
      setTx,
      confirmViewing: async () => {
        if (!tx?.date || !tx.time) return;
        const viewingRef = code("VW");
        const key = `${tx.agentId}|${tx.date}`;
        if (user?.id) {
          const { error: bookErr } = await supabase.from("homira_bookings").insert({
            viewing_ref: viewingRef,
            client_id: user.id,
            property_id: tx.propertyId,
            agent_id: tx.agentId,
            viewing_date: tx.date,
            viewing_time: tx.time,
          });
          if (bookErr) {
            console.error("Failed to save booking to Supabase:", bookErr.message);
          }
        }
        setBookings((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), tx.time!] }));
        setTx({ ...tx, viewingRef });
      },
      completePayment: async (method, amountPaid, remaining, monthlyMethod) => {
        const t = tx!;
        const status: Status = t.option === "full" ? "Sold" : "Reserved";
        const receipt: Receipt = {
          no: code("HMR"),
          issued: new Date().toISOString(),
          propertyId: t.propertyId,
          agentId: t.agentId,
          planId: t.planId ?? "A",
          option: t.option,
          term: t.term,
          method,
          monthlyMethod,
          amountPaid,
          remaining,
          status,
          clientName: user?.name ?? "",
          clientEmail: user?.email ?? "",
          clientPhone: user?.phone ?? "",
          viewing: `${t.date} · ${t.time}`,
        };

        if (user?.id) {
          const { error: txErr } = await supabase.from("transactions").insert({
            receipt_no: receipt.no,
            client_id: user.id,
            property_id: receipt.propertyId,
            agent_id: receipt.agentId,
            plan_id: receipt.planId,
            pay_option: receipt.option,
            term: receipt.term,
            method: receipt.method,
            monthly_method: receipt.monthlyMethod ?? null,
            amount_paid: receipt.amountPaid,
            remaining: receipt.remaining,
            status: receipt.status,
            client_name: receipt.clientName,
            client_email: receipt.clientEmail,
            client_phone: receipt.clientPhone,
            viewing: receipt.viewing,
            viewing_ref: t.viewingRef ?? null,
            issued_at: receipt.issued,
          });
          if (txErr) {
            throw new Error(`Could not save transaction to Supabase: ${txErr.message}`);
          }

          const { error: statusErr } = await supabase
            .from("property_statuses")
            .upsert({ property_id: t.propertyId, status, updated_at: receipt.issued }, { onConflict: "property_id" });
          if (statusErr) {
            console.error("Failed to update property status in Supabase:", statusErr.message);
          }
        }

        setStatuses((prev) => ({ ...prev, [t.propertyId]: status }));
        setReceipts((prev) => [receipt, ...prev]);
        return receipt;
      },
      receipts,
      getChat: (propertyId, agentId) => chats[`${propertyId}|${agentId}`] ?? [],
      appendChatMessage: (propertyId, agentId, msg) => {
        const key = `${propertyId}|${agentId}`;
        setChats((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), msg] }));
      },
      hasChattedWithAgent: (propertyId, agentId) => (chats[`${propertyId}|${agentId}`] ?? []).some((m) => m.sender === "client"),
    };
  }, [loc, user, statuses, bookings, selectedAgent, tx, receipts, chats, auth]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export const propertyById = (id?: string) => properties.find((p) => p.id === id);
