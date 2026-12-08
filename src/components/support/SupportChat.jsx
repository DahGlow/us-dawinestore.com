import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, Bot, ChevronRight, ChevronUp, RefreshCw, ThumbsUp, X } from "lucide-react";
import { getSupportThreadFn, rateSupportThreadFn, supportChatFn } from "@/lib/support-fns";
import { useAuth } from "@/lib/AuthContext";
import { useWishlist } from "@/lib/wishlist-store";
import { ChatMessage } from "./ChatMessage";
import { ContactAgentCard } from "./ContactAgentCard";

const FAQ_SETS = [
  [
    "What is the 'On-Time Delivery Guarantee'?",
    "Why does the tracking number not work?",
    "The carrier informed me that my package was lost.",
    "Why can't I modify my invoice information?",
  ],
  [
    "How long does delivery take?",
    "How do I return an item for a refund?",
    "Can I cancel my order?",
    "How do I choose the right size?",
  ],
];

const QUICK = [
  { label: "Select Order", prompt: "Show me my recent orders." },
  { label: "Service Records", to: "/support/records" },
  { label: "Cancel Order", prompt: "I want to cancel my order." },
  { label: "Return for Refund", prompt: "I want to return an item for a refund." },
  { label: "Address modification", prompt: "I need to change my shipping address." },
  { label: "Exchange before Shipment", prompt: "I want to exchange an item before it ships." },
  { label: "Confirm Delivery", prompt: "How do I confirm delivery of my order?" },
  { label: "Review", prompt: "Where can I write a product review?" },
  { label: "Modify Gift Card", prompt: "I need help with a gift card." },
  { label: "Invoice Download", prompt: "How do I download my invoice?" },
  { label: "Logistics tracking", prompt: "How do I track my package?" },
  { label: "Refund orders", prompt: "Where is my refund?" },
  { label: "Reminder of shipment", prompt: "Please remind the warehouse to ship my order." },
  { label: "Urge dispatch", prompt: "Please urge dispatch of my order." },
];

function ThinkingBubble() {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Bot className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div className="flex items-center gap-2 rounded-2xl rounded-tl-md border border-border bg-card px-3.5 py-2.5">
        <span className="flex gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
              style={{ animationDelay: `${index * 120}ms` }}
            />
          ))}
        </span>
        <span className="text-[11.5px] text-muted-foreground">Thinking…</span>
      </div>
    </div>
  );
}

