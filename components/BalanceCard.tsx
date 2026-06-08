"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { getAccountBalance } from "@/lib/stellar";

export default function BalanceCard({ publicKey }: { publicKey: string }) {
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    try {
      setBalance(await getAccountBalance(publicKey));
    } catch {
      setBalance("unfunded");
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">Testnet XLM balance</p>
        <button type="button" onClick={refresh} className="focus-ring rounded p-1 text-slate-500 hover:text-lagoon" title="Refresh balance">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>
      <p className="mt-2 text-2xl font-bold text-ink">{publicKey ? balance : "--"}</p>
    </div>
  );
}
