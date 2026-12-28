# Obelisk

**A Windows desktop app that finds, prices and compares options trades.** It scans an option chain, works out what each trade could make or lose, and shows the reasoning behind every number.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/screener-dark.png">
  <img src="images/screener-light.png" alt="The screener: ranked option trades in a table, each with a payoff shape, max profit, max loss, chance of profit and expected value">
</picture>

*Sample data for a made-up stock. The screenshots follow your GitHub theme.*

> This is a showcase. Obelisk will be free to download, but its source code is private.

## Download

**A current installer is on its way.** When it's ready, it will be on the [Releases page](../../releases) for Windows, with everything bundled in.

## What it does

- **Screener:** checks up to six expiries against each eligible strategy and ranks the results in one table
- **Trade analyzer:** payoff diagrams, Greeks, breakevens and probability of profit
- **Side-by-side comparison:** always shows the most you could lose next to the most you could make
- **Paper trading:** simulated trades with a running profit and loss, and optional exit rules
- **Backtester:** replays archived option chains day by day, without looking ahead
- **Volatility view:** how option prices vary by strike and expiry, next to how much the stock really moved
- **Light and dark themes** that follow your computer
- **Position log:** a trade journal in Canadian and US dollars

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/analyzer-dark.png">
  <img src="images/analyzer-light.png" alt="The trade analyzer: an iron condor with its payoff chart, greeks, legs, breakevens and max loss">
</picture>

When the market is closed or quotes are old, the app says so.

## The interesting problem: a high win rate isn't an edge

Take a trade that wins about 75% of the time. It sounds good, until you see that it makes $259 when it works and can lose $741 when it doesn't.

Option prices already include the market's own odds. Under those odds, every fairly priced trade has an expected value of **zero** before costs, however often it wins. Ranking trades by win rate just rewards small gains with large, rare losses.

The first version's ranking leaned on win rate and fell into that trap. Version 2 added an engine built to avoid it:

1. Work out the range of outcomes the market is pricing in
2. Build a separate forecast from how much the stock actually moves
3. Only call something an edge when the two disagree by more than the trading costs

A test checks that expected value comes out at zero under the market's odds for every strategy, so the engine can't invent an edge that isn't there.

[See the worked example →](docs/win-rate-vs-edge.md)

## How it's built

```mermaid
flowchart LR
    E[Electron<br/>desktop window] <--> R[React + TypeScript<br/>interface]
    R <--> X[Express API<br/>local only]
    X <--> P[Python math engine<br/>pricing, probabilities,<br/>optimizer, sizing]
    X <--> D[(Market data<br/>and daily archive)]
```

| Layer | Technology |
|---|---|
| Desktop | Electron |
| Interface | React, TypeScript, Vite, Tailwind, Zustand |
| API | Node.js, Express, listening only on this computer |
| Math engine | Python, SciPy |
| CI | GitHub Actions on Windows |

## Testing

The math engine has about 1,400 automated tests, and the API has its own suite. Every pull request runs both, plus a type check and build of the interface.

## Status

The pricing engine, optimizer and backtester are working. Code signing and the first public release are next.

## Who made it

Designed and developed by [Usmaan Aslam](https://github.com/flankyr), a first-year Computer Engineering student at the University of Toronto.

Developed with an AI-assisted workflow.

## Rights and disclaimer

© 2026 Usmaan Aslam. All rights reserved. You may download and use official releases for personal use. You may not resell, redistribute or modify them. This repository isn't open source.

Obelisk is an analysis tool, not financial advice. Options can lose money quickly, so check every trade with your broker before placing it.
