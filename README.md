# FileSure CIN Checker

A beginner-friendly React + Vite web application that validates the structure and decodes the segments of Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

> **Important disclaimer:** This tool performs **format and structure validation only**. A `Valid Format` result does **not** verify that a company or LLP exists, is active, or matches official records on the Ministry of Corporate Affairs (MCA) portal.

---

## Project Structure

```text
src/
  data/
    mcaMappings.js      # Immutable null-prototype lookup tables (verified vs unverified state codes)
  utils/
    decoders.js         # Pure decoding helpers (no React imports)
    validators.js       # Pure parsing, raw-ASCII check, validation & duplicate detection
    validators.test.js  # Automated unit & regression tests (node:test)
  components/
    Header.jsx          # Floating glass navigation
    HeroSection.jsx     # Liquid-metal introduction and sample CIN anatomy
    InputSection.jsx    # Heading, description, textarea, Check Numbers & Clear buttons
    ResultsSection.jsx  # Summary tiles, filters, errors-first cards, truncation, pagination
    Footer.jsx          # Honest MCA disclaimer
  App.jsx               # Wires UI state to validateBatch()
  App.css               # Responsive deep-teal glass and liquid-metal theme
  index.css             # Color variables and base typography
public/
  favicon.svg           # Primary scalable brand icon
  favicon.ico           # 32px fallback for legacy browsers
```

---

## Supported Identification Formats

### 1. CIN (Corporate Identification Number) — 21 ASCII characters

Format: `[L/U][5 digits][2 letters][4 digits][3 letters][6 digits]`

| Positions | Segment | Rule |
| --- | --- | --- |
| 1 | Listing Status | `L` (Listed) or `U` (Unlisted) |
| 2–6 | Industry / NIC Code | Exactly 5 ASCII digits (`00000`–`99999`) |
| 7–8 | State / UT / RoC Code | Verified 2-letter MCA CIN code (unverified codes trigger warnings; unknown codes trigger errors) |
| 9–12 | Incorporation Year | 4 ASCII digits from `1850` (assumption) through the current calendar year |
| 13–15 | Company Type Code | Verified 3-letter MCA company classification code |
| 16–21 | Registration Number | Exactly 6 ASCII digits (`000000` triggers a warning for manual review) |

#### Recognized Company Type Codes (Positions 13–15)
- `PLC` — Public Limited Company
- `PTC` — Private Limited Company
- `OPC` — One Person Company
- `GOI` — Government of India Company
- `SGC` — State Government Company
- `NPL` — Not-for-Profit License Company (Section 8)
- `FLC` — Financial Lease Company (Public)
- `FTC` — Subsidiary of a Foreign Company
- `ULL` — Public Company with Unlimited Liability
- `ULT` — Private Company with Unlimited Liability
- `GAP` — General Association (Public)
- `GAT` — General Association (Private)

### 2. LLPIN (Limited Liability Partnership Identification Number) — 8 ASCII characters

Format: `AAA-1234` (3 English letters `A–Z`, a hyphen `-`, and 4 digits `0–9`; `0000` serial digits trigger a warning).

Because an LLPIN does **not** embed state, incorporation year, listing status, or industry code:
- **Entity Type:** `Limited Liability Partnership`
- **Listing Status:** `Not applicable`
- **Company Type:** `Not applicable`
- **State / UT / RoC:** `Not encoded in LLPIN`
- **Incorporation Year:** `Not encoded in LLPIN`
- **Industry Code:** `Not encoded in LLPIN`
- **Registration Number:** Shows the 4-digit serial and 3-letter prefix

---

## Verified Facts vs. Assumptions & Unverified Codes

### Verified from Real MCA-Indexed Records
The following state/RoC code findings were confirmed against real company CINs indexed from MCA records:
- **Telangana (`TG`):** Primary MCA CIN code adopted after the June 2014 bifurcation (e.g., `U72200TG2020PTC145448`, `U72200TG2007PTC052628`, `U72200TG1996PTC023096`).
- **Uttarakhand (`UR`):** Primary MCA CIN code observed on RoC-Uttarakhand records (e.g., `U40109UR2001SGC025867`, `U40101UR2001SGC025866`).
- **Odisha (`OR` and `OD`):** Both appear on real RoC-Cuttack records (`U22100OR2015PTC018883`, `U20224OD2023PTC043308`).
- **Chhattisgarh (`CT`):** Primary MCA CIN code for RoC-Chhattisgarh (Bilaspur).
- **Ladakh (`LH`):** Verified on real Ladakh records (e.g., `U52599LH2021PTC011275`, `U40102LH2009PTC003068`, `U80902LH2017NPL009999`, `U74999LH2021GOI011282`).
- **Dadra & Nagar Haveli (`DN`) and Daman & Diu (`DD`):** Both appear on real records, including post-2020 incorporations (`U40101DN2022PLC005707`, `U40100DN2012GOI000405`, `U17231DD1999PTC004705`, `U40102DD2009PTC004677`).
- **RoC sub-jurisdictions:** `PN` (Maharashtra, RoC-Pune — e.g., `U67190PN2021PTC206097`) and `TZ` (Tamil Nadu, RoC-Coimbatore — e.g., `U74999TZ2010PTC016317`).
- **Historical 1857 record:** Digitized records include companies incorporated in `1857` (e.g., `U74999RJ1857PLC000649`, incorporated March 25, 1857).

