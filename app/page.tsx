"use client";

import { ExternalLink, FileText, HandHeart, Plus, RefreshCw, ShieldCheck, Users } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import AddBeneficiaryForm from "@/components/AddBeneficiaryForm";
import AssetBalanceCard from "@/components/AssetBalanceCard";
import BalanceCard from "@/components/BalanceCard";
import BeneficiaryPortal from "@/components/BeneficiaryPortal";
import BeneficiaryTable from "@/components/BeneficiaryTable";
import CampaignCard from "@/components/CampaignCard";
import CampaignSummary from "@/components/CampaignSummary";
import CopyButton from "@/components/CopyButton";
import CreateCampaignForm from "@/components/CreateCampaignForm";
import EmptyState from "@/components/EmptyState";
import ErrorMessage from "@/components/ErrorMessage";
import IssueCreditsButton from "@/components/IssueCreditsButton";
import LoadingButton from "@/components/LoadingButton";
import TransactionList from "@/components/TransactionList";
import WalletConnect from "@/components/WalletConnect";
import { getBeneficiaries, getCampaigns, getTransactions, saveTransaction } from "@/lib/storage";
import { createTrustlineForPantry, hasPantryIssuer, pollTransactionStatus, signAndSubmitXdr } from "@/lib/stellar";
import { getCampaignStatus, normalizeMemo } from "@/lib/rules";
import type { AidCampaign, Beneficiary, PantryTransaction } from "@/lib/types";

type View = "landing" | "organizer" | "campaign" | "beneficiary" | "public";

const useCases = ["Rice aid", "Food packs", "Hygiene kits", "Medicine kits", "School supply kits", "Emergency relief"];

export default function Home() {
  const [view, setView] = useState<View>("landing");
  const [organizerKey, setOrganizerKey] = useState("");
  const [beneficiaryKey, setBeneficiaryKey] = useState("");
  const [campaigns, setCampaigns] = useState<AidCampaign[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [transactions, setTransactions] = useState<PantryTransaction[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");

  function refresh() {
    const nextCampaigns = getCampaigns();
    const allBeneficiaries = nextCampaigns.flatMap((campaign) => getBeneficiaries(campaign.id));
    const allTransactions = nextCampaigns.flatMap((campaign) => getTransactions(campaign.id));
    const campaignsWithStatus = nextCampaigns.map((campaign) => ({
      ...campaign,
      status: getCampaignStatus(campaign, allBeneficiaries.filter((item) => item.campaignId === campaign.id))
    }));
    setCampaigns(campaignsWithStatus);
    setBeneficiaries(allBeneficiaries);
    setTransactions(allTransactions);
  }

  useEffect(() => {
    refresh();
    window.addEventListener("pantrypass-storage", refresh);
    return () => window.removeEventListener("pantrypass-storage", refresh);
  }, []);

  useEffect(() => {
    if (!selectedCampaignId && campaigns[0]) setSelectedCampaignId(campaigns[0].id);
  }, [campaigns, selectedCampaignId]);

  const selectedCampaign = campaigns.find((campaign) => campaign.id === selectedCampaignId);
  const selectedBeneficiaries = beneficiaries.filter((beneficiary) => beneficiary.campaignId === selectedCampaignId);
  const selectedTransactions = transactions.filter((transaction) => transaction.campaignId === selectedCampaignId);
  const latestHashByBeneficiary = useMemo(() => {
    const map: Record<string, string> = {};
    for (const transaction of selectedTransactions) {
      if (!map[transaction.beneficiaryId]) map[transaction.beneficiaryId] = transaction.txHash;
    }
    return map;
  }, [selectedTransactions]);

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <button type="button" onClick={() => setView("landing")} className="focus-ring rounded text-left">
            <p className="text-xl font-black text-ink">PantryPass PH</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-leaf">Stellar testnet aid credits</p>
          </button>
          <nav className="flex flex-wrap gap-2">
            <NavButton active={view === "organizer" || view === "campaign"} onClick={() => setView("organizer")}>Organizer</NavButton>
            <NavButton active={view === "beneficiary"} onClick={() => setView("beneficiary")}>Beneficiary</NavButton>
            <NavButton active={view === "public"} onClick={() => setView("public")}>Public</NavButton>
          </nav>
        </div>
      </header>

      {view === "landing" ? (
        <Landing onNavigate={setView} organizerKey={organizerKey} setOrganizerKey={setOrganizerKey} />
      ) : null}
      {view === "organizer" ? (
        <OrganizerDashboard
          organizerKey={organizerKey}
          setOrganizerKey={setOrganizerKey}
          campaigns={campaigns}
          beneficiaries={beneficiaries}
          onOpen={(id) => {
            setSelectedCampaignId(id);
            setView("campaign");
          }}
          onRefresh={refresh}
        />
      ) : null}
      {view === "campaign" ? (
        <CampaignDetails
          campaign={selectedCampaign}
          beneficiaries={selectedBeneficiaries}
          transactions={selectedTransactions}
          latestHashByBeneficiary={latestHashByBeneficiary}
          onRefresh={refresh}
          onPublic={() => setView("public")}
        />
      ) : null}
      {view === "beneficiary" ? (
        <Section title="Beneficiary portal" eyebrow="Redeem aid credits">
          <div className="mb-5">
            <WalletConnect publicKey={beneficiaryKey} onConnected={setBeneficiaryKey} label="Connect beneficiary wallet" />
          </div>
          <TrustlinePanel publicKey={beneficiaryKey} onComplete={refresh} />
          <BeneficiaryPortal walletPublicKey={beneficiaryKey} campaigns={campaigns} beneficiaries={beneficiaries} transactions={transactions} onRefresh={refresh} />
        </Section>
      ) : null}
      {view === "public" ? <PublicSummary campaigns={campaigns} beneficiaries={beneficiaries} transactions={transactions} /> : null}
    </main>
  );
}

function Landing({ onNavigate, organizerKey, setOrganizerKey }: { onNavigate: (view: View) => void; organizerKey: string; setOrganizerKey: (key: string) => void }) {
  return (
    <section className="bg-paper">
      <div className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-8 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-leaf">Track 5 · Social Impact</p>
          <h1 className="mt-3 max-w-3xl text-5xl font-black leading-tight text-ink md:text-6xl">PantryPass PH</h1>
          <p className="mt-4 max-w-2xl text-xl font-semibold text-slate-700">Transparent aid credits for community pantries.</p>
          <p className="mt-4 max-w-2xl text-slate-600">
            Organizers issue PANTRY credits to families, beneficiaries redeem aid packs, and each transfer can carry Stellar testnet proof.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <WalletConnect publicKey={organizerKey} onConnected={setOrganizerKey} />
            <button type="button" onClick={() => onNavigate("organizer")} className="focus-ring inline-flex min-h-10 items-center gap-2 rounded bg-leaf px-4 py-2 text-sm font-semibold text-white hover:bg-lagoon">
              <Users className="h-4 w-4" />
              Organizer Dashboard
            </button>
            <button type="button" onClick={() => onNavigate("beneficiary")} className="focus-ring inline-flex min-h-10 items-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-lagoon">
              <HandHeart className="h-4 w-4" />
              Beneficiary Portal
            </button>
            <button type="button" onClick={() => onNavigate("public")} className="focus-ring inline-flex min-h-10 items-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-lagoon">
              <FileText className="h-4 w-4" />
              Public Campaign View
            </button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {useCases.map((item) => (
            <div key={item} className="rounded border border-slate-200 bg-white p-4">
              <ShieldCheck className="h-5 w-5 text-leaf" />
              <p className="mt-3 font-bold">{item}</p>
              <p className="mt-1 text-sm text-slate-600">1 PANTRY = 1 aid pack</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function OrganizerDashboard({
  organizerKey,
  setOrganizerKey,
  campaigns,
  beneficiaries,
  onOpen,
  onRefresh
}: {
  organizerKey: string;
  setOrganizerKey: (key: string) => void;
  campaigns: AidCampaign[];
  beneficiaries: Beneficiary[];
  onOpen: (id: string) => void;
  onRefresh: () => void;
}) {
  return (
    <Section title="Organizer dashboard" eyebrow="Create and issue PANTRY credits">
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4">
          <WalletConnect publicKey={organizerKey} onConnected={setOrganizerKey} label="Connect organizer wallet" />
          <BalanceCard publicKey={organizerKey} />
          <AssetBalanceCard publicKey={organizerKey} />
          <div className="rounded border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-700">PANTRY asset setup</p>
            <p className={`mt-2 text-sm font-bold ${hasPantryIssuer() ? "text-leaf" : "text-amber-700"}`}>{hasPantryIssuer() ? "Configured for testnet transfers" : "Issuer env var needed for asset transfers"}</p>
          </div>
        </aside>
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-leaf" />
            <h2 className="text-xl font-bold">Create campaign</h2>
          </div>
          <CreateCampaignForm organizerPublicKey={organizerKey} onSaved={onRefresh} />
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Aid campaigns</h2>
            <button type="button" onClick={onRefresh} className="focus-ring rounded p-2 text-slate-600 hover:text-lagoon" title="Refresh campaigns"><RefreshCw className="h-4 w-4" /></button>
          </div>
          {!campaigns.length ? (
            <EmptyState title="No campaigns yet" message="Create Barangay Rice Aid to start the demo flow." />
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {campaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} beneficiaries={beneficiaries.filter((item) => item.campaignId === campaign.id)} onOpen={() => onOpen(campaign.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function CampaignDetails({
  campaign,
  beneficiaries,
  transactions,
  latestHashByBeneficiary,
  onRefresh,
  onPublic
}: {
  campaign?: AidCampaign;
  beneficiaries: Beneficiary[];
  transactions: PantryTransaction[];
  latestHashByBeneficiary: Record<string, string>;
  onRefresh: () => void;
  onPublic: () => void;
}) {
  if (!campaign) {
    return <Section title="Campaign details" eyebrow="Select a campaign"><EmptyState title="No campaign selected" message="Open a campaign from the organizer dashboard." /></Section>;
  }

  function copyReport() {
    if (!campaign) return;
    const issued = beneficiaries.reduce((sum, item) => sum + Number(item.creditsIssued), 0);
    const redeemed = beneficiaries.reduce((sum, item) => sum + Number(item.creditsRedeemed), 0);
    navigator.clipboard.writeText(`${campaign.name}\nOrganizer: ${campaign.organizerName}\nAid: ${campaign.aidType}\nIssued: ${issued}\nRedeemed: ${redeemed}\nTransactions: ${transactions.map((item) => item.txHash).join(", ")}`);
  }

  return (
    <Section title={campaign.name} eyebrow="Campaign details">
      <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded border border-slate-200 bg-white p-4">
          <p className="font-semibold">{campaign.organizerName}</p>
          <p className="mt-1 text-sm text-slate-600">{campaign.aidType} · {campaign.tokenMeaning}</p>
          <p className="mt-1 text-sm text-slate-600">Distribution date: {campaign.distributionDate}</p>
          <p className="mt-3 text-sm text-slate-700">{campaign.notes}</p>
        </div>
        <div className="space-y-2">
          <IssueCreditsButton campaign={campaign} beneficiaries={beneficiaries.filter((item) => item.walletAddress)} onComplete={onRefresh} />
          <button type="button" onClick={copyReport} className="focus-ring inline-flex min-h-10 w-full items-center justify-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-lagoon">
            <FileText className="h-4 w-4" />
            Copy campaign report
          </button>
          <button type="button" onClick={onPublic} className="focus-ring inline-flex min-h-10 w-full items-center justify-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-lagoon">
            <ExternalLink className="h-4 w-4" />
            Open public summary
          </button>
        </div>
      </div>
      <CampaignSummary campaign={campaign} beneficiaries={beneficiaries} />
      <div className="mt-6 grid gap-6">
        <div>
          <h2 className="mb-3 text-xl font-bold">Add beneficiary</h2>
          <AddBeneficiaryForm campaignId={campaign.id} existing={beneficiaries} defaultCredits={campaign.creditsPerBeneficiary} onSaved={onRefresh} />
        </div>
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Beneficiaries</h2>
          </div>
          <BeneficiaryTable beneficiaries={beneficiaries} latestHashByBeneficiary={latestHashByBeneficiary} />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-bold">Transaction history</h2>
          <TransactionList transactions={transactions} />
        </div>
      </div>
    </Section>
  );
}

function TrustlinePanel({ publicKey, onComplete }: { publicKey: string; onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");

  async function accept() {
    setError("");
    setLoading(true);
    try {
      const xdr = await createTrustlineForPantry(publicKey);
      const hash = await signAndSubmitXdr(xdr);
      const status = await pollTransactionStatus(hash);
      saveTransaction({
        id: crypto.randomUUID(),
        campaignId: "wallet",
        beneficiaryId: publicKey,
        type: "trustline",
        amount: "0",
        assetCode: "PANTRY",
        txHash: hash,
        fromPublicKey: publicKey,
        toPublicKey: publicKey,
        memo: normalizeMemo("Accept PANTRY"),
        status,
        createdAt: new Date().toISOString()
      });
      setTxHash(hash);
      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create PANTRY trustline.");
    } finally {
      setLoading(false);
    }
  }

  if (!publicKey) return null;
  if (!hasPantryIssuer()) {
    return <div className="mb-5"><ErrorMessage message="PANTRY issuer is not configured. The app can still demo local credit tracking, but trustline and PANTRY transfers need NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY." /></div>;
  }
  return (
    <div className="mb-5 rounded border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">Accept PANTRY credits</p>
          <p className="text-sm text-slate-600">Create a testnet trustline before receiving aid credits.</p>
        </div>
        <LoadingButton loading={loading} onClick={accept}>Accept PANTRY credits</LoadingButton>
      </div>
      {txHash ? <p className="mt-3 text-sm text-leaf">Trustline transaction submitted: {txHash}</p> : null}
      <div className="mt-3"><ErrorMessage message={error} /></div>
    </div>
  );
}

function PublicSummary({ campaigns, beneficiaries, transactions }: { campaigns: AidCampaign[]; beneficiaries: Beneficiary[]; transactions: PantryTransaction[] }) {
  return (
    <Section title="Public campaign summary" eyebrow="Transparent distribution totals">
      {!campaigns.length ? (
        <EmptyState title="No public campaigns" message="Create a campaign to publish aggregate totals without beneficiary details." />
      ) : (
        <div className="grid gap-5">
          {campaigns.map((campaign) => {
            const campaignBeneficiaries = beneficiaries.filter((item) => item.campaignId === campaign.id);
            const campaignTransactions = transactions.filter((item) => item.campaignId === campaign.id).slice(0, 5);
            return (
              <article key={campaign.id} className="rounded border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black">{campaign.name}</h2>
                    <p className="text-sm text-slate-600">{campaign.organizerName} · {campaign.aidType}</p>
                  </div>
                  <CopyButton value={campaign.id} label="Campaign ID" />
                </div>
                <div className="mt-4">
                  <CampaignSummary campaign={campaign} beneficiaries={campaignBeneficiaries} />
                </div>
                <div className="mt-4">
                  <p className="mb-2 text-sm font-bold text-slate-700">Recent transaction hashes</p>
                  {campaignTransactions.length ? (
                    <div className="flex flex-wrap gap-2">
                      {campaignTransactions.map((transaction) => (
                        <code key={transaction.id} className="rounded bg-slate-100 px-2 py-1 text-xs">{transaction.txHash}</code>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No transactions yet.</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Section>
  );
}

function Section({ title, eyebrow, children }: { title: string; eyebrow: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm font-bold uppercase tracking-wide text-leaf">{eyebrow}</p>
      <h1 className="mb-6 mt-2 text-3xl font-black text-ink md:text-4xl">{title}</h1>
      {children}
    </section>
  );
}

function NavButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`focus-ring rounded px-3 py-2 text-sm font-semibold ${active ? "bg-ink text-white" : "bg-white text-slate-700 hover:bg-slate-50"}`}
    >
      {children}
    </button>
  );
}
