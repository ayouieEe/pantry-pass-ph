# PantryPass PH

Transparent aid credits for community pantries.

PantryPass PH is a Stellar testnet MVP for barangays, NGOs, schools, churches, and volunteer groups in the Philippines. Organizers issue tokenized PANTRY aid credits to families, beneficiaries redeem credits for aid packs, and the app shows Stellar testnet transaction proof.

## Problem

Community pantry distribution often depends on paper lists, manual counting, and informal proof. That can lead to duplicate claims, uneven distribution, and limited visibility for donors and volunteers.

## Solution

PantryPass PH turns aid packs into Stellar testnet credits. One PANTRY credit represents one aid pack, such as rice, food, hygiene supplies, medicine, school supplies, or emergency relief.

## How It Works

An organizer connects a Freighter testnet wallet, creates an aid campaign, adds beneficiary wallet addresses, and issues PANTRY credits. Beneficiaries connect their own Freighter wallets, accept the PANTRY trustline, view eligible campaign credits, and redeem credits for aid packs. The app stores the campaign state in LocalStorage and records Stellar testnet transaction hashes for issuance, trustline setup, and redemption proof.

## Philippines Context

The MVP is designed for local community aid workflows in the Philippines, especially barangay and volunteer-led relief drives serving vulnerable families after flooding, emergencies, or food insecurity.

## Selected Track

Track 5: Social Impact, Health, Education, Agriculture.

## How Stellar Is Used

- PANTRY is a demo Stellar classic asset.
- 1 PANTRY represents 1 aid pack.
- Beneficiaries add a PANTRY trustline before receiving credits.
- Organizers issue PANTRY credits on Stellar testnet.
- Beneficiaries redeem credits by sending PANTRY back to the organizer wallet.
- Transaction hashes are stored and linked to Stellar Expert testnet.
- The app polls final transaction status after submission.
- XLM is used only for testnet fees.

Direct PANTRY transfers are the stable demo path. If asset setup is not ready, the UI keeps the flow demoable with app-level credit records plus tiny XLM testnet proof transactions and clearly marks that limitation.

## MVP Features

- Landing page with PantryPass PH positioning and use cases.
- External Freighter wallet connection.
- Organizer dashboard with XLM and PANTRY balance display.
- Campaign creation with LocalStorage persistence.
- Beneficiary management with Stellar address and duplicate checks.
- PANTRY trustline setup for beneficiaries.
- Batch PANTRY issuance from organizer to beneficiaries.
- Beneficiary portal with linked campaigns and redemption.
- Transaction history, copy buttons, and Stellar Expert testnet links.
- Public campaign summary with aggregate totals only.

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Stellar SDK `@stellar/stellar-sdk` v14
- Stellar Horizon testnet
- Stellar SDK `rpc` namespace configured for testnet
- LocalStorage for hackathon persistence

## Network Details

- Network: Stellar testnet
- Horizon URL: `https://horizon-testnet.stellar.org`
- RPC URL: `https://soroban-testnet.stellar.org`
- Asset: PANTRY classic asset
- Asset issuer: set with `NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY`
- Distributor: optional, set with `NEXT_PUBLIC_PANTRY_DISTRIBUTOR_PUBLIC_KEY`
- Contract IDs: N/A

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in your testnet public keys
npm run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000`.

## Testnet Wallet Setup

1. Install Freighter.
2. Switch Freighter to Stellar testnet.
3. Create or import organizer and beneficiary testnet accounts.
4. Fund each account with testnet XLM.

## Fund Testnet Accounts

Use Stellar Laboratory Friendbot or another Stellar testnet funding tool to fund each public key. XLM is only needed for testnet account reserves and fees.

## PANTRY Asset Setup

Create or choose a Stellar testnet issuer account for the PANTRY classic asset. Add its public key to an environment file:

```bash
NEXT_PUBLIC_PANTRY_ISSUER_PUBLIC_KEY=G...
NEXT_PUBLIC_PANTRY_DISTRIBUTOR_PUBLIC_KEY=G...
```

For the simplest demo, the organizer wallet should hold PANTRY credits issued by the configured issuer so it can send them to beneficiaries.

## Trustline Setup

1. Open the Beneficiary Portal.
2. Connect the beneficiary Freighter wallet.
3. Click `Accept PANTRY credits`.
4. Sign the trustline transaction.
5. Wait for finality polling to complete.

Beneficiaries need a PANTRY trustline before receiving credits.

## Demo Flow

1. Organizer connects a Stellar testnet wallet.
2. Organizer creates `Barangay Rice Aid`.
3. Organizer adds 3 beneficiary wallets.
4. Each beneficiary accepts the PANTRY trustline.
5. Organizer issues 3 PANTRY credits to each family.
6. App shows transaction hashes and final status.
7. Beneficiary connects wallet.
8. Beneficiary sees available PANTRY credits.
9. Beneficiary redeems 1 PANTRY credit.
10. App shows the redemption transaction hash.
11. Organizer dashboard updates issued, redeemed, and remaining totals.

## Screenshots

### Landing page
![Landing page](public/screenshots/landing_page.png)

### Organizer dashboard
![Organizer dashboard](public/screenshots/organizer_dashboard.png)

### Campaign details
![Campaign details](public/screenshots/campaign_details.png)

### Beneficiary portal
![Beneficiary portal](public/screenshots/beneficiary_portal.png)

### Public campaign summary
![Public campaign summary](public/screenshots/public_summary.png)

## Known Limitations

- This MVP uses Stellar testnet only.
- PANTRY is a demo asset.
- XLM is used only for testnet fees.
- LocalStorage is used for hackathon persistence.
- Beneficiary identity is not verified.
- Redemption is tracked in the app for demo purposes.
- Production needs verified beneficiary lists, privacy controls, partner pantry workflows, and secure issuer account management.

## Future Improvements

- Claimable aid balances
- Sponsored reserves for families without XLM
- SEP-7 QR redemption
- CSV beneficiary upload
- Donor reporting
- Inventory integration
- Clawback-enabled aid asset for mistaken grants
- USDC donation pool
- Privacy-preserving beneficiary IDs
- Multi-sig campaign treasury
- Barangay or NGO admin roles

## Team

- CMB - @ayouieEe

## License

MIT
