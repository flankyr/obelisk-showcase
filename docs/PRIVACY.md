# Privacy

Obelisk runs on your computer. There is no Obelisk server, no analytics and no
advertising, and the developer receives nothing about you or your trades.

## What stays on your computer

- Your local accounts, journal, Sandbox trades, settings and saved market data,
  in `%APPDATA%\Obelisk` (or the folder of an earlier version, which is kept).
- Account data and API keys, encrypted with a key that Windows protects for your
  user account. If Windows cannot provide encryption, they are stored
  unencrypted and Settings says so.
- `logs\backend.log`, restarted each time you open the app.

Uninstalling leaves this folder in place. Delete it to remove everything.

## What is sent, and to whom

Obelisk asks these services for data. Each one sees your IP address and the
symbols you look up, under its own privacy policy:

| Service | Why |
|---|---|
| Yahoo Finance | Quotes, option chains, prices, news, exchange rates |
| Massive | Option chains, only if you add your own API key |
| DoltHub | Past option chains for backtests |
| US Treasury | Interest rates |
| GitHub | Checks for a new version when the app opens |

"Send Feedback" opens a GitHub page in your browser with your text filled in, and
the app version, theme, platform and current screen if you leave that box ticked.
GitHub receives it when the page opens. It becomes a public issue only if you
submit it there.
