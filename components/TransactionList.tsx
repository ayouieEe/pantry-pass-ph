import type { PantryTransaction } from "@/lib/types";
import EmptyState from "./EmptyState";
import StatusBadge from "./StatusBadge";
import TransactionProof from "./TransactionProof";

export default function TransactionList({ transactions }: { transactions: PantryTransaction[] }) {
  if (!transactions.length) {
    return <EmptyState title="No transactions yet" message="Issue or redeem PANTRY credits to show Stellar testnet proof here." />;
  }

  return (
    <div className="overflow-hidden rounded border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2">Type</th>
            <th className="px-3 py-2">Amount</th>
            <th className="px-3 py-2">Memo</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Proof</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td className="px-3 py-3 font-semibold">{transaction.type.replace("_", " ")}</td>
              <td className="px-3 py-3">{transaction.amount} PANTRY</td>
              <td className="px-3 py-3">{transaction.memo}</td>
              <td className="px-3 py-3"><StatusBadge status={transaction.status} /></td>
              <td className="px-3 py-3"><TransactionProof txHash={transaction.txHash} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
