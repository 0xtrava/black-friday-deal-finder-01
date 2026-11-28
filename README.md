![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)
![rank](https://make.fun/badge/black-friday-deal-finder-01/0xtrava/black-friday-deal-finder-01/rank.svg)
![reward](https://make.fun/badge/black-friday-deal-finder-01/0xtrava/black-friday-deal-finder-01/reward.svg)

# DealHawk — Real Black Friday Deals, Checked Nov 28, 2026

[DealHawk on make.fun](https://make.fun/bounty/black-friday-deal-finder-01)

DealHawk is a static Black Friday and Cyber Monday deal finder. It lists **25 real deals** — TVs, audio, computers, smart home, home, gaming, Apple gear, toys and phones — each one found and checked on **Nov 28, 2026** by reading the price at the store's own product page, or in a deals source that names the store.

Every deal card shows the product, the store, a link to the product at that store, the sale price, the usual price, the discount and saving, when the price was checked, and the source it was read from. It also carries an honest verdict:

- **NEW LOW** — the lowest price ever seen for that item
- **STRONG** — a deep, genuine cut
- **GOOD** — worth it, but read the note: the headline saving may be inflated, the discount small, or a condition may apply

The finder has working search plus filters by category, store and discount, and sorting by biggest discount, biggest saving, lowest price, or new lows first. Where the same product was verified cheaper (or the same price) at another store, the card lists it under "Also at".

## How deals were checked

1. **Read the price at the store.** Every price was read on Nov 28, 2026 from the store's own product page, or from a deals source naming the store. The source is listed on each card.
2. **Check the usual price.** A "usual price" is only trusted if the store or a price tracker shows the item actually sold at it. When a list price looks inflated, the card says so — see the Samsung 9100 PRO 2TB.
3. **Give an honest verdict.** No deal is dressed up as a bargain it is not.

Prices can change or sell out during Black Friday week — always confirm at checkout.

## Run it

The site is plain static files under `app/` — no build step, no network loads, no framework. Serve it with any static server:

```sh
cd app && python3 -m http.server 8080
```

Then open <http://localhost:8080>. It works on desktop and on a phone.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `app/index.html` — page structure
- `app/style.css` — the site's own design (system fonts only)
- `app/deals.js` — the 25 verified deals and their check data
- `app/app.js` — rendering, search, filters and sorting
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — make.fun's dossier library, copied from the kit unchanged
- `screenshots/` — real renders of the site

## License

MIT. DealHawk is an independent finder and is not affiliated with Amazon, Best Buy, Target or Walmart.
