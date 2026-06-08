import type { BeneficiaryStatus, CampaignStatus, TransactionStatus } from "@/lib/types";

const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  active: "bg-lagoon/10 text-lagoon",
  distributing: "bg-mango/20 text-amber-800",
  completed: "bg-leaf/10 text-leaf",
  pending: "bg-slate-100 text-slate-700",
  issued: "bg-lagoon/10 text-lagoon",
  partially_redeemed: "bg-mango/20 text-amber-800",
  redeemed: "bg-leaf/10 text-leaf",
  failed: "bg-red-100 text-red-700",
  success: "bg-leaf/10 text-leaf"
};

export default function StatusBadge({ status }: { status: CampaignStatus | BeneficiaryStatus | TransactionStatus }) {
  return <span className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${styles[status]}`}>{status.replace("_", " ")}</span>;
}
