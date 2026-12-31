// Option pricing and simulation for the demo page. A small JavaScript version of
// the parts of Obelisk's Python engine that the page needs: one flat volatility,
// no dividends, European exercise. No market data.
(function (root) {
  "use strict";
  const RATE = 0.04, SHARES = 100, COMMISSION = 0.65, HALF_SPREAD = 0.02;

  function cdf(x) { // Abramowitz and Stegun 26.2.17, error below 7.5e-8
    const a = Math.abs(x), t = 1 / (1 + 0.2316419 * a);
    const p = 0.3989422804014327 * Math.exp(-a * a / 2) *
      t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x >= 0 ? 1 - p : p;
  }
  const pdf = (x) => 0.3989422804014327 * Math.exp(-x * x / 2);

  function price(type, S, K, T, v) {
    if (type === "stock") return S;
    if (T <= 0 || v <= 0) return Math.max(0, type === "call" ? S - K : K - S);
    const sd = v * Math.sqrt(T), d1 = (Math.log(S / K) + (RATE + v * v / 2) * T) / sd, k = K * Math.exp(-RATE * T);
    return type === "call" ? S * cdf(d1) - k * cdf(d1 - sd) : k * cdf(sd - d1) - S * cdf(-d1);
  }
  function greeks(type, S, K, T, v) {
    if (type === "stock") return { delta: 1, vega: 0, theta: 0 };
    const q = Math.sqrt(T), sd = v * q, d1 = (Math.log(S / K) + (RATE + v * v / 2) * T) / sd, d2 = d1 - sd;
    const s = type === "call" ? 1 : -1;
    return {
      delta: type === "call" ? cdf(d1) : cdf(d1) - 1,
      vega: S * pdf(d1) * q / 100,
      theta: (-S * pdf(d1) * v / (2 * q) - s * RATE * K * Math.exp(-RATE * T) * cdf(s * d2)) / 365,
    };
  }
  const value = (legs, S, T, v) => legs.reduce((a, l) => a + l.side * price(l.type, S, l.K, T, v), 0);
  const payoff = (legs, S) => legs.reduce((a, l) => a + l.side * (l.type === "stock" ? S : Math.max(0, l.type === "call" ? S - l.K : l.K - S)), 0);

  // Everything on the page except the simulation. Dollar amounts are per contract.
  function analyze({ legs, S, days, iv, fv }) {
    const T = days / 365, mid = value(legs, S, T, iv) * SHARES;
    const options = legs.filter((l) => l.type !== "stock"), premium = value(options, S, T, iv) * SHARES;
    const cost = options.length * (COMMISSION + HALF_SPREAD * SHARES);
    const entry = mid + cost; // what a held trade has to earn back; the payoff chart ignores interest
    const pnl = (x) => payoff(legs, x) * SHARES - entry;
    const ks = [...new Set(options.map((l) => l.K))].sort((a, b) => a - b);
    const slope = legs.reduce((a, l) => a + (l.type === "put" ? 0 : l.side), 0);
    const ends = [0, ...ks].map(pnl);
    const maxProfit = slope > 0 ? Infinity : Math.max(...ends), maxLoss = slope < 0 ? Infinity : -Math.min(...ends);
    // breakevens: the payoff is straight between strikes
    const xs = [0, ...ks, ks[ks.length - 1] + S * 10];
    const zeros = (f) => xs.slice(1).flatMap((x, i) => {
      const a = f(xs[i]), b = f(x); return a * b < 0 ? [xs[i] + (x - xs[i]) * a / (a - b)] : [];
    });
    const be = zeros(pnl);
    // the chance of profit counts interest on the entry cost, as the simulation does
    const net = (x) => pnl(x) - entry * (Math.exp(RATE * T) - 1), netZeros = zeros(net);
    const below = (x, v) => cdf((Math.log(x / S) - (RATE - v * v / 2) * T) / (v * Math.sqrt(T)));
    const chance = (v) => {
      const cuts = [0, ...netZeros, Infinity]; let p = 0;
      for (let i = 1; i < cuts.length; i++) {
        const m = cuts[i] === Infinity ? Math.max(cuts[i - 1], ks[ks.length - 1]) + S : (cuts[i - 1] + cuts[i]) / 2;
        if (net(m) > 0) p += (cuts[i] === Infinity ? 1 : below(cuts[i], v)) - (cuts[i - 1] === 0 ? 0 : below(cuts[i - 1], v));
      }
      return p;
    };
    const g = { delta: 0, theta: 0, vega: 0 };
    for (const l of legs) { const x = greeks(l.type, S, l.K, T, iv); for (const n in g) g[n] += l.side * x[n] * SHARES; }
    return { T, mid, premium, cost, entry, pnl, maxProfit, maxLoss, breakevens: be, chanceMarket: chance(iv), chance: chance(fv),
      fair: value(legs, S, T, fv) * SHARES, edge: value(legs, S, T, fv) * SHARES - mid - cost, greeks: g,
      density: (x, v) => x <= 0 ? 0 : pdf((Math.log(x / S) - (RATE - v * v / 2) * T) / (v * Math.sqrt(T))) / (x * v * Math.sqrt(T)) };
  }

  const MAX_DAYS = 90;
  // Fixed random draws, reused while a slider moves so the picture changes smoothly.
  function draws(paths, seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const half = paths / 2, z = new Float32Array(paths * MAX_DAYS);
    for (let i = 0; i < half * MAX_DAYS; i += 2) {
      const r = Math.sqrt(-2 * Math.log(1 - u())), w = 2 * Math.PI * u();
      z[i] = r * Math.cos(w); if (i + 1 < half * MAX_DAYS) z[i + 1] = r * Math.sin(w);
    }
    for (let i = 0; i < half * MAX_DAYS; i++) z[half * MAX_DAYS + i] = -z[i]; // mirrored paths
    return z;
  }

  // Prices follow the forecast volatility; the option is marked each day at implied volatility.
  function simulate({ legs, S, days, iv, fv, target, stop }, z) {
    const paths = z.length / MAX_DAYS, dt = 1 / 365, n = days, A = analyze({ legs, S, days, iv, fv });
    const drift = (RATE - fv * fv / 2) * dt, vol = fv * Math.sqrt(dt), basis = Math.abs(A.premium); // exit rules go by the premium, shares or not
    // value of the position on a grid of prices, for every day
    const G = 256, w = Math.max(fv, iv) * Math.sqrt(days / 365) * 5 + 0.05, lo = -w, step = 2 * w / (G - 1);
    const grid = new Float32Array((n + 1) * G);
    for (let d = 1; d <= n; d++) for (let i = 0; i < G; i++)
      grid[d * G + i] = value(legs, S * Math.exp(lo + i * step), (n - d) / 365, iv) * SHARES;
    const up = target ? basis * target / 100 : Infinity, down = stop ? -basis * stop / 100 : -Infinity;
    const hold = new Float32Array(paths), rules = new Float32Array(paths), exitDay = new Uint8Array(paths), why = new Uint8Array(paths);
    const X = new Float32Array(paths * (n + 1)); // log price moves, kept for the chart
    let e1 = 0, e2 = 0, held = 0;
    for (let p = 0; p < paths; p++) {
      let x = 0, done = 0; const o = p * MAX_DAYS, q = p * (n + 1);
      for (let d = 1; d <= n; d++) {
        x += drift + vol * z[o + d - 1]; X[q + d] = x;
        if (!done && d < n) {
          let f = (x - lo) / step; f = f < 0 ? 0 : f > G - 1.001 ? G - 1.001 : f;
          const i = f | 0, v = grid[d * G + i] + (f - i) * (grid[d * G + i + 1] - grid[d * G + i]), gain = v - A.mid;
          if (gain >= up || gain <= down) {
            rules[p] = v * Math.exp(-RATE * d * dt) - A.mid - 2 * A.cost; exitDay[p] = d; why[p] = gain >= up ? 1 : 2; done = 1;
          }
        }
      }
      hold[p] = payoff(legs, S * Math.exp(x)) * SHARES * Math.exp(-RATE * A.T) - A.mid - A.cost;
      if (!done) { rules[p] = hold[p]; exitDay[p] = n; }
      e1 += hold[p]; e2 += rules[p]; held += exitDay[p];
    }
    const sum = (r, mean) => {
      const s = Float32Array.from(r).sort(), k = Math.max(1, Math.round(paths * 0.05));
      let t = 0, win = 0, sq = 0; for (let i = 0; i < k; i++) t += s[i];
      for (let i = 0; i < paths; i++) { if (r[i] > 0) win++; sq += (r[i] - mean) ** 2; }
      return { mean, se: Math.sqrt(sq / paths / paths), median: s[paths >> 1], worst: t / k, win: win / paths, lo: s[Math.floor(paths * 0.01)], hi: s[Math.floor(paths * 0.99)] };
    };
    return { paths, n, X, hold, rules, exitDay, why, holdStats: sum(hold, e1 / paths), ruleStats: sum(rules, e2 / paths), avgDays: held / paths, analysis: A };
  }

  root.Engine = { price, greeks, value, payoff, analyze, draws, simulate, cdf, RATE, SHARES, MAX_DAYS };
  if (typeof module !== "undefined") module.exports = root.Engine;
})(typeof window !== "undefined" ? window : globalThis);
