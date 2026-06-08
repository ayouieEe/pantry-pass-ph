import { ChevronRight } from "lucide-react";
import type { AidCampaign, Beneficiary } from "@/lib/types";
import { calculateTotalCreditsIssued, calculateTotalCreditsRedeemed, calculateTotalCreditsRemaining } from "@/lib/rules";
import StatusBadge from "./StatusBadge";

export default function CampaignCard({ campaign, beneficiaries, onOpen }: { campaign: AidCampaign; beneficiaries: Beneficiary[]; onOpen: () => void }) {
  const issued = calculateTotalCreditsIssued(beneficiaries);
  const redeemed = calculateTotalCreditsRedeemed(beneficiaries);
  const remaining = calculateTotalCreditsRemaining(beneficiaries);

  return (
    <article className="rounded border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-ink">{campaign.name}</h3>
          <p className="text-sm text-slate-600">{campaign.organizerName}</p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Metric label="Aid type" value={campaign.aidType} />
        <Metric label="Beneficiaries" value={beneficiaries.length.toString()} />
        <Metric label="Issued" value={issued.toString()} />
        <Metric label="Redeemed" value={redeemed.toString()} />
        <Metric label="Remaining" value={remaining.toString()} />
        <Metric label="Token" value={campaign.tokenMeaning} />
      </div>
      <button type="button" onClick={onOpen} className="focus-ring mt-4 inline-flex w-full items-center justify-center gap-2 rounded border border-slate-200 px-3 py-2 text-sm font-semibold hover:border-lagoon">
        Open details
        <ChevronRight className="h-4 w-4" />
      </button>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-ink">{value}</p>
    </div>
  );
}
