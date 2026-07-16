"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { X, Send, ChevronDown } from "lucide-react";

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="8" fill="#25D366" />
      <path
        fill="white"
        d="M11.42 9.49c-.19-.09-1.1-.54-1.27-.6-.17-.06-.29-.09-.42.09-.12.18-.48.6-.59.72-.11.12-.22.14-.41.05a5.18 5.18 0 01-1.52-.94 5.74 5.74 0 01-1.05-1.31c-.11-.19-.01-.29.08-.38l.28-.33c.09-.11.12-.19.19-.31.06-.13.03-.24-.02-.33-.05-.09-.42-1.01-.57-1.38-.15-.36-.31-.31-.42-.32H5.3c-.13 0-.33.05-.5.23-.17.18-.65.63-.65 1.55s.67 1.8.76 1.92c.1.13 1.31 2 3.18 2.81.44.19.79.3 1.06.38.45.14.85.12 1.17.07.36-.05 1.1-.45 1.26-.88.16-.43.16-.8.11-.88-.04-.08-.17-.13-.36-.22z"
      />
    </svg>
  );
}

type Message = { role: "user" | "orbi"; text: string };

const QUICK_PROMPTS = [
  "Get a product quote",
  "Find a chemical by name",
  "Technical data sheet",
  "Delivery to my country",
];

function renderText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <span key={i}>
        {i > 0 && <br />}
        {parts.map((part, j) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            part
          )
        )}
      </span>
    );
  });
}

export default function OrbiChat() {
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "orbi",
      text: "Hi! I'm **Orbi**, your Orbitron Sciechem assistant. Ask me about products, grades, delivery, quotes, or technical documents.",
    },
  ]);
  const [input, setInput]       = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, streaming]);

  const send = async (text: string) => {
    if (!text.trim() || streaming) return;

    const userMsg: Message = { role: "user", text: text.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setStreaming(true);

    // Add empty orbi placeholder — dots show until text arrives
    setMessages([...updated, { role: "orbi", text: "" }]);

    try {
      // Build API conversation: skip the opening greeting (index 0), map roles
      const apiMessages = updated.slice(1).map((m) => ({
        role: m.role === "orbi" ? "assistant" : "user",
        content: m.text,
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            role: "orbi",
            text: copy[copy.length - 1].text + chunk,
          };
          return copy;
        });
      }
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "orbi",
          text: "I'm having trouble connecting right now. Please try again or call us at +254 742 651 823.",
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const isEmptyStreaming =
    streaming && messages[messages.length - 1]?.role === "orbi" && messages[messages.length - 1]?.text === "";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div className="animate-chat-slide w-[360px] max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ background: "linear-gradient(135deg, #001A4A 0%, #002B6E 100%)" }}
          >
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 ring-2 ring-acc-500/50">
                <Image src="/logo.png" alt="Orbi" width={28} height={28} className="object-contain" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-white" />
              </div>
              <div>
                <p className="font-heading font-black text-white text-sm tracking-wide">Chat with Orbi</p>
                <p className="text-blue-300/70 text-[0.65rem] font-medium">
                  Orbitron AI · Powered by Claude
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
              aria-label="Close chat"
            >
              <ChevronDown size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 max-h-80 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "orbi" && (
                  <div className="w-7 h-7 rounded-full bg-navy-900 flex items-center justify-center mr-2 shrink-0 self-end mb-0.5">
                    <Image src="/logo.png" alt="" width={16} height={16} className="object-contain" />
                  </div>
                )}
                <div
                  className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-navy-900 text-white rounded-br-sm"
                      : "bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-sm"
                  }`}
                >
                  {/* Show typing dots while waiting for first chunk */}
                  {msg.role === "orbi" && msg.text === "" && isEmptyStreaming ? (
                    <span className="flex gap-1 items-center py-0.5">
                      {[0, 1, 2].map((j) => (
                        <span
                          key={j}
                          className="w-1.5 h-1.5 rounded-full bg-gray-400"
                          style={{ animation: `pulse 1.2s ease-in-out ${j * 0.2}s infinite` }}
                        />
                      ))}
                    </span>
                  ) : (
                    renderText(msg.text)
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts — only on first message */}
          {messages.length <= 1 && (
            <div className="px-4 pt-2 pb-1 flex flex-wrap gap-1.5 bg-gray-50 border-t border-gray-100">
              {QUICK_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  disabled={streaming}
                  className="text-xs bg-white border border-gray-200 hover:border-acc-500 hover:text-acc-500 text-gray-600 rounded-full px-3 py-1.5 transition-colors font-medium disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-2 bg-white">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              disabled={streaming}
              placeholder={streaming ? "Orbi is thinking…" : "Ask Orbi anything…"}
              className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:border-navy-800 focus:ring-1 focus:ring-navy-800/20 transition-colors disabled:opacity-60"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || streaming}
              className="w-9 h-9 rounded-full bg-acc-500 hover:bg-acc-600 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2 bg-navy-950 hover:bg-navy-800 text-white pl-4 pr-3 py-3 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95"
        style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.06)" }}
        aria-label="Chat with Orbi"
      >
        {open ? (
          <X size={18} />
        ) : (
          <>
            <WhatsAppIcon size={20} />
            <span className="font-heading font-bold text-sm tracking-wide pr-1">Chat with Orbi</span>
            <span className="relative flex w-2.5 h-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-acc-500 opacity-75" />
              <span className="relative inline-flex rounded-full w-2.5 h-2.5 bg-acc-500" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
