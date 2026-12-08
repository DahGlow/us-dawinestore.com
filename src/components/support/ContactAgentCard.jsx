import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Headset, MessageSquare } from "lucide-react";
import { leaveSupportMessageFn } from "@/lib/support-fns";
import { useAuth } from "@/lib/AuthContext";

export function ContactAgentCard({ threadId, onSent }) {
  const { isAuthenticated, navigateToLogin } = useAuth();
  const leave = useServerFn(leaveSupportMessageFn);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    const message = text.trim();
    if (!message || sending) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setSending(true);
    setError("");
    try {
      const result = await leave({ data: { threadId, message } });
      setSent(true);
      setOpen(false);
      setText("");
      onSent?.(result?.threadId);
    } catch {
      setError("Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-3 rounded-2xl border border-border bg-card p-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border">
          <Headset className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-bold">Contact Agent</p>
          <p className="text-[10.5px] text-muted-foreground">Response within 24 hours</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="ml-auto flex shrink-0 items-center gap-1.5 rounded-xl bg-foreground px-3.5 py-2 text-[11px] font-bold text-background transition-opacity hover:opacity-90"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Leave A Message
        </button>
      </div>

      {sent ? (
        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-[11.5px] font-semibold">
          <Check className="h-3.5 w-3.5 text-emerald-600" /> Message sent — an agent replies within 24 hours.
        </p>
      ) : null}

      {open ? (
        <div className="mt-3">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            placeholder="Describe your issue, with your order number if you have one"
            className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-[12.5px] outline-none placeholder:text-muted-foreground focus:border-foreground/40"
          />
          {error ? <p className="mt-1.5 text-[11px] text-destructive">{error}</p> : null}
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={submit}
              disabled={!text.trim() || sending}
              className="h-9 rounded-xl bg-foreground px-4 text-[11px] font-bold text-background disabled:opacity-40"
            >
              {sending ? "Sending…" : "Send message"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}