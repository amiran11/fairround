// src/web3.js
//
// The REAL blockchain layer, entirely separate from the simulated game
// in App.jsx. Every chain-specific value flows from the config below.
//
// v8 is a complete fresh deployment (REDEPLOY_V8.md), done on Arbitrum
// One on 8 October 2026: new InvestToken, OpenVerifier, RoundAuction,
// Governance and CompanyTreasury, owned by the site administrator (now via the timelock). ShareAuction
// is retired.
export const NETWORKS = {
  arbitrum: {
    chainIdHex: "0xa4b1", // 42161
    chainName: "Arbitrum One",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: ["https://arb1.arbitrum.io/rpc"],
    // Read-only endpoints, tried in turn when one is busy or rate-limited.
    readRpcUrls: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com", "https://arbitrum.drpc.org"],
    blockExplorerUrls: ["https://arbiscan.io"],
    label: "Arbitrum One",
    isTestnet: false,
    // FairRound, a fresh deployment on Arbitrum One on 23 October 2026
    // (DEPLOY_FAIRROUND.md). deploymentBlock = InvestToken's deploy block,
    // the first contract deployed, so no event can be earlier. The
    // earlier Sakartvelo Exchange contracts stay on-chain but the site no
    // longer uses them.
    deploymentBlock: 517570759, // InvestToken (UNRIG) deploy, 23 Oct 2026
    addresses: {
      InvestToken: "0xbc780aeB45FdDA0258aB163a99fE92f97209E2c0",
      RoundAuctionV9: "0xb08631827d87C69Ff44d692EEFF32E1b22E4c503",
      GovernanceV9: "0x2fd99a2328866E458Cbc38266c9ff49319A7613b",
      CompanyTreasuryV9: "0xD2107dEE7EA2E8038F7778f63Cf6Eee659dB1F29",
      CompanyDividendsV9: "0x91B05614ae7c6cA516820317aDf3D03cCa056C73",
      OpenVerifierV2: "0x0d07CB79b17229d6301E96dBfEDf09e76c9d68C7",
      // Open gates, Dec 2026 (DEPLOY_OPEN_GATES.md): V2 without the minimum balance.
      OpenVerifierV3: "0xBd47FBF9A9bf3C2311872319eD5313ee9C785698",
      FairRoundTimelock: "0x15FC689FD5ba86D3FC052E6E1E7b48623c17732A",
      // vUNRIG, 31 Oct 2026 (DEPLOY_VUNRIG.md): created only by burning UNRIG
      // that a holder vote released from a treasury.
      VotedUnrig: "0xe945B87f8B506B05Eb50c5d19ffe954398E49684",
    },
  },
};

// Local test chain (anvil), used only when the site is built with
// VITE_NETWORK=local. Lets the full site be tested against freshly
// deployed contracts before anything touches Arbitrum.
const env = (typeof import.meta !== "undefined" && import.meta.env) || {};
if (env.VITE_NETWORK === "local") {
  NETWORKS.local = {
    chainIdHex: "0x7a69", // 31337
    chainName: "Local test chain",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: ["http://127.0.0.1:8545"],
    blockExplorerUrls: [],
    label: "Local test chain",
    isTestnet: true,
    deploymentBlock: 0,
    addresses: JSON.parse(env.VITE_LOCAL_ADDRESSES || "{}"),
  };
}

export const ACTIVE_NETWORK = NETWORKS.local || NETWORKS.arbitrum;

export const CONTRACT_ADDRESSES = ACTIVE_NETWORK.addresses;

export const SEPOLIA_CHAIN_ID = ACTIVE_NETWORK.chainIdHex; // kept for compatibility; now network-aware

// Rough but reliable-enough mobile detection — good enough to decide
// which error message and recovery path to show, not used for anything
// security-sensitive.
export function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

// Opens the current page inside MetaMask's own in-app browser, which DOES
// inject window.ethereum, unlike regular mobile Safari/Chrome. This is the
// real fix for mobile — installing the MetaMask phone app alone does NOT
// help unless the site is actually opened through this link.
// Current official deep link format per MetaMask's own docs (verified
// July 2026) — note this occasionally misbehaves on some phone/OS
// combinations per MetaMask's own bug tracker, so it's the best available
// path today, not a guaranteed one.
export function getMetaMaskDeepLink() {
  const host = window.location.host + window.location.pathname;
  return `https://link.metamask.io/dapp/${host}`;
}

