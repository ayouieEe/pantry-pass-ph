import type { AidCampaign, Beneficiary, PantryTransaction } from "./types";

const CAMPAIGNS_KEY = "pantrypass.campaigns";
const BENEFICIARIES_KEY = "pantrypass.beneficiaries";
const TRANSACTIONS_KEY = "pantrypass.transactions";

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("pantrypass-storage"));
}

export function getCampaigns() {
  return readList<AidCampaign>(CAMPAIGNS_KEY);
}

export function saveCampaign(campaign: AidCampaign) {
  writeList(CAMPAIGNS_KEY, [campaign, ...getCampaigns().filter((item) => item.id !== campaign.id)]);
}

export function updateCampaign(campaignId: string, changes: Partial<AidCampaign>) {
  writeList(
    CAMPAIGNS_KEY,
    getCampaigns().map((campaign) => (campaign.id === campaignId ? { ...campaign, ...changes, updatedAt: new Date().toISOString() } : campaign))
  );
}

export function deleteCampaign(campaignId: string) {
  writeList(
    CAMPAIGNS_KEY,
    getCampaigns().filter((campaign) => campaign.id !== campaignId)
  );
}

export function getBeneficiaries(campaignId: string) {
  return readList<Beneficiary>(BENEFICIARIES_KEY).filter((beneficiary) => beneficiary.campaignId === campaignId);
}

export function saveBeneficiary(beneficiary: Beneficiary) {
  writeList(BENEFICIARIES_KEY, [beneficiary, ...readList<Beneficiary>(BENEFICIARIES_KEY).filter((item) => item.id !== beneficiary.id)]);
}

export function updateBeneficiary(beneficiaryId: string, changes: Partial<Beneficiary>) {
  writeList(
    BENEFICIARIES_KEY,
    readList<Beneficiary>(BENEFICIARIES_KEY).map((beneficiary) =>
      beneficiary.id === beneficiaryId ? { ...beneficiary, ...changes, updatedAt: new Date().toISOString() } : beneficiary
    )
  );
}

export function getTransactions(campaignId: string) {
  return readList<PantryTransaction>(TRANSACTIONS_KEY).filter((transaction) => transaction.campaignId === campaignId);
}

export function saveTransaction(transaction: PantryTransaction) {
  writeList(TRANSACTIONS_KEY, [transaction, ...readList<PantryTransaction>(TRANSACTIONS_KEY).filter((item) => item.id !== transaction.id)]);
}

export function getTransactionsByWallet(walletAddress: string) {
  const wallet = walletAddress.trim().toUpperCase();
  return readList<PantryTransaction>(TRANSACTIONS_KEY).filter(
    (transaction) => transaction.fromPublicKey.toUpperCase() === wallet || transaction.toPublicKey.toUpperCase() === wallet
  );
}
