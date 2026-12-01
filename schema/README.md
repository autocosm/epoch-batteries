# Standardized spec schema (v0.1, draft)

This folder defines how Epoch product specs will be stored once they are extracted from Epoch's PDF datasheets and manuals, checked, and signed off. The same records can then do three jobs:

1. **Serve digital specs.** The Help Center, Support Desk, Shopify product pages and dealer feeds all read one record per model.
2. **Assemble standardized documents.** A datasheet template fills in from the record, so every model's datasheet has the same sections, the same units and the same wording.
3. **Track trust.** Every value records which document and page it came from, whether it has been checked, and any conflict with another document.

The Help Center and Support Desk now read these records directly from `data/specs/`, with the document registry in `data/documents.json` and the conflict register in `data/conflicts.json`. `assets/spec-adapter.js` formats each record for display. Nothing is stored twice: units, ranges and labels are formatted from the record when the page loads.

## Files

| File | What it is |
|---|---|
| `product-spec.schema.json` | One record per battery model. Also holds the shared definitions (`Quantity`, `SourceRef`, `Document`, `Conflict`, and others). |
| `documents.schema.json` | The registry of Epoch documents a value can cite: datasheets, manuals, product pages, FAQ, warranty. |
| `conflicts.schema.json` | The register of contradictions between documents, and how each one was resolved. |
| `validate.py` | Checks records against the schemas, and checks that every cited document is registered. With no arguments it checks the examples and everything the interfaces load (`data/specs/`, `data/documents.json`, `data/conflicts.json`). Run `python3 schema/validate.py`. Needs `pip install jsonschema`. |
| `examples/` | Three worked records extracted from real Epoch datasheets, plus a sample document registry and conflict register. |

The three examples were picked to cover the range of Epoch's documents:

- **`C24230A.spec.json`** (24V V2 Elite). The most complete datasheet: numeric BMS thresholds with tolerances and releases, DIP switches, Victron steps, and torque. Every value is cited to a page.
- **`BB51105A-Kit.spec.json`** (48V golf kit). A sparse datasheet: protection functions with no numbers, torque referred to but not printed, alarm codes, and a 12V converter with its own wiring table.
- **`C12460A.spec.json`** (12V V2 Elite). Built from the values the prototype already had, without page numbers yet. It shows a record at an earlier stage.

## How a value is stored

Every measured value is a **Quantity**:

```json
"trigger": {
  "value": 3.65, "unit": "V", "tolerance": 0.01,
  "conditions": { "per": "cell" },
  "source": { "doc": "c24230a-ds-v02", "page": 6, "section": "05 Protection and Runtime",
              "printed": "3.65 ± 0.01 V/cell (29.2 V)" },
  "status": "extracted"
}
```

- **Units are stored as printed** and converted only when shown (°C to °F, in to mm). If the document prints a second unit, it is kept in `alt` for audit.
- **Ranges** use `min` and `max`. "3,500+" is `value: 3500, qualifier: "at-least"`.
- **Conditions** say when a value applies: `durationS` for peaks, `per` (cell, battery, bank), `basis` (cell or ambient temperature), `socPct`, `cRate`. Anything else goes in `conditions.text`, exactly as printed.
- **`source.printed`** keeps the original text, so a reviewer can check the extraction without opening the PDF.
- **`status`** is `extracted`, `verified`, `conflict` or `superseded`.

Charger settings use **Setting**. A setting can be a number, a range, or an instruction, because Epoch's documents often say "disabled (preferred) or 13.3–13.6 V". Its `mode` is one of `value`, `range`, `disabled`, `disabled-preferred`, `not-stated` and `instruction`.

## What a record contains

