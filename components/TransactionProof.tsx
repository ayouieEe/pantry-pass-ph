import { ExternalLink } from "lucide-react";
import { getStellarExpertTestnetLink } from "@/lib/stellar";
import CopyButton from "./CopyButton";

export default function TransactionProof({ txHash }: { txHash: string }) {
  if (!txHash) return <span className="text-sm text-slate-400">No proof yet</span>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="max-w-[220px] truncate rounded bg-slate-100 px-2 py-1 text-xs">{txHash}</code>
      <CopyButton value={txHash} label="Hash" />
      <a
        href={getStellarExpertTestnetLink(txHash)}
        target="_blank"
        rel="noreferrer"
        className="focus-ring inline-flex h-8 items-center gap-1 rounded border border-slate-200 bg-white px-2 text-xs font-semibold hover:border-lagoon"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Stellar Expert
      </a>
    </div>
  );
}
