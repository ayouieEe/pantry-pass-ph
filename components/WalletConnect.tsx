"use client";

import { Wallet } from "lucide-react";
import { useState } from "react";
import { connectExternalWallet } from "@/lib/stellar";
import LoadingButton from "./LoadingButton";
import ErrorMessage from "./ErrorMessage";

export default function WalletConnect({
  publicKey,
  onConnected,
  label = "Connect wallet"
}: {
  publicKey: string;
  onConnected: (publicKey: string) => void;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function connect() {
    setLoading(true);
    setError("");
    try {
      const key = await connectExternalWallet();
      onConnected(key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not connect wallet.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <LoadingButton loading={loading} onClick={connect} className={publicKey ? "bg-leaf hover:bg-leaf" : ""}>
        <Wallet className="h-4 w-4" />
        {publicKey ? `${publicKey.slice(0, 6)}...${publicKey.slice(-6)}` : label}
      </LoadingButton>
      <ErrorMessage message={error} />
    </div>
  );
}
