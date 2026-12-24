# Machine Room · Browser interface

24 December 2026 · [Live application](https://sebastienspiess.ch/machine-room/)

Switch between six topics, compare two models side by side, and see which measurements are available for both.

A ratio uses two positive measurements in the same unit. Missing values stay blank. Model size and training cost do not measure performance.

## Integration and manual check

This directory holds the project interface. Keep its URL paths when integrating it. It needs a compatible data service or local fixtures. The website's navigation, background jobs, full translation service, provider datasets and hosting configuration are outside this package. The older archived application remains separate.

Serve this directory at the web root. The static entry point is `/machine-room/`. The comparison reads the existing page's model list or requests `/machine-room/data/snapshot-v2.json`. It uses `meta.generated_utc` and dated `models` with names, organizations, parameter counts, compute, power and duration. Training time must be in hours.

The earlier preview helper writes to `site/machine-room/data/`. For a local preview, mount that directory read-only at `/machine-room/data/` in your own server after checking the source terms. Provider status and history require separate endpoints under `/commissions/api/`. Never commit retrieved data.

Switch models and then swap them. The coloured series should exchange places. Enter an unmatched name to check the empty state.

For German controls append `?read=de`. The small glossary covers static interface labels. Source material and some older sections remain in English.

## Integrity

From this directory on a system with GNU coreutils, run `sha256sum -c SHA256SUMS`. The hashes cover the UTF-8 files in this directory with LF line endings, except the manifest itself. Older manifests refer to their original snapshots. Data providers retain their respective rights.
