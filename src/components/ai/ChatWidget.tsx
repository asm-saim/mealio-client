"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/api";
import { aiApi } from "@/services/ai";
import { ChatBubble, type ChatItem } from "./ChatBubble";

const GREETING: ChatItem = {
  id: "greeting",
  role: "assistant",
  local: true,
  content:
    "Hi! I'm the Mealio Assistant. Tell me about your event (type, number of guests, budget and food preferences) and I'll suggest packages from our live catalog. I can also explain how booking and payment work.",
};

const STARTERS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "Wedding catering for 150 guests",
  "Lunch for a 50-person office meeting",
  "How do booking and payment work?",
];

let counter = 0;
const uid = () => `m${Date.now()}-${counter++}`;

function AssistantSparkles() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-6 shrink-0 sm:size-5">
      <path d="M14 5c.9 5.200 2.800 7.100 8 8-5.200.9-7.100 2.800-8 8-.9-5.200-2.800-7.100-8-8 5.200-.9 7.100-2.800 8-8Z" />
      <path d="M5.500 2c.4 2.300 1.200 3.100 3.500 3.500-2.300.4-3.100 1.200-3.500 3.500-.4-2.300-1.200-3.100-3.500-3.500 2.300-.4 3.100-1.200 3.500-3.500Z" />
      <circle cx="4" cy="19" r="1.750" />
    </svg>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([GREETING]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items, pending, open]);

  async function ask(history: ChatItem[]) {
    setPending(true);
    try {
      const payload = history
        .filter((m) => !m.local && !m.error)
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? 1000 : 1500) }));

      const { reply, suggestions } = await aiApi.chat(payload);
      setItems((cur) => [...cur, { id: uid(), role: "assistant", content: reply, suggestions }]);
    } catch (error) {
      setItems((cur) => [
        ...cur,
        {
          id: uid(),
          role: "assistant",
          error: true,
          content: getErrorMessage(error, "The assistant couldn't answer right now. Please try again."),
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || pending) return;
    const next: ChatItem[] = [...items.filter((m) => !m.error), { id: uid(), role: "user", content }];
    setItems(next);
    setInput("");
    void ask(next);
  }

  function retry() {
    const cleaned = items.filter((m) => !m.error);
    setItems(cleaned);
    void ask(cleaned);
  }

  const lastIsError = items.at(-1)?.error === true;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-label="Mealio Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="bg-background fixed inset-x-3 top-24 bottom-24 z-40 flex flex-col overflow-hidden rounded-2xl border shadow-2xl sm:inset-x-auto sm:top-32 sm:right-6 sm:bottom-24 sm:h-auto sm:w-[390px]"
          >
            <header className="bg-navy flex items-center gap-3 px-4 py-3 text-white">
              <span className="bg-coral text-foreground grid size-9 place-items-center rounded-full">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Mealio Assistant</p>
                <p className="text-xs text-white/70">Answers from our live package list</p>
              </div>
              <button
                type="button"
                onClick={() => setItems([GREETING])}
                aria-label="Start a new chat"
                title="New chat"
                className="grid size-8 place-items-center rounded-full hover:bg-white/10"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-8 place-items-center rounded-full hover:bg-white/10"
              >
                <X className="size-4" />
              </button>
            </header>

            <div role="log" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-4">
              {items.map((item, i) => (
                <ChatBubble
                  key={item.id}
                  item={item}
                  onRetry={i === items.length - 1 && lastIsError ? retry : undefined}
                />
              ))}

              {items.length === 1 && !pending && (
                <div className="flex flex-wrap gap-2">
                  {STARTERS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => send(text)}
                      className="bg-card hover:border-navy hover:text-navy rounded-full border px-3 py-1.5 text-left text-xs font-medium transition-colors"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              )}

              {pending && (
                <div className="flex justify-start">
                  <div
                    role="status"
                    aria-label="Mealio Assistant is typing"
                    className="bg-muted flex items-center gap-1.5 rounded-2xl rounded-bl-sm px-4 py-3"
                  >
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="bg-navy/50 size-2 animate-bounce rounded-full"
                        style={{ animationDelay: `${i * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t p-3"
            >
              <div className="flex gap-2">
                <label htmlFor="chat-input" className="sr-only">
                  Message to Mealio Assistant
                </label>
                <Input
                  id="chat-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Describe your event..."
                  autoComplete="off"
                  className="h-11"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Send message"
                  className="size-11 shrink-0"
                  disabled={pending || !input.trim()}
                >
                  <Send className="size-4" />
                </Button>
              </div>
              <p className="text-muted-foreground mt-2 text-center text-[11px]">
                Final prices are always shown on each package page.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        aria-label={open ? "Close Mealio Assistant" : "Open Mealio Assistant"}
        aria-expanded={open}
        className={`bg-[linear-gradient(100deg,#ff6041_5%,#cc3a1f_38%,#8c2450_66%,#043148_100%)] focus-visible:outline-ring fixed right-6 bottom-6 z-40 flex h-14 w-14 items-center justify-center gap-2.5 rounded-full border border-white/40 bg-origin-border font-semibold whitespace-nowrap text-white shadow-[inset_0_1px_8px_rgba(255,255,255,0.35),inset_8px_-6px_16px_rgba(255,190,150,0.45),0_0_24px_rgba(255,96,65,0.45),0_8px_24px_rgba(4,49,72,0.35)] transition-shadow hover:shadow-[inset_0_1px_10px_rgba(255,255,255,0.45),inset_8px_-6px_18px_rgba(255,190,150,0.55),0_0_34px_rgba(255,96,65,0.65),0_8px_24px_rgba(4,49,72,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-12 sm:gap-2 sm:text-sm ${
          open ? "sm:w-12" : "sm:w-auto sm:pr-4 sm:pl-3.5"
        }`}
      >
        {open ? (
          <X className="size-6 sm:size-5" />
        ) : (
          <>
            <AssistantSparkles />
            <span className="hidden sm:inline">Mealio Assistant</span>
          </>
        )}
      </motion.button>
    </>
  );
}
