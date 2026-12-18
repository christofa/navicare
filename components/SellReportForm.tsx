"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

async function sha256(file: File) {
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function SellReportForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const formElement = event.currentTarget;
      const form = new FormData(formElement);
      const file = form.get("reportFile");
      if (!(file instanceof File) || file.size === 0) throw new Error("Choose a PDF, JPG or PNG report first.");
      if (!ACCEPTED_TYPES.includes(file.type)) throw new Error("The report must be a PDF, JPG or PNG file.");
      if (file.size > MAX_FILE_BYTES) throw new Error("The report file must be 10 MB or smaller.");

      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          category: form.get("category"),
          description: form.get("description"),
          priceNaira: form.get("priceNaira"),
          sha256: await sha256(file),
        }),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? "Could not create the listing.");
      formElement.reset();
      router.push("/marketplace?listed=1");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <label className="block text-sm font-semibold">
        Report name
        <input name="title" required maxLength={100} className="mt-1 min-h-12 w-full rounded-xl bg-paper px-4 font-normal ring-1 ring-ink/15" placeholder="For example, blood panel" />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Category
        <select name="category" required defaultValue="" className="mt-1 min-h-12 w-full rounded-xl bg-paper px-3 font-normal ring-1 ring-ink/15">
          <option value="" disabled>Choose a category</option>
          <option>Cardiovascular</option><option>Metabolic</option><option>Neurology</option><option>Oncology</option><option>Immunology</option><option>Respiratory</option>
        </select>
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Listing summary
        <textarea name="description" required maxLength={500} rows={3} className="mt-1 w-full rounded-xl bg-paper px-4 py-3 font-normal ring-1 ring-ink/15" placeholder="Describe the report without adding names or contact details." />
      </label>
      <label className="mt-4 block text-sm font-semibold">
        Listing price (₦)
        <input name="priceNaira" type="number" required min="1" max="10000000" step="1" className="mt-1 min-h-12 w-full rounded-xl bg-paper px-4 font-normal ring-1 ring-ink/15" placeholder="For example, 5000" />
      </label>
      <label className="mt-4 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-forest/30 bg-paper px-4 py-6 text-center">
        <span className="font-semibold text-forest">Choose a report file</span>
        <span className="mt-1 text-sm text-ink/60">PDF, JPG or PNG · Maximum 10 MB</span>
        <input name="reportFile" type="file" accept=".pdf,.jpg,.jpeg,.png" required className="sr-only" />
      </label>
      <div className="mt-5 rounded-xl bg-mint/60 p-4 text-sm text-ink/75">
        The file is fingerprinted in your browser to create a SHA-256 integrity hash. Its contents are not uploaded or stored yet. Only the title, category, summary, price and hash are saved. Avoid putting identifying details in the summary.
      </div>
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-alert">{error}</p>}
      <button type="submit" disabled={busy} className="mt-5 min-h-12 w-full rounded-xl bg-forest px-5 font-bold text-white disabled:opacity-60 sm:w-auto">
        {busy ? "Creating listing…" : "List report in marketplace"}
      </button>
    </form>
  );
}
