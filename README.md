<h1><picture><source media="(prefers-color-scheme: dark)" srcset="images/header-dark.svg"><img src="images/header-light.svg" alt="Obelisk. Options screening, pricing and simulation for Windows"></picture></h1>

<a href="https://flankyr.github.io/obelisk-showcase/"><picture><source media="(prefers-color-scheme: dark)" srcset="images/demo-dark.webp"><img src="images/demo-light.webp" alt="The interactive demo: dragging the strikes of an iron condor, changing the volatility forecast, then simulating 4,000 price paths"></picture></a>

<p>
<a href="https://flankyr.github.io/obelisk-showcase/"><img src="images/button-demo.svg" alt="Open the interactive demo" height="52"></a>&nbsp;
<a href="https://flankyr.github.io/obelisk-showcase/#video"><picture><source media="(prefers-color-scheme: dark)" srcset="images/button-video-dark.svg"><img src="images/button-video-light.svg" alt="Watch the video, 71 seconds" height="52"></picture></a>
</p>

This is the demo page, recorded. The real one runs in your browser: drag the strikes, set your own volatility forecast, and test exit rules on 4,000 simulated paths. It uses model prices, not market data.

<table>
<tr><td>Current version</td><td>2.11.1</td></tr>
<tr><td>Platform</td><td>Windows 10 and 11, 64-bit</td></tr>
<tr><td>Built with</td><td>Python, Node.js, React, TypeScript, Electron</td></tr>
<tr><td>Availability</td><td>Private testing. No public download yet, pending market data licensing.</td></tr>
<tr><td>Source</td><td>Private. This repository holds the demo page, documentation and images.</td></tr>
</table>

## How the engine works

<picture><source media="(prefers-color-scheme: dark)" srcset="images/engine-dark.svg"><img src="images/engine-light.svg" alt="Six steps: Black–Scholes–Merton with Newton–Raphson, SVI volatility curve, Breeden–Litzenberger density, GARCH(1,1) forecast, theoretical edge, Monte Carlo simulation"></picture>

At the odds the market is pricing, every trade is worth exactly what it costs, before fees. An edge can only come from a different forecast, so Obelisk shows both sets of odds, the trading costs, and how far the forecast is usually off. A high chance of profit is not an edge: [worked example](docs/win-rate-vs-edge.md).

## Features

| Module | Function |
|---|---|
| Screener | Prices up to six expiries across 17 strategies and ranks them by theoretical edge, tail risk, time decay and liquidity |
| Analyzer | Payoff, Greeks, breakevens, theoretical value, edge range and transaction cost, with editable strikes |
| Backtest record | Average result, win rate and worst losses of the closest tested trade, 2008 to 2025 |
| Simulation | 20,000 price paths per trade; compares profit targets, stops and time exits with holding to expiry |
| Volatility | Fitted volatility curves, term structure, and implied against realized volatility |
| Backtester | Replays archived option chains one day at a time, using only data available on each date |
| Sandbox | Paper trading with commissions, assignment, exit rules, and suggested trades to approve or skip |
| Position log | Trade journal in USD and CAD |

<picture><source media="(prefers-color-scheme: dark)" srcset="images/analyzer-dark.webp"><img src="images/analyzer-light.webp" alt="Analyzer: SPY long call with payoff diagram, Greeks, theoretical edge with its range, and backtest record"></picture>

*Analyzer. The edge range covers the usual error of the volatility forecast. Here it includes zero, so no position size is suggested.*

<picture><source media="(prefers-color-scheme: dark)" srcset="images/simulation-dark.webp"><img src="images/simulation-light.webp" alt="Simulation: price paths, profit and loss at exit, and exit rules compared with holding to expiry"></picture>

*Monte Carlo simulation of the same trade. The exit rules win more often, 46% against 28%, and expected profit falls from $55 to $14.*

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="images/screener-dark.webp"><img src="images/screener-light.webp" alt="Screener: SPY option trades ranked by score"></picture><br><em>Screener</em></td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="images/sandbox-dark.webp"><img src="images/sandbox-light.webp" alt="Sandbox: an approved suggestion, the open position and the account value"></picture><br><em>Sandbox, with suggested trades</em></td>
</tr>
</table>

