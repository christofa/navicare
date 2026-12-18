"use client";
// The live chat screen. Patient and doctor both use it; the server says which one you are.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { settleSession, SESSION_SECONDS } from "@/lib/settlement";

type Message = { id: string; sender: "patient" | "doctor"; body: string; createdAt: string };
type Snapshot = {
  id: string;
  role: "patient" | "doctor";
  status: string;
  paymentMode: "mock" | "live";
  paymentRef: string | null;
  refundPaymentRef: string | null;
  doctor: { name: string; specialty: string };
  secondsLeft: number;
  result: { charged: number; refunded: number; doctorShare: number; reason: string } | null;
  messages: Message[];
  receivedAt: number; // when WE got this snapshot, so the clock can keep ticking between checks
};

const naira = (kobo: number) => "₦" + (kobo / 100).toLocaleString("en-NG");
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const jsonPost = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});

// Asks the server for the latest state of the session.
async function fetchSnapshot(id: string): Promise<Snapshot | { error: string }> {
  try {
    const res = await fetch(`/api/consultations/${id}`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    return res.ok && json
      ? { ...json, receivedAt: Date.now() }
      : { error: json?.error ?? "Could not load the session. Please try again." };
  } catch {
    return { error: "Could not reach the chat server. Check your connection and try again." };
  }
}

export default function ConsultationChat({ consultationId, doctorId }: { consultationId?: string; doctorId?: string }) {
  const [id, setId] = useState<string | null>(consultationId ?? null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [now, setNow] = useState(0);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const started = useRef(false); // makes sure we start the session only once
  const ended = useRef(false); // stops checking once the session is over
  const bottom = useRef<HTMLDivElement>(null);

  const apply = (s: Snapshot | { error: string }) => {
    if ("error" in s) return setError(s.error);
    setError("");
    ended.current = s.status === "ended";
    setSnap(s);
  };

  // 1. A new chat: ask the server to start the session (the ₦3,000 is reserved here).
  useEffect(() => {
    if (id || !doctorId || started.current) return;
    started.current = true;
    fetch("/api/consultations", jsonPost({ doctorId }))
      .then(async (r) => ({ ok: r.ok, body: await r.json().catch(() => null) }))
      .then(({ ok, body }) => (ok && body?.id
        ? setId(body.id)
        : setError(body?.error ?? "Could not start the session. Please try again.")))
      .catch(() => setError("Could not reach the chat server. Check your connection and try again."));
  }, [id, doctorId]);

  // 2. Check for new messages every 3 seconds.
  useEffect(() => {
    if (!id) return;
    const check = () => {
      if (!ended.current) fetchSnapshot(id).then(apply);
    };
    check();
    const timer = setInterval(check, 3000);
    return () => clearInterval(timer);
  }, [id]);

  // 3. A clock that ticks every second.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 4. Keep the newest message in view.
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [snap?.messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !id) return;
    try {
      const res = await fetch(`/api/consultations/${id}/messages`, jsonPost({ body: text }));
      const result = await res.json().catch(() => null);
      if (!res.ok) {
        setError(result?.error ?? "Message not sent. Please try again.");
        return;
      }
      setDraft("");
      apply(await fetchSnapshot(id));
    } catch {
      setError("Could not reach the chat server. Your message was not sent.");
    }
  }

  async function endSession(cost: string) {
    if (!id || !window.confirm(`End this session now? ${cost}`)) return;
    try {
      const res = await fetch(`/api/consultations/${id}/end`, jsonPost({}));
      const result = await res.json().catch(() => null);
      if (!res.ok) {
        setError(result?.error ?? "Could not end the session. Please try again.");
        return;
      }
      apply(await fetchSnapshot(id));
    } catch {
      setError("Could not reach the chat server. The session was not ended.");
    }
  }

  if (error && !snap) return <p role="alert" className="rounded-xl bg-alert/10 p-4 font-semibold text-alert">{error}</p>;
  if (!snap) return <p className="rounded-xl bg-card p-6 text-ink/70 ring-1 ring-ink/10">{id ? "Loading your session…" : "Confirming payment and starting your session…"}</p>;

  const isPatient = snap.role === "patient";
  const active = snap.status === "active";
  const left = Math.max(0, snap.secondsLeft - Math.max(0, Math.floor((now - snap.receivedAt) / 1000)));
  const doctorReplied = snap.messages.some((m) => m.sender === "doctor");

  // What would ending right now cost? We ask the SAME rules the server uses.
  const ifEndedNow = settleSession({
    startedAt: 0,
    endedAt: SESSION_SECONDS - left,
    endedBy: isPatient ? "patient" : "diagnostician",
    firstReplyAt: doctorReplied ? 1 : null,
  });
  const costText = isPatient
    ? `You will pay ${naira(ifEndedNow.charged)}.`
    : `The patient will pay ${naira(ifEndedNow.charged)} and you will earn ${naira(ifEndedNow.diagShare)}.`;

  return (
    <div className="mx-auto max-w-3xl">
      <header className="flex flex-wrap items-center gap-3 rounded-t-2xl bg-forest p-4 text-white">
        <div className="flex-1">
          <p className="font-display text-xl">{isPatient ? snap.doctor.name : "Patient"}</p>
          <p className="text-sm text-white/75">{isPatient ? snap.doctor.specialty : `Consultation with ${snap.doctor.name}`}</p>
        </div>
        {active && <span className="rounded-full bg-ink px-3 py-1 font-display font-semibold">{mmss(left)} left</span>}
      </header>
      <p className="bg-paper px-4 py-2 text-xs text-ink/65">
        {snap.paymentMode === "live"
          ? `Fiber testnet demo payment confirmed (local patient node)${snap.paymentRef ? ` · ${snap.paymentRef.slice(0, 14)}…` : ""}`
          : "Simulated Fiber payment"}
      </p>

      <ol className="min-h-64 max-h-[50vh] space-y-3 overflow-y-auto bg-card p-4 ring-1 ring-ink/10">
        {snap.messages.length === 0 && (
          <li className="text-center text-sm text-ink/55">
            {isPatient ? "Say hello and describe how you feel." : "Waiting for the patient's first message."}
          </li>
        )}
        {snap.messages.map((m) => {
          const mine = m.sender === snap.role;
          return (
            <li key={m.id} className={mine ? "flex justify-end" : "flex"}>
              <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 ${mine ? "rounded-br-sm bg-forest text-white" : "rounded-bl-sm bg-mint"}`}>{m.body}</p>
            </li>
          );
        })}
        <div ref={bottom} />
      </ol>

      {error && <p role="alert" className="bg-alert/10 p-3 text-sm font-semibold text-alert">{error}</p>}

      {active ? (
        <div className="rounded-b-2xl bg-card p-4 ring-1 ring-ink/10">
          <form onSubmit={send} className="flex gap-2">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} aria-label="Message" placeholder="Type your message"
              className="min-h-12 flex-1 rounded-xl bg-paper px-4 ring-1 ring-ink/20" />
            <button className="min-h-12 rounded-xl bg-forest px-5 font-bold text-white">Send</button>
          </form>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink/70">
            <span>Ending now: {costText}</span>
            <button onClick={() => endSession(costText)} className="rounded-xl px-4 py-2 font-bold text-alert ring-1 ring-alert/40">End session</button>
          </div>
          {isPatient && <a href="tel:112" className="mt-3 block rounded-xl bg-alert/10 p-3 text-center text-sm font-semibold text-alert">Emergency? Call 112 or go to a hospital now.</a>}
        </div>
      ) : (
        <div className="rounded-b-2xl bg-mint p-5 ring-1 ring-ink/10">
          <h2 className="font-display text-2xl font-medium text-forest">Session ended</h2>
          {snap.result && (
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <dt className="text-ink/65">Charged</dt><dd className="font-bold">{naira(snap.result.charged)}</dd>
              <dt className="text-ink/65">Refunded</dt><dd className="font-bold">{naira(snap.result.refunded)}</dd>
              {!isPatient && (<><dt className="text-ink/65">You earned</dt><dd className="font-bold">{naira(snap.result.doctorShare)}</dd></>)}
              <dt className="text-ink/65">Why</dt><dd>{snap.result.reason}</dd>
              {snap.refundPaymentRef && <><dt className="text-ink/65">Fiber refund hash</dt><dd className="break-all font-mono text-xs">{snap.refundPaymentRef}</dd></>}
            </dl>
          )}
          <Link href={isPatient ? "/referral" : "/diagnostician"} className="mt-4 inline-block rounded-xl bg-forest px-5 py-3 font-bold text-white">
            {isPatient ? "See hospitals near me" : "Back to my consultations"}
          </Link>
        </div>
      )}
    </div>
  );
}