| Section | Holds | Example from the datasheets |
|---|---|---|
| `identity` | Name, series, family, lifecycle (active, discontinued, recertified), aliases, variants per cart | `B12460A` is an alias for `C12460A`. Golf kits have one variant per cart. |
| `chemistry` | Cell configuration and nominal cell voltage | `8S1P` |
| `electrical` | Voltage, capacity, energy, operating range, self-discharge, self-consumption, power-down state | 20 mA when on, 200 µA when off |
| `discharge` / `charge` | Continuous, recommended and peak currents with durations, the charger profile, the included charger, prohibited modes | Peak 300 A / 15 s and 700 A / 2 s; regen charge 300 A / 15 s |
| `bms` | Each protection with trigger, delay, release and tolerance, or behavior only when no numbers are printed; balancing; fuse; alarm codes | Gauge code `WARNING5`: large cell-voltage difference |
| `thermal` | Charge, discharge and storage windows, heater behavior | Charging is blocked below 0 °C at the cell and resumes at 5 °C; it can charge from −30 °C ambient |
| `configuration` | Series and parallel limits (absolute and validated), series-parallel, matching rules | 12334A-MC: 4 validated in parallel, 16 with Epoch support |
| `communication` | Bluetooth and apps, CAN/RS485 ports, Victron integration, DIP switch roles and position encoding | |
| `mechanical` | Dimensions, weight, case, IP rating and what it means, terminals and torque (and whether torque is printed at all) | |
| `life` | Cycle life with test conditions, storage and recharge interval | |
| `compliance` | Each standard with its scope (cell, battery, fuse, transport) and status | UL 1973 for the pack and UL 1642 for the cells |
| `components` | Included parts with their own ratings or wiring | 48V-to-12V converter wire colors |
| `guidance` | Warnings, cautions, instructions and checklists that aren't single values | |
| `runtimePlanning` | The basis for runtime tables (80% usable). The tables themselves are computed, never stored. | |
| `listing` | Price, stock and reviews, kept apart because they change often and need no engineering sign-off | |
| `review` | Workflow status: `draft` → `extracted` → `reviewed` → `approved`, with who and when, and open conflicts | |

Derived values are **not stored**: bank capacity tables, runtime tables, °F conversions and recommended bank charge current. They are computed from the record, so they can't drift from it.

## Extraction workflow

1. **Register** the PDF in the document registry with its revision, date, URL, page count, table of contents and SHA-256 hash. The hash shows when Epoch replaces a file without changing its name.
2. **Extract** the PDF into a record, with AI assistance. Every value gets a page, a section and the printed text. Values the document doesn't give are left out, never guessed.
3. **Validate** with `validate.py`, which checks structure, units, enums and that every cited document is registered.
4. **Cross-check** against the product page, manual and FAQ. Disagreements become entries in the conflict register, and the affected values get `status: "conflict"`.
5. **Review.** A support lead checks each value against `source.printed`.
6. **Approve.** Epoch engineering resolves the conflicts and signs off. Only `approved` records are published to customers.

## What the first four datasheets showed

These four datasheets were read for this draft: C24230A V02, BB51105A-Kit V02, 12334A-MC Rev 8 and 48125A-COMM V01. Each finding below shaped a part of the schema.

- **Only C24230A prints numeric BMS thresholds.** The other three describe what the BMS does without numbers, so a protection can record `behavior` alone.
- **Terminal torque** is numeric in two datasheets. In the BB51105A-Kit sheet it is "specified by Epoch" but never printed, and in the 48125A-COMM sheet it is "tighten securely". Hence `torqueStatus`.
- **Temperature basis** (cell or ambient) is stated only for C24230A. Hence `conditions.basis`.
- **No datasheet gives cycle-life test conditions.** Long-term storage SOC differs on all four: none, 60–90%, about 50%, and 30–50%.
- **Certifications vary widely.** C24230A lists UL 1973 for the pack. The BB51105A-Kit sheet lists only IP67, and the 48125A-COMM sheet lists no UL standard.
- **Four new conflicts (I17–I20)** were added to the Doc health register. Examples: the C24230A minimum voltage (20.0 V) is below its own over-discharge trip (21.6 V), and its 300 A peak has no duration and is above the 280 A trip.

## Open questions for Epoch

- Which document is authoritative when a datasheet, manual and product page disagree?
- Can engineering supply the missing BMS thresholds, torque values and cycle-life test conditions?
- Should recertified units get their own record, or a lifecycle flag on the new model's record? The draft uses a separate record with `recertifiedFrom`.
- Should the schema version and approval data be shown on public spec pages?
