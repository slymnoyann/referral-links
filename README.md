<p align="center">
  <a href="https://referrallinks.xyz/"><img src="og/og-default.jpg" alt="Referrallinks.xyz: crypto referral links and codes for 13 platforms" width="760"></a>
</p>

# Referrallinks.xyz

**Crypto referral links and codes for 13 platforms, with what each one really saves you.**

[Website](https://referrallinks.xyz/) · [All guides](https://referrallinks.xyz/blog) · [Open dataset](data/referral-programs.json) · [How we check](https://referrallinks.xyz/about) · [RSS feed](https://referrallinks.xyz/feed.xml)

This repository holds the full source of [referrallinks.xyz](https://referrallinks.xyz/): one short guide per platform, three comparisons and an open dataset. Each guide explains what the platform is, what the code gives you, where to enter it, and what the person who shares it earns. If a code gives you nothing, the guide says so.

## Codes and guides

| Guide | Code | What you get |
| --- | --- | --- |
| [Binance referral code](https://referrallinks.xyz/blog/binance-referral-link) | **“T7AFQEKB”** | 10% off spot and futures fees |
| [Lighter referral code](https://referrallinks.xyz/blog/lighter-referral-link) | **“763853L7”** | 10% of your trading fees back every week, paid in LIT |
| [fomo referral code](https://referrallinks.xyz/blog/fomo-referral-link) | **“BigRightAphid”** | Spot fee of 0.45% instead of 0.50% |
| [Arcus referral code](https://referrallinks.xyz/blog/arcus-referral-link) | **“REFERRALLINKS”** | 5% off perpetual fees, only for wallets that already have perps access |
| [Ondo Perps referral code](https://referrallinks.xyz/blog/ondo-perps-referral-link) | **“8U1AYP”** | 5% of your perpetual fees back in USDC |
| [pump.fun referral code](https://referrallinks.xyz/blog/pump-fun-referral-link) | **“ReferralLinks”** | App fee of 0.40% instead of 0.45% |
| [Entropy referral code](https://referrallinks.xyz/blog/entropy-referral-link) | **“suleyman”** | Part of the trading fee back, if it beats your own 60% rebate |
| [OnChainGM referral code](https://referrallinks.xyz/blog/onchaingm-referral-link) | Works by link | Up to 15% off the GM fee, depending on the network |
| [InfinityName referral code](https://referrallinks.xyz/blog/infinityname-referral-link) | Works by link | 12.5% off a name |
| [xStocks referral code](https://referrallinks.xyz/blog/xstocks-referral-link) | **“NXDU7L1Z”** | Permanent 20% boost on xPoints |
| [Metric referral code](https://referrallinks.xyz/blog/metric-referral-link) | **“referrallinks”** | Up to 10% more points, by the referrer's tier |
| [Polymarket referral code](https://referrallinks.xyz/blog/polymarket-referral-link) | **“ReferralLinks”** | No discount, the referrer earns a share of your fees |
| [Hey referral code](https://referrallinks.xyz/blog/hey-referral-link) | **“namyleusa”** | No discount, the referrer earns Hey Points |

Terms were checked against official sources on December 24, 2026 (Polymarket: November 27, 2026). Rates change, so the platform's own page always wins.

## Comparisons

- [Which crypto referral codes lower your fees?](https://referrallinks.xyz/blog/crypto-referral-discounts-vs-referrer-rebates): all 13 programs, sorted by what the reader gets
- [Perp DEX fees compared](https://referrallinks.xyz/blog/perp-dex-fees-compared): Lighter, Arcus, Ondo Perps and Entropy side by side
- [Tokenized stocks compared](https://referrallinks.xyz/blog/tokenized-stocks-compared): xStocks, Ondo Perps and Arcus

## Open dataset

[`data/referral-programs.json`](data/referral-programs.json) puts every program in one file. The live copy is at [referrallinks.xyz/data/referral-programs.json](https://referrallinks.xyz/data/referral-programs.json).

```bash
curl -s https://referrallinks.xyz/data/referral-programs.json \
  | jq -r '.programs[] | [.platform, .userBenefit] | @tsv'
```

| Field | What it holds |
| --- | --- |
| `platform`, `category` | Name and type of platform |
| `referralCode`, `referralUrl`, `attributionMode` | The code, its link, and whether you type it or open it |
| `baseFees` | Standard fees without a code |
| `userBenefit`, `benefitType` | What the person using the code gets |
| `referrerPayout` | What the person sharing the code earns |
| `keyLimits`, `restrictedRegions` | The catches, and where it is not available |
| `officialDocs`, `lastVerified` | Sources, and the date they were checked |

You can reuse the dataset under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Please credit [Referrallinks.xyz](https://referrallinks.xyz/) with a link. For language models there are also [llms.txt](https://referrallinks.xyz/llms.txt) and [llms-full.txt](https://referrallinks.xyz/llms-full.txt).

## How it is built

Plain HTML, CSS and a little JavaScript. There is no framework, no build step and no tracking script.

| Path | Contents |
| --- | --- |
| [`index.html`](index.html) | Homepage with search, filters and copy buttons |
| [`blog/`](blog) | 13 referral code guides and 3 comparisons |
| [`data/`](data) | The open dataset |
| [`assets/`](assets) | Styles, script, fonts, logos and screenshots |
| [`og/`](og) | Social preview images |
| [`.htaccess`](.htaccess) | Clean URLs, redirects, caching and security headers for Apache |

To preview the site on your computer, run this in the project folder and open the address it prints:

```bash
npx serve .
```

## Corrections

Found a rate that changed? [Open an issue](https://github.com/slymnoyann/referral-links/issues/new) or write to [info@referrallinks.xyz](mailto:info@referrallinks.xyz). A link to the platform's own page helps a lot.

## Disclosure

The site uses referral links, so it may earn a commission or points if you sign up through one. That never adds to what you pay. Read the [affiliate disclosure](https://referrallinks.xyz/affiliate-disclosure) for details. Nothing here is financial advice.

## License

- **Dataset:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Fonts:** Inter and JetBrains Mono (shipped as RL Mono), both under the [SIL Open Font License 1.1](assets/rl-mono-OFL.txt)
- **Everything else:** © 2026 Referrallinks.xyz, all rights reserved. Platform names and logos belong to their owners.
