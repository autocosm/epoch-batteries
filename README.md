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

- **One source of truth.** Both interfaces read the same data files. Correct a value once and it updates everywhere.
- **Verified, cited answers.** Every value links back to the Epoch document and revision it came from. In production, Epoch engineering signs off on each value before it's published.
- **No generative AI at runtime.** AI tools are used behind the scenes to extract and cross-check documentation. The interfaces are plain, deterministic web pages with local search, and no chatbot.
- **Self-hostable.** Static HTML, CSS and JSON files, with no build step and no external services required. It runs on Epoch's own servers or inside Shopify.
- **Vendor-neutral.** The data is plain, documented JavaScript/JSON that anyone can maintain.

## Status

This is a **prototype for discussion**, built from Epoch's publicly published product information, read Nov 30, 2026. It includes 43 products (12V to 72V, including golf cart kits, GC2 modules, Ryobi mower kits, a recertified battery and one discontinued model kept for existing owners), 31 verified FAQs, 6 guided troubleshooting flows and 40 documented conflicts in Epoch's published documents.

Every product is stored as a standardized spec record (`data/specs/`). For the 32 products with a published datasheet or spec sheet, the values were extracted from the PDF (read Dec 1, 2026) and each one cites the page it is printed on. B1250B's values come from Epoch's 2022 product manual. In the Support Desk, the small page links beside each value open that page of the PDF. The other 10 products have no datasheet, so their values come from the product page and carry no page number.

It is not affiliated with or endorsed by Epoch Batteries. Product names and specifications belong to Epoch Batteries.

## Viewing

The pages load their data from `data/`, so they need to be served over HTTP. Browsers block data files on pages opened straight from disk.

- **Online:** use the GitHub Pages links above.
- **Locally:** from the repository folder, run `python3 -m http.server`, then open `http://localhost:8000/epoch-help-center.html`.
- **On Epoch's servers or in Shopify:** upload the two HTML files with the `assets/` and `data/` folders beside them. No build step and no external services are needed.

Fonts (Outfit and Crete Round) load from Google Fonts when online and fall back to system fonts offline.

- In the Help Center, the **Show prototype notes** toggle (bottom right) reveals reviewer annotations.
- Deep links work, for example `epoch-help-center.html#product/C12460A` or `epoch-support-desk.html#health`.

## Repository layout

```
epoch-help-center.html    customer interface (markup only)
epoch-support-desk.html   internal interface (markup only)
data/                     the shared knowledgebase, one JSON file per dataset
  meta.json               site and CDN base URLs, support contact, read date, file index
  specs/                  one standardized spec record per product, with page citations
    index.json            the product list, in display order
    <SKU>.spec.json       one record (format: schema/product-spec.schema.json)
  documents.json          registry of every Epoch document a value cites: revision, pages, sections
  conflicts.json          the conflict register in schema format (same I-numbers as issues.json)
  sources.json            other Epoch pages the interfaces link to (FAQ, articles, warranty)
  faqs.json               FAQ categories and verified answers
  flows.json              guided troubleshooting flows and customer wording
  warranty.json           warranty groups, exclusions and claim steps
  issues.json             conflicts found in Epoch's published documents
  articles.json           Epoch articles indexed for search
  bank-rules.json         voltage-match tolerances before connecting batteries
assets/
  kb-loader.js            loads data/*.json and the spec records, then starts the page's app script
  spec-adapter.js         formats a spec record for display, and exposes each value's citation
  tokens.css              shared design system: color ramps, semantic tokens, components, dark theme
  help.css, help-app.js   Help Center styles and logic
  desk.css, desk-app.js   Support Desk styles and logic
schema/                   draft standardized spec schema (see schema/README.md)
```

## Editing data

Edit the JSON files in `data/`, then reload the page. Both interfaces read the same files, so a correction shows up in both.

To change a product, edit its record in `data/specs/`. Each value carries its source (`doc`, `page`, `section` and the `printed` text), so a reviewer can check it without opening the PDF. Run `python3 schema/validate.py` afterwards: it checks every record against the schema and checks that every cited document is in `data/documents.json`. See [schema/README.md](schema/README.md) for the format.

## Design

- **Type:** Crete Round for headings and large figures; Outfit for interface and body text.
- **Color:** pine green with a lime "charge" accent, lake blue for info, amber for warnings, ember for errors, warm stone neutrals, and a full dark theme. The ramps are provisional. To apply Epoch's official brand colors, change only the ramp values at the top of `assets/tokens.css`.
- **Components:** read-only data sits in recessed, flat panels. Interactive cards are raised and lift on hover. Buttons are filled or outlined pills. Every interactive element has hover, press and keyboard-focus states.
