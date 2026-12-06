# Next Aisle

**Paste a grocery list, get it back in the order you walk the store, with the shelf for each item.**

![Paste the list, follow it stop by stop, text Mom what was missing](docs/screens.png)

Every week my mom texts me the grocery list for our ALDI. She tries to order it from the entrance to the checkout, but I still spent most of each trip hunting for things. ALDI doesn't publish where items sit in each store, so I made the map myself: I walked the store and took almost 200 photos and a video of the aisles, coolers and freezer doors, then turned them into a map of 19 sections and 211 items (170 of them confirmed in the photos), each with a shelf hint like *"orange L'oven Fresh bag on the bottom shelf."*

Mom's side doesn't change at all. She keeps texting the list the way she always has. I paste it in.

## What it does

- **Reads a real text message.** Handles `6 bananas ( green or less ripe)`, `Cream cheese 3`, `Milk 2 gallons`, emoji, bullets, checkboxes, and lists typed on one line with commas. Notes in parentheses show up as "Mom's note."
- **Routes it.** Each item gets a store section and a shelf hint, then the list is sorted into walking order.
- **One item at a time.** A big "next up" card shows the section sign, the item, the quantity and exactly where to look. *Got it*, *Can't find it*, or *Come back to it*.
- **Learns the store.** Tap *It was somewhere else* (or *Found it here* for an item it doesn't know yet), pick the section and add a shelf note. That spot is used every week after, even when Mom words the item differently.
- **Is honest about what it knows.** Every item is marked *From your photos*, *Best guess* (a section not photographed yet), *You saved*, or *Not mapped*.
- **Texts Mom before checkout.** The summary lists what was missing and opens Messages with a ready-to-send note.
- **Works offline and installs like an app.** A service worker caches everything, since signal inside the store is bad. On iPhone: Share → Add to Home Screen.
- **Tracks trip time,** so I can see whether it actually makes shopping faster.

## How it works

```
text message ──► parse.js ──► match.js ─────────────► route.js ──► app.js
                 qty, unit,   1. spots you saved      sort by       next-up card,
                 notes,       2. catalog: aliases,    walking       list, teach,
                 noise        plurals, typos          order         summary
                              3. unknown
```

- **`src/parse.js`** pulls quantity, unit and notes out of each line with a few targeted regexes, and is careful about numbers that are part of the name (`2% milk`, `Diapers size 4`).
- **`src/match.js`** scores every alias of every catalog item against the item's words. The most specific alias that fully fits wins, so *gluten free cake mix* beats *cake mix*, and *honey wheat bread* beats both *honey* and *bread*. Plurals are folded by a small stemmer, typos are absorbed with a bounded edit distance (`bananna`, `yoghurt`), and abbreviations match by prefix (`choc chip cookies`). Saved spots are checked first, but a saved spot for *milk* never overrides a more specific match like *coconut milk*.
- **`src/route.js`** sorts by section order, then shelf order within the section, then the order Mom wrote.
- **`src/store-frankfort.js`** is the store map: sections in walking order, and items with aliases, shelf hints, and whether the photos confirmed the spot.
- No framework and no backend. Plain ES modules, `localStorage` for saved spots (with a copy/paste backup), and a service worker for offline use.

## Run it

```bash
npm install        # only needed for the single-file build
npm start          # http://localhost:5173
npm test           # node's built-in test runner, includes Mom's real lists
npm run build      # dist/next-aisle.html, the whole app in one file
```

## Put it on your phone

1. Push the repo to GitHub, then go to **Settings → Pages**, set *Source* to **Deploy from a branch**, pick `main` and `/ (root)`, and save.
2. Open `https://<your-username>.github.io/next-aisle/` in Safari on the iPhone.
3. Tap **Share → Add to Home Screen**.

## What's next

- **AI for the leftovers.** Send only the items the map can't place to a language model, along with the section list, and show its guess as *Best guess* until it's confirmed in the store.
- **Photos to map.** Point a vision model at new aisle photos to fill in the dairy and meat sections automatically.
- **A share link for Mom** that opens the list already loaded, so there's no copy and paste.
- **More stores.** The store map is one file; a second ALDI is a second file.

The store photos are not in this repo because other shoppers are in them. The app only needs the map built from them.
