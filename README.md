# Obelisk

Options screening, pricing and simulation for Windows.

| | |
|---|---|
| Current version | 2.8.1 |
| Platform | Windows 10 and 11, 64-bit |
| Availability | Private testing. No public download yet, pending market data licensing. |
| Source | Private. This repository holds documentation and screenshots. |

![Screener: SPY option trades ranked by score, with payoff shape, max profit, max loss, chance of profit and theoretical edge](images/screener.png)

*Screener. SPY, closing quotes for December 28, 2026.*

## Features

| Module | Function |
|---|---|
| Screener | Prices up to six expiries across 17 strategies and ranks them by theoretical edge, tail risk, time decay and liquidity |
| Analyzer | Payoff, Greeks, breakevens, theoretical value and transaction cost, with editable strikes |
| Simulation | 20,000 price paths per trade; compares profit targets, stops and time exits with holding to expiry |
| Volatility | Fitted volatility curves, term structure, and implied against realized volatility |
| Backtester | Replays archived option chains one day at a time, using only data available on each date |
| Sandbox | Paper trading with commissions, assignment and exit rules |
| Position log | Trade journal in USD and CAD |

![Analyzer: SPY iron condor with payoff diagram, Greeks, legs, max loss and transaction cost](images/analyzer.png)

*Analyzer. Iron condor, 59 days to expiry.*

![Simulation: price paths, profit and loss at exit, and exit rules compared with holding to expiry](images/simulation.png)

*Simulation of the same trade at market odds. Exit rules cut the average of the worst 5% of outcomes by more than half and leave the expected result unchanged at minus the trading costs.*

![Volatility: fitted curve for each expiry, term structure, and realized against implied volatility](images/volatility.png)

*Volatility. Fitted curves and term structure.*

## Release notes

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

## Method

1. Implied volatility is solved from each quote and fitted to one curve per expiry.
2. The curve is converted to a probability distribution for the price at expiry. Under it, every trade has an expected value of zero before costs.
3. A separate distribution is built from a volatility forecast.
4. Theoretical edge is the trade's value under the forecast, less market price and transaction cost.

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

1,490 engine tests and 185 API tests. They include:

- expected value of zero at market odds for every strategy
- simulated touch probabilities against the closed-form solution
- no exit rule changes expected value at market odds

## Roadmap

1. Public installer
2. Automated paper trading
3. Insider-transaction data

## Author

[Usmaan Aslam](https://github.com/flankyr), Computer Engineering, University of Toronto. Developed with AI assistance.

## Legal

© 2026 Usmaan Aslam. All rights reserved. Obelisk is an analysis tool and does not provide investment advice. Options involve substantial risk. Market data is delayed and may be inaccurate. Obelisk is not affiliated with its data providers.