export function SupportChat({ initialThreadId = null }) {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const { items } = useWishlist();
  const chat = useServerFn(supportChatFn);
  const getThread = useServerFn(getSupportThreadFn);
  const rateThread = useServerFn(rateSupportThreadFn);
  const navigate = useNavigate();

  const [threadId, setThreadId] = useState(initialThreadId || null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [faqSet, setFaqSet] = useState(0);
  const [quickOpen, setQuickOpen] = useState(false);
  const [rated, setRated] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const scrollRef = useRef(null);

  const wishlist = items.map((item) => item.handle).filter(Boolean);

  useEffect(() => {
    if (!initialThreadId || !isAuthenticated) return;
    let active = true;
    getThread({ data: { id: initialThreadId } })
      .then((thread) => {
        if (!active || !thread) return;
        setThreadId(thread.id);
        setMessages(thread.messages ?? []);
        setRated(Boolean(thread.rated));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialThreadId, isAuthenticated, getThread]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element && atBottom) element.scrollTop = element.scrollHeight;
  }, [messages, busy, atBottom]);

  const send = async (raw) => {
    const content = String(raw ?? input).trim();
    if (!content || busy) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    const history = messages.map((message) => ({ role: message.role, content: message.content }));
    setMessages((current) => [...current, { role: "user", content }]);
    setInput("");
    setBusy(true);
    setError("");
    setAtBottom(true);
    try {
      const result = await chat({
        data: { threadId, message: content, history: history.slice(-10), wishlist },
      });
      setThreadId(result.threadId);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: result.reply, products: result.products, collections: result.collections },
      ]);
    } catch {
      setError("Our assistant is unavailable right now. Please try again or leave a message for an agent.");
    } finally {
      setBusy(false);
    }
  };

  const onScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    setAtBottom(element.scrollHeight - element.scrollTop - element.clientHeight < 120);
  };

  const onRate = async () => {
    if (!threadId || rated) return;
    setRated(true);
    try {
      await rateThread({ data: { id: threadId } });
    } catch {
      setRated(false);
    }
  };

  const firstName = String(user?.full_name || "").split(" ")[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_50px_-40px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-[13px] font-black text-background">
          D
        </span>
        <div className="leading-tight">
          <p className="text-[13px] font-bold tracking-[0.05em]">DAWINESTORE</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Customer Service</p>
        </div>
        <button
          type="button"
          onClick={onRate}
          disabled={!threadId || rated}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold transition-colors hover:bg-secondary disabled:opacity-50"
        >
          <ThumbsUp className="h-3.5 w-3.5" /> {rated ? "Rated" : "Rate"}
        </button>
      </div>

      {!isLoadingAuth && !isAuthenticated ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
          <p className="text-[11.5px] text-muted-foreground">Sign in so we can see your orders and wishlist.</p>
          <button
            type="button"
            onClick={() => navigateToLogin()}
            className="ml-auto rounded-lg bg-foreground px-3 py-1.5 text-[11px] font-bold text-background"
          >
            Sign in
          </button>
        </div>
      ) : null}

      {messages.length === 0 ? (
        <div className="px-4 pt-2">
          <ol className="divide-y divide-border">
            {FAQ_SETS[faqSet].map((question, index) => (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => send(question)}
                  className="flex w-full items-center gap-2 py-2.5 text-left text-[12.5px] transition-colors hover:text-price"
                >
                  <span className="text-[11.5px] text-muted-foreground">{index + 1}.</span>
                  <span className="flex-1">{question}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => setFaqSet((value) => (value + 1) % FAQ_SETS.length)}
            className="mt-1.5 flex items-center gap-1 pb-2 text-[11px] text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="h-3 w-3" /> Switch
          </button>
        </div>
      ) : null}

      <div className="mx-4 mt-1 rounded-xl border border-border p-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold">Quick Solution</p>
          {quickOpen ? (
            <button type="button" onClick={() => setQuickOpen(false)} aria-label="Collapse quick solutions">
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
        {quickOpen ? (
          <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {QUICK.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className="rounded-full border border-border px-2.5 py-1.5 text-center text-[11px] font-medium text-foreground/80 transition-colors hover:border-foreground/40"
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => send(item.prompt)}
                  className="rounded-full border border-border px-2.5 py-1.5 text-[11px] font-medium text-foreground/80 transition-colors hover:border-foreground/40"
                >
                  {item.label}
                </button>
              ),
            )}
          </div>
        ) : (
          <div className="mt-2 flex items-center gap-1.5">
            <div className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK.slice(0, 6).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => (item.to ? navigate({ to: item.to }) : send(item.prompt))}
                  className="whitespace-nowrap rounded-full bg-secondary px-3 py-1.5 text-[11px] font-medium text-foreground/80 transition-colors hover:bg-secondary/70"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="More quick solutions"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border"
            >
              <ChevronUp className="h-3 w-3 rotate-180" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="relative mt-3 max-h-[440px] min-h-[220px] overflow-y-auto bg-secondary/30 px-4 py-4"
      >
        {messages.length === 0 && !busy ? (
          <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background">
              <Bot className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <p className="mt-3 text-[13px] font-semibold">
              {firstName ? `Hi ${firstName}, how can I help?` : "Hi, how can I help?"}
            </p>
            <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-muted-foreground">
              Ask about delivery, returns, sizing or your orders — I can pull up products, collections and your recent
              orders.
            </p>
          </div>
        ) : null}

        <div className="space-y-3">
          {messages.map((message, index) => (
            <ChatMessage key={`${message.role}-${index}`} message={message} />
          ))}
          {busy ? <ThinkingBubble /> : null}
        </div>

        {!atBottom ? (
          <button
            type="button"
            onClick={() => {
              const element = scrollRef.current;
              if (element) element.scrollTop = element.scrollHeight;
              setAtBottom(true);
            }}
            className="sticky bottom-1 left-1/2 z-10 mx-auto flex -translate-x-0 items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-[10.5px] font-semibold shadow-sm"
          >
            <ArrowDown className="h-3 w-3" /> Back to the latest
          </button>
        ) : null}
      </div>

      <div className="border-t border-border p-3">
        {error ? <p className="mb-2 text-[11px] text-destructive">{error}</p> : null}
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Type your message briefly here"
            className="h-10 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-[12.5px] outline-none placeholder:text-muted-foreground focus:border-foreground/40"
          />
          <button
            type="button"
            onClick={() => send()}
            disabled={!input.trim() || busy}
            className="h-10 shrink-0 rounded-xl bg-foreground px-5 text-[12px] font-bold text-background transition-opacity disabled:opacity-40"
          >
            Enter
          </button>
        </div>
      </div>

      <div className="px-3 pb-3">
        <ContactAgentCard threadId={threadId} onSent={(id) => setThreadId(id || threadId)} />
      </div>
    </div>
  );
}