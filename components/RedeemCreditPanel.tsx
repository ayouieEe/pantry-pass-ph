"use client";

import { HandCoins } from "lucide-react";
import { useState } from "react";
import type { AidCampaign, Beneficiary, PantryTransaction } from "@/lib/types";
import { buildXlmProofTransaction, hasPantryIssuer, pollTransactionStatus, redeemPantryCredits, signAndSubmitXdr } from "@/lib/stellar";
import { getBeneficiaryStatus, normalizeMemo, validateCreditAmount } from "@/lib/rules";
import { saveTransaction, updateBeneficiary } from "@/lib/storage";
import ErrorMessage from "./ErrorMessage";
import LoadingButton from "./LoadingButton";
import TransactionProof from "./TransactionProof";

export default function RedeemCreditPanel({
  campaign,
  beneficiary,
  walletPublicKey,
  onComplete
}: {
  campaign: AidCampaign;
  beneficiary: Beneficiary;
  walletPublicKey: string;
  onComplete: () => void;
}) {
  const [amount, setAmount] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  async function redeem() {
    setError("");
    const redeemAmount = Number(amount);
    const remaining = Number(beneficiary.creditsRemaining);
    if (!validateCreditAmount(amount) || redeemAmount > remaining) return setError("Redeem amount must be within the available credits.");
    setLoading(true);
    try {
      let hash = "";
      let status: PantryTransaction["status"] = "pending";
      if (hasPantryIssuer()) {
        const xdr = await redeemPantryCredits(walletPublicKey, campaign.organizerPublicKey, amount, normalizeMemo(`${campaign.id}: redeem`));
        hash = await signAndSubmitXdr(xdr);
        status = await pollTransactionStatus(hash);
      } else {
        const xdr = await buildXlmProofTransaction(walletPublicKey, [{ destination: campaign.organizerPublicKey }], normalizeMemo(`${campaign.id}: XLM redeem`));
        hash = await signAndSubmitXdr(xdr);
        status = await pollTransactionStatus(hash);
      }
      const nextRedeemed = (Number(beneficiary.creditsRedeemed) + redeemAmount).toString();
      const nextRemaining = (remaining - redeemAmount).toString();
      updateBeneficiary(beneficiary.id, {
        creditsRedeemed: nextRedeemed,
        creditsRemaining: nextRemaining,
        status: getBeneficiaryStatus({ ...beneficiary, creditsRedeemed: nextRedeemed, creditsRemaining: nextRemaining })
      });
      saveTransaction({
        id: crypto.randomUUID(),
        campaignId: campaign.id,
        beneficiaryId: beneficiary.id,
        type: "redeem_credit",
        amount,
        assetCode: "PANTRY",
        txHash: hash,
        fromPublicKey: walletPublicKey,
        toPublicKey: campaign.organizerPublicKey,
        memo: normalizeMemo(`${campaign.id}: redeem`),
        status,
        createdAt: new Date().toISOString()
      });
      setTxHash(hash);
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not redeem PANTRY credits.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{campaign.name}</h3>
          <p className="text-sm text-slate-600">{campaign.aidType} · {campaign.tokenMeaning}</p>
          <p className="mt-2 text-sm font-semibold text-leaf">{beneficiary.creditsRemaining} credits available</p>
        </div>
        <label className="text-sm font-medium text-slate-700">
          Redeem amount
          <input value={amount} onChange={(event) => setAmount(event.target.value)} className="focus-ring mt-1 h-10 w-24 rounded border border-slate-200 px-3" />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <LoadingButton loading={loading} onClick={redeem}>
          <HandCoins className="h-4 w-4" />
          Confirm redemption
        </LoadingButton>
        <TransactionProof txHash={txHash} />
      </div>
      <div className="mt-3"><ErrorMessage message={error} /></div>
    </div>
  );
}