import InvestTokenABI from "./contracts/InvestToken.json";
import RoundAuctionABI from "./contracts/RoundAuction.json";
import OpenVerifierABI from "./contracts/OpenVerifier.json";
import RoundAuctionV9ABI from "./contracts/RoundAuctionV9.json";
import GovernanceV9ABI from "./contracts/GovernanceV9.json";
import CompanyTreasuryV9ABI from "./contracts/CompanyTreasuryV9.json";
import CompanyDividendsV9ABI from "./contracts/CompanyDividendsV9.json";
import OpenVerifierV2ABI from "./contracts/OpenVerifierV2.json";
import OpenVerifierV3ABI from "./contracts/OpenVerifierV3.json";
import { track } from "./analytics.js";

export const ABIS = {
  InvestToken: InvestTokenABI,
  RoundAuction: RoundAuctionABI,
  OpenVerifier: OpenVerifierABI,
  RoundAuctionV9: RoundAuctionV9ABI,
  GovernanceV9: GovernanceV9ABI,
  CompanyTreasuryV9: CompanyTreasuryV9ABI,
  CompanyDividendsV9: CompanyDividendsV9ABI,
  OpenVerifierV2: OpenVerifierV2ABI,
  OpenVerifierV3: OpenVerifierV3ABI,
};

// True once the v9 contracts are deployed and their addresses filled in.
export const V9_LIVE = !!CONTRACT_ADDRESSES.RoundAuctionV9;

// Just the ERC-20 functions the treasury screens need, for any token a
// company holds (not only UNRIG).
const ERC20_ABI = [
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function approve(address,uint256) returns (bool)",
];

// Lazily imports ethers only when actually needed — keeps it out of the
// main bundle for visitors who never connect a real wallet at all.
export async function getEthers() {
  return await import("ethers");
}

// Returns { provider, signer, address } or throws a clear error.
// Requests MetaMask connection and switches/adds Sepolia if needed.
export async function connectWallet() {
  if (!window.ethereum) {
    if (isMobileDevice()) {
      const err = new Error(
        "No wallet browser detected. On mobile, MetaMask only works if this page is opened INSIDE the MetaMask app's own browser — having the MetaMask app installed isn't enough on its own."
      );
      err.isMobileNoWallet = true;
      throw err;
    }
    throw new Error(
      "No wallet extension found. Install MetaMask as a browser extension at metamask.io, then refresh this page."
    );
  }

  const { BrowserProvider } = await getEthers();

  // Ask for account access
  await window.ethereum.request({ method: "eth_requestAccounts" });

  // Make sure we're on the active network — offer to switch, or add it
  // if it's never been added to this wallet before. All params flow from
  // ACTIVE_NETWORK, nothing chain-specific hardcoded here anymore.
  const currentChainId = await window.ethereum.request({ method: "eth_chainId" });
  if (currentChainId !== ACTIVE_NETWORK.chainIdHex) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ACTIVE_NETWORK.chainIdHex }],
      });
    } catch (switchError) {
      // 4902 = chain not added to this wallet yet
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: ACTIVE_NETWORK.chainIdHex,
              chainName: ACTIVE_NETWORK.chainName,
              nativeCurrency: ACTIVE_NETWORK.nativeCurrency,
              rpcUrls: ACTIVE_NETWORK.rpcUrls,
              blockExplorerUrls: ACTIVE_NETWORK.blockExplorerUrls,
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  }

  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();

  return { provider, signer, address };
}

// A JSON-RPC reply that means "busy, try again" rather than a real answer
// (a revert or a normal error is passed through untouched).
function isBusyReply(r) {
  const e = r && r.error;
  if (!e) return false;
  const msg = e.message || "";
  if (/range|blocks|exceed|more than|too large|query returned/i.test(msg)) return false; // a real answer: span too wide
  return [429, -32005, -32029, -32090].includes(e.code) || /rate|too many requests|capacity|busy|timeout|limit/i.test(msg);
}

