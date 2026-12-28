# The Machine Room · 2.4.1

## Provider status · 28 December 2026

[Compare providers](https://sebastienspiess.ch/machine-room/providers/) · [Source readers and offline checks](providers/)

Check what Mistral, xAI and AWS Bedrock report publicly. The readers use the providers’ own feeds. A service notification and a model release answer different questions. The model catalogue has its own reporting date.

## Browser interface · 24 December 2026

Switch between six topics, compare two models side by side, and see which measurements are available for both.

See the [interface code and integration notes](interface/README.md) or [open the website](https://sebastienspiess.ch/machine-room/). This source update is separate from the dated research releases below. It does not include a dataset or change the archived methodology.

## How should provider observations be compared?

The provider view records observations at their sampling times. The model dashboard groups entries by year. A missing calendar year and a partial current year both need to remain visible when interpreting the trend.

[Open the related dashboard or methods page](https://sebastienspiess.ch/machine-room/providers/)

### Local check · 18 December 2026

From the repository root, use Node.js to check year gaps, input order, the reporting cutoff and empty filter results using fixed examples.

~~~sh
node tests/dashboard.cjs
~~~

## 10 September 2026 maintenance update

See [the dated release notes](RELEASE-20260910.md) for the reviewed changes and verification. Zenodo archival updates are pending; existing DOI links identify their older archived versions, not this source update.

An independent, source-linked AI observatory by Sebastien Spiess.

[Live dashboard](https://sebastienspiess.ch/machine-room/) · [Changes](CHANGELOG.md) · [Sources and rights](SOURCES.md)

## What it shows

- Documented model records and annual comparisons, not a census or an intelligence score.
- A mixed security corpus and direct AI Incident Database metadata, with explicit merge rules.
- Public provider status reports, not independently measured uptime.
- Data-centre electricity estimates and projections, not an AI-only electricity meter.

The current year is marked **year to date**. Group memberships can overlap. Source coverage changes and retrospective additions can affect historical counts; annual totals are not a measure of AI progress or harm prevalence.

## This source archive

`site/machine-room/` contains the published frontend and three publicly downloadable data-processing scripts. `site/assets/` contains the shared styles and navigation used by that frontend. This is a source archive, not a full server backup or a deployment automation package.

Mutable datasets, credentials, server configuration, provider API backend code, private files and decorative project artwork are not bundled. Links to other observatories require the live website. The common navigation references artwork not included here.

## Local preview

Requires Python 3.10+; no Python packages are required for the preview helper.

```sh
python fetch_preview_data.py
python -m http.server 8769 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8769/machine-room/`.

The helper downloads five public JSON files and records their retrieval times and SHA-256 hashes locally. Downloads are sequential, not an atomic snapshot of the live service. It refuses to overwrite an existing file. To refresh, use a new checkout or explicitly manage your local data copies.

Provider status/history use `/commissions/api/ai-provider-status` and `/commissions/api/ai-provider-history`. Those server endpoints are **not included**: a static local preview will show an unavailable status. Do not interpret that as provider downtime. No authentication secrets are needed for this preview.

## Tests

Requires Node.js 18+.

```sh
node tests/dashboard.cjs
```

The self-contained tests check year gaps, cutoffs, overlapping memberships, incomplete-year graphics, mobile markup, and consistent UI versions. They do not independently verify every upstream claim.

The scripts in `site/machine-room/reproduce/` document the live ingestion and comparison processes. They are not run by the preview helper. Review their environment settings and production-path defaults before running them elsewhere; isolate output from production and retain source attribution.

## Downloads and provenance

The live **Download base data JSON** button is not a complete export of all displayed panels. Historical security records, AIID additions, regional electricity data and daily comparison records have separate downloads. Each retains its own provenance and reuse terms. Provider reports are a separate transient feed.

## Rights

Publication makes this code inspectable; it does not grant an additional open-source licence. Original code and website content remain subject to the author's rights unless a file states otherwise. Third-party data and embedded notices retain their own terms; see [SOURCES.md](SOURCES.md). No new licence is imposed on source datasets by this repository.
