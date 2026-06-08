"use client";

import { useMemo } from "react";
import type { AidCampaign, Beneficiary, PantryTransaction } from "@/lib/types";
import AssetBalanceCard from "./AssetBalanceCard";
import BalanceCard from "./BalanceCard";
import EmptyState from "./EmptyState";
import RedeemCreditPanel from "./RedeemCreditPanel";
import TransactionList from "./TransactionList";

export default function BeneficiaryPortal({
  walletPublicKey,
  campaigns,
  beneficiaries,
  transactions,
  onRefresh
}: {
  walletPublicKey: string;
  campaigns: AidCampaign[];
  beneficiaries: Beneficiary[];
  transactions: PantryTransaction[];
  onRefresh: () => void;
}) {
  const matches = useMemo(
    () =>
      beneficiaries
        .filter((beneficiary) => beneficiary.walletAddress.toUpperCase() === walletPublicKey.toUpperCase())
        .map((beneficiary) => ({ beneficiary, campaign: campaigns.find((campaign) => campaign.id === beneficiary.campaignId) }))
        .filter((item): item is { beneficiary: Beneficiary; campaign: AidCampaign } => Boolean(item.campaign)),
    [beneficiaries, campaigns, walletPublicKey]
  );
  const walletTransactions = transactions.filter(
    (transaction) => transaction.fromPublicKey.toUpperCase() === walletPublicKey.toUpperCase() || transaction.toPublicKey.toUpperCase() === walletPublicKey.toUpperCase()
  );

  if (!walletPublicKey) {
    return <EmptyState title="Connect a beneficiary wallet" message="The portal will show campaigns linked to the connected Stellar public key." />;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 md:grid-cols-2">
        <BalanceCard publicKey={walletPublicKey} />
        <AssetBalanceCard publicKey={walletPublicKey} />
      </div>
      {!matches.length ? (
        <EmptyState title="No linked campaign" message="This wallet is not listed as a beneficiary in any local campaign." />
      ) : (
        <div className="grid gap-4">
          {matches.map(({ campaign, beneficiary }) => (
            <RedeemCreditPanel key={beneficiary.id} campaign={campaign} beneficiary={beneficiary} walletPublicKey={walletPublicKey} onComplete={onRefresh} />
          ))}
        </div>
      )}
      <section>
        <h3 className="mb-3 text-lg font-bold">Redemption history</h3>
        <TransactionList transactions={walletTransactions} />
      </section>
    </div>
  );
}
