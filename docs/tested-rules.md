# Tested trading rules

What published option strategies and Obelisk's own signal did on 18 years of real option prices.
December 2026. [Interactive version](https://flankyr.github.io/obelisk-showcase/#research).

## Result

- **None of 360 rules earned more than the market risk it carried.** Nor did any of the 66,420 rules in the wider test,
  or the 25 single-stock tests. Of 260 rules tested later, one narrowly missed the bar set in
  advance and [needs new data](#daily-hedging-and-machine-learning).
- 21 rules made money after costs in both 2008-2016 and 2017-2025, by two standard errors or more. All sell puts, put spreads or
  covered calls. They did about as well as holding the fund at the same exposure.
- Buying straddles and strangles lost money, including when the app called options cheap.
- Taking profits early raised the win rate of all 105 published trades. It did not make one of them beat the fund.
  [Why](#early-exits-on-every-published-trade)

## Method

- End-of-day bid and ask quotes for SPY, QQQ and IWM, 2008 to 2025 (QQQ from 2011). Implied
  volatilities and deltas were recomputed from the quotes; at-the-money volatility tracks VIX with
  a correlation of 0.99.
- One entry a week, held to expiry. Bought at the ask, sold at the bid, $0.65 a contract.
- 10 trade types, 6 expiries (7 to 90 days) and 6 entry filters: 360 rules, fixed in advance.
- A rule had to pass on SPY 2008-2016 to be judged on all three funds in 2017-2025.
- The strict test removes the starting stock exposure, to see what the option itself paid.

Data: [options-dataset-hist](https://github.com/anahatsingh-ui/options-dataset-hist) (MIT) for the funds and DoltHub for single
stocks.

Limits: closing quotes only, no dividends or early assignment, three index funds, and results
from the same weeks overlap. Standard errors allow for the overlap.

## Published ideas tested

| Idea | Source | Result here |
|---|---|---|
| Sell index volatility | AQR, ["Understanding the Volatility Risk Premium"](https://www.aqr.com/Insights/Research/White-Papers/Understanding-the-Volatility-Risk-Premium); Cboe PUT, BXM, CNDR and BFLY indexes | Puts and covered calls paid like the fund. Iron condors made about 1% of risk to 2025 and nothing since 2017 |
| Buy when past volatility is above implied, sell when below | Goyal and Saretto (2009), on single stocks | No effect on these funds |
| Trade the volatility term structure | [Vasquez (2017)](https://doi.org/10.1017/S002210901700076X), [Johnson (2017)](https://ideas.repec.org/a/cup/jfinqa/v52y2017i06p2461-2490_00.html) | Nothing beyond stock exposure |
| Sell when IV rank is high | Common trading advice | No improvement |
| Only trade above the 200-day average | Common trend filter | No improvement |
| Close at half the credit or 21 days | Common trading advice | Lower average result per trade in every case, smaller worst losses |

This agrees with recent work. [Dew-Becker and Giglio (2025)](https://www.chicagofed.org/publications/working-papers/2025/2025-17)
find that index option alphas over the past 15 years cannot be told apart from zero.
[O'Donovan and Yu (2025)](https://papers.ssrn.com/abstract=4806038) find 17 of 24 hedged stock-option portfolios
profitable before trading costs and none after. Goyal and Saretto's and Vasquez's results
rank many stocks against each other, which needs single-stock data that is not free.

## Days to expiry

Held to expiry, all weeks, all three funds. Average result as a share of the maximum loss.

| Trade | 14 days | 30 | 45 | 60 | 90 |
|---|---|---|---|---|---|
| Put spread, 16/5 delta | +0.8% | **+2.8%** | +2.6% | +3.1% | +3.6% |
| Put spread, 30/10 delta | +1.8% | +4.4% | +4.6% | +5.5% | +7.3% |
| Iron condor, 16/5 delta | -0.7% | +0.9% | +0.9% | +1.4% | +1.6% |
| Long straddle | -6.0% | -7.9% | -7.5% | -9.6% | -10.2% |

14 days was worst for sellers: the credit is smaller against the bid-ask spread. From 30 days on, the
differences per unit of risk are within noise; 30 was best for the 16/5 put spread.

## What the app does with this

- **Forecast.** 70% implied volatility, 30% GARCH. GARCH's gap to implied volatility had no
  predictive value (slope -0.02, 95% interval -0.19 to +0.15; 1 would be useful). Loss (QLIKE, lower
  is better): implied alone 0.264, the mix 0.269, GARCH alone 0.314. Theoretical edges shrink.
- **No verdict from that gap.** Buying 30-day strangles when GARCH stood 10% above implied volatility
  lost 20% of the premium on average. The Screener now looks at both sides.
- **Backtest record** in the Analyzer for the closest tested trade, on these three funds only.
- **Ranking.** Trade types that lost at every delta tested score half on these funds: long straddles
  and strangles, and bearish trades unless the view is bearish. Historical backtests in the Research
  tab ignore this, since it would be hindsight.
- **Sandbox rule.** Sell a 16/5-delta put spread about 30 days out, weekly, and hold to expiry. It won
  93% of the time and averaged +2.8% of the amount at risk (standard error 0.8%), and has lost all of
  it. It is the limited-loss trade that passed in both halves without a filter. Over the fund at the
  same exposure it made +0.8% (standard error 0.6%), which is not distinguishable from zero.

## Wider test: exits, expiries and two-factor filters

Rules fixed in advance. 16 trade types, 11 expiries, up to 10 exits and
45 filters: 66,420 rules, checked at each daily close.

**Selling before expiry.** Options do rally on the way. An at-the-money 30-day call was up 25% or more at some
close in 72% of trades, and 43% of those finished below that. But the ones that kept going pay for the rest.

| 30-day trade, average result | Hold | Sell at +25% | +50% | +100% | Stop at -50% |
|---|---|---|---|---|---|
| Buy a call, 50 delta | +15.3% | +6.7% | +9.4% | +12.4% | +8.4% |
| Buy a straddle | -7.9% | -4.6% | -5.2% | -6.5% | -8.5% |
| Sell a put spread, 30/10 delta | +4.4% | +1.7% | +2.3% | +3.1% | n/a |

For trades that are sold, the targets are shares of the credit. Early exits helped mainly on trades that lose
anyway, by cutting time in them.

**Expiry.** One-day trades lost or broke even in every type. Same-day (0DTE) trades need intraday quotes, which
are not freely available for long enough. LEAPS calls gained the most (+74% on average for one year) because the
market rose; after allowing for that, nothing was left. Put spreads of a year or more won 98-99% of the time, but
the data has almost no entries before the 2008 crash. Since 1928 the S&P 500 fell far enough to reach those
strikes in about 7.5% of periods, against a break-even near 9%, so the real margin is thin.

**Two factors.** One group passed: buy calls when price is below its 20- or 50-day average and implied
volatility is above its one-year median, then sell at +25%. It averaged +18% a trade (30 days, 50 delta) and won 81%.
It is not an option edge:

- Holding the fund at the same exposure over the same days made +24.5%, more than the +18.3% from the calls.
- On QQQ prices from 2026, which no earlier test had used, it lost 9% a trade.
- Over all rules, shuffled signals produced as many passes. Within calls alone they did not.
- The signal itself points the right way for the index since 2001, but not by a significant amount (t 1.1).

## Early exits on every published trade

Plan fixed in advance. The first test held every trade to expiry, and the wider test
tried exits on 16 trade types. This one closes the same 105 trades early: same entries, strikes, sizes and costs, up
to ten exits each. Covered calls are included for the first time. Exits are checked at each daily close and pay the
bid-ask spread again.

**Why expiry is the starting point.** It needs no judgment, it pays the spread once, and theta is already in the
result: whoever buys the option pays it and whoever sells it collects it.

| 105 trades | Clearly made money | Clearly lost | Clearly beat the fund | Clearly worse than the fund |
|---|---|---|---|---|
| Held to expiry | 42 | 34 | 0 | 8 |
| Closed at 50% profit | 36 | 41 | 0 | 49 |
| 50% profit or stop | 27 | 44 | 0 | 76 |
| Closed at half the time | 32 | 45 | 0 | 48 |
| Best exit for each trade, in hindsight | 44 | 39 | 0 | 34 |

"Clearly" is more than two standard errors. The stop is half the price paid, or twice the credit received. Trades
closed at a target or a stop also vary less, so small losses become clear ones more easily.

**Does selling early avoid theta?** Partly. Of the 43 trades that lost when held, 36 lost less with a 50% target and 39
with a target and a stop. None became profitable with either. Per 30 days held they lost the same with the 50% target as
without it, 16% of the amount at risk: the saving comes from spending less time in a losing trade. The same exit also
sells the few large winners that pay for the decay.

**Do profit targets help?** They raise the win rate in all 105 trades and lower the average in all 62 that made money
when held. Per day held, a 50% target earned about the same on profitable trades where the option is sold (1.10% of the
risk per 30 days against 1.09%), so it is a reasonable choice for a seller who opens the next trade straight away.

| 30-day trade, average result (winning trades) | Held | 50% profit | 50% profit or stop | Sold at its best close |
|---|---|---|---|---|
| Buy a call, 50 delta | +15.3% (47%) | +9.3% (64%) | +4.1% (51%) | +95.5% (86%) |
| Buy a straddle | -7.9% (38%) | -5.3% (45%) | -5.9% (43%) | +42.5% (84%) |
| Sell a put spread, 30/10 delta | +4.4% (84%) | +2.3% (91%) | +0.8% (83%) | +13.9% (97%) |
| Covered call, 30 delta | +1.0% (70%) | +0.4% (92%) | +0.1% (77%) | +2.8% (95%) |

**What if a trader does better than a rule?** The last column sells every trade at its best close, which nobody can do.
It is the most that judgment could add. To break even on the trades that lost, a trader has to capture between 8% and
36% of the gap between holding and that column (median 24%). No fixed rule here did.

**A little hindsight.** For each trade, the exit that did best in 2008-2016 was used in 2017-2025. It was holding to
expiry for 60 of the 105. For the other 45 the chosen exit did better than holding in 35, nearly all by losing less
(-5.2% on average against -11.6%). None clearly beat the fund.

Over all 930 combinations of trade and exit, 10 beat the fund by two standard errors. Chance alone would give about 21.
A second way of measuring exposure gives the same answer.

## Single stocks

Plan fixed in advance. Each month from February 2019 to November 2026, the 500 most
traded shares: 46,756 stock-months, 1,350 stocks, DoltHub end-of-day quotes. Six published signals and their average
rank, trades over earnings, share momentum, and two-factor versions with a moving average: 25 tests.

**None passed.** Average result as a share of the most each trade can lose:

| About 30 days, held to expiry | Full spread | Half the spread | No costs |
|---|---|---|---|
| Buy straddles on every stock | -6.3% | -2.7% | +1.8% |
| Buy straddles, best tenth by average rank | -3.7% | +0.2% | +5.3% |
| Sell iron butterflies on every stock | -12.2% | -8.2% | -2.9% |
| Sell put spreads on every stock | -4.8% | -2.0% | +1.4% |
| Sell put spreads, best tenth by share momentum | -2.0% | +0.2% | +3.3% |

- The bid-ask spread was 11% of the straddle's price for the typical stock, larger than any signal's effect.
- Even without costs, no trade with a positive average was statistically distinguishable from zero (highest t 1.5).
- Longer-dated against near implied volatility was the only signal that sorted stocks the way its paper reports
  (top against bottom fifth of straddles before costs, t 2.4). It lost after costs.
- February 2020 alone made +437% for straddle buyers. Without it they lost before costs too.

**Cheapest stocks to trade.** An exploratory check of 330 further rules on the 100 most traded shares and on quotes
tighter than 5%. The ten best of 2019-2022 averaged +0.3% in 2023-2026 after full costs. None reached t 3.

## Daily hedging and machine learning

Plan fixed in advance. 260 rules that hedge the stock exposure every day, time volatility, trade one fund against
another, or use machine learning. Full bid-ask spread, commissions and hedging costs.

- **Selling hedged options all the time** earned a premium in 2008-2016 and about nothing in 2017-2025, even without costs.
- **Machine learning**, trained on earlier years only: positive after costs but not significant (t 1.3).
- **Relative value, skew and calendars** lost after costs.
- None reached the bar set in advance (t 3). One rule narrowly missed, and versions of it tried afterwards passed. That is
  weaker evidence, because they were chosen after seeing the first results. It also lost on 2026 data that no test had
  used, and its loss is not limited. It needs a forward test, and Obelisk does not suggest it.
