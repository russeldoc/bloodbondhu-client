"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  text: string;
}

const GREETING =
  "Hello! Ask me about blood donation: who can donate, how to prepare, what happens, and aftercare.";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, sending, open]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setError("");
    setSending(true);
    setInput("");
    setMessages((current) => [...current, { role: "user", text }]);

    try {
      const result = await api<{ reply: string; disclaimer: string }>("/chatbot", {
        method: "POST",
        body: { message: text, history: messages.slice(-10) },
      });
      setMessages((current) => [...current, { role: "assistant", text: result.reply }]);
      setDisclaimer(result.disclaimer);
    } catch (caught) {
      // Drop the unanswered question so the conversation stays valid.
      setMessages((current) => current.slice(0, -1));
      setInput(text);
      setError((caught as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open blood donation assistant"
        className="fixed bottom-4 right-4 z-50 rounded-full bg-primary p-4 text-primary-foreground shadow-lg"
      >
        <MessageCircle className="size-6" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Blood donation assistant"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
      className="fixed bottom-4 right-4 z-50 flex h-[32rem] max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-xl border bg-background shadow-xl"
    >
      <div className="flex items-center justify-between border-b bg-primary p-3 text-primary-foreground">
        <p className="font-semibold">Donation assistant</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">
          <X className="size-5" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
        <p className="rounded-lg bg-muted p-2">{GREETING}</p>
        {messages.map((message, index) => (
          <p
            key={index}
            className={`whitespace-pre-wrap rounded-lg p-2 ${
              message.role === "user" ? "ml-8 bg-primary text-primary-foreground" : "mr-8 bg-muted"
            }`}
          >
            {message.text}
          </p>
        ))}
        {sending && <p className="text-muted-foreground">Thinking...</p>}
        <div ref={end} />
      </div>

      {error && <p role="alert" className="px-3 text-sm text-destructive">{error}</p>}
      {disclaimer && <p className="px-3 pb-1 text-xs text-muted-foreground">{disclaimer}</p>}

      <form onSubmit={send} className="flex gap-2 border-t p-3">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={1000}
          placeholder="Ask a question..."
          aria-label="Your question"
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Button type="submit" disabled={sending || !input.trim()} aria-label="Send">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
