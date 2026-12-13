import { useEffect, useRef, useState } from "react";
import { buildAgentReply } from "../agentReply";
import { subdivisionOf, type Agent, type Property } from "../data";
import { useStore, type ChatMessage } from "../store";
import Icon from "./Icon";

const nowLabel = () => new Date().toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });

const quickPrompts = [
  "Is this house still available?",
  "What are the floor & lot areas and rooms?",
  "How do the reservation plans work?",
  "How much is the monthly amortization?",
  "What payment methods are accepted?",
  "What should I bring to the viewing?",
  "Where do we meet for the viewing?",
  "Is the title clean and ready for transfer?",
  "Are there any hidden fees or HOA dues?",
  "When is the turnover / move-in timeline?",
  "Can I use Pag-IBIG or bank financing?",
  "Can OFWs or remote buyers reserve?",
  "Is the subdivision gated and flood-free?",
  "What's nearby the subdivision?",
];

export default function AgentChatBox({
  agent,
  property,
  onClose,
  className = "",
}: {
  agent: Agent;
  property: Property;
  onClose?: () => void;
  className?: string;
}) {
  const { user, tx, getChat, appendChatMessage, hasChattedWithAgent } = useStore();
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const sub = subdivisionOf(property);
  const first = agent.name.split(" ")[0];
  const clientFirst = user?.name?.split(" ")[0] ?? "there";
  const messages = getChat(property.id, agent.id);
  const chatted = hasChattedWithAgent(property.id, agent.id);

  const greeting: ChatMessage = {
    id: `greet-${property.id}-${agent.id}`,
    sender: "agent",
    text: `Hi ${clientFirst}! I'm ${agent.name}, your HOMIRA agent for ${property.name} in ${sub.name}. Before completing your booking or reservation, let's have a quick chat — ask me anything about the house, viewing, or payment plans.`,
    time: "Just now",
  };

  const thread = [greeting, ...messages];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing, agent.id, property.id]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const sendText = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setDraft("");

    const clientMsg: ChatMessage = {
      id: `c-${Date.now()}`,
      sender: "client",
      text,
      time: nowLabel(),
    };
    appendChatMessage(property.id, agent.id, clientMsg);
    setTyping(true);

    const targetPropId = property.id;
    const targetAgentId = agent.id;
    const replyText = buildAgentReply(agent, property, text, tx);

    timerRef.current = window.setTimeout(() => {
      appendChatMessage(targetPropId, targetAgentId, {
        id: `a-${Date.now()}`,
        sender: "agent",
        text: replyText,
        time: nowLabel(),
      });
      setTyping(false);
    }, 550);
  };

  return (
    <div className={`card flex flex-col overflow-hidden ${className}`}>
      <div className="flex items-center justify-between gap-3 bg-navy px-4 py-3.5 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <img alt={agent.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-white/25" src={agent.photo} />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-ok ring-2 ring-navy" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold">{agent.name}</p>
            <p className="truncate text-[11px] text-white/75">{agent.region} · Online now</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-display text-[11px] font-semibold ${
              chatted ? "bg-ok-50 text-ok" : "bg-sand text-navy-900"
            }`}
          >
            <Icon name={chatted ? "check" : "chat"} size={12} stroke={2.4} />
            {chatted ? "Chat verified" : "Chat required"}
          </span>
          {onClose && (
            <button
              aria-label="Close chat"
              className="grid h-7 w-7 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
              onClick={onClose}
              type="button"
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-72 min-h-[210px] space-y-3 overflow-y-auto bg-paper/60 p-4" ref={scrollRef}>
        {thread.map((m) => {
          const isClient = m.sender === "client";
          return (
            <div className={`flex flex-col ${isClient ? "items-end" : "items-start"}`} key={m.id}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs sm:text-[13px] ${
                  isClient
                    ? "rounded-br-sm bg-navy text-white"
                    : "rounded-bl-sm border border-line bg-white text-ink"
                }`}
              >
                {m.text}
              </div>
              <span className="mt-1 px-1 text-[10px] text-muted">
                {isClient ? "You" : first} · {m.time}
              </span>
            </div>
          );
        })}
        {typing && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2 text-xs text-muted">
              {first} is typing…
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-line bg-sand-50/70 px-3.5 py-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-navy-900">
          {chatted ? "More common real estate questions:" : "Quick questions to start your chat:"}
        </p>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {quickPrompts.map((q) => (
            <button
              className="shrink-0 rounded-full border border-sand bg-white px-2.5 py-1 text-[11px] font-medium text-navy-900 transition-colors hover:bg-sand-50"
              key={q}
              onClick={() => sendText(q)}
              type="button"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <form
        className="flex items-center gap-2 border-t border-line bg-white p-3"
        onSubmit={(e) => {
          e.preventDefault();
          sendText(draft);
        }}
      >
        <input
          aria-label={`Message ${agent.name}`}
          className="field h-10 flex-1 text-sm"
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message ${first} about ${property.name}…`}
          value={draft}
        />
        <button
          aria-label="Send message"
          className="btn btn-primary h-10 px-3.5"
          disabled={!draft.trim() || typing}
          type="submit"
        >
          <Icon name="send" size={16} />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
