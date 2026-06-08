import type { AidCampaign, Beneficiary } from "@/lib/types";
import { calculateTotalCreditsIssued, calculateTotalCreditsRedeemed, calculateTotalCreditsRemaining } from "@/lib/rules";

export default function CampaignSummary({ campaign, beneficiaries }: { campaign: AidCampaign; beneficiaries: Beneficiary[] }) {
  const issued = calculateTotalCreditsIssued(beneficiaries);
  const redeemed = calculateTotalCreditsRedeemed(beneficiaries);
  const remaining = calculateTotalCreditsRemaining(beneficiaries);
  const progress = issued > 0 ? Math.round((redeemed / issued) * 100) : 0;

  return (
    <section className="grid gap-3 md:grid-cols-4">
      <Summary label="Issued" value={issued.toString()} />
      <Summary label="Redeemed" value={redeemed.toString()} />
      <Summary label="Remaining" value={remaining.toString()} />
      <Summary label="Progress" value={`${progress}%`} />
      <div className="rounded border border-slate-200 bg-white p-4 md:col-span-4">
        <p className="text-sm font-semibold text-slate-600">{campaign.tokenMeaning}</p>
        <div className="mt-3 h-2 rounded bg-slate-100">
          <div className="h-2 rounded bg-leaf" style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      </div>
    </section>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
