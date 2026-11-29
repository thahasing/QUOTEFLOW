"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestChangesAction, signProposalAction } from "@/app/actions";

export default function ClientActions({
  slug,
  clientName,
  total,
  disabled,
}: {
  slug: string;
  clientName: string;
  total: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"approve" | "changes">("approve");
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: string }>) => {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  };

  const canSign = !disabled && !pending && name.trim().length >= 2 && agree;

  return (
    <div className="print:hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold tracking-[-0.01em]">
          {mode === "approve" ? "Ready to go ahead?" : "What should change?"}
        </h2>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "approve" ? "changes" : "approve");
            setError(null);
          }}
          className="text-sm font-semibold text-ink-600 underline decoration-ink-200 underline-offset-4 hover:decoration-ink-600"
        >
          {mode === "approve" ? "Not quite? Request changes" : "Back to signing"}
        </button>
      </div>

      {mode === "approve" ? (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSign) run(() => signProposalAction(slug, name));
          }}
        >
          <label htmlFor="sig-name" className="text-sm font-semibold text-graphite-700">
            Type your full name to sign
          </label>
          <input
            id="sig-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={120}
            placeholder="e.g. Priya Sharma"
            className="field mt-1.5 !py-3 !text-base"
          />

          {/* The signature line: the typed name, in ink */}
          <div className="mt-4 rounded-xl border border-dashed border-line bg-desk/40 px-5 pb-4 pt-3">
            <div className="flex min-h-[64px] items-end overflow-hidden">
              {name.trim() ? (
                <span key={name.trim().length > 0 ? "s" : "e"} className="font-sign block truncate pb-1 text-[28px] leading-[1.7] text-ink-700 sm:text-[32px]">
                  {name}
                </span>
              ) : (
                <span className="pb-3 text-sm text-graphite-400">Your signature appears here</span>
              )}
            </div>
            <div className="h-px bg-graphite-400" />
            <p className="mt-1.5 text-xs text-graphite-500">Signature, on behalf of {clientName}</p>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-graphite-700">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-ink-600" />
            <span>
              I agree to the scope, timeline, payment terms and total of <b className="tnum">{total}</b> in this proposal.
            </span>
          </label>

          {error && <p className="mt-3 text-sm font-medium text-ochre-700">{error}</p>}

          <button
            type="submit"
            disabled={!canSign}
            className="mt-5 w-full rounded-xl bg-ink-600 px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-ink-700 disabled:cursor-not-allowed disabled:bg-ink-200"
          >
            {pending ? "Signing…" : disabled ? "Signing is off in preview" : `Approve and sign`}
          </button>
          <p className="mt-3 text-center text-xs text-graphite-500">
            We record your name, the time and your IP address as your electronic signature.
          </p>
        </form>
      ) : (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => requestChangesAction(slug, name, message));
          }}
        >
          <label htmlFor="fb-name" className="text-sm font-semibold text-graphite-700">
            Your name
          </label>
          <input id="fb-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} className="field mt-1.5" />
          <label htmlFor="fb-msg" className="mt-4 block text-sm font-semibold text-graphite-700">
            Your changes
          </label>
          <textarea
            id="fb-msg"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            placeholder="For example: can we do 8 reels a month instead of 12, and keep the total under ₹45,000?"
            className="field mt-1.5"
          />
          {error && <p className="mt-3 text-sm font-medium text-ochre-700">{error}</p>}
          <button
            type="submit"
            disabled={disabled || pending || name.trim().length < 2 || message.trim().length < 3}
            className="mt-5 w-full rounded-xl bg-graphite-900 px-5 py-4 text-base font-bold text-white transition hover:bg-graphite-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Sending…" : "Send changes"}
          </button>
          <p className="mt-3 text-center text-xs text-graphite-500">You&apos;ll get the revised proposal at this same link.</p>
        </form>
      )}
    </div>
  );
}