<picture><source media="(prefers-color-scheme: dark)" srcset="images/volatility-dark.webp"><img src="images/volatility-light.webp" alt="Volatility: fitted curve for each expiry, term structure, and realized against implied volatility"></picture>

*Volatility. Fitted curves, arbitrage checks and term structure. All screenshots use SPY closing quotes for December 28, 2026.*

## Research

About 67,000 trading rules were tested on historical option prices, after the bid-ask spread and commissions. **None beat the market.**

<a href="https://flankyr.github.io/obelisk-showcase/#research"><picture><source media="(prefers-color-scheme: dark)" srcset="images/research-dark.webp"><img src="images/research-light.webp" alt="Win rate against average result for 105 trades. 42 clearly made money after costs. None clearly beat holding the fund at the same exposure."></picture></a>

*105 trades entered weekly on SPY, QQQ and IWM, 2008 to 2025. 42 clearly made money, including all 25 cash-secured puts and covered calls. Compared with holding the fund at the same exposure, none clearly did better and eight clearly did worse.*

The app uses these results directly: each trade shows its record, and trade types that lost money rank lower on the funds tested. [Method and full results](docs/tested-rules.md)

## Architecture

<picture><source media="(prefers-color-scheme: dark)" srcset="images/architecture-dark.svg"><img src="images/architecture-light.svg" alt="Market data, Python engine, Node API, React interface in Electron"></picture>

All data is stored on the user's computer. There is no Obelisk server. Provider keys are encrypted with Windows' own data protection.

## Testing

More than 1,500 engine tests and 200 API tests run on every change. They include:

- expected value of zero at market odds for every strategy
- simulated touch probabilities against the closed-form solution
- no exit rule changes expected value at market odds

The installer is built on GitHub, then installed, used and removed on a separate clean Windows machine.

## Release notes

### 2.11.1
- Volatility and payoff charts scaled to the prices that matter
- Days to expiry shown from the last close when prices are from then
- Screener lists always include the best trades of every strategy. Covered calls and cash-secured puts could be pushed off by spreads
- Exit rules on covered calls are measured against the option premium, not the cost of the shares
- New app icon

### 2.11.0
- Backtest record in the Analyzer, from SPY, QQQ and IWM option prices, 2008 to 2025
- Backtested rule as a source for suggested Sandbox trades
- Volatility forecast changed to 70% implied volatility and 30% GARCH, which had a lower out-of-sample error than GARCH alone

### 2.10.0
- Suggested Sandbox trades, with a record of predicted against actual results

### 2.9.0
- Theoretical edge shown as a range, from forecast errors measured on 483 stocks and the S&P 500
- Volatility fitting about seven times faster

<details>
<summary>Earlier releases</summary>

### 2.8.1
- Volatility forecast changed from HAR to GARCH(1,1) after out-of-sample testing on SPY and GOOGL
- Trades with no theoretical edge are penalized in the ranking
- Analyzer reports implied volatility across all strikes

### 2.8.0
- Monte Carlo simulation with exit rules

### 2.7.0
- Windows installer, built and tested in CI on a clean machine
- Electron 34 to 45

### 2.6
- Theoretical value and theoretical edge replace expected value
- Calendar spreads valued at the near expiry
- Sandbox trades settle at the closing price on expiry day

</details>

## Status

Maintained. The planned features are complete, and further work is limited to fixes and data changes. A public installer depends on market data licensing.

## Author

[Usmaan Aslam](https://github.com/flankyr), Computer Engineering, University of Toronto. Developed with AI assistance.

## Legal

© 2026 Usmaan Aslam. All rights reserved. Obelisk is an analysis tool and does not provide investment advice. Options involve substantial risk. Market data is delayed and may be inaccurate. Obelisk is not affiliated with its data providers.
