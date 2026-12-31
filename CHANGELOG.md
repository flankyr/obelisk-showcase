# Release notes

Version 2.12.2 is the first public release. [Download](https://github.com/flankyr/obelisk-showcase/releases/latest)

## 2.12.2
- After the market closes, Sandbox and journal positions are marked at the closing quotes instead of a model price
- Expected value of covered calls with dividends corrected
- Diagonal spreads no longer report a second breakeven far from the stock price, where nothing is at stake
- Journal Sharpe and Sortino ratios labeled as per trade; backtest Sortino ratio uses the standard definition
- Equity charts use even dollar steps
- Clearer terms in setup, hints and the glossary
- Feedback no longer includes the account name
- Local API refuses every request that comes from a website

## 2.12.1
- New logo in the app, on the taskbar and on the desktop
- Taskbar icon base no longer too wide

## 2.12.0
- Backtest record shows early exits beside holding to expiry
- All 105 published trades run again with up to ten exits each

## 2.11.1
- Volatility and payoff charts scaled to the prices that matter
- Days to expiry shown from the last close when prices are from then
- Screener lists always include the best trades of every strategy. Covered calls and cash-secured puts could be pushed off by spreads
- Exit rules on covered calls are measured against the option premium, not the cost of the shares
- New app icon

## 2.11.0
- Backtest record in the Analyzer, from SPY, QQQ and IWM option prices, 2008 to 2025
- Backtested rule as a source for suggested Sandbox trades
- Volatility forecast changed to 70% implied volatility and 30% GARCH, which had a lower out-of-sample error than GARCH alone

## 2.10.0
- Suggested Sandbox trades, with a record of predicted against actual results

## 2.9.0
- Theoretical edge shown as a range, from forecast errors measured on 483 stocks and the S&P 500
- Volatility fitting about seven times faster

## 2.8.1
- Volatility forecast changed from HAR to GARCH(1,1) after out-of-sample testing on SPY and GOOGL
- Trades with no theoretical edge are penalized in the ranking
- Analyzer reports implied volatility across all strikes

## 2.8.0
- Monte Carlo simulation with exit rules

## 2.7.0
- Windows installer, built and tested in CI on a clean machine
- Electron 34 to 45

## 2.6
- Theoretical value and theoretical edge replace expected value
- Calendar spreads valued at the near expiry
- Sandbox trades settle at the closing price on expiry day
