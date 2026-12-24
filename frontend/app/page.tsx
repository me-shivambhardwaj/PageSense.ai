"use client";

import { useEffect, useRef, useState } from "react";
import { Figtree } from "next/font/google";

const font = Figtree({ subsets: ["latin"] });
const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const CHIPS = [
  ["Summarise it", "Summarise this document"],
  ["Key points", "What are the key points?"],
  ["Deadlines", "What dates or deadlines are mentioned?"],
];

type Source = { page: number; text: string };
type Message = { role: "user" | "assistant"; content: string; sources?: Source[] };
type Doc = { doc_id: string; name: string };

export default function Home() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const chatting = messages.length > 0;

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function run(label: string, path: string, options: RequestInit, done: (data: any) => void) {
    setBusy(label);
    setError("");
      try {
      const res = await fetch(API + path, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem("token");
        location.reload();
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Request failed");
      done(data);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
  }

  function upload(file?: File) {
    if (!file || busy) return;
    const body = new FormData();
    body.append("file", file);
    run("Reading your document", "/upload", { method: "POST", body }, (data) => {
      setDoc(data);
      setMessages([]);
    });
  }

  function ask(text = question) {
    const q = text.trim();
    if (!q || !doc || busy) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: "user", content: q }]);
    setQuestion("");
    run(
      "Searching the pages",
      "/chat",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc_id: doc.doc_id, question: q, history }),
      },
      (data) => setMessages((m) => [...m, { role: "assistant", content: data.answer, sources: data.sources }])
    );
  }

  const picker = (label: string, style: string) => (
    <label className={`cursor-pointer rounded-xl font-semibold focus-within:ring-2 focus-within:ring-cyan-500 ${style}`}>
      {label}
      <input
        type="file"
        accept=".pdf,.docx,.txt,.md"
        className="sr-only"
        onChange={(e) => {
          upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </label>
  );

  return (
    <main
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        upload(e.dataTransfer.files[0]);
      }}
      className={`${font.className} flex h-dvh flex-col bg-white text-[#101a33]`}
    >
      <header className="flex items-center justify-between px-5 py-4 md:px-8">
        <img src="/logo.png" alt="PageSense" className="h-9 w-auto" />
        {picker("Upload", "bg-slate-100 px-5 py-2.5 text-sm hover:bg-slate-200")}
      </header>

      <div className={`flex min-h-0 flex-1 flex-col items-center px-4 ${chatting ? "" : "justify-center pb-24"}`}>
        {!chatting && (
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold md:text-5xl">What’s in your document?</h1>
            <p className="mt-4 text-slate-500">{doc ? `${doc.name} is ready` : "Upload a PDF, DOCX, TXT or MD file"}</p>
          </div>
        )}

        {chatting && (
          <div className="w-full flex-1 overflow-y-auto">
            <div className="mx-auto max-w-3xl space-y-5 py-4">
              <p className="text-center text-sm text-slate-500">{doc?.name}</p>
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl bg-[#101a33] px-4 py-2 text-white">
                    {m.content}
                  </p>
                ) : (
                  <div key={i} className="rounded-2xl bg-slate-100 px-4 py-3">
                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    <details className="mt-2 text-sm text-slate-600">
                      <summary className="cursor-pointer font-semibold text-cyan-700">Passages searched</summary>
                      {m.sources?.map((s, j) => (
                        <p key={j} className="mt-2">
                          <b>Page {s.page}:</b> {s.text}...
                        </p>
                      ))}
                    </details>
                  </div>
                )
              )}
              <div ref={end} />
            </div>
          </div>
        )}

        {busy && <p role="status" className="mb-3 animate-pulse text-cyan-700">{busy}...</p>}
        {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-red-700">{error}</p>}

        {!doc && picker("Choose a file", "bg-cyan-700 px-8 py-3 text-white hover:bg-cyan-800")}

        {doc && (
          <div className="w-full max-w-3xl pb-4">
            <div className="flex gap-2 rounded-2xl border border-slate-300 p-2 shadow-sm focus-within:border-cyan-600">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="Ask about your document"
                aria-label="Your question"
                className="min-w-0 flex-1 bg-transparent px-3 outline-none"
              />
              <button onClick={() => ask()} disabled={!!busy || !question.trim()} className="rounded-xl bg-cyan-700 px-6 py-2.5 font-semibold text-white disabled:opacity-40">
                Ask
              </button>
            </div>
            {!chatting && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {CHIPS.map(([label, q]) => (
                  <button key={label} onClick={() => ask(q)} className="rounded-full border border-slate-300 px-4 py-2 hover:border-cyan-600 hover:text-cyan-700">
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}