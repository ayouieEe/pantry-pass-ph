"use client";

import { UserPlus } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { validateStellarAddress } from "@/lib/stellar";
import { validateCreditAmount } from "@/lib/rules";
import { saveBeneficiary } from "@/lib/storage";
import type { Beneficiary } from "@/lib/types";
import ErrorMessage from "./ErrorMessage";
import LoadingButton from "./LoadingButton";

export default function AddBeneficiaryForm({
  campaignId,
  existing,
  defaultCredits,
  onSaved
}: {
  campaignId: string;
  existing: Beneficiary[];
  defaultCredits: string;
  onSaved: (beneficiary: Beneficiary) => void;
}) {
  const [form, setForm] = useState({ name: "", familyId: "", walletAddress: "", creditsAllocated: defaultCredits });
  const [error, setError] = useState("");

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const wallet = form.walletAddress.trim();
    if (!validateStellarAddress(wallet)) return setError("Enter a valid Stellar public key.");
    if (existing.some((item) => item.walletAddress.toUpperCase() === wallet.toUpperCase())) return setError("This wallet is already in the campaign.");
    if (!validateCreditAmount(form.creditsAllocated)) return setError("Credits allocated must be greater than zero.");

    const now = new Date().toISOString();
    const beneficiary: Beneficiary = {
      id: crypto.randomUUID(),
      campaignId,
      name: form.name,
      familyId: form.familyId,
      walletAddress: wallet,
      creditsAllocated: form.creditsAllocated,
      creditsIssued: "0",
      creditsRedeemed: "0",
      creditsRemaining: "0",
      status: "pending",
      createdAt: now,
      updatedAt: now
    };
    saveBeneficiary(beneficiary);
    onSaved(beneficiary);
    setForm({ name: "", familyId: "", walletAddress: "", creditsAllocated: defaultCredits });
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border border-slate-200 bg-white p-4 md:grid-cols-2">
      <Input label="Beneficiary name" value={form.name} onChange={(value) => update("name", value)} placeholder="Juan Dela Cruz" />
      <Input label="Family ID" value={form.familyId} onChange={(value) => update("familyId", value)} placeholder="Family A" />
      <label className="text-sm font-medium text-slate-700 md:col-span-2">
        Wallet address
        <input value={form.walletAddress} onChange={(event) => update("walletAddress", event.target.value)} className="focus-ring mt-1 min-h-10 w-full rounded border border-slate-200 px-3" required />
      </label>
      <Input label="Credits allocated" value={form.creditsAllocated} onChange={(value) => update("creditsAllocated", value)} placeholder="3" />
      <div className="flex items-end">
        <LoadingButton type="submit" className="w-full">
          <UserPlus className="h-4 w-4" />
          Add beneficiary
        </LoadingButton>
      </div>
      <div className="md:col-span-2"><ErrorMessage message={error} /></div>
    </form>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className="text-sm font-medium text-slate-700">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="focus-ring mt-1 min-h-10 w-full rounded border border-slate-200 px-3" required />
    </label>
  );
}