// A read-only connection for visitors without a wallet: everything on the
// site can be browsed from the chain before anyone connects.
let readProvider = null;
export async function getReadProvider() {
  if (readProvider) return readProvider;
  const { JsonRpcProvider, Network } = await getEthers();
  const network = Network.from(Number(BigInt(ACTIVE_NETWORK.chainIdHex)));
  const urls = ACTIVE_NETWORK.readRpcUrls || ACTIVE_NETWORK.rpcUrls;
  // Public RPCs refuse bursts now and then (HTTP 429, "rate limit"). A busy
  // moment used to fail the whole page with a red "couldn't reach the
  // network". Now a refused request waits a moment and tries the next
  // endpoint, so visitors only see an error if every endpoint stays down.
  class ResilientProvider extends JsonRpcProvider {
    constructor() { super(urls[0], network, { staticNetwork: network, batchMaxCount: 10 }); this._at = 0; }
    _getConnection() { const req = super._getConnection(); req.url = urls[this._at]; return req; }
    async _send(payload) {
      let last;
      for (let attempt = 0; attempt < 6; attempt++) {
        try {
          const resp = await super._send(payload);
          if (resp.some(isBusyReply)) throw new Error("rpc busy");
          return resp;
        } catch (err) {
          last = err;
          this._at = (this._at + 1) % urls.length;
          await new Promise((r) => setTimeout(r, Math.min(300 * 2 ** attempt, 4000) + Math.random() * 300));
        }
      }
      throw last;
    }
  }
  readProvider = new ResilientProvider();
  return readProvider;
}

// Citizen numbers and whether UNRIG can move freely between wallets.
export async function getPublicStats(provider) {
  const it = await getContract("InvestToken", provider);
  const [citizenCount, maxCitizens] = await Promise.all([it.citizenCount(), it.maxCitizens()]);
  // UNRIG is closed-loop on this deployment: never freely tradable.
  const tradable = false;
  const verifyOpen = await it.verifier(CONTRACT_ADDRESSES.OpenVerifierV3).catch(() => true);
  return { citizenCount, maxCitizens, tradable, verifyOpen };
}

// Returns an ethers Contract instance connected to a signer (for writes)
// or a provider (for reads only).
export async function getContract(name, signerOrProvider) {
  const address = CONTRACT_ADDRESSES[name];
  if (!address) {
    // Deliberate loud failure: the Arbitrum config ships with empty
    // addresses until the real deployment happens. Throwing here beats
    // ethers quietly constructing a Contract against a bad target.
    throw new Error(`${name} has no address configured for ${ACTIVE_NETWORK.label} yet.`);
  }
  const { Contract } = await getEthers();
  return new Contract(address, ABIS[name], signerOrProvider);
}

// ---- Sending transactions with a gas safety margin ----
//
// Wallets estimate gas against the latest block. On Arbitrum, blocks are
// a quarter-second apart, so the transaction often lands in a LATER second
// than the estimate. v8 keeps a per-second history of share balances: a
// transaction in a new second writes a new history entry, which costs
// more gas than updating one from the same second. Without a margin those
// transactions run out of gas (seen in testing). 25% + 100,000 covers it,
// capped at Arbitrum's 32,000,000 per-transaction limit. Unused gas is
// refunded, so the margin costs nothing extra in practice.
const GAS_CAP = 32_000_000n;

export async function sendTx(contract, method, ...args) {
  const estimate = await contract[method].estimateGas(...args);
  let gasLimit = (estimate * 125n) / 100n + 100_000n;
  if (gasLimit > GAS_CAP) gasLimit = GAS_CAP;
  const tx = await contract[method](...args, { gasLimit });
  return tx.wait();
}

