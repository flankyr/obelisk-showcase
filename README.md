# Obelisk

Options screening, pricing and simulation for Windows.

**[Interactive demo](https://flankyr.github.io/obelisk-showcase/)** · [Video](https://flankyr.github.io/obelisk-showcase/#video) · [Research results](docs/tested-rules.md)

[![Walkthrough: Monte Carlo paths, the Black–Scholes solver, the SVI volatility surface and exit rules](images/walkthrough.gif)](https://flankyr.github.io/obelisk-showcase/)

| | |
|---|---|
| Current version | 2.11.0 |
| Platform | Windows 10 and 11, 64-bit |
| Availability | Private testing. No public download yet, pending market data licensing. |
| Source | Private. This repository holds the demo page, documentation and screenshots. |

The demo runs in the browser. It prices five option trades with adjustable strikes, expiry and volatility, and simulates 4,000 price paths. It uses model prices, not market data.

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

![Screener: SPY option trades ranked by score, with payoff shape, max profit, max loss, chance of profit and theoretical edge](images/screener.png)

*Screener. SPY, closing quotes for December 28, 2026.*

![Analyzer: SPY long call with payoff diagram, Greeks, theoretical edge with its range, and backtest record](images/analyzer.png)

*Analyzer. The edge range covers the usual error of the volatility forecast. Here it includes zero, so no position size is suggested.*

![Simulation: price paths, profit and loss at exit, and exit rules compared with holding to expiry](images/simulation.png)

*Simulation of the same trade with a 50% stop and an exit seven days before expiry.*

![Sandbox: a suggested trade that was approved, the open position and the account value](images/sandbox.png)

*Sandbox. Suggested trades wait for approval, and every suggestion is scored at expiry whether it was taken or not.*

![Volatility: fitted curve for each expiry, term structure, and realized against implied volatility](images/volatility.png)

*Volatility. Fitted curves and term structure.*

## Research

About 67,000 trading rules were tested on historical option prices, after the bid-ask spread and commissions. **None beat the market.**

[![Win rate against average result for 105 trades. 42 clearly made money after costs. None clearly beat holding the fund at the same exposure.](images/research.gif)](https://flankyr.github.io/obelisk-showcase/#research)

*105 trades entered weekly on SPY, QQQ and IWM, 2008 to 2025. 42 clearly made money. Compared with holding the fund at the same exposure, none did better and eight did worse.*

The app uses these results directly: each trade shows its record, and trade types that lost money rank lower on the funds tested. [Method and full results](docs/tested-rules.md)

## Release notes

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

## Method

1. **Black–Scholes and Newton–Raphson.** Implied volatility is solved from each quote. American options are priced with a CRR binomial tree and the Barone-Adesi–Whaley approximation.
2. **SVI volatility surface.** One curve is fitted per expiry and checked for butterfly arbitrage.
3. **Breeden–Litzenberger density.** The curve is converted to a probability distribution for the price at expiry. Under it, every trade has an expected value of zero before costs.
4. **GARCH(1,1) forecast.** A second distribution uses a volatility forecast, 30% GARCH and 70% implied.
5. **Theoretical edge.** The trade's value under the forecast, less market price and transaction cost.
6. **Monte Carlo simulation.** 20,000 price paths give the effect of exit rules on expected profit, chance of profit and CVaR.

A high chance of profit does not imply an edge: [worked example](docs/win-rate-vs-edge.md). Theoretical edge depends on the forecast and is not a prediction of profit.

## Architecture

```mermaid
flowchart LR
    E[Electron shell] <--> R[React interface]
    R <--> X[Express API]
    X <--> P[Python engine]
    X <--> D[(Market data<br/>and archive)]
```

| Layer | Technology |
|---|---|
| Desktop | Electron |
| Interface | React, TypeScript, Vite, Tailwind, Zustand |
| API | Node.js, Express, bound to localhost |
| Engine | Python, NumPy, SciPy |
| CI | GitHub Actions on Windows |

All data is stored on the user's computer. There is no Obelisk server.

## Testing

1,500 engine tests and 199 API tests run on every change. They include:

- expected value of zero at market odds for every strategy
- simulated touch probabilities against the closed-form solution
- no exit rule changes expected value at market odds

The installer is built on GitHub, then installed, used and removed on a separate clean Windows machine.

## Status

Maintained. The planned features are complete, and further work is limited to fixes and data changes. A public installer depends on market data licensing.

## Author

[Usmaan Aslam](https://github.com/flankyr), Computer Engineering, University of Toronto. Developed with AI assistance.

## Legal

© 2026 Usmaan Aslam. All rights reserved. Obelisk is an analysis tool and does not provide investment advice. Options involve substantial risk. Market data is delayed and may be inaccurate. Obelisk is not affiliated with its data providers.
