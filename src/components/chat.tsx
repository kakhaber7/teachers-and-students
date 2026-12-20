"use client";

import { useEffect, useRef, useState } from "react";
import { formatTimestamp } from "@/lib/dates";
import type { Dict } from "@/lib/i18n/en";
import type { Message } from "@/lib/types";

const POLL_MS = 3000;

export function Chat({ partnerId, myId, initial, labels }: {
  partnerId: string;
  myId: string;
  initial: Message[];
  labels: Dict["chat"];
}) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [closed, setClosed] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const url = `/api/messages/${partnerId}`;

  useEffect(() => {
    if (closed) return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const response = await fetch(url).catch(() => null);
      if (response?.ok) {
        const latest: Message[] = await response.json();
        // A slow reply can be older than what a send already returned.
        setMessages((current) => (latest.length >= current.length ? latest : current));
      } else if (response?.status === 403 || response?.status === 401) {
        setClosed(true);
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [url, closed]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setFailed(false);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }).catch(() => null);
    if (response?.ok) {
      setMessages(await response.json());
      setText("");
    } else {
      setFailed(true);
    }
    setSending(false);
  }

  return (
    <div className="card flex h-[65dvh] min-h-80 flex-col p-0">
      <div ref={list} className="flex-1 space-y-3 overflow-y-auto p-5" role="log" tabIndex={0}>
        {messages.length === 0 && <p className="text-sm text-muted">{labels.noMessages}</p>}
        {messages.map((message) => {
          const mine = message.senderId === myId;
          return (
            <div key={message.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
              <p
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm wrap-anywhere whitespace-pre-wrap ${
                  mine ? "bg-brand text-white" : "bg-tint"
                }`}
              >
                {message.text}
              </p>
              <time className="mt-1 text-xs text-muted tabular-nums" dateTime={message.createdAt}>
                {formatTimestamp(message.createdAt)}
              </time>
            </div>
          );
        })}
      </div>
      {closed ? (
        <p className="border-t border-line p-4 text-sm text-muted">{labels.closed}</p>
      ) : (
        <form onSubmit={send} className="border-t border-line p-4">
          {failed && <p role="alert" className="mb-2 text-sm text-danger">{labels.failed}</p>}
          <div className="flex gap-2">
            <input
              className="input"
              aria-label={labels.placeholder}
              placeholder={labels.placeholder}
              maxLength={2000}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button className="btn" disabled={sending}>{labels.send}</button>
          </div>
        </form>
      )}
    </div>
  );
}