### Unverified Codes (Trigger Warnings — Not Treated as Confirmed Valid or Invalid)
Vehicle registration codes, ISO abbreviations, and tax/TIN codes are **not** treated as proof of valid MCA CIN codes. The following codes are placed in `UNVERIFIED_STATE_CODE_MAP` and produce a **Valid · Warning** status pending verification against an official bulk MCA Master Data CSV:
- **`TS`** — Was Telangana's 2014–2024 *vehicle registration* prefix (switched to `TG` in May 2024); verified Telangana CINs use `TG`.
- **`CG`** — Common vehicle/ISO abbreviation for Chhattisgarh; verified RoC-Chhattisgarh CINs use `CT`.
- **`UT`** — Mentioned in some secondary lists, but verified RoC-Uttarakhand CINs predominantly use `UR`.
- **`UA`** — Former *Uttaranchal* / RTO abbreviation; no confirmed MCA CIN was verified during review.
- **`LA`** — Common vehicle/ISO abbreviation for Ladakh; verified Ladakh CINs use `LH`.

### Assumptions & Limitations
1. **Minimum Year (`1850`) is an Assumption:** `1850` reflects India's first statutory company legislation (*Joint Stock Companies Act, 1850*), **not** an officially published MCA validation rule. Digitized MCA records commonly begin around `1857`.
2. **All-Zero Serial Numbers (`000000` / `0000`):** Trigger a **warning** rather than a hard error until authoritative MCA master data confirms whether legacy anomalies exist.
3. **No Live MCA Lookup:** There is no backend, database, or paid API. Valid-format synthetic strings pass format checks without confirming existence in live government registries.
4. **Industry Code Descriptions:** Characters 2–6 are validated as 5 ASCII digits. Full NIC-2004/2008 descriptions are not bundled.
5. **Foreign Entities:** Foreign Company Registration Numbers (FCRNs) and Foreign LLPINs (FLLPINs, e.g., `F0...`) use separate formats outside this tool's scope.
6. **Ambiguous Third-Party Codes Excluded:** Codes like `ME`, `BH`, `MI`, `PO`, `NPI`, `PLN`, `PLL`, and `NID` are not added without verified MCA master-data confirmation.
7. **Large Input Handling:** Validation runs in a single `O(n)` pass; the UI renders 50 cards per page and truncates display previews past 64 characters while preserving exact original lengths and values in memory.
8. **Input Hardening:** Raw trimmed strings are checked for hidden/invisible characters, internal whitespace, and non-ASCII characters **before** calling `.toUpperCase()`, preventing Unicode expansion bypasses such as `ﬂ` (`U+FB02`) → `FL` or `ß` (`U+00DF`) → `SS`.

---

## Direct Research Sources

- **Ministry of Corporate Affairs (MCA), Government of India:** [https://www.mca.gov.in](https://www.mca.gov.in) — Official portal for CIN/LLPIN Master Data verification and LLP Act 2008.
- **Open Government Data (OGD) Platform India:** [https://data.gov.in](https://data.gov.in) — Source for bulk MCA Company Master Data CSV datasets (recommended for confirming rare/historical state and company type codes).
- **ZaubaCorp (MCA-indexed company records):** [https://www.zaubacorp.com](https://www.zaubacorp.com) — Referenced to verify real CIN examples (`UR`, `OR`, `OD`, `LH`, `DN`, `DD`, `PN`, `TZ`, `1857`).
- **Tofler (MCA-indexed company records):** [https://www.tofler.in](https://www.tofler.in) — Referenced to verify real Telangana `TG` CIN examples.
- **ZaubaCorp — Uttarakhand Companies:** [https://www.zaubacorp.com/companies-list/UTTARAKHAND-company-state](https://www.zaubacorp.com/companies-list/UTTARAKHAND-company-state) — Shows `UR` across RoC-Uttarakhand records.
- **Wikipedia — Corporate Identity Number (India):** [https://en.wikipedia.org/wiki/Corporate_Identity_Number](https://en.wikipedia.org/wiki/Corporate_Identity_Number) — General structural reference (note: secondary summaries vary on rare codes like `ULL`, so Indian compliance references and real CIN records take precedence).

*Note:* Tax/VAT portals previously cited in an earlier draft (such as `ddvat.gov.in`) were removed because tax/TIN state codes are not authoritative sources for MCA CIN codes.

---

## Running Locally

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run automated unit & regression tests
npm test

# Build for production
npm run build
```
