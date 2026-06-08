"use client";

import {
  Asset,
  BASE_FEE,
  Horizon,
  Memo,
  Networks,
  Operation,
  StrKey,
  TransactionBuilder,
  rpc
} from "@stellar/stellar-sdk";
import {
  getAddress,
  isConnected,
  requestAccess,
  signTransaction as freighterSignTransaction
} from "@stellar/freighter-api";

export const PANTRY_ASSET_CODE = "PANTRY";
export const PANTRY_ISSUER_PUBLIC_KEY = process.env.NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY || "";
export const PANTRY_DISTRIBUTOR_PUBLIC_KEY = process.env.NEXT_PUBLIC_PANTRY_DISTRIBUTOR_PUBLIC_KEY || "";
export const HORIZON_TESTNET_URL = "https://horizon-testnet.stellar.org";
export const RPC_TESTNET_URL = "https://soroban-testnet.stellar.org";

const horizon = new Horizon.Server(HORIZON_TESTNET_URL);
export const rpcServer = new rpc.Server(RPC_TESTNET_URL);

type FreighterLike = {
  requestAccess?: () => Promise<string | { address?: string; publicKey?: string }>;
  getPublicKey?: () => Promise<string | { address?: string; publicKey?: string }>;
  signTransaction?: (xdr: string, options?: { networkPassphrase?: string; network?: string }) => Promise<string | { signedTxXdr?: string; signedXDR?: string }>;
};

function getFreighter() {
  if (typeof window === "undefined") return undefined;
  const browserWindow = window as unknown as { freighterApi?: FreighterLike; freighter?: FreighterLike };
  return browserWindow.freighterApi || browserWindow.freighter;
}

function formatFreighterError(error: unknown) {
  if (!error) return "Freighter returned an unknown error.";
  if (typeof error === "string") return error;
  if (typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  return "Freighter returned an unknown error.";
}

export async function connectExternalWallet() {
  const connection = await isConnected();
  if (connection.error) throw new Error(formatFreighterError(connection.error));
  if (connection.isConnected) {
    const access = await requestAccess();
    if (access.error) throw new Error(formatFreighterError(access.error));
    if (access.address) return access.address;

    const existingAddress = await getAddress();
    if (existingAddress.error) throw new Error(formatFreighterError(existingAddress.error));
    if (existingAddress.address) return existingAddress.address;
  }

  const freighter = getFreighter();
  if (!freighter) throw new Error("Freighter wallet was not detected. Install Freighter or open the app in a browser where it is enabled.");
  const result = freighter.requestAccess ? await freighter.requestAccess() : freighter.getPublicKey ? await freighter.getPublicKey() : "";
  if (typeof result === "string") return result;
  const key = result.address || result.publicKey;
  if (key) return key;
  throw new Error("Freighter is available, but this version does not expose a public key request method.");
}

export function hasPantryIssuer() {
  return validateStellarAddress(PANTRY_ISSUER_PUBLIC_KEY);
}

export async function getAccountBalance(publicKey: string) {
  const account = await horizon.loadAccount(publicKey);
  const native = account.balances.find((balance) => balance.asset_type === "native");
  return native?.balance || "0";
}

export async function getAssetBalance(publicKey: string, assetCode = PANTRY_ASSET_CODE, issuerPublicKey = PANTRY_ISSUER_PUBLIC_KEY) {
  const account = await horizon.loadAccount(publicKey);
  const balance = account.balances.find(
    (item) => "asset_code" in item && item.asset_code === assetCode && item.asset_issuer === issuerPublicKey
  );
  return balance?.balance || "0";
}

async function buildPayment(sourcePublicKey: string, destinationPublicKey: string, amount: string, memo: string, paymentAsset: Asset) {
  const account = await horizon.loadAccount(sourcePublicKey);
  return new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET
  })
    .addOperation(
      Operation.payment({
        destination: destinationPublicKey,
        asset: paymentAsset,
        amount
      })
    )
    .addMemo(Memo.text(memo))
    .setTimeout(180)
    .build();
}

export async function createTrustlineForPantry(userPublicKey: string, issuerPublicKey = PANTRY_ISSUER_PUBLIC_KEY) {
  if (!validateStellarAddress(issuerPublicKey)) throw new Error("Set NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY to enable PANTRY trustlines.");
  const account = await horizon.loadAccount(userPublicKey);
  return new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET
  })
    .addOperation(Operation.changeTrust({ asset: new Asset(PANTRY_ASSET_CODE, issuerPublicKey) }))
    .addMemo(Memo.text("Accept PANTRY credits"))
    .setTimeout(180)
    .build()
    .toXDR();
}