// ---- Errors people can act on ----
//
// Contracts revert with short codes ("RA: ...", "GOV: ...", "CT: ...").
// These are the ones a person can actually hit from the site, rewritten
// to say what happened and what to do. Anything else falls back to the
// contract's own message.
const ERROR_TEXT = [
  ["RA: cooldown, round not open yet", "The next round hasn't opened yet. Bidding opens an hour after each settlement."],
  ["RA: book full, bid must beat the lowest", "The book is full. To get in, your bid needs a higher price per unit than the lowest bid."],
  ["RA: max price below 1 UNRIG", "The price limit must be at least 1 UNRIG a unit."],
  ["RA: withdraw only during cooldown", "A bid can only be withdrawn in the hour between rounds."],
  ["RA: no active bid", "This wallet has no active bid on this project."],
  ["RA: share still locked", "This unit can't be moved or sold yet: a unit is locked for 7 days after it is issued."],
  ["RA: comp shares locked", "Compensation units are locked for 60 days."],
  ["RA: seller no longer owns share", "The seller no longer has this unit, so the offer has ended."],
  ["RA: own listing", "That's your own offer."],
  ["RA: sold out", "This project is sold out."],
  ["GOV: under 50% issued at snapshot", "The election can open one day after half of the units are sold: votes count units as they were a day earlier."],
  ["GOV: election in progress", "An election is already under way."],
  ["GOV: governor in office", "The project has a project lead whose term isn't over."],
  ["GOV: candidacy not open", "Candidates can't declare or be backed at this stage."],
  ["GOV: already nominated someone", "You've already backed a candidate, so you can't stand in this election."],
  ["GOV: already nominated", "You've already backed a candidate in this election."],
  ["GOV: already declared", "You've already declared in this election."],
  ["GOV: candidacy period not over", "Voting can open only after the 5-day candidacy stage."],
  ["GOV: not on the ballot", "That candidate isn't on the ballot."],
  ["GOV: others nominated you; you can't withdraw", "Others have backed you, so you can't withdraw."],
  ["GOV: need 1% to open a recall", "Opening a recall needs at least 1% of the units, held since yesterday."],
  ["GOV: recall cooldown", "A recall reached its turnout less than 7 days ago; a new one can open after that."],
  ["GOV: recall in progress", "A recall vote is already open."],
  ["GOV: recall vote still open", "The recall vote is still open."],
  ["GOV: not the proposed key", "This wallet isn't the operating key the project lead named."],
  ["GOV: voting closed", "Voting has closed."],
  ["CT: would outlast the term", "It's too late in the term: a proposal needs 3 days of voting, 5 days of waiting and room for a recall before the term ends."],
  ["CT: over 5% of the bucket this term", "That would take more than 5% of this balance out in one term."],
  ["CT: execution delay", "Approved proposals wait 5 days after the vote before they can be carried out."],
  ["CT: recall pending", "A recall vote is pending; this waits until it is resolved."],
  ["CT: recipient not allowed", "That recipient isn't allowed: it can't be the project lead, the operating key or the project itself."],
  ["CT: proposer can't vote", "The project lead and operating key can't vote on their own proposal."],
  ["CT: recipient can't vote", "The recipient of a payment can't vote on it."],
  ["CT: below reserve", "That bid is below the minimum price for this sale."],
  ["CT: reserve too small", "The minimum price is too small."],
  ["CT: token not approved", "That token isn't accepted by the treasury."],
  ["CT: voting closed", "Voting on this proposal has closed."],
  ["DV: that term's governor can't vote", "That term's project lead can't vote on its dividend."],
  ["DV: no shares at record date", "You held no units when this term ended, so you can't vote on its dividend."],
  ["OV3: limit for this hour reached", "The 50 verifications for this hour are used up. Try again at the start of the next hour."],
  ["OV3: ordinary wallets only", "Only an ordinary wallet can verify, not a contract."],
  ["OV3: paused", "Self-verification is switched off at the moment."],
  ["OV3: already verified", "This wallet is already verified."],
  ["OV3: already claimed", "This wallet has already claimed its UNRIG."],
  ["OV2: limit for this hour reached", "The 50 verifications for this hour are used up. Try again at the start of the next hour."],
  ["OV2: ordinary wallets only", "Only an ordinary wallet can verify, not a contract."],
  ["OV2: insufficient ETH balance", "This wallet needs at least 0.0083 ETH on Arbitrum One to verify. Nothing is taken."],
  ["OV2: paused", "Self-verification is switched off at the moment."],
  ["OV2: already verified", "This wallet is already verified."],
  ["already have active bid", "You already have an active bid on this project. It carries into every round until it wins or the project sells out."],
  ["active bid cap reached", "This project already has 100 active bids, the maximum. Try again after the next settlement."],
  ["bid below 1 UNRIG", "The minimum bid is 1 UNRIG."],
  ["RA: round closed", "This round has closed. Settle it to open the next round, then bid."],
  ["RA: round still open", "This round is still open. It can be settled once the countdown ends."],
  ["stake below 0.1%", "To stand as a candidate you need at least 0.1% of the units issued so far."],
  ["candidates full", "This election already has 20 candidates, the maximum."],
  ["candidacy closed", "Candidacy is closed because voting has already opened."],
  ["GOV: no shares at snapshot", "You held no units when this voting round opened, so you can't vote in it. You can vote in later rounds."],
  ["GOV: already voted", "You've already voted in this round."],
  ["CT: no shares at snapshot", "You held no units when this payment was proposed, so you can't vote on it."],
  ["CT: no shares at record date", "You held no units when this term ended, so you can't vote on its dividend."],
  ["over 5% free allowance", "That's more than the 5% you can withdraw freely this term. For larger amounts, use a treasury auction or a vendor payment."],
  ["hash mismatch", "The amount or reveal code doesn't match what was committed."],
  ["not reveal window", "Reveals are only accepted after bidding closes and before the reveal deadline."],
  ["commit window closed", "Bidding on this auction has closed."],
  ["not operating key", "This must be signed by the project's registered operating key. Switch MetaMask to that account."],
  ["term expired", "The project lead's term has ended, so project lead actions are no longer allowed."],
  ["nothing to claim", "There's nothing for this wallet to claim."],
  ["already claimed", "Already claimed."],
  ["insufficient balance", "The project doesn't hold that much of this token (or some of it is reserved by an auction or payment)."],
  ["no reinvest income", "The project doesn't have that much reinvestable income."],
  ["payment token not approved", "That payment token isn't accepted on the UNRIG market."],
  ["closed loop", "UNRIG can't be sent there yet: it can only go into the auction or treasury until trading unlocks."],
];

