import type { ReactNode } from "react";
import type { Beneficiary } from "@/lib/types";
import CopyButton from "./CopyButton";
import EmptyState from "./EmptyState";
import StatusBadge from "./StatusBadge";
import TransactionProof from "./TransactionProof";

export default function BeneficiaryTable({
  beneficiaries,
  latestHashByBeneficiary,
  action
}: {
  beneficiaries: Beneficiary[];
  latestHashByBeneficiary: Record<string, string>;
  action?: (beneficiary: Beneficiary) => ReactNode;
}) {
  if (!beneficiaries.length) {
    return <EmptyState title="No beneficiaries yet" message="Add 3 to 5 demo families before issuing PANTRY credits." />;
  }

  return (
    <div className="overflow-x-auto rounded border border-slate-200 bg-white">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2">Name</th>
            <th className="px-3 py-2">Wallet</th>
            <th className="px-3 py-2">Allocated</th>
            <th className="px-3 py-2">Issued</th>
            <th className="px-3 py-2">Redeemed</th>
            <th className="px-3 py-2">Remaining</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Latest proof</th>
            <th className="px-3 py-2">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {beneficiaries.map((beneficiary) => (
            <tr key={beneficiary.id}>
              <td className="px-3 py-3">
                <p className="font-semibold">{beneficiary.name}</p>
                <p className="text-xs text-slate-500">{beneficiary.familyId}</p>
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  <code className="max-w-[170px] truncate rounded bg-slate-100 px-2 py-1 text-xs">{beneficiary.walletAddress}</code>
                  <CopyButton value={beneficiary.walletAddress} label="Wallet" />
                </div>
              </td>
              <td className="px-3 py-3">{beneficiary.creditsAllocated}</td>
              <td className="px-3 py-3">{beneficiary.creditsIssued}</td>
              <td className="px-3 py-3">{beneficiary.creditsRedeemed}</td>
              <td className="px-3 py-3">{beneficiary.creditsRemaining}</td>
              <td className="px-3 py-3"><StatusBadge status={beneficiary.status} /></td>
              <td className="px-3 py-3"><TransactionProof txHash={latestHashByBeneficiary[beneficiary.id] || ""} /></td>
              <td className="px-3 py-3">{action?.(beneficiary)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
