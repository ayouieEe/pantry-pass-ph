"use client";

import { useEffect, useState } from "react";
import { getAssetBalance, hasPantryIssuer, PANTRY_ASSET_CODE } from "@/lib/stellar";

export default function AssetBalanceCard({ publicKey }: { publicKey: string }) {
  const [balance, setBalance] = useState("0");

  useEffect(() => {
    if (!publicKey || !hasPantryIssuer()) return;
    getAssetBalance(publicKey).then(setBalance).catch(() => setBalance("0"));
  }, [publicKey]);

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-600">{PANTRY_ASSET_CODE} balance</p>
      <p className="mt-2 text-2xl font-bold text-leaf">{publicKey && hasPantryIssuer() ? balance : "--"}</p>
      {!hasPantryIssuer() ? <p className="mt-2 text-xs text-amber-700">Set PANTRY issuer env var to enable asset transfers.</p> : null}
    </div>
  );
}
