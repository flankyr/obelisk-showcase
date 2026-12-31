(function () {
  "use strict";
  const E = window.Engine, $ = (id) => document.getElementById(id), S = 100;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const usd = (x, sign) => !isFinite(x) ? "Unlimited" : (x < -0.5 ? "-" : sign && x > 0.5 ? "+" : "") + "$" + Math.abs(Math.round(x)).toLocaleString("en-US");
  const pct = (x, d = 0) => (x * 100).toFixed(d) + "%";
  const spct = (x) => (x >= 0.0005 ? "+" : "") + pct(x, 1);
  const tone = (x) => x > 0.5 ? "gain" : x < -0.5 ? "loss" : "";

  // ---------- theme ----------
  const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : !matchMedia("(prefers-color-scheme: light)").matches; };
  const themeLabel = () => { $("theme").textContent = dark() ? "Light theme" : "Dark theme"; };
  $("theme").onclick = () => {
    const t = dark() ? "light" : "dark"; document.documentElement.dataset.theme = t;
    try { localStorage.setItem("obelisk-theme", t); } catch (e) { /* private window */ }
    themeLabel(); drawSim(1);
  };
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { themeLabel(); drawSim(1); });

  // ---------- tooltip ----------
  const tip = $("tip");
  function showTip(e, html) {
    tip.innerHTML = html; tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX + 16)) + "px";
    tip.style.top = Math.max(8, e.clientY - h - 14) + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  addEventListener("scroll", hideTip, { passive: true });

  function radios(box, pick) {
    const all = () => [...box.querySelectorAll('[role="radio"]')];
    const choose = (b) => { all().forEach((x) => { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); pick(b); };
    box.addEventListener("click", (e) => { const b = e.target.closest('[role="radio"]'); if (b) choose(b); });
    box.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const l = all(), b = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; b.focus(); choose(b);
    });
    all().forEach((b) => { b.tabIndex = b.getAttribute("aria-checked") === "true" ? 0 : -1; });
  }

  // ---------- state ----------
  const C = (K, side) => ({ type: "call", K, side }), P = (K, side) => ({ type: "put", K, side });
  const TRADES = {
    covered: { name: "Covered call", about: "Holds 100 shares and sells a call on them. The premium is income, and it caps the gain.", legs: [{ type: "stock", side: 1 }, C(105, -1)] },
    csp: { name: "Cash-secured put", about: "Sells a put with the cash set aside to buy the shares. It profits if the stock does not fall much.", legs: [P(95, -1)] },
    condor: { name: "Iron condor", about: "Sells a put spread and a call spread. It profits if the stock stays between them.", legs: [P(86, 1), P(92, -1), C(108, -1), C(114, 1)] },
    putspread: { name: "Put credit spread", about: "Sells a put and buys a lower one. It profits if the stock does not fall much.", legs: [P(88, 1), P(95, -1)] },
    callspread: { name: "Call debit spread", about: "Buys a call and sells a higher one. It profits if the stock rises.", legs: [C(100, 1), C(108, -1)] },
    call: { name: "Long call", about: "Buys a call. It profits if the stock rises past the breakeven.", legs: [C(104, 1)] },
    straddle: { name: "Long straddle", about: "Buys a call and a put at one strike. It profits from a big move either way.", legs: [C(100, 1), P(100, 1)] },
  };
  const st = { trade: "condor", days: 45, iv: 25, fv: 21, target: 50, stop: 100, view: "rules", seed: 7 };
  const input = () => ({ legs: TRADES[st.trade].legs, S, days: st.days, iv: st.iv / 100, fv: st.fv / 100, target: st.target, stop: st.stop });
  const hasShares = () => TRADES[st.trade].legs.some((l) => l.type === "stock");
  let A, R, z = E.draws(4000, st.seed);

  $("strategies").innerHTML = Object.entries(TRADES).map(([k, t]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${k === st.trade}">${t.name}</button>`).join("");
  radios($("strategies"), (b) => { st.trade = b.dataset.k; update(); play(); });
  for (const k of ["days", "iv", "fv", "target", "stop"]) { $(k).value = st[k]; $(k).addEventListener("input", () => { st[k] = +$(k).value; update(); }); }
  $("match").onclick = () => { st.fv = st.iv; $("fv").value = st.fv; update(); };
  $("run").onclick = () => { st.seed = (st.seed * 48271) % 2147483647; z = E.draws(4000, st.seed); update(); play(); };

  function update() {
    A = E.analyze(input()); R = E.simulate(input(), z);
    for (const k of ["days", "iv", "fv", "target", "stop"]) { const i = $(k); i.style.setProperty("--fill", (i.value - i.min) / (i.max - i.min) * 100 + "%"); }
    $("o-days").textContent = st.days; $("o-iv").textContent = st.iv + "%"; $("o-fv").textContent = st.fv + "%";
    const basis = hasShares() ? "premium" : A.mid >= 0 ? "debit" : "credit";
    $("o-target").textContent = st.target ? st.target + "% of " + basis : "Off"; $("o-stop").textContent = st.stop ? st.stop + "% of " + basis : "Off";
    stopAnim(); drawPayoff(); drawStats(); drawReading(); drawSim(1); drawTable();
  }

  // ---------- numbers ----------
  function drawStats() {
    const g = A.greeks, rows = [
      hasShares() ? ["Cost", usd(A.mid), "100 shares less " + usd(-A.premium) + " premium"] : [A.mid >= 0 ? "Debit" : "Credit", usd(Math.abs(A.mid)), "per contract"],
      ["Max profit", usd(A.maxProfit), ""],
      ["Max loss", usd(A.maxLoss), st.trade === "covered" || st.trade === "csp" ? "if the stock goes to $0" : ""],
      ["Chance of profit", pct(A.chance), pct(A.chanceMarket) + " at market odds"],
      ["Theoretical edge", `<span class="${tone(A.edge)}">${usd(A.edge, true)}</span>`, "after " + "$" + A.cost.toFixed(2) + " costs"],
      ["Theta", usd(g.theta, true), "a day"],
      ["Vega", usd(g.vega, true), "per volatility point"],
    ];
    $("stats").innerHTML = rows.map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}${c ? `<small>${c}</small>` : ""}</dd></div>`).join("");
  }
  function drawReading() {
    const t = TRADES[st.trade], d = st.fv - st.iv; let s;
    if (d === 0) s = `Your forecast matches the market, so the trade is worth exactly what it costs. A ${pct(A.chance)} chance of profit still leaves an edge of ${usd(A.edge, true)}, which is the trading cost.`;
    else {
      const likes = A.greeks.vega > 0, more = d > 0;
      s = `You expect ${more ? "more" : "less"} movement than option prices assume. This trade ${likes === more ? "gains" : "loses"} from that, so its theoretical edge is ${usd(A.edge, true)}. The edge is only as good as the forecast.`;
      if ((likes === more) !== (A.fair > A.mid)) s = `You expect ${more ? "more" : "less"} movement than option prices assume. At these strikes that makes the theoretical edge ${usd(A.edge, true)}. The edge is only as good as the forecast.`;
    }
    $("trade-name").textContent = t.name; $("reading").textContent = t.about + " " + s;
  }

  // ---------- payoff chart with draggable strikes ----------
  const strikes = (legs) => legs.filter((l) => l.type !== "stock");
  let geo;
  function drawPayoff() {
    const box = $("payoff"), W = Math.max(300, box.clientWidth), small = W < 520, H = small ? 300 : 372, L = small ? 50 : 62, Rr = 12, T = 16, B = 58, focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.leg : null;
    const legs = TRADES[st.trade].legs, sd = Math.max(st.iv, st.fv) / 100 * Math.sqrt(A.T);
    const far = Math.max(...strikes(legs).map((l) => Math.abs(l.K - S))), half = Math.min(75, Math.max(16, 280 * sd, drag ? geo.half : far * 1.25));
    const x0 = S - half, x1 = S + half, xs = [];
    for (let i = 0; i <= 200; i++) xs.push(x0 + (x1 - x0) * i / 200);
    strikes(legs).forEach((l) => xs.push(l.K)); A.breakevens.forEach((b) => { if (b > x0 && b < x1) xs.push(b); }); xs.sort((a, b) => a - b);
    const today = (x) => (E.value(legs, x, A.T, st.iv / 100)) * 100 - A.entry;
    const ys = xs.map(A.pnl); let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys); const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
    const X = (v) => L + (v - x0) / (x1 - x0) * (W - L - Rr), Y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    geo = { half, x0, x1, inv: (px) => x0 + (px - L) / (W - L - Rr) * (x1 - x0), W, today };
    const line = (f) => xs.map((x, i) => (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(f(x)).toFixed(1)).join("");
    const area = line(A.pnl) + `L${X(x1)} ${Y(0)}L${X(x0)} ${Y(0)}Z`;
    const dmax = Math.max(...xs.map((x) => A.density(x, st.fv / 100))), base = H - B;
    const dens = "M" + X(x0) + " " + base + xs.map((x) => "L" + X(x).toFixed(1) + " " + (base - A.density(x, st.fv / 100) / dmax * (base - T) * 0.62).toFixed(1)).join("") + `L${X(x1)} ${base}Z`;
    const step = nice((hi - lo) / 5), ticks = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
    const xstep = nice((x1 - x0) / (small ? 4 : 7)), xt = []; for (let v = Math.ceil(x0 / xstep) * xstep; v <= x1; v += xstep) xt.push(v);
    // legs that share a strike move together
    const groups = []; legs.forEach((l, i) => { if (l.type === "stock") return; const g = groups.find((q) => q.K === l.K && st.trade === "straddle"); g ? g.ids.push(i) : groups.push({ K: l.K, ids: [i], side: l.side, type: l.type }); });
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Payoff at expiry by stock price">
      <defs><clipPath id="up"><rect x="0" y="0" width="${W}" height="${Y(0)}"/></clipPath><clipPath id="dn"><rect x="0" y="${Y(0)}" width="${W}" height="${H}"/></clipPath></defs>
      ${ticks.map((v) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 9}" y="${Y(v) + 4}" text-anchor="end">${usd(v)}</text>`).join("")}
      <path d="${dens}" fill="rgb(var(--fog) / .2)"/>
      <path d="${area}" fill="var(--gain)" opacity=".22" clip-path="url(#up)"/><path d="${area}" fill="var(--loss)" opacity=".22" clip-path="url(#dn)"/>
      <line x1="${L}" x2="${W - Rr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--axis)"/>
      <path d="${line(today)}" fill="none" stroke="var(--text-3)" stroke-width="1.8" stroke-dasharray="6 5"/>
      <path d="${line(A.pnl)}" fill="none" stroke="var(--text)" stroke-width="2.4" stroke-linejoin="round"/>
      ${A.breakevens.filter((b) => b > x0 && b < x1).map((b) => `<circle cx="${X(b)}" cy="${Y(0)}" r="4.5" fill="var(--panel)" stroke="var(--text)" stroke-width="2"/>`).join("")}
      ${xt.map((v) => `<text x="${X(v)}" y="${H - 6}" text-anchor="middle">$${Math.round(v)}</text>`).join("")}
      <line id="cross" y1="${T}" y2="${base}" stroke="var(--text-2)" visibility="hidden"/>
      <rect id="hit" x="${L}" y="${T}" width="${W - L - Rr}" height="${base - T}" fill="transparent"/>
      <line x1="${L}" x2="${W - Rr}" y1="${base}" y2="${base}" stroke="var(--axis)"/>
      ${groups.map((g) => { const who = g.ids.length > 1 ? "Call and put" : (g.side > 0 ? "Buy " : "Sell ") + g.type; return `<g class="handle" data-leg="${g.ids.join()}" tabindex="0" role="slider" aria-label="${who} strike" aria-valuemin="${Math.ceil(x0)}" aria-valuemax="${Math.floor(x1)}" aria-valuenow="${g.K}" aria-valuetext="$${g.K}">
        <line x1="${X(g.K)}" x2="${X(g.K)}" y1="${T + 6}" y2="${base}" stroke="var(--brass)" stroke-width="1.4" opacity=".55"/>
        <rect x="${X(g.K) - 20}" y="${base - 26}" width="40" height="56" fill="transparent"/><circle class="knob" cx="${X(g.K)}" cy="${base}" r="9.5"/>
        <text x="${X(g.K)}" y="${base + 27}" text-anchor="middle">${g.K}</text></g>`; }).join("")}
    </svg>`;
    const svg = box.firstElementChild, px = (e) => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    const hit = svg.querySelector("#hit"), cross = svg.querySelector("#cross");
    hit.onpointermove = (e) => { const v = geo.inv(px(e)); cross.setAttribute("x1", X(v)); cross.setAttribute("x2", X(v)); cross.setAttribute("visibility", "visible"); showTip(e, `<b>Stock at $${v.toFixed(2)}</b>At expiry ${usd(A.pnl(v), true)}<br>Today ${usd(today(v), true)}`); };
    hit.onpointerleave = () => { cross.setAttribute("visibility", "hidden"); hideTip(); };
    svg.querySelectorAll(".handle").forEach((h) => {
      h.onpointerdown = (e) => { e.preventDefault(); hideTip(); drag = h.dataset.leg; h.classList.add("on"); h.focus({ preventScroll: true }); };
      h.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); move(h.dataset.leg, legs[+h.dataset.leg.split(",")[0]].K + d); };
      if (h.dataset.leg === (drag || focus)) { h.focus({ preventScroll: true }); if (drag) h.classList.add("on"); }
    });
  }
  let drag = null;
  function move(ids, K) {
    const legs = TRADES[st.trade].legs, id = ids.split(",").map(Number); K = Math.round(K);
    let lo = Math.ceil(geo.x0) + 1, hi = Math.floor(geo.x1) - 1;
    if (id.length === 1) { const i = 0, n = [legs[id[0]].K, ...strikes(legs).filter((l) => l !== legs[id[0]]).map((l) => l.K)]; // keep the strikes in order
      const sorted = [...n].sort((a, b) => a - b), k = sorted.indexOf(n[i]); if (k > 0) lo = sorted[k - 1] + 1; if (k < n.length - 1) hi = sorted[k + 1] - 1; }
    K = Math.max(lo, Math.min(hi, K)); if (legs[id[0]].K === K) return;
    id.forEach((i) => { legs[i].K = K; }); update();
  }
  addEventListener("pointermove", (e) => { if (drag === null) return; const r = $("payoff").firstElementChild.getBoundingClientRect(); move(drag, geo.inv((e.clientX - r.left) / r.width * geo.W)); });
  const drop = () => { if (drag === null) return; drag = null; drawPayoff(); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  function nice(x) { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return Math.max(1, (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p); }

  // ---------- simulation ----------
  let raf = 0;
  const stopAnim = () => { cancelAnimationFrame(raf); raf = 0; };
  function play() {
    stopAnim(); if (calm) return drawSim(1);
    const t0 = performance.now(), ms = 2200;
    (function f(t) { const u = Math.min(1, Math.max(0, (t - t0) / ms)); drawSim(u); raf = u < 1 ? requestAnimationFrame(f) : 0; })(t0);
  }
  function canvas(id) {
    const c = $(id), d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.font = '13px "Hanken", system-ui, sans-serif'; return { g, w, h };
  }
  let bands, bandsFor, hx;
  function percentiles() { // every fourth path is enough for the bands
    if (bandsFor === R) return bands; bandsFor = R; const n = R.n, m = Math.floor(R.paths / 4), b = new Float32Array(m);
    bands = []; for (let d = 0; d <= n; d++) { for (let p = 0; p < m; p++) b[p] = R.X[p * 4 * (n + 1) + d]; b.sort(); bands.push([.05, .25, .5, .75, .95].map((q) => S * Math.exp(b[Math.floor(q * (m - 1))]))); }
    return bands;
  }
  function drawSim(u) {
    if (!R) return; const n = R.n, day = Math.round(u * n), rules = st.view === "rules", b = percentiles();
    { // paths
      const { g, w, h } = canvas("paths"), L = 44, B = 24, T = 8, end = b[n], span = Math.max(end[4] - S, S - end[0]) * 1.45, lo = S - span, hi = S + span;
      const X = (d) => L + d / n * (w - L - 6), Y = (v) => T + (hi - v) / (hi - lo) * (h - T - B);
      g.fillStyle = css("--text-3"); g.strokeStyle = css("--line"); g.lineWidth = 1; g.textAlign = "right"; g.textBaseline = "middle";
      const s = nice(span / 2.5); for (let v = Math.ceil(lo / s) * s; v <= hi; v += s) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - 6, Y(v)); g.stroke(); g.fillText("$" + v, L - 8, Y(v)); }
      g.textBaseline = "alphabetic"; g.textAlign = "left"; g.fillText("Today", L, h - 4); g.textAlign = "right"; g.fillText("Day " + n, w - 6, h - 4);
      g.save(); g.beginPath(); g.rect(L, T, w - L, h - T - B); g.clip();
      const fog = css("--fog"); [[0, 4, .13], [1, 3, .2]].forEach(([i, j, a]) => { g.fillStyle = `rgb(${fog} / ${a})`; g.beginPath(); for (let d = 0; d <= day; d++) g.lineTo(X(d), Y(b[d][i])); for (let d = day; d >= 0; d--) g.lineTo(X(d), Y(b[d][j])); g.fill(); });
      const dots = []; g.lineWidth = 1; g.strokeStyle = `rgb(${fog} / .5)`;
      for (let k = 0; k < 70; k++) { const p = k * 57 % R.paths, q = p * (n + 1), last = rules ? Math.min(day, R.exitDay[p]) : day;
        g.beginPath(); for (let d = 0; d <= last; d++) g.lineTo(X(d), Y(S * Math.exp(R.X[q + d]))); g.stroke();
        if (rules && R.why[p] && R.exitDay[p] <= day) dots.push([X(last), Y(S * Math.exp(R.X[q + last])), R.why[p]]); }
      g.strokeStyle = css("--text"); g.lineWidth = 2.2; g.beginPath(); for (let d = 0; d <= day; d++) g.lineTo(X(d), Y(b[d][2])); g.stroke();
      const ga = css("--gain"), lo2 = css("--loss"), pan = css("--panel"); dots.forEach(([x, y, k]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = k === 1 ? ga : lo2; g.fill(); g.strokeStyle = pan; g.lineWidth = 1.5; g.stroke(); });
      g.restore(); $("day-label").textContent = u < 1 ? "Day " + day : rules ? "Dots mark a profit target or stop" : "Middle 50% and 90% shaded";
    }
    { // outcomes
      const { g, w, h } = canvas("hist"), L = 42, B = 24, T = 26, r = rules ? R.rules : R.hold, stat = rules ? R.ruleStats : R.holdStats, H = R.holdStats;
      const lo = Math.min(H.lo, R.ruleStats.lo), hi = Math.max(H.hi, R.ruleStats.hi, 1), N = 40, bw = (hi - lo) / N, bins = new Float32Array(N), full = new Float32Array(N);
      for (let p = 0; p < R.paths; p++) { const i = Math.max(0, Math.min(N - 1, Math.floor((r[p] - lo) / bw))); full[i]++; if ((rules ? R.exitDay[p] : n) <= day) bins[i]++; }
      const top = Math.max(...full) / R.paths * 1.06, X = (v) => L + (v - lo) / (hi - lo) * (w - L - 6), Y = (v) => T + (1 - v / top) * (h - T - B);
      g.lineWidth = 1; g.textAlign = "right"; g.textBaseline = "middle"; g.fillStyle = css("--text-3"); g.strokeStyle = css("--line");
      const s = [.02, .05, .1, .2, .25].find((q) => top / q < 5) || .25; for (let v = 0; v <= top; v += s) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - 6, Y(v)); g.stroke(); g.fillText(pct(v), L - 8, Y(v)); }
      const ga = css("--gain"), ls = css("--loss"); for (let i = 0; i < N; i++) if (bins[i]) { g.fillStyle = lo + (i + .5) * bw >= 0 ? ga : ls; const x = X(lo + i * bw), y = Y(bins[i] / R.paths); g.fillRect(x + 1, y, Math.max(1, (w - L - 6) / N - 2), Y(0) - y); }
      g.fillStyle = css("--text-3"); g.textBaseline = "alphabetic"; g.textAlign = "center"; const xs = nice((hi - lo) / 4); for (let v = Math.ceil(lo / xs) * xs; v <= hi; v += xs) if (X(v) > L + 14 && X(v) < w - 24) g.fillText(usd(v), X(v), h - 4);
      if (u === 1) { const x = X(stat.mean); g.strokeStyle = css("--text"); g.lineWidth = 1.6; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x, T - 6); g.lineTo(x, Y(0)); g.stroke(); g.setLineDash([]); g.fillStyle = css("--text"); g.textAlign = x > w - 130 ? "right" : "left"; g.fillText("Average " + usd(stat.mean, true), x + (x > w - 130 ? -7 : 7), 14); }
      hx = { L, w, lo, bw, N, full };
    }
  }
  $("hist").onpointermove = (e) => { const r = e.target.getBoundingClientRect(), i = Math.floor((e.clientX - r.left - hx.L) / (hx.w - hx.L - 6) * hx.N); if (i < 0 || i >= hx.N) return hideTip(); showTip(e, `<b>${usd(hx.lo + i * hx.bw, true)} to ${usd(hx.lo + (i + 1) * hx.bw, true)}</b>${pct(hx.full[i] / R.paths, 1)} of paths`); };
  $("paths").onpointermove = (e) => { const r = e.target.getBoundingClientRect(), d = Math.round((e.clientX - r.left - 44) / (r.width - 50) * R.n); if (d < 0 || d > R.n) return hideTip(); const b = percentiles()[d]; showTip(e, `<b>Day ${d}</b>Median $${b[2].toFixed(2)}<br>Middle 50%: $${b[1].toFixed(0)} to $${b[3].toFixed(0)}<br>Middle 90%: $${b[0].toFixed(0)} to $${b[4].toFixed(0)}`); };
  $("hist").onpointerleave = $("paths").onpointerleave = hideTip;
  radios(document.querySelector(".sim-body .tabs"), (b) => { st.view = b.dataset.view; play(); });

  function drawTable() {
    const h = R.holdStats, r = R.ruleStats, m = (x) => `<td class="b">${usd(x.mean, true)} <small>±${usd(x.se)}</small></td>`;
    $("compare").innerHTML = `<thead><tr><th scope="col"></th><th scope="col">Average result</th><th scope="col">Chance of profit</th><th scope="col">Median</th><th scope="col">Worst 5%, average</th><th scope="col">Days held</th></tr></thead><tbody>
      <tr><td>Hold to expiry</td>${m(h)}<td>${pct(h.win)}</td><td>${usd(h.median, true)}</td><td>${usd(h.worst, true)}</td><td>${R.n}</td></tr>
      <tr><td>Exit rules</td>${m(r)}<td>${pct(r.win)}</td><td>${usd(r.median, true)}</td><td>${usd(r.worst, true)}</td><td>${R.avgDays.toFixed(0)}</td></tr></tbody>`;
  }

  // ---------- research ----------
  const EXITS = [
    ["Expiry", "Theta is already in these results: bought options pay it and sold options collect it. All 25 cash-secured puts and covered calls made money, as holding the fund did."],
    ["50% profit", "Wins more often in all 105 trades, but the average falls in all 62 that made money when held. The largest gains are cut short and the bid-ask spread is paid twice."],
    ["50% profit or stop", "The stop is half the price paid, or twice the credit received. 39 of the 43 trades that lost when held lose less. All 62 that made money make less."],
    ["Half the time", "Half the days, with nothing else decided. Less time decay, and less time for the move that pays for it."],
    ["Best exit, in hindsight", "The exit with the best average for each trade out of up to ten, chosen after seeing all 18 years. Nobody could have known it, and still none clearly beat the fund."],
  ];
  const D = window.RESEARCH.map(([name, delta, days, n, ...x]) => ({ name, delta, days, n, x: x.map(([mean, se, win, over, overSe, held, rule]) => ({ mean, se, win, over, overSe, held, rule })) }));
  const view = { mode: "raw", days: 0, exit: 0 }, at = (d) => d.x[view.exit];
  $("exit").innerHTML = EXITS.map(([t], i) => `<button type="button" role="radio" data-x="${i}" aria-checked="${i === 0}">${t}</button>`).join("");
  $("expiry").innerHTML = [0, 14, 30, 45, 60, 90].map((d) => `<button type="button" role="radio" data-d="${d}" aria-checked="${d === 0}">${d ? d + " days" : "All expiries"}</button>`).join("");
  let W, dots; const H = 440, L = 50, Rr = 14, T = 26, B = 46, X = (v) => L + v * (W - L - Rr), Y = (v) => T + (.3 - v) / .8 * (H - T - B);
  const verdict = (d) => { const q = at(d), [m, s] = view.mode === "raw" ? [q.mean, q.se] : [q.over, q.overSe]; return m > 2 * s ? 1 : m < -2 * s ? -1 : 0; };
  function buildScatter() {
  W = Math.max(300, $("scatter").clientWidth);
  $("scatter").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Win rate against average result for 105 option trades. The numbers are in the table below.">
    ${[.2, .1, 0, -.1, -.2, -.3, -.4, -.5].map((v) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--${v ? "line" : "axis"})" ${v ? "" : 'stroke-width="1.6"'}/><text x="${L - 9}" y="${Y(v) + 4}" text-anchor="end">${(v > 0 ? "+" : "") + Math.round(v * 100)}%</text>`).join("")}
    ${[0, .25, .5, .75, 1].map((v) => `<text x="${X(v)}" y="${H - 22}" text-anchor="${v === 1 ? "end" : "middle"}">${v * 100}%</text>`).join("")}<text x="${(W + L) / 2}" y="${H - 1}" text-anchor="middle">Winning trades</text><text x="${L}" y="11" id="y-name">Average result</text>
    ${D.map((d, i) => `<g class="dot" data-i="${i}"><circle r="15" fill="transparent"/><circle class="v" r="${W < 520 ? 5 : 6.5}" stroke-width="1.8"/></g>`).join("")}</svg>`;
  dots = [...document.querySelectorAll(".dot")];
  dots.forEach((g, i) => { const d = D[i]; g.onpointermove = g.onclick = (e) => { const q = at(d); showTip(e, `<b>${d.name}, ${d.delta} delta, ${d.days} days</b>${d.n.toLocaleString("en-US")} trades, ${pct(q.win)} won<br>Average ${spct(q.mean)} ±${pct(q.se, 1)}<br>Against the fund ${spct(q.over)} ±${pct(q.overSe, 1)}<br>Held ${Math.round(q.held)} days on average${q.rule ? "<br>Best exit: " + q.rule : ""}`); }; g.onpointerleave = hideTip; });
  drawResearch();
  }
  function drawResearch() {
    const c = { 1: 0, 0: 0, "-1": 0 };
    dots.forEach((g, i) => { const d = D[i], on = !view.days || d.days === view.days, v = verdict(d); if (on) c[v]++;
      g.style.transform = `translate(${X(at(d).win)}px, ${Y(view.mode === "raw" ? at(d).mean : at(d).over)}px)`; g.style.opacity = on ? 1 : .07; g.style.pointerEvents = on ? "" : "none";
      const k = g.lastElementChild, col = v > 0 ? "var(--gain)" : v < 0 ? "var(--loss)" : "var(--text-3)"; k.style.fill = v ? col : "var(--panel)"; k.style.stroke = v ? "var(--panel)" : col; });
    const w = view.mode === "raw" ? ["clearly made money", "no clear result", "clearly lost money"] : ["clearly beat the fund", "no clear difference", "clearly did worse"];
    $("tally").innerHTML = `<span><i style="background:var(--gain)"></i><b>${c[1]}</b>${w[0]}</span><span><i style="border:2px solid var(--text-3)"></i><b>${c[0]}</b>${w[1]}</span><span><i style="background:var(--loss)"></i><b>${c[-1]}</b>${w[2]}</span>`;
    $("y-name").textContent = view.mode === "raw" ? "Average result" : "Average result minus the fund's";
    $("finding").textContent = EXITS[view.exit][1];
  }
  radios($("mode"), (b) => { view.mode = b.dataset.mode; drawResearch(); }); radios($("expiry"), (b) => { view.days = +b.dataset.d; drawResearch(); });
  function drawNumbers() {
    $("research-table").innerHTML = "<thead><tr>" + ["Trade", "Delta", "Days", "Trades", "Held", "Won", "Average", "Against the fund"].map((x) => `<th scope="col">${x}</th>`).join("") + "</tr></thead><tbody>" + D.map((d) => { const q = at(d); return `<tr><td>${d.name}</td><td>${d.delta}</td><td>${d.days}</td><td>${d.n.toLocaleString("en-US")}</td><td>${Math.round(q.held)}</td><td>${pct(q.win)}</td><td>${spct(q.mean)} ±${pct(q.se, 1)}</td><td>${spct(q.over)} ±${pct(q.overSe, 1)}</td></tr>`; }).join("") + "</tbody>";
  }
  radios($("exit"), (b) => { view.exit = +b.dataset.x; drawResearch(); drawNumbers(); }); drawNumbers();

  // ---------- video chapters ----------
  const film = $("film"), CH = [["Screener", 6.6], ["Trade analyzer", 33.6], ["Pricing engine", 42.6], ["Volatility surface", 57.1], ["Monte Carlo", 70.6], ["Exit rules", 76.5], ["Backtest", 88], ["Tests", 107.3]];
  $("chapters").innerHTML = CH.map(([n, t]) => `<li><button type="button" data-t="${t}">${n}<span>${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}</span></button></li>`).join("");
  $("chapters").onclick = (e) => { const b = e.target.closest("button"); if (b) { if (!unmute.hidden) soundOn(); film.currentTime = +b.dataset.t; film.play().catch(() => {}); } };
  film.ontimeupdate = () => { let k = -1; CH.forEach(([, t], i) => { if (film.currentTime >= t - .05) k = i; }); [...$("chapters").querySelectorAll("button")].forEach((b, i) => b.setAttribute("aria-current", i === k)); };

  // the README's video button lands here. Browsers only let a video start by itself when it's muted, so offer the sound
  const unmute = $("unmute"), soundOn = () => { film.muted = false; unmute.hidden = true; };
  if (location.hash === "#video") { film.muted = true; film.play().then(() => { unmute.hidden = !film.muted; }).catch(() => { film.muted = false; }); }
  unmute.onclick = soundOn; film.onvolumechange = () => { if (!film.muted) unmute.hidden = true; };

  // ---------- start ----------
  themeLabel(); update(); buildScatter();
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth === wide) return; wide = innerWidth; stopAnim(); drawPayoff(); drawSim(1); buildScatter(); }); if (document.fonts) document.fonts.ready.then(() => { if (!raf) drawSim(1); });
  if (!calm && "IntersectionObserver" in window) { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .4 }); o.observe(document.querySelector(".sim-body")); }
})();
