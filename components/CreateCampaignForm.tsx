"use client";

import { CalendarDays, Save } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import type { AidCampaign } from "@/lib/types";
import { saveCampaign } from "@/lib/storage";
import LoadingButton from "./LoadingButton";

export default function CreateCampaignForm({ organizerPublicKey, onSaved }: { organizerPublicKey: string; onSaved: (campaign: AidCampaign) => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    name: "Barangay Rice Aid",
    organizerName: "Barangay Community Pantry",
    aidType: "Rice pack",
    tokenMeaning: "1 PANTRY = 1 rice pack",
    creditsPerBeneficiary: "3",
    distributionDate: today,
    notes: "Flood relief distribution for vulnerable families."
  });

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const now = new Date().toISOString();
    const campaign: AidCampaign = {
      id: crypto.randomUUID(),
      ...form,
      organizerPublicKey,
      status: "draft",
      createdAt: now,
      updatedAt: now
    };
    saveCampaign(campaign);
    onSaved(campaign);
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border border-slate-200 bg-white p-4 md:grid-cols-2">
      <Input label="Campaign name" value={form.name} onChange={(value) => update("name", value)} />
      <Input label="Organizer name" value={form.organizerName} onChange={(value) => update("organizerName", value)} />
      <Input label="Aid type" value={form.aidType} onChange={(value) => update("aidType", value)} />
      <Input label="Token meaning" value={form.tokenMeaning} onChange={(value) => update("tokenMeaning", value)} />
      <Input label="Credits per beneficiary" value={form.creditsPerBeneficiary} onChange={(value) => update("creditsPerBeneficiary", value)} />
      <label className="text-sm font-medium text-slate-700">
        Distribution date
        <span className="mt-1 flex items-center rounded border border-slate-200 bg-white px-3">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <input
            type="date"
            value={form.distributionDate}
            onChange={(event) => update("distributionDate", event.target.value)}
            className="focus-ring min-h-10 flex-1 border-0 bg-transparent px-2"
            required
          />
        </span>
      </label>
      <label className="text-sm font-medium text-slate-700 md:col-span-2">
        Notes
        <textarea
          value={form.notes}
          onChange={(event) => update("notes", event.target.value)}
          className="focus-ring mt-1 min-h-20 w-full rounded border border-slate-200 px-3 py-2"
        />
      </label>
      <LoadingButton type="submit" className="md:col-span-2">
        <Save className="h-4 w-4" />
        Create campaign
      </LoadingButton>
    </form>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm font-medium text-slate-700">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="focus-ring mt-1 min-h-10 w-full rounded border border-slate-200 px-3" required />
    </label>
  );
}