export async function sendPantryCredits(sourcePublicKey: string, destinationPublicKey: string, amount: string, memo: string) {
  if (!hasPantryIssuer()) throw new Error("Set NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY before sending PANTRY credits.");
  const tx = await buildPayment(sourcePublicKey, destinationPublicKey, amount, memo, new Asset(PANTRY_ASSET_CODE, PANTRY_ISSUER_PUBLIC_KEY));
  return tx.toXDR();
}

export async function redeemPantryCredits(sourcePublicKey: string, destinationPublicKey: string, amount: string, memo: string) {
  return sendPantryCredits(sourcePublicKey, destinationPublicKey, amount, memo);
}

export async function submitSignedTransaction(transactionXdr: string) {
  const transaction = TransactionBuilder.fromXDR(transactionXdr, Networks.TESTNET);
  const response = await horizon.submitTransaction(transaction);
  return response.hash;
}

export async function signAndSubmitXdr(transactionXdr: string) {
  const signedTransaction = await freighterSignTransaction(transactionXdr, { networkPassphrase: Networks.TESTNET });
  if (signedTransaction.error) throw new Error(formatFreighterError(signedTransaction.error));
  if (signedTransaction.signedTxXdr) return submitSignedTransaction(signedTransaction.signedTxXdr);

  const freighter = getFreighter();
  if (!freighter?.signTransaction) throw new Error("Freighter signing is not available.");
  const result = await freighter.signTransaction(transactionXdr, { networkPassphrase: Networks.TESTNET, network: "TESTNET" });
  const signed = typeof result === "string" ? result : result.signedTxXdr || result.signedXDR;
  if (!signed) throw new Error("Freighter did not return a signed transaction XDR.");
  return submitSignedTransaction(signed);
}

export async function getTransaction(txHash: string) {
  return horizon.transactions().transaction(txHash).call();
}

export async function pollTransactionStatus(txHash: string) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      const tx = await getTransaction(txHash);
      if (tx.successful) return "success" as const;
      return "failed" as const;
    } catch {
      await new Promise((resolve) => window.setTimeout(resolve, 2500));
    }
  }
  return "pending" as const;
}

export async function getPaymentsForAccount(publicKey: string) {
  return horizon.payments().forAccount(publicKey).order("desc").limit(20).call();
}

export async function buildBatchCreditTransaction(sourcePublicKey: string, recipients: { destination: string; amount: string }[]) {
  if (!hasPantryIssuer()) throw new Error("Set NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY before issuing PANTRY credits.");
  const account = await horizon.loadAccount(sourcePublicKey);
  let builder = new TransactionBuilder(account, {
    fee: (Number(BASE_FEE) * Math.max(recipients.length, 1)).toString(),
    networkPassphrase: Networks.TESTNET
  }).addMemo(Memo.text("PantryPass PH issue"));

  for (const recipient of recipients) {
    builder = builder.addOperation(
      Operation.payment({
        destination: recipient.destination,
        asset: new Asset(PANTRY_ASSET_CODE, PANTRY_ISSUER_PUBLIC_KEY),
        amount: recipient.amount
      })
    );
  }
  return builder.setTimeout(180).build().toXDR();
}

export async function buildXlmProofTransaction(sourcePublicKey: string, recipients: { destination: string }[], memo: string) {
  const account = await horizon.loadAccount(sourcePublicKey);
  let builder = new TransactionBuilder(account, {
    fee: (Number(BASE_FEE) * Math.max(recipients.length, 1)).toString(),
    networkPassphrase: Networks.TESTNET
  }).addMemo(Memo.text(memo));

  for (const recipient of recipients) {
    builder = builder.addOperation(
      Operation.payment({
        destination: recipient.destination,
        asset: Asset.native(),
        amount: "0.0000001"
      })
    );
  }
  return builder.setTimeout(180).build().toXDR();
}

export function getStellarExpertTestnetLink(txHash: string) {
  return `https://stellar.expert/explorer/testnet/tx/${txHash}`;
}

export function validateStellarAddress(address: string) {
  return Boolean(address) && StrKey.isValidEd25519PublicKey(address.trim());
}
