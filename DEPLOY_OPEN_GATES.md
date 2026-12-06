# Deploy: open gates (OpenVerifierV3)

> **Status (7 Dec 2026):** deployed and scheduled; execute from Wed 9 Dec, about 01:00 Tbilisi.
> - OpenVerifierV3 `0xBd47FBF9A9bf3C2311872319eD5313ee9C785698` (block 530893863, tx
>   `0xae5b4655c02c7bd8c2c7836b96a8b0da6436c2606647ad213b310cb87aaaae10`), verified on Arbiscan
>   and Sourcify
> - Timelock `schedule` tx `0x187c3979e778a10e09e120e0b003236b9fb9d45a5e3c144ef96634705e6822ee`
>   (block 530895978, sent through MetaMask's delegation contract), operation id
>   `0xdd0fc62fe4314e87db3dff62be471b755d8ad4f5dcd5f6cd207beace8f3b1878`, salt `…02`, delay 172800
> - Call data `setVerifier(V3, true)`:
>   `0xac9b5671000000000000000000000000bd47fbf9a9bf3c2311872319ed5313ee9c7856980000000000000000000000000000000000000000000000000000000000000001`

Removes the 0.0083 ETH minimum balance for verifying a wallet. Anyone with an ordinary wallet and
enough ETH for gas can verify and claim the free UNRIG. Everything else stays: ordinary wallets
only, at most 50 new wallets an hour, the guardian's pause switch, and all the procedural rules
after entry.

**What changes on-chain:** one new contract, one timelock action (48-hour wait), one pause.
Nothing else is touched: UNRIG, the auctions, treasuries, governance and vUNRIG stay as they are.

**Tested:** `test/OpenGates.t.sol`, 8 passed (7 Dec 2026), on the same compiler settings.

**Time:** about 20 minutes of clicking, plus the 48-hour wait. Gas: well under 0.001 ETH in your
owner wallet (Account 1, the one that controls the timelock and is the verifier's guardian).

## Part 1 — Compile in Remix

1. remix.ethereum.org → **File explorer** → your `fairround` folder → upload
   `contracts/OpenVerifierV3.sol` from the repo.
2. **Solidity compiler** tab, same settings as always: compiler **0.8.34**; **Advanced
   Configurations**: EVM version **cancun**, **Enable optimization** ticked, runs **200**,
   `"viaIR": true`.
3. Select `OpenVerifierV3.sol` → **Compile**. No red errors.

## Part 2 — Deploy (1 transaction)

**Deploy & run** → Environment **Injected Provider - MetaMask**, network **Arbitrum One**,
account **Account 1** (`0xD9fb…2de0`). **Contract:** choose **OpenVerifierV3** (not the interface).

| Field | Value |
|---|---|
| `_investToken` | `0xbc780aeB45FdDA0258aB163a99fE92f97209E2c0` |
| `_guardian` | `0xD9fb2141222E6395c4F8787440EBc8f7c73b2de0` (Account 1) |

Click **transact** → confirm in MetaMask.

**Read back** (Deployed Contracts → OpenVerifierV3):
- **investToken** = `0xbc78…E2c0`
- **guardian** = `0xD9fb…2de0`
- **MIN_BALANCE** = `0`, **HOURLY_CAP** = `50`, **paused** = `false`

Write down the **V3 address**: ____________________

## Part 3 — Verify on Arbiscan

Remix **Contract Verification** plugin → Arbiscan → contract **OpenVerifierV3**, the V3 address,
same compiler settings as Part 1, and the two constructor inputs above.

## Part 4 — Timelock: switch V3 on (48 hours)

InvestToken is owned by the timelock, so this goes **schedule → wait 48 hours → execute**.

**4.1 Get the call data.** Either:
- **Easiest:** send Claude the V3 address; you get back the exact hex.
- **In Remix:** Deployed Contracts → **InvestToken** (At Address `0xbc78…E2c0`) → expand
  **setVerifier** → `account` = V3 address, `allowed` = `true` → click the small **copy calldata**
  icon. Don't click transact: it would fail, because the timelock is the owner.

**4.2 Schedule.** Deployed Contracts → **FairRoundTimelock** (At Address
`0x15FC689FD5ba86D3FC052E6E1E7b48623c17732A`) → **schedule**:

| Field | Value |
|---|---|
| `target` | `0xbc780aeB45FdDA0258aB163a99fE92f97209E2c0` |
| `value` | `0` |
| `data` | the hex from 4.1 (starts with `0x…`) |
| `predecessor` | `0x0000000000000000000000000000000000000000000000000000000000000000` |
| `salt` | `0x0000000000000000000000000000000000000000000000000000000000000002` |
| `delay` | `172800` |

Confirm in MetaMask. This is public: anyone watching the timelock sees it for 48 hours.
(Salt `…02`, because `…01` was used for the vUNRIG step.)

**4.3 Wait 48 hours.** Executing earlier fails (tested). V2 keeps working as before meanwhile.

**4.4 Execute.** FairRoundTimelock → **execute** with the **same five values** (target, value,
data, predecessor, salt; no delay). Confirm.

**Read back:** InvestToken → **verifier**(V3 address) = `true`.

## Part 5 — Pause the old verifier (instant)

Deployed Contracts → **OpenVerifierV2** (At Address `0x0d07CB79b17229d6301E96dBfEDf09e76c9d68C7`)
→ **setPaused** → `true` → transact, from Account 1 (the guardian). No timelock needed.

**Read back:** OpenVerifierV2 → **paused** = `true`.

V2 stays a verifier on the token but can't verify anyone while paused. Removing it fully
(`setVerifier(V2, false)`) can wait for a later timelock round; it isn't needed.

## Part 6 — Site (after Part 4 executes)

Send Claude the V3 address. The site update points the Invest page at V3, drops the 0.0083 ETH
text everywhere (Register, Invest, next-step card, Rules, error messages) and says instead that
a wallet needs a little ETH on Arbitrum One for gas. Merge it right after the execute, not
before, so the site never promises open gates that aren't live yet.

## If something goes wrong

- **Farming takes off:** OpenVerifierV3 → **setPaused** → `true` (instant, from Account 1).
  That closes new verifications immediately; existing members are unaffected.
- **Going back to the minimum:** unpause V2 (`setPaused(false)`) and pause V3. Both instant.

**Do NOT touch:** InvestToken **setRoundAuctionForTradability**, **setAuctionHouse**, and never
**renounceOwnership**.
