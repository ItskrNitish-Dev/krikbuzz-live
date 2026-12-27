import { useState, useRef, useEffect } from "react";
import { Sparkles, Minus, X, Send } from "lucide-react";
import axios from "axios";
import "./assistant.css";

export function Assistant({ matchId }: { matchId?: string }) {
  const dialog = useRef<HTMLDialogElement>(null),
    end = useRef<HTMLDivElement>(null),
    controller = useRef<AbortController | null>(null);
  const [draft, set] = useState(""),
    [threadId, thread] = useState<string>(),
    [messages, update] = useState<{ text: string; time?: string }[]>([]),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, error, busy]);
  async function ask(text: string, retry = false) {
    if (busy || !text.trim()) return;
    const request = new AbortController();
    controller.current = request;
    if (!retry) {
      update((m) => [...m, { text }]);
      set("");
    }
    wait(true);
    fail("");
    try {
      const { data } = await axios.post(
        "/api/v1/ai/chat",
        { message: text, matchId, threadId },
        { signal: request.signal, timeout: 55000 },
      );
      if (request.signal.aborted) return;
      thread(data.data.threadId);
      update((m) => [
        ...m.slice(-19),
        { text: data.data.answer, time: data.data.contextAsOf },
      ]);
    } catch (e) {
      if (!request.signal.aborted)
        fail(
          axios.isAxiosError(e) && e.response?.status === 429
            ? "Too many questions. Try again in a minute."
            : "AI is currently unavailable. Try again later.",
        );
    } finally {
      if (!request.signal.aborted) wait(false);
    }
  }
  return (
    <>
      <button className="ask" onClick={() => dialog.current?.showModal()}>
        <Sparkles size={17} /> Ask AI
      </button>
      <dialog ref={dialog} className="assistant" aria-label="Krikbuzz AI">
        <div className="aiBar">
          <div>
            <strong>Krikbuzz AI</strong>
            <small>Your personal cricket assistant</small>
          </div>
          <button aria-label="Minimize" onClick={() => dialog.current?.close()}>
            <Minus />
          </button>
          <button
            aria-label="Close and clear chat"
            onClick={() => {
              controller.current?.abort();
              wait(false);
              thread(undefined);
              update([]);
              set("");
              fail("");
              dialog.current?.close();
            }}
          >
            <X />
          </button>
        </div>
        <section aria-live="polite">
          <p>
            {matchId
              ? "Ask about this simulated match or the rules of cricket."
              : "Ask me about cricket. Open a match for score analysis."}
          </p>
          {!messages.length &&
            [
              ...(matchId
                ? [
                    "Explain the current match situation.",
                    "What does the chasing team need to win?",
                    "Who is the top scorer?",
                    "Summarize the last over.",
                    "Explain the latest wicket.",
                  ]
                : []),
              "How is required run rate calculated?",
              "What is a free hit?",
            ].map((q) => (
              <button key={q} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          {messages.map((m, i) => (
            <p className={m.time ? "reply" : "question"} key={i}>
              {m.text}
              {m.time && (
                <small>As of {new Date(m.time).toLocaleTimeString()}</small>
              )}
            </p>
          ))}
          {busy && <p>Thinking…</p>}
          {error && (
            <p>
              {error}{" "}
              <button onClick={() => ask(messages.at(-1)!.text, true)}>
                Retry
              </button>
            </p>
          )}
          <div ref={end} />
        </section>
        <small>
          Questions go to an AI provider. Check answers against the scorecard.
        </small>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <input
            aria-label="Cricket question"
            placeholder="Ask about cricket…"
            value={draft}
            onChange={(e) => set(e.target.value)}
            maxLength={600}
          />
          <button aria-label="Send question" disabled={busy || !draft.trim()}>
            <Send size={18} />
          </button>
        </form>
      </dialog>
    </>
  );
}
