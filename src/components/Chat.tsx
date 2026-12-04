"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { START } from "@/flow/content";
import { turnFor, turnForAnalysis } from "@/flow/engine";
import { classifyByKeywords } from "@/flow/keywords";
import type { Bubble, MessageKind, NodeId, Option, Turn } from "@/flow/types";

type Item = { id: number; from: "bot" | "me" | "system"; text: string; tone?: Bubble["tone"] };

/** Neutral page the quick-exit button opens, replacing Sanad in the browser history. */
const QUICK_EXIT_URL = "https://www.google.com/search?q=%D8%B7%D9%82%D8%B3";

interface ChatProps {
  /** Classifies a pasted message. Defaults to the on-device keyword check. */
  analyze?: (message: string) => Promise<MessageKind>;
}

const keywordAnalyze = async (message: string) => classifyByKeywords(message);

/**
 * Sanad's web chat. Runs the same conversation as WhatsApp (src/flow). Nothing is stored:
 * the conversation lives in memory only and is gone when the page closes or is wiped.
 */
const greeting = turnFor(START);
const initialItems: Item[] = greeting.bubbles.map((bubble, index) => ({
  id: index + 1,
  from: "bot",
  text: bubble.text,
  tone: bubble.tone,
}));

export function Chat({ analyze = keywordAnalyze }: ChatProps) {
  // The greeting is rendered right away (also on the server), so the chat works at first paint.
  const [items, setItems] = useState<Item[]>(initialItems);
  const [options, setOptions] = useState<Option[]>(greeting.options);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const counter = useRef(initialItems.length);
  const run = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const push = useCallback((item: Omit<Item, "id">) => {
    counter.current += 1;
    const id = counter.current;
    setItems((current) => [...current, { ...item, id }]);
  }, []);

  const play = useCallback(
    async (turn: Turn) => {
      const mine = ++run.current;
      setOptions([]);
      if (turn.wipe) setItems([]);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const bubble of turn.bubbles) {
        if (!reduce) {
          setTyping(true);
          await new Promise((resolve) => setTimeout(resolve, Math.min(1100, 380 + bubble.text.length * 8)));
          setTyping(false);
        }
        if (mine !== run.current) return;
        push({ from: "bot", text: bubble.text, tone: bubble.tone });
      }
      setOptions(turn.options);
      if (turn.awaitsMessage) inputRef.current?.focus({ preventScroll: true });
    },
    [push],
  );

  const go = useCallback((to: NodeId) => play(turnFor(to)), [play]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [items, typing]);

  function choose(option: Option) {
    push({ from: "me", text: option.label });
    void go(option.to);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    push({ from: "me", text });
    setOptions([]);
    setTyping(true);
    let kind: MessageKind;
    try {
      kind = await analyze(text);
    } catch {
      kind = classifyByKeywords(text);
    }
    setTyping(false);
    void play(turnForAnalysis(kind));
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-wall text-ink">
      <header className="flex items-center gap-3 border-b border-line bg-bot px-4 py-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-accent">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold">سند</h2>
          <p className="text-xs text-ink-muted">مساعد آمن · ما بنحفظ المحادثة</p>
        </div>
        <a
          href={QUICK_EXIT_URL}
          onClick={(event) => {
            event.preventDefault();
            window.location.replace(QUICK_EXIT_URL);
          }}
          className="ms-auto inline-flex min-h-9 items-center rounded-full bg-coral px-3.5 text-sm font-bold text-white"
        >
          خروج سريع
        </a>
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="المحادثة مع سند"
        className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-4"
      >
        {items.map((item) =>
          item.from === "system" ? (
            <p key={item.id} className="self-center rounded-full bg-bot px-3 py-1 text-xs text-ink-muted">
              {item.text}
            </p>
          ) : (
            <p
              key={item.id}
              className={`animate-bubble max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.9375rem] leading-relaxed whitespace-pre-line shadow-sm ${
                item.from === "me" ? "self-end rounded-se-sm bg-me" : "self-start rounded-ss-sm bg-bot"
              } ${item.tone === "warn" ? "border-s-4 border-coral" : ""} ${item.tone === "ok" ? "border-s-4 border-accent" : ""}`}
            >
              <span className="sr-only">{item.from === "me" ? "إنتِ: " : "سند: "}</span>
              {item.text}
            </p>
          ),
        )}
        {typing ? (
          <p className="flex items-center gap-1 self-start rounded-2xl bg-bot px-4 py-3" aria-label="سند عم يكتب">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                aria-hidden="true"
                className="animate-typing size-1.5 rounded-full bg-ink-muted"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </p>
        ) : null}
      </div>

      {options.length > 0 ? (
        <div role="group" aria-label="الخيارات" className="flex flex-wrap gap-1.5 border-t border-line px-3 py-2.5">
          {options.map((option) => (
            <button
              key={option.to + option.label}
              type="button"
              onClick={() => choose(option)}
              className={`min-h-10 rounded-full border-[1.5px] bg-bot px-3.5 text-sm font-medium ${
                option.danger ? "border-coral text-coral" : "border-accent text-accent"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      <form onSubmit={send} className="flex gap-2 border-t border-line bg-bot p-2.5">
        <label htmlFor="message" className="sr-only">
          اكتبي أو الصقي نص الرسالة
        </label>
        <input
          ref={inputRef}
          id="message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoComplete="off"
          placeholder="اكتبي أو الصقي نص الرسالة…"
          className="min-w-0 flex-1 rounded-full border border-line bg-wall px-4 text-base"
        />
        <button
          type="submit"
          aria-label="إرسال"
          disabled={!draft.trim()}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-accent disabled:opacity-40"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" className="-scale-x-100" aria-hidden="true">
            <path d="M3 20l18-8L3 4v6l12 2-12 2z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
