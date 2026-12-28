# Why a high win rate isn't an edge

## The example

This iron condor is on a fund trading at $500, with 45 days left and a typical level of volatility. It profits if the price stays roughly between $460 and $540.

| | |
|---|---|
| Chance of profit | about 75% |
| Most it can make | about $259 |
| Most it can lose | about $741 |
| Expected value before costs, using the market's odds | **$0** |
| Expected value after trading costs | **about −$12** |

It wins three times out of four and still loses money on average.

## Why it comes out at zero

An option's price is already the average of its possible payoffs, weighted by the odds the market sees. The chance of profit comes from those same odds. If you use one set of odds for both, the gains and losses must cancel out:

> expected payoff − price paid, with interest = 0

A higher chance of profit is simply paid for with a smaller win and a bigger loss.

## Where an edge can come from

It has to come from odds that **differ** from the market's:

- **Volatility:** the stock moves less, or more, than option prices assume
- **Direction:** you have a view on where the price is going, and it turns out right

Obelisk keeps the two sets of odds separate and shows both. If they don't disagree by more than the trading costs, it doesn't claim an edge.

A forecast can still be wrong. The backtester is there to compare the app's predictions with what actually happened.
