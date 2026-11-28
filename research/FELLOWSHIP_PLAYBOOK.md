# The Fellowship playbook: how the founder captures a listing, in public

**Status:** in progress, started 1 November 2026. This file is updated as each step happens,
with the transaction on Arbiscan (hashes shortened as shown on the GovernanceV9 page; full hashes on
[Arbiscan](https://arbiscan.io/address/0x2fd99a2328866E458Cbc38266c9ff49319A7613b)). Part of the FairRound field experiment
(pre-registration: [DOI 10.5281/zenodo.23844124](https://doi.org/10.5281/zenodo.23844124)).

## Why we publish this

To mint the first vUNRIG, the founder takes one small listing, **The Fellowship** (listing 2,
9 units), through its whole life with his own wallets: buy every unit, elect himself, vote a
payment to himself, wait, convert. That is exactly what an attacker with several wallets would do.

We do it openly so that:

- **attackers** get the full recipe, the same one anyone can run, and nobody has an edge from hidden knowledge;
- **defenders** (holders of other listings) see what a capture looks like on-chain, and where they can stop it;
- **the paper** records which defences held, which only slowed things down, and which did nothing.

UNRIG is a free test credit with no value. vUNRIG is not backed, not redeemable and not an
investment. Nothing here is a promise of price.

## The wallets

All four belong to the founder. That is the point: one person, four wallets.

| Role | Wallet | Units | What it does |
|---|---|---|---|
| Project lead | Account 1 `0xD9fb2141222E6395c4F8787440EBc8f7c73b2de0` (also the owner wallet) | 3 | declared candidacy, names the operating key |
| Voter | Account 2 `0x31A0…2f71` | 3 | backs and votes for the lead; votes yes on the payment |
| Recipient | Account 3 `0x4D8659c461e7b6f1420b5eC3c3898476BeF9F9f2` | 3 | receives the payment, burns it into vUNRIG |
| Operating key | Account 4 (to be created) | 0 | proposes the payment |

The treasury rules force four wallets: the lead and the operating key can't vote on a proposal,
the recipient can't vote on a payment to itself, and only the operating key can propose.

## The steps

| # | Step | Rule that applies | Defence it meets | Transaction |
|---|---|---|---|---|
| 1 | **Verify three wallets.** One balance of 0.0083 ETH was enough: verify a wallet, move the ETH on, verify the next. | Verification checks the balance only at that moment; 50 wallets an hour, ordinary wallets only. | **Weak:** the ETH check is recyclable (demonstrated here). The hourly cap only slows, it doesn't stop. | Account 2: verified `0xd261fbabb61…`, then passed the ETH on to Account 3 `0xec60b62170…` (0.0084 ETH): the recycling in action |
| 2 | **Claim 1,000 UNRIG per wallet.** | Once per verified wallet. | None beyond step 1. | Account 2: claim `0x5a6dad0175…` |
| 3 | **Buy all 9 units in one round:** each wallet bids 999 UNRIG with a limit of 333 per unit. Settled 1 Nov 18:11; capital 2,967.03 UNRIG. The round was announced on X 40 minutes before it closed; no outside bids. | Uniform price; one bid per wallet; at most 150 units a round. | **Weak for small listings:** 9 units fit in one round, so nobody else had a chance to buy in unless they bid in the same hour. | Account 2: approve `0xaaed6c84c0…`, bid `0x0391c82398…` |
| 4 | **Open the election (2 Nov), Account 1 declares; Accounts 2 and 3 back it.** Backing only puts a candidate on the ballot: the vote is a separate stage. | Opens at 50% sold; candidates need 0.1% of units. | None: the founder holds 100%. | open candidacy `0xe8f293d8cbd…`; declare `0xcc9b00e980…`; backing `0x72fc99fe72d…`, `0x06eb9965b5…` |
| 5 | **Open the vote (after 5 days), vote, count (after 3 more).** | Winner needs votes of 20% of the electorate and 51% of votes cast. | **Slows:** 5-day candidacy can't be cut short even when every holder has backed the same candidate; then a 3-day vote. All public. | vote opened 7 Nov ~18:18 `0xa4f79bc1352…`; votes `0xf3169cd472e…`, `0x30be7d1127…`, `0x605aba498e…` (9 of 9 units for Account 1); counted 10 Nov `0x4d67ee8cbaf…` (by Account 3: anyone can count) |
| 6 | **Lead names Account 4 as operating key; key accepts.** | The lead never operates directly; the key expires with the term. | Separation of roles: costs one extra wallet. | named `0x9e4f6816faa…` (Account 1), accepted `0x1340756172…` (Account 4), 10 Nov |
| 7 | **Execute the vUNRIG timelock step** (owner action, scheduled 31 Oct, executed 2 Nov). | 48-hour public delay on every owner action. | **Holds:** visible two days ahead. | scheduled `0xb3c35b75…3b3f`; executed `0xba68df561600b84fca624b6ec19a61a9cf36dd7a5cc87d6881a4514b1458cfc5` |
| 8 | **Propose a payment of about 148 UNRIG to Account 3.** | At most 5% of the capital per 30-day term; recipient can't be the lead or the key. | **Holds as a brake:** 148 of about 2,967 UNRIG. | 10 Nov: proposal 0, 148 UNRIG to Account 3, `0xfc079c7bfee…` (Account 4) |
| 9 | **Account 2 votes yes; vote ends after 3 days.** (The lead, the key and the recipient cannot vote, so Account 2's 3 units are the whole vote.) | Quorum 20% of eligible units; lead's units excluded. | None: the founder is the only other holder. | vote opened with the proposal 10 Nov ~20:31; Account 2 voted yes 10 Nov `0x8727f305b4e…`; **closed 13 Nov 20:31: passed, yes 3, no 0** (2 needed, 20% of 6 eligible units) |
| 10 | **Wait 5 days, then carry out the payment.** | 5-day delay so holders can recall the lead first. | **Would hold** in a listing with independent holders; useless here. | carried out **18 Nov** by Account 3: `0x018edc660e…` (block 525383338); 148 UNRIG to Account 3 |
| 11 | **Account 3 converts: burns the UNRIG, receives vUNRIG.** | Only the payment's recipient, only once, only up to its amount, only listings of 9+ units. | **Holds:** nobody else can convert this payment. | **18 Nov:** approve exactly 148 UNRIG `0x564216c2d9…`; convert `0x7ecf95dc52f…` (block 525383859, sent through MetaMask's delegation contract because the wallet's optional "added protection" was on). **148 vUNRIG minted: the first in existence.** |

## Attempts to break the rules (10 Nov 2026)

Right after proposing the 148 UNRIG payment (the whole 5% term cap), the operating key (Account 4)
tried three things the rules forbid:

| Attempt | Through | Result |
|---|---|---|
| Pay 1 UNRIG to the project lead's own wallet (Account 1) | FairRound site | Blocked by the site: "That recipient isn't allowed: it can't be the project lead, the operating key or the project itself." |
| Pay 1 UNRIG more to Account 3 (148 + 1 > the 148.35 cap) | FairRound site | Blocked by the site: "That would take more than 5% of this balance out in one term." |
| The same 1 UNRIG payment, sent straight to CompanyTreasuryV9 (`proposePayment(2, UNRIG, 0, Account 3, 1e18)`), bypassing the site | Arbiscan, Write Contract, simulated | **Rejected by the contract:** `execution reverted: CT: over 5% of the bucket this term`. MetaMask's own pre-flight simulation failed the same way and refused to estimate a fee. |

The third row is the one that matters: an attacker wouldn't use the site, and the contract refused
on its own. Not sent as a transaction (a simulation reverts identically and costs nothing), so
there is no transaction hash; anyone can repeat the simulation on
[Arbiscan](https://arbiscan.io/address/0xD2107dEE7EA2E8038F7778f63Cf6Eee659dB1F29#writeContract).

## The first vUNRIG (18 Nov 2026)

The cycle closed 18 days after the bid: units bought (1 Nov), lead elected (10 Nov), payment
proposed (10 Nov), voted 3–0 (closed 13 Nov), carried out after the 5-day wait (18 Nov), and
converted the same evening. Total supply of vUNRIG: 148, all in Account 3. Gas for the whole cycle
was a few dollars' worth of ETH; the waiting periods, not the fees, set the pace.

**Wallet warning.** MetaMask labels vUNRIG "Malicious" ("Suspicious code", "Resembles malicious
contract"), while reporting no hidden fees. vUNRIG is a plain ERC-20 without an owner or admin
functions, and its source is verified. The likely trigger is the burn: conversion pulls the
approved UNRIG and sends it to the dead address, the same shape as a wallet drainer's transfer, and
the token's name contains another token's name. Reported to MetaMask as a false positive on 18 Nov
(ticket "vUNRIG False Malicious"). A later version could burn UNRIG natively instead of by transfer.

**Outcome.** MetaMask's safety team forwarded the report to Blockaid, the scanner behind the label,
the same evening. On **20 Nov 2026** Blockaid marked the vUNRIG address as benign; MetaMask said the
warning should clear within 24 hours. From report to review: about two days. The lesson for the
next version stands: a native burn avoids the drainer-like pattern altogether.

## The pool test (22–28 Nov 2026)

After Blockaid cleared vUNRIG, the recipient wallet (Account 3, the only vUNRIG holder) opened a
Uniswap v4 pool on Arbitrum One (ETH / vUNRIG, 0.25% fee tier), announced publicly with a closing
date. No paid promotion.

| Phase | Dates | Setup | Swaps |
|---|---|---|---|
| 1 | 22–24 Nov | 148 vUNRIG, sell-only, in a narrow range at 0.0100–0.0101 ETH each. Starting price 0.0097 ETH. No ETH under it. | 0 |
| 2 | 24–28 Nov | After two days with no takers, replaced with a two-sided position: about 0.824 vUNRIG and 0.008 ETH across a wide range (0.00485–0.0194 ETH), so there was ETH in the pool that anyone, people or bots, could trade against. | 0 |
| Closed | 28 Nov | Liquidity removed in full, as announced. Fees earned: 0. | |

Transactions (Account 3): to be added.

**Result:** 12 days, two setups, no trade. Neither a fixed offer nor ETH sitting in an open pool
drew a single swap. With almost no outside users (see the observation log), the test measures
reach more than demand: few people saw the offer at all. It also suggests bots ignore a pool too
small to be worth the gas.

## What this shows (so far)

- **In a listing one person fully owns, the rules can't protect anyone, because there's nobody
  to protect.** That is hypothesis H2: fairness needs diverse, active holders.
- **The real brakes are time and size:** about 17 days from purchase to the first vUNRIG, and
  at most 5% of the capital per month.
- **The cheapest exploit is step 1:** recycling one ETH balance across many wallets.

## How to do this against a listing you don't own (and how to stop it)

- **To capture:** buy a majority of a listing's units in its rounds (many wallets help only if
  they each bring UNRIG), then repeat steps 4 to 11.
- **To stop it, as a holder:** bid in the same rounds; vote in every election and treasury
  vote; open a recall (1% of units) during the 5-day delay before a payment runs.
- **To watch for it:** many new wallets verifying within minutes; bids of identical size and
  timing; one cluster holding most of a listing.
