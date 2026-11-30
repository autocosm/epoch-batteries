# epoch-batteries

Sandbox for developing a support tool and knowledgebase for Epoch Batteries.

- [https://autocosm.github.io/epoch-batteries/epoch-help-center.html](https://autocosm.github.io/epoch-batteries/epoch-help-center.html)
- [https://autocosm.github.io/epoch-batteries/epoch-support-desk.html](https://autocosm.github.io/epoch-batteries/epoch-support-desk.html)

## Purpose

Epoch's product knowledge is spread across PDFs, FAQ pages, blog articles and the experience of a few senior support reps. Newer reps and customers can't quickly get a correct, model-specific answer. Common examples are which charger settings to use, why a bank shuts off when the inverter connects, how many batteries can go in parallel, and whether a battery is still under warranty. Some of Epoch's published documents also contradict each other.

This project explores a fix: **one structured, verified knowledgebase, presented through two interfaces.**

| Interface | Audience | What it does |
|---|---|---|
| **Help Center** (`epoch-help-center.html`) | Customers | Self-service. Customers search by question or model number, find their battery, and read plain-language specs and charger settings. Also has a runtime calculator, cold-weather and wiring guidance, verified FAQs, step-by-step fix-it guides that hand off to support with the customer's answers pre-filled, and a warranty checker. |
| **Support Desk** (`epoch-support-desk.html`) | Epoch support reps | The same data plus internal detail: BMS limits, Victron commissioning, a bank builder that checks wiring limits, a register of documentation conflicts, copy-ready verified answers, and call notes. |

## Principles

- **One source of truth.** Both interfaces read the same data file. Correct a value once and it updates everywhere.
- **Verified, cited answers.** Every value links back to the Epoch document and revision it came from. In production, Epoch engineering signs off on each value before it's published.
- **No generative AI at runtime.** AI tools are used behind the scenes to extract and cross-check documentation. The interfaces are plain, deterministic web pages with local search, and no chatbot.
- **Self-hostable.** Static HTML plus one data file, with no external services required. It runs on Epoch's own servers or inside Shopify.
- **Vendor-neutral.** The data is plain, documented JavaScript/JSON that anyone can maintain.

## Status

This is a **prototype for discussion**, built from Epoch's publicly published product information, read Nov 30, 2026. It includes 39 products (12V to 72V, including golf cart kits, GC2 modules, a recertified battery and one discontinued model kept for existing owners), 31 verified FAQs, 6 guided troubleshooting flows and 16 documented conflicts in Epoch's published documents. Each product links to the Epoch product page or datasheet its values came from.

It is not affiliated with or endorsed by Epoch Batteries. Product names and specifications belong to Epoch Batteries.

## Viewing

Open either HTML file in a browser. Each is a single self-contained file. Fonts (Outfit and Crete Round) load from Google Fonts when online and fall back to system fonts offline.

- In the Help Center, the **Show prototype notes** toggle (bottom right) reveals reviewer annotations.
- Deep links work, for example `epoch-help-center.html#product/C12460A` or `epoch-support-desk.html#health`.

## Repository layout

```
epoch-help-center.html    built customer interface (single file)
epoch-support-desk.html   built internal interface (single file)
src/
  data.js                 shared knowledgebase: products, charger profiles, limits, FAQs, flows, warranty rules, sources
  tokens.css              shared design system: color ramps, semantic tokens, component styles, dark theme
  help-head.html          Help Center markup and styles
  help-app.js             Help Center logic
  desk-head.html          Support Desk markup and styles
  desk-app.js             Support Desk logic
  build.py                inlines data.js and tokens.css into both single-file pages
```

## Building

Edit files in `src/`, then rebuild both pages:

```sh
python3 src/build.py
```

Don't edit the built HTML files directly; the next build overwrites them.

## Design

- **Type:** Crete Round for headings and large figures; Outfit for interface and body text.
- **Color:** pine green with a lime "charge" accent, lake blue for info, amber for warnings, ember for errors, warm stone neutrals, and a full dark theme. The ramps are provisional. To apply Epoch's official brand colors, change only the ramp values at the top of `src/tokens.css`.
- **Components:** read-only data sits in recessed, flat panels. Interactive cards are raised and lift on hover. Buttons are filled or outlined pills. Every interactive element has hover, press and keyboard-focus states.
