# PantryPass PH 3-Minute Demo Script

## Problem, 30 seconds

After flooding, a barangay pantry needs to distribute rice aid to vulnerable families. The current process is paper lists, manual counting, and verbal confirmation. That makes duplicate claims hard to catch and gives donors very little proof that aid was distributed fairly.

## Solution, 30 seconds

PantryPass PH gives the organizer a simple aid credit system. Each PANTRY credit represents one aid pack. The barangay creates a rice aid campaign, adds beneficiary wallets, issues PANTRY credits, and tracks redemptions with Stellar testnet transaction hashes.

## Live Demo, 90 seconds

First, connect the organizer wallet and open the Organizer Dashboard. Create the `Barangay Rice Aid` campaign with `1 PANTRY = 1 rice pack` and 3 credits per beneficiary.

Next, add three families: Family A, Juan Dela Cruz; Family B, Maria Santos; and Family C, Ana Reyes. Each beneficiary uses a Stellar testnet wallet.

Then open the Beneficiary Portal with one beneficiary wallet and accept PANTRY credits by creating the trustline. Return to the organizer view and issue PANTRY credits. The app shows the transaction hash and polls final status.

Finally, switch back to the beneficiary wallet. The beneficiary sees available credits and redeems 1 PANTRY for a rice pack. The redemption transaction hash appears, and the organizer dashboard updates issued, redeemed, and remaining totals.

## Stellar Integration, 30 seconds

This is a Stellar app, not a wallet product. Freighter signs externally, Stellar testnet handles the transactions, PANTRY is a classic Stellar asset, trustlines control who can receive it, XLM is used only for fees, and every issuance or redemption has transaction proof.

## Roadmap, 30 seconds

Next steps are claimable aid balances, sponsored reserves for families without XLM, SEP-7 QR redemption, CSV beneficiary upload, donor reporting, inventory integration, privacy-preserving beneficiary IDs, and multi-sig campaign treasury controls for barangays and NGO partners.
