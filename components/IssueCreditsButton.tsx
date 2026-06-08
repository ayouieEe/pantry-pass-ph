"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import type { AidCampaign, Beneficiary, PantryTransaction } from "@/lib/types";
import { buildBatchCreditTransaction, buildXlmProofTransaction, hasPantryIssuer, pollTransactionStatus, signAndSubmitXdr } from "@/lib/stellar";
import { getBeneficiaryStatus, normalizeMemo } from "@/lib/rules";
import { saveTransaction, updateBeneficiary, updateCampaign } from "@/lib/storage";
import ErrorMessage from "./ErrorMessage";
import LoadingButton from "./LoadingButton";

export default function IssueCreditsButton({
  campaign,
  beneficiaries,
  onComplete
}: {
  campaign: AidCampaign;
  beneficiaries: Beneficiary[];
  onComplete: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function issue() {
    setError("");
    const recipients = beneficiaries.filter((item) => Number(item.creditsIssued) === 0 && Number(item.creditsAllocated) > 0);
    if (!recipients.length) return setError("There are no pending credits to issue.");
    if (!window.confirm(`Issue PANTRY credits to ${recipients.length} beneficiaries?`)) return;

    setLoading(true);
    try {
      if (hasPantryIssuer()) {
        const xdr = await buildBatchCreditTransaction(
          campaign.organizerPublicKey,
          recipients.map((item) => ({ destination: item.walletAddress, amount: item.creditsAllocated }))
        );
        const txHash = await signAndSubmitXdr(xdr);
        const status = await pollTransactionStatus(txHash);
        for (const beneficiary of recipients) {
          const updated = {
            creditsIssued: beneficiary.creditsAllocated,
            creditsRemaining: beneficiary.creditsAllocated,
            status: getBeneficiaryStatus({ ...beneficiary, creditsIssued: beneficiary.creditsAllocated, creditsRemaining: beneficiary.creditsAllocated })
          };
          updateBeneficiary(beneficiary.id, updated);
          saveTransaction(makeTransaction(campaign, beneficiary, txHash, status));
        }
      } else {
        const xdr = await buildXlmProofTransaction(
          campaign.organizerPublicKey,
          recipients.map((item) => ({ destination: item.walletAddress })),
          normalizeMemo(`${campaign.id}: XLM proof`)
        );
        const txHash = await signAndSubmitXdr(xdr);
        const status = await pollTransactionStatus(txHash);
        for (const beneficiary of recipients) {
          updateBeneficiary(beneficiary.id, {
            creditsIssued: beneficiary.creditsAllocated,
            creditsRemaining: beneficiary.creditsAllocated,
            status: "issued"
          });
          saveTransaction(makeTransaction(campaign, beneficiary, txHash, status));
        }
      }
      updateCampaign(campaign.id, { status: "distributing" });
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not issue PANTRY credits.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <LoadingButton loading={loading} onClick={issue}>
        <Send className="h-4 w-4" />
        Issue PANTRY credits
      </LoadingButton>
      <ErrorMessage message={error} />
    </div>
  );
}

function makeTransaction(campaign: AidCampaign, beneficiary: Beneficiary, txHash: string, status: PantryTransaction["status"]): PantryTransaction {
  return {
    id: crypto.randomUUID(),
    campaignId: campaign.id,
    beneficiaryId: beneficiary.id,
    type: "issue_credit",
    amount: beneficiary.creditsAllocated,
    assetCode: "PANTRY",
    txHash,
    fromPublicKey: campaign.organizerPublicKey,
    toPublicKey: beneficiary.walletAddress,
    memo: normalizeMemo(`${campaign.id}: issue`),
    status,
    createdAt: new Date().toISOString()
  };
}
