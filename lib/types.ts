export type CampaignStatus = "draft" | "active" | "distributing" | "completed";
export type BeneficiaryStatus = "pending" | "issued" | "partially_redeemed" | "redeemed" | "failed";
export type TransactionStatus = "pending" | "success" | "failed";
export type TransactionType = "issue_credit" | "redeem_credit" | "claim_credit" | "trustline";

export type AidCampaign = {
  id: string;
  name: string;
  organizerName: string;
  aidType: string;
  tokenMeaning: string;
  creditsPerBeneficiary: string;
  distributionDate: string;
  notes: string;
  organizerPublicKey: string;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
};

export type Beneficiary = {
  id: string;
  campaignId: string;
  name: string;
  familyId: string;
  walletAddress: string;
  creditsAllocated: string;
  creditsIssued: string;
  creditsRedeemed: string;
  creditsRemaining: string;
  status: BeneficiaryStatus;
  createdAt: string;
  updatedAt: string;
};

export type PantryTransaction = {
  id: string;
  campaignId: string;
  beneficiaryId: string;
  type: TransactionType;
  amount: string;
  assetCode: "PANTRY";
  txHash: string;
  fromPublicKey: string;
  toPublicKey: string;
  memo: string;
  status: TransactionStatus;
  createdAt: string;
};

export type PantryAsset = {
  assetCode: "PANTRY";
  issuerPublicKey: string;
  distributorPublicKey: string;
  description: string;
  totalIssued: string;
};