export function friendlyError(err) {
  if (err?.code === "ACTION_REJECTED" || err?.info?.error?.code === 4001) {
    return "You cancelled the transaction in MetaMask.";
  }
  const raw = err?.reason || err?.revert?.args?.[0] || err?.shortMessage || err?.message || "Transaction failed.";
  for (const [needle, text] of ERROR_TEXT) {
    if (raw.includes(needle)) return text;
  }
  return raw;
}

// Checks whether a wallet can call OpenVerifier.verifySelf() right now —
// specifically, whether it holds enough ETH to clear MIN_BALANCE. Read
// live rather than hardcoded, since MIN_BALANCE could change if
// OpenVerifier is ever redeployed with a different threshold.
export async function getVerifySelfEligibility(address, provider) {
  const openVerifier = await getContract("OpenVerifierV3", provider);
  const [minBalance, currentBalance] = await Promise.all([
    openVerifier.MIN_BALANCE(),
    provider.getBalance(address),
  ]);
  return {
    minBalance,
    currentBalance,
    // With no minimum (V3), the wallet still needs some ETH to pay gas.
    eligible: minBalance === 0n ? currentBalance > 0n : currentBalance >= minBalance,
  };
}

// The real self-verification transaction. Anyone can call this for
// themselves (see OpenVerifier.sol) as long as their wallet clears
// MIN_BALANCE — no owner/verifier approval needed. Returns the receipt
// once mined; callers should re-check getClaimEligibility() afterward
// since verifiedCitizen only flips true once this is actually mined.
export async function verifySelfReal(signer) {
  const openVerifier = await getContract("OpenVerifierV3", signer);
  const tx = await openVerifier.verifySelf();
  const receipt = await tx.wait();
  track("verify_wallet");
  return receipt;
}

