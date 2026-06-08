import type { AidCampaign, Beneficiary, BeneficiaryStatus, CampaignStatus } from "./types";

const toNumber = (value: string) => Number.parseFloat(value || "0");

export function calculateTotalCreditsIssued(beneficiaries: Beneficiary[]) {
  return beneficiaries.reduce((sum, item) => sum + toNumber(item.creditsIssued), 0);
}

export function calculateTotalCreditsRedeemed(beneficiaries: Beneficiary[]) {
  return beneficiaries.reduce((sum, item) => sum + toNumber(item.creditsRedeemed), 0);
}

export function calculateTotalCreditsRemaining(beneficiaries: Beneficiary[]) {
  return beneficiaries.reduce((sum, item) => sum + toNumber(item.creditsRemaining), 0);
}

export function getCampaignStatus(campaign: AidCampaign, beneficiaries: Beneficiary[]): CampaignStatus {
  if (!beneficiaries.length) return "draft";
  const issued = calculateTotalCreditsIssued(beneficiaries);
  const remaining = calculateTotalCreditsRemaining(beneficiaries);
  if (issued === 0) return "active";
  if (remaining === 0) return "completed";
  return "distributing";
}

export function validateCreditAmount(amount: string) {
  const value = toNumber(amount);
  return Number.isFinite(value) && value > 0;
}

export function validateNoDuplicateBeneficiaries(beneficiaries: Beneficiary[]) {
  const seen = new Set<string>();
  for (const beneficiary of beneficiaries) {
    const wallet = beneficiary.walletAddress.trim().toUpperCase();
    if (seen.has(wallet)) return false;
    seen.add(wallet);
  }
  return true;
}

export function canIssueCredits(campaign: AidCampaign, beneficiaries: Beneficiary[]) {
  return Boolean(campaign.organizerPublicKey) && beneficiaries.some((item) => toNumber(item.creditsRemaining) === 0 && toNumber(item.creditsAllocated) > 0);
}

export function canRedeemCredits(beneficiary: Beneficiary) {
  return toNumber(beneficiary.creditsRemaining) > 0;
}

export function getBeneficiaryStatus(beneficiary: Beneficiary): BeneficiaryStatus {
  const issued = toNumber(beneficiary.creditsIssued);
  const redeemed = toNumber(beneficiary.creditsRedeemed);
  const remaining = toNumber(beneficiary.creditsRemaining);
  if (issued === 0) return "pending";
  if (remaining === 0 && issued > 0) return "redeemed";
  if (redeemed > 0) return "partially_redeemed";
  return "issued";
}

export function normalizeMemo(text: string) {
  return text.replace(/[^\w\s:.-]/g, "").slice(0, 28);
}
