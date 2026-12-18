"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const specialties = ["Cardiology", "Internal Medicine", "Neurology", "Pulmonology"];

export default function DoctorApplicationForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName === "NaviCare member" ? "" : initialName);
  const [specialty, setSpecialty] = useState(specialties[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/doctors/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, specialty }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        setError(result?.error ?? "Could not submit your application. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-2xl font-medium text-forest">Your doctor profile</h2>
      <p className="mt-1 text-sm text-ink/65">Your connected wallet will be linked to this profile.</p>

      <label className="mt-5 block text-sm font-semibold">
        Name shown to patients
        <input
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          className="mt-1 min-h-12 w-full rounded-xl bg-white px-4 font-normal ring-1 ring-ink/15"
        />
      </label>

      <label className="mt-4 block text-sm font-semibold">
        Specialty
        <select
          value={specialty}
          onChange={(event) => setSpecialty(event.target.value)}
          className="mt-1 min-h-12 w-full rounded-xl bg-white px-3 font-normal ring-1 ring-ink/15"
        >
          {specialties.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>

      {error && <p role="alert" className="mt-4 text-sm font-semibold text-alert">{error}</p>}
      <button
        type="submit"
        disabled={saving}
        className="mt-6 min-h-12 w-full rounded-xl bg-forest px-6 font-bold text-white disabled:cursor-wait disabled:opacity-60"
      >
        {saving ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
