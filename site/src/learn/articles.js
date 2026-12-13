// Guide pages written for people searching for how fair token sales work.
// Plain data, no JSX: the React page (src/pages/Guide.jsx) shows them in the
// app, and scripts/prerender.mjs writes the same text into static HTML at
// build time, so search engines get real text without running the app.
// Every fact here must match the Rules page and the contracts.

export const DEMO_NOTE =
  "FairRound is live as a demo on Arbitrum One. The process is real, and every bid, vote and payment is a transaction anyone can check, but bids use UNRIG, a free test credit with no value, and the listed projects are fictional.";

export const ARTICLES = [
  {
    slug: "anti-whale-token-sale",
    title: "Anti-whale token sales: how to stop one buyer taking the sale",
    description:
      "How a per-round cap, one clearing price and pro-rata fills keep a token sale from going to a few large wallets, and where those limits stop working.",
    h1: "Anti-whale token sales",
    lede:
      "In most token sales, the buyer with the most money gets the most tokens, often in the first minutes. Here is how a sale can be built so that a large buyer can't take it quickly or quietly, and what such rules can't do.",
    sections: [
      {
        h: "Why whales take token sales",
        p: [
          "A first-come, first-served sale rewards whoever arrives first with the biggest order. An oversubscribed sale that fills the largest bids first does the same thing more slowly. Either way, a few wallets end up holding most of the supply, small buyers get little or nothing, and the price after listing depends on when those few decide to sell.",
          "Common fixes are a fixed allocation per wallet, a whitelist or a lottery. Each helps, but each also has a cost: a fixed allocation can be split across many wallets, a whitelist hands the choice to the team, and a lottery is luck rather than price.",
        ],
      },
      {
        h: "What a per-round cap does",
        p: [
          "FairRound sells a project's units in rounds rather than all at once. A round sells at most 150 units, and a project's next round opens an hour after the last one settles. That means nobody can buy the whole supply in one go. A buyer who wants a majority has to win round after round, in public, while everyone else watches and can bid against them.",
          "Each wallet has one bid per project, and every bid is visible on the site and on the chain. A large buyer can still win, but they can't do it quickly or quietly.",
        ],
      },
      {
        h: "One price for everyone in a round",
        p: [
          "When a round ends, everyone who gets units pays the same price per unit. If every bid fits, the price is the lowest bid's price. If more units are wanted than offered, the price is the highest one at which the bids still want every unit on offer, and the units are shared out in proportion to what each bid asked for.",
          "This matters for small buyers. A large order doesn't push them out of the round at a fixed price; it raises the clearing price for everyone, including the large buyer. And when a round is oversubscribed at that price, a small bid gets its share instead of nothing.",
        ],
      },
      {
        h: "Where the money goes",
        p: [
          "A whale buying a majority usually plans to sell later or to control the project. In FairRound, 99% of what buyers pay goes into the project's treasury, and nothing leaves that treasury without a holder vote. Whatever a large buyer pays becomes the project's capital, which they can't take back out alone. Units also can't be moved for 7 days after they are issued.",
        ],
      },
      {
        h: "What this doesn't solve",
        p: [
          "A protocol can't tell whether two wallets belong to the same person. FairRound slows down wallet farming: only ordinary wallets can verify, and at most 50 new wallets an hour. It doesn't stop it. Whoever genuinely holds a majority of a project's units, in however many wallets, controls that project. The design limits how fast and how quietly that can happen, and how fast money can leave, not who can win a fair vote. Real-money launches will need proof of personhood.",
        ],
      },
      {
        h: "Common questions",
        faq: [
          { q: "What is an anti-whale token sale?", a: "A sale with rules that stop one large buyer from taking most of the supply. Common rules are per-wallet limits, caps on how much sells at once, and sharing out oversubscribed sales in proportion instead of filling the biggest orders first." },
          { q: "Is a per-wallet cap enough?", a: "On its own, no. One person can spread an order across many wallets. A cap works better together with slow, public rounds and one price for everyone, so splitting an order gains little and is visible." },
          { q: "Can small buyers still get nothing?", a: "Yes, if their price limit is below the round's clearing price. A bid without a limit, or with a limit at or above the clearing price, gets units, and in an oversubscribed round it gets its share in proportion." },
        ],
      },
    ],
  },
  {
    slug: "stop-token-sniping",
    title: "How to stop sniper bots at a token launch",
    description:
      "Sniper bots win token launches by buying in the first blocks. A sale that clears each round at one price removes the reward for speed. How it works and what it doesn't fix.",
    h1: "How to stop sniper bots at a token launch",
    lede:
      "Sniper bots don't beat other buyers on price. They beat them on speed. The most reliable way to stop them is to make speed worthless: let everyone bid over a window and charge everyone the same price at the end.",
    sections: [
      {
        h: "How sniping works",
        p: [
          "When a token goes live in a trading pool, the first buyers get the lowest price. Bots watch for the pool to open and buy in the same block, often paying for priority so their transaction lands first. A few seconds later they sell into the people who arrived by hand. The launch looks busy, but most of the early profit goes to the bots.",
          "Many fixes target the bots directly: trading delays, tax on early sells, blocklists or limits per transaction. They raise the bots' cost, but the underlying prize, being first at a low price, is still there.",
        ],
      },
      {
        h: "Remove the prize instead",
        p: [
          "In a uniform-price round, bids are collected over a fixed window and the round settles once, at one clearing price. A bid placed in the first second and a bid placed near the end pay the same price for each unit. There is no block to win and no cheaper position to grab, so a sniper bot has nothing to do.",
          "FairRound sells every project this way. Rounds have a fixed length, sell at most 150 units, and pause for an hour after settlement. During that hour nobody can bid and anyone can withdraw a bid.",
        ],
      },
      {
        h: "What changes for buyers",
        p: [
          "A bid is an amount plus, if you want, the most you'll pay for one unit. You can place it whenever you like during the round. If the round's price ends up above your limit, your bid buys nothing that round. A bid pays only for the units it gets, and the rest is refunded or carried forward.",
          "Units also lock for 7 days after they are issued, so there is no instant flip into the next buyer.",
        ],
      },
      {
        h: "What this doesn't fix",
        p: [
          "Bids in FairRound are public, so bidders can see the book and adjust before a round ends. That's strategy, not speed, and the same price still applies to everyone. When a project's book is full (100 bids), a new bid has to offer a higher price per unit than the lowest one, which is then refunded. And the round design covers the sale itself. Once units trade freely, ordinary market behaviour applies.",
        ],
      },
      {
        h: "Common questions",
        faq: [
          { q: "What is token sniping?", a: "Buying a new token in the first block or seconds after it can be traded, usually with a bot, to sell it moments later to slower buyers at a higher price." },
          { q: "Do anti-sniper taxes and delays work?", a: "They make sniping more expensive, but the reward for being first is still there, so bots adapt. A sale where everyone in a round pays one price takes that reward away." },
          { q: "Can a bot still help in a uniform-price round?", a: "Only by bidding a higher price, which it then pays like everyone else. Being faster gets it nothing." },
        ],
      },
    ],
  },
  {
    slug: "uniform-price-vs-dutch-auction",
    title: "Uniform-price auction vs Dutch auction for a token sale",
    description:
      "Two ways to price a token sale: a falling-price Dutch auction, or a uniform-price auction where everyone pays one clearing price. How each works and when each fits.",
    h1: "Uniform-price auction vs Dutch auction",
    lede:
      "Both let the market set a token's price instead of the team. They differ in how the price is found, who carries the timing risk, and what happens to small buyers.",
    sections: [
      {
        h: "The Dutch auction",
        p: [
          "In a classic Dutch auction, the seller starts at a high price and lowers it over time. The first buyer to accept a price buys at that price. The risk for buyers is timing: wait too long and the supply is gone, buy too early and you overpay.",
          "Token sales often use a variant: the price falls on a clock until the bids cover all the tokens on offer, and everyone then pays that final price. That variant is really a uniform-price auction run on a clock.",
        ],
      },
      {
        h: "The uniform-price auction",
        p: [
          "In a uniform-price auction, buyers submit bids over a window, each with an amount and a price limit. At the end, one clearing price is found: the price at which the bids want all the supply on offer. Everyone who buys pays that price, even if they bid higher.",
          "Because a high limit doesn't mean paying more, buyers can bid what a token is worth to them without guessing what others will do. Timing doesn't matter within the window, which also removes the advantage of bots that act first.",
        ],
      },
      {
        h: "Side by side",
        p: [
          "Price discovery: a Dutch auction finds the price by lowering it, while a uniform-price auction finds it from the whole book at once.",
          "Who pays what: in a classic Dutch auction early buyers may pay more than late ones, while in a uniform-price auction everyone in the same round pays the same price.",
          "Timing risk: a Dutch auction rewards watching the clock, while in a uniform-price auction the window length is all that matters.",
          "Small buyers: in either one a single large order can take most of the supply, unless the sale also caps how much sells at once and shares out oversubscribed units in proportion.",
        ],
      },
      {
        h: "How FairRound uses it",
        p: [
          "FairRound runs uniform-price rounds on Arbitrum One. Each round sells at most 150 units. If every bid fits, the lowest bid's price per unit is the price. If more units are wanted than offered, the price is the highest at which the bids still want every unit, and units are shared out in proportion. The next round opens an hour after settlement, so the price can move between rounds as demand changes.",
          "Of what buyers pay, 99% goes into the project's treasury, which holders control, and 1% goes to the host.",
        ],
      },
      {
        h: "When each fits",
        p: [
          "A Dutch auction is simple to explain and ends quickly, which suits a single sale with a known audience. A uniform-price auction, especially in several rounds, suits a sale that wants many holders, a single fair price and no race at the start.",
        ],
      },
      {
        h: "Common questions",
        faq: [
          { q: "Is a uniform-price auction the same as a sealed-bid auction?", a: "Not necessarily. Uniform-price describes how the price is set: everyone pays one clearing price. Sealed-bid describes whether others can see your bid. FairRound's rounds are uniform-price with public bids." },
          { q: "Why bid your true price in a uniform-price auction?", a: "Because you pay the clearing price, not your bid. A high limit only matters if the clearing price reaches it, and then everyone pays the same." },
          { q: "Which one is better for a token launch?", a: "It depends on the goal. For many holders, one fair price and no race at the start, a uniform-price auction in rounds fits better. For a short, simple sale, a Dutch auction is easier to explain." },
        ],
      },
    ],
  },
  {
    slug: "token-sale-treasury",
    title: "Where the money goes after a token sale: a treasury holders control",
    description:
      "Most token sales send the raise to a team wallet. Here is a design where holders vote on every payment, approved spending waits 5 days, and at most 5% leaves per term.",
    h1: "Where the money goes after a token sale",
    lede:
      "A fair price at launch protects buyers for a day. What protects them afterwards is what happens to the money they paid. In most sales it goes to a wallet the team controls. It doesn't have to.",
    sections: [
      {
        h: "The usual setup",
        p: [
          "After a typical token sale, the raise lands in a team or foundation wallet, sometimes a multisig. Buyers rely on promises about how it will be spent. If the team changes course, sells early or simply leaves, holders have no way to stop it.",
        ],
      },
      {
        h: "A treasury that holders control",
        p: [
          "In FairRound, 99% of what buyers pay goes into the project's treasury. The project lead, elected by holders, can only propose. Every payment, every sale of an asset and every investment is a proposal that holders vote on for 3 days. It passes with yes votes from at least 20% of the units that can vote and 51% of the votes cast. The project lead, their operating key and the recipient can't vote on it.",
          "A payment can go to a named address, but never to the project lead or their operating key.",
        ],
      },
      {
        h: "Brakes on spending",
        p: [
          "Two limits slow money down even after a vote passes. No more than 5% of a balance can go out in one 30-day term. And an approved proposal waits 5 days before it can be carried out. That delay gives holders time to remove the project lead if a proposal looks wrong. A recall, or the end of the term, cancels anything not yet carried out.",
          "A holder of at least 1% of the units can open a 3-day recall vote. It passes if a third of the units vote and 51% of the votes say remove.",
        ],
      },
      {
        h: "Capital, income and dividends",
        p: [
          "The treasury keeps two parts: capital, raised by selling units and from gifts, and income, which holders choose to reinvest. After each term, holders vote on 1% of the project's capital: pay it out as a dividend, or move it to income for reinvesting. That term's project lead can't vote on it.",
        ],
      },
      {
        h: "What this doesn't solve",
        p: [
          "These rules limit how fast value can leave and who can move it. They don't decide who wins a vote: whoever genuinely holds a majority of units controls the project. The contracts were reviewed in several rounds by AI auditors, with every finding fixed and tested, but not by a paid external firm. No real money goes in before one.",
        ],
      },
      {
        h: "Common questions",
        faq: [
          { q: "Who controls the money raised in a token sale?", a: "Usually the team or a foundation, through a wallet or multisig. In FairRound the treasury is a contract, and every payment needs a holder vote." },
          { q: "Can the project lead run off with the raise?", a: "Not alone. They can only propose, they can't vote on their own proposal, approved payments wait 5 days, at most 5% of a balance can leave per term, and holders can recall them." },
          { q: "Can holders get money back?", a: "Not directly. After each term, holders vote on whether 1% of capital is paid out as a dividend or moved to income for reinvesting." },
        ],
      },
    ],
  },
];
