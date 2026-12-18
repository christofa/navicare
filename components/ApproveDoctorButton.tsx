"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ApproveDoctorButton({ doctorId }: { doctorId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setPending(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/doctors/${encodeURIComponent(doctorId)}/approve`, {
        method: "POST",
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.error ?? "Could not approve this doctor.");
        return;
      }

      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={approve}
        disabled={pending}
        className="min-h-11 rounded-xl bg-forest px-4 font-bold text-white disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Approving…" : "Approve doctor"}
      </button>
      {error && <p role="alert" className="max-w-48 text-right text-xs text-alert">{error}</p>}
    </div>
  );
}