// Real read-only checks against InvestToken — used to show accurate
// state before someone attempts a real transaction, so the UI can
// explain *why* claim() would fail instead of just letting it revert.
export async function getClaimEligibility(address, provider) {
  const investToken = await getContract("InvestToken", provider);
  const [isVerified, alreadyClaimed, citizenCount, maxCitizens] = await Promise.all([
    investToken.verifiedCitizen(address),
    investToken.claimed(address),
    investToken.citizenCount(),
    investToken.maxCitizens(),
  ]);
  return {
    isVerified,
    alreadyClaimed,
    citizenCount,
    maxCitizens,
    canClaim: isVerified && !alreadyClaimed && citizenCount < maxCitizens,
  };
}

// The real claim — an actual transaction, not a simulated state update.
// Returns the transaction receipt once mined.
export async function claimReal(signer) {
  const investToken = await getContract("InvestToken", signer);
  const tx = await investToken.claim();
  const receipt = await tx.wait();
  track("claim_unrig");
  return receipt;
}

// The redeployed contracts went live within roughly the last 85,000
// blocks — using this as fromBlock instead of 0 avoids exceeding the
// ~10,000-block range cap many RPC providers enforce on eth_getLogs.
// Confirmed live: querying from genesis threw "range 11461200 exceeds
// limit of 10000" on every single event-log read tonight, for every
// company — silently breaking "Loading bid history..." forever, and
// making a genuinely successful bid look like a failure in the UI,
// since the post-bid refresh call was throwing right after.
const DEPLOYMENT_BLOCK = ACTIVE_NETWORK.deploymentBlock;

// ---- Event-log reading, cached ----
//
// Bids and candidates are found by scanning the event log. Scanning from
// the deploy block on every page load meant ~80 RPC requests per company
// card on day one, growing every day. Instead, each event type is scanned
// ONCE for the whole contract (all companies together), the result is
// saved in this browser, and later visits only scan the new blocks since
// the last visit. Per-company lookups then filter that shared list locally.
//
// The newest SETTLE_MARGIN blocks are never saved, only read fresh each
// time, so a short chain reorganisation can't leave a stale log behind.

const LOG_CHUNK = 9000; // safely under the common 10,000-block RPC cap
const LOG_CHUNK_MAX = 200000; // tried first on the read-only connection
const LOG_PARALLEL = 4;
const SETTLE_MARGIN = 1000; // ~4 minutes of Arbitrum blocks
const LOG_CACHE_VERSION = 2; // 2: logs keep their transaction hash

// How many blocks one eth_getLogs may span, learned per connection. A
// wallet's RPC often caps it at 10,000; the public read endpoints usually
// allow far more, which turns hundreds of requests into a handful. A
// "range too large" reply halves the span for that connection and retries.
const logSpan = new WeakMap();
function spanFor(provider) {
  if (!logSpan.has(provider)) logSpan.set(provider, provider === readProvider ? LOG_CHUNK_MAX : LOG_CHUNK);
  return logSpan.get(provider);
}
function isRangeError(err) {
  const raw = `${err?.shortMessage || ""} ${err?.message || ""} ${err?.error?.message || ""} ${err?.info?.error?.message || ""}`;
  return /range|too many blocks|block.*limit|exceed|more than|too large|10,?000|query returned/i.test(raw);
}

const settledLogs = new Map(); // cacheKey -> { settledBlock, logs }
const inflightSync = new Map(); // cacheKey -> Promise, so ten cards share one scan

function logCacheKey(address, topic0) {
  return `sx-logs:v${LOG_CACHE_VERSION}:${ACTIVE_NETWORK.chainIdHex}:${address.toLowerCase()}:${topic0}:${DEPLOYMENT_BLOCK}`;
}

function readStoredLogs(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.settledBlock !== "number" || !Array.isArray(parsed.logs)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredLogs(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private browsing): the in-memory copy still
    // works for this visit; the next visit just rescans.
  }
}

// Reads one span; if the RPC says the span is too wide, splits it in two
// (and remembers the smaller span for this connection).
async function getLogsSpan(provider, address, topic0, start, end) {
  try {
    return await provider.getLogs({ address, topics: [topic0], fromBlock: start, toBlock: end });
  } catch (err) {
    const width = end - start + 1;
    if (!isRangeError(err) || width <= 1000) throw err;
    const half = Math.ceil(width / 2);
    if (spanFor(provider) > half) logSpan.set(provider, Math.max(LOG_CHUNK, half));
    const a = await getLogsSpan(provider, address, topic0, start, start + half - 1);
    const b = await getLogsSpan(provider, address, topic0, start + half, end);
    return a.concat(b);
  }
}

async function getLogsRange(provider, address, topic0, fromBlock, toBlock) {
  const results = [];
  // Read up to LOG_PARALLEL spans at a time: much faster on a first visit,
  // while staying gentle enough for public RPC rate limits. The span is
  // re-read each time, so one "too wide" reply shrinks the rest.
  let cursor = fromBlock;
  const worker = async () => {
    while (cursor <= toBlock) {
      const start = cursor;
      const end = Math.min(start + spanFor(provider) - 1, toBlock);
      cursor = end + 1;
      results.push(...(await getLogsSpan(provider, address, topic0, start, end)));
    }
  };
  await Promise.all(Array.from({ length: LOG_PARALLEL }, worker));
  return results
    .map((l) => ({ topics: [...l.topics], data: l.data, blockNumber: l.blockNumber, index: l.index, tx: l.transactionHash }))
    .sort((a, b) => a.blockNumber - b.blockNumber || a.index - b.index);
}

// Returns every log of one event type on one contract, from the deploy
// block to the latest block.
// v9 contracts can't have events before RoundAuctionV9 existed, so their
// history scan starts there instead of at the v8 start (2M fewer blocks).
const V9_NAMES = ["RoundAuctionV9", "GovernanceV9", "CompanyTreasuryV9", "CompanyDividendsV9", "OpenVerifierV2", "OpenVerifierV3"];
function startBlockFor(address) {
  const a = address.toLowerCase();
  const v9 = V9_NAMES.some((n) => (CONTRACT_ADDRESSES[n] || "").toLowerCase() === a);
  return v9 && ACTIVE_NETWORK.v9DeploymentBlock ? ACTIVE_NETWORK.v9DeploymentBlock : DEPLOYMENT_BLOCK;
}

// History scans always go through the site's own read-only endpoints, even
// when a wallet is connected. A wallet's connection (MetaMask's) caps each
// eth_getLogs at ~10,000 blocks, so a scan from the deploy block meant over
// a thousand requests per event type; the wallet throttled them and pages
// like On-chain activity showed "Couldn't reach the network" to anyone with
// a wallet connected. Reads don't need the wallet; only transactions do.
async function syncEventLogs(_walletOrReadProvider, address, topic0) {
  const provider = await getReadProvider();
  const key = logCacheKey(address, topic0);
  const START = startBlockFor(address);
  if (inflightSync.has(key)) return inflightSync.get(key);

  const job = (async () => {
    const latest = await provider.getBlockNumber();
    const settleTarget = latest - SETTLE_MARGIN;

    let cached = settledLogs.get(key) || readStoredLogs(key) || { settledBlock: START - 1, logs: [] };

    if (settleTarget > cached.settledBlock) {
      const fresh = await getLogsRange(provider, address, topic0, cached.settledBlock + 1, settleTarget);
      cached = { settledBlock: settleTarget, logs: cached.logs.concat(fresh) };
      writeStoredLogs(key, cached);
    }
    settledLogs.set(key, cached);

    const tailFrom = Math.max(cached.settledBlock + 1, START);
    const tail = tailFrom <= latest ? await getLogsRange(provider, address, topic0, tailFrom, latest) : [];
    return cached.logs.concat(tail);
  })();

  inflightSync.set(key, job);
  try {
    return await job;
  } finally {
    inflightSync.delete(key);
  }
}

function topicMatches(wanted, actual) {
  if (wanted === null || wanted === undefined) return true;
  const options = Array.isArray(wanted) ? wanted : [wanted];
  return options.some((w) => w === null || (actual && w.toLowerCase() === actual.toLowerCase()));
}

// Drop-in replacement for the old chunked queryFilter: same filter in,
// same { args } events out, but served from the shared cached scan.
export async function queryFilterChunked(contract, filter) {
  const provider = contract.runner.provider;
  const address = await contract.getAddress();
  const topics = await filter.getTopicFilter();
  const all = await syncEventLogs(provider, address, topics[0]);
  return all
    .filter((l) => topics.slice(1).every((t, i) => topicMatches(t, l.topics[i + 1])))
    .sort((a, b) => a.blockNumber - b.blockNumber || a.index - b.index)
    .map((l) => {
      const parsed = contract.interface.parseLog({ topics: l.topics, data: l.data });
      return { args: parsed.args, blockNumber: l.blockNumber, tx: l.tx };
    });
}

// Block number -> unix time, for dating events. Saved in this browser so
// each block is fetched once.
const BLOCK_TIME_KEY = `sx-blocktimes:v1:${ACTIVE_NETWORK.chainIdHex}`;
export async function getBlockTimes(_walletOrReadProvider, blockNumbers) {
  const provider = await getReadProvider(); // same reason as syncEventLogs
  let saved = {};
  try { saved = JSON.parse(window.localStorage.getItem(BLOCK_TIME_KEY) || "{}"); } catch { saved = {}; }
  const missing = [...new Set(blockNumbers)].filter((b) => saved[b] === undefined);
  for (let i = 0; i < missing.length; i += 20) {
    const part = missing.slice(i, i + 20);
    const blocks = await Promise.all(part.map((b) => provider.getBlock(b)));
    blocks.forEach((blk, k) => { if (blk) saved[part[k]] = Number(blk.timestamp); });
  }
  try { window.localStorage.setItem(BLOCK_TIME_KEY, JSON.stringify(saved)); } catch { /* storage blocked: fine */ }
  return saved;
}

// ETH balance of any address: used to warn a governor when their
// operating-key account doesn't have enough ETH to pay for gas.
export async function getEthBalance(address, provider) {
  return provider.getBalance(address);
}

// Checks an address someone pasted. Returns the checksummed form, or null
// if it isn't a valid address.
export async function normalizeAddress(input) {
  const { getAddress } = await getEthers();
  try {
    return getAddress(input.trim());
  } catch {
    return null;
  }
}

// ---- Tokens and approvals ----

const tokenInfoCache = new Map();

export async function getTokenInfo(tokenAddress, provider) {
  const key = tokenAddress.toLowerCase();
  if (tokenInfoCache.has(key)) return tokenInfoCache.get(key);
  const { Contract } = await getEthers();
  const t = new Contract(tokenAddress, ERC20_ABI, provider);
  const [symbol, decimals] = await Promise.all([
    t.symbol().catch(() => tokenAddress.slice(0, 6) + "…"),
    t.decimals().catch(() => 18n),
  ]);
  const info = { address: tokenAddress, symbol, decimals: Number(decimals) };
  tokenInfoCache.set(key, info);
  return info;
}

export async function parseAmount(text, decimals = 18) {
  const { parseUnits } = await getEthers();
  const v = parseUnits(String(text).trim(), decimals); // throws on bad input
  if (v <= 0n) throw new Error("Amount must be more than zero.");
  return v;
}

// Makes sure `spender` may move at least `needed` of a token from the
// signer. UNRIG gets a one-time unlimited approval, the same pattern as
// bidding (UNRIG is closed-loop until tradability unlocks). Any other
// token is approved for exactly what this transaction needs.
export async function ensureAllowance(signer, tokenAddress, spender, needed) {
  const { Contract, MaxUint256 } = await getEthers();
  const owner = await signer.getAddress();
  const t = new Contract(tokenAddress, ERC20_ABI, signer);
  const current = await t.allowance(owner, spender);
  if (current >= needed) return;
  const isInvest = tokenAddress.toLowerCase() === CONTRACT_ADDRESSES.InvestToken.toLowerCase();
  const tx = await t.approve(spender, isInvest ? MaxUint256 : needed);
  await tx.wait();
}

// ---- UNRIG balance ----

export async function getInvestBalance(address, provider) {
  return (await getContract("InvestToken", provider)).balanceOf(address);
}
