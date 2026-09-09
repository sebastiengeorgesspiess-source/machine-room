import csv, hashlib, io, json, os, tempfile, urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).parent
OUT = Path(os.environ.get("MACHINE_ROOM_OUTPUT", ROOT / "site" / "data"))
OUT.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "TheMachineRoom/2.0 admin@sebastienspiess.ch"}
SOURCES = {
    "epoch_all": "https://epoch.ai/data/all_ai_models.csv",
    "epoch_notable": "https://epoch.ai/data/notable_ai_models.csv",
    "epoch_frontier": "https://epoch.ai/data/frontier_ai_models.csv",
    "epoch_large": "https://epoch.ai/data/large_scale_ai_models.csv",
    "epoch_benchmarks": "https://epoch.ai/benchmarks",
    "incidents": "https://raw.githubusercontent.com/emmanuelgjr/genai_incidents/main/data/incidents.min.json",
    "oecd_method": "https://oecd.ai/en/incidents-methodology",
    "iea_energy": "https://www.iea.org/reports/energy-and-ai",
}
CONTEXT_FALLBACKS = {
    "iea_energy": {
        "sha256": "35cd25fcee0339b46f3ec58f290bdc0742057b6a983449c421fa5cc4d9d51474",
        "verified_utc": "2026-08-31T18:34:28Z",
        "note": "Last verified artefact hash retained because the publisher blocks automated server retrieval.",
    },
}
GENERATED_UTC = datetime.now(timezone.utc).isoformat()

def fetch(url):
    request = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()

def num(value):
    try:
        return float(value) if value not in (None, "") else None
    except (TypeError, ValueError):
        return None

def rows(raw):
    return list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))))

def row_key(row):
    return ((row.get("Model") or "").strip().casefold(), (row.get("Publication date") or "")[:10])

raw = {}
for name, url in SOURCES.items():
    try:
        raw[name] = fetch(url)
    except Exception:
        if name not in CONTEXT_FALLBACKS:
            raise
        print(f"context source unavailable; retaining verified hash: {name}")
all_rows = rows(raw["epoch_all"])
membership = {
    "notable": {row_key(row) for row in rows(raw["epoch_notable"])},
    "frontier": {row_key(row) for row in rows(raw["epoch_frontier"])},
    "large-scale": {row_key(row) for row in rows(raw["epoch_large"])},
}

models = []
for row in all_rows:
    date = (row.get("Publication date") or "")[:10]
    try:
        datetime.fromisoformat(date)
    except ValueError:
        continue
    key = row_key(row)
    sets = [name for name, members in membership.items() if key in members]
    sets.append("all")
    models.append({
        "name": row.get("Model") or "Unnamed model",
        "date": date,
        "year": int(date[:4]),
        "domain": row.get("Domain") or "Unspecified",
        "task": row.get("Task") or "",
        "organization": row.get("Organization") or "Unspecified",
        "country": row.get("Country (of organization)") or "Unspecified",
        "access": row.get("Model accessibility") or "Unspecified",
        "parameters": num(row.get("Parameters")),
        "compute": num(row.get("Training compute (FLOP)")),
        "cost": num(row.get("Training compute cost (2023 USD)")),
        "power": num(row.get("Training power draw (W)")),
        "duration": num(row.get("Training time (hours)")) if num(row.get("Training time (hours)")) is not None else (num(row.get("Training time (days)")) * 24 if num(row.get("Training time (days)")) is not None else None),
        "duration_unit": "hours",
        "confidence": row.get("Confidence") or "Unspecified",
        "link": row.get("Link") or row.get("Reference") or "",
        "sets": sets,
    })

incident_doc = json.loads(raw["incidents"])
incident_rows = incident_doc.get("incidents", [])
incident_years, severity, corpora, evidence_classes = Counter(), Counter(), Counter(), Counter()
reviewed = []
def evidence_class(item):
    tags = {str(tag).lower() for tag in item.get("tags") or []}
    if item.get("corpus") == "ai-harm" or tags.intersection({"ai-post-deployment", "aiid", "oecd", "oecd-aim", "aiaaic"}):
        return "Reported real-world / post-deployment"
    if tags.intersection({"cve", "ghsa", "nvd", "osv"}):
        return "Vulnerability advisory"
    if tags.intersection({"research", "red-team"}):
        return "Research / red-team"
    return "Other security evidence"

for item in incident_rows:
    year = item.get("year")
    if isinstance(year, int):
        incident_years[year] += 1
    severity[item.get("severity") or "Unspecified"] += 1
    corpora[item.get("corpus") or "Unspecified"] += 1
    item_class = evidence_class(item)
    evidence_classes[item_class] += 1
    if year and item.get("quality_tier") == "reviewed" and item.get("primary_reference"):
        reviewed.append({key: item.get(key) for key in (
            "id", "title", "date", "year", "severity", "corpus", "tags",
            "primary_reference", "quality_tier"
        )} | {"evidence_class": item_class})
reviewed.sort(key=lambda item: (item.get("date") or "", item.get("id") or ""), reverse=True)

def source(source_id, title, raw_key, license_text, records=None, url_key=None, **extra):
    fallback = CONTEXT_FALLBACKS.get(raw_key)
    return {
        "id": source_id,
        "title": title,
        "url": SOURCES[url_key or raw_key],
        "license": license_text,
        "sha256": hashlib.sha256(raw[raw_key]).hexdigest() if raw_key in raw else fallback["sha256"],
        "records": records,
        "retrieval_status": "retrieved" if raw_key in raw else "retained-last-verified-hash",
        "retrieved_utc": GENERATED_UTC if raw_key in raw else None,
        **({"last_verified_utc": fallback["verified_utc"], "retrieval_note": fallback["note"]} if fallback and raw_key not in raw else {}),
        **extra,
    }

payload = {
    "meta": {
        "version": "2.3.0",
        "generated_utc": GENERATED_UTC,
        "method": "Deterministic aggregation; local evidence-class rule mr-evidence-class-v1; upstream-reviewed is not independently verified here. Reruns fetch evolving sources, not necessarily the same artefacts.",
        "record_reconciliation": {
            "epoch_all_source_records": len(all_rows),
            "epoch_dated_records_rendered": len(models),
            "epoch_records_excluded_missing_or_invalid_date": len(all_rows) - len(models),
        },
        "sources": [
            source("epoch-all", "Epoch AI — All AI Models", "epoch_all", "CC BY 4.0", len(all_rows)),
            source("epoch-notable", "Epoch AI — Notable AI Models", "epoch_notable", "CC BY 4.0", len(membership["notable"])),
            source("epoch-frontier", "Epoch AI — Frontier AI Models", "epoch_frontier", "CC BY 4.0", len(membership["frontier"])),
            source("epoch-large", "Epoch AI — Large-scale AI Models", "epoch_large", "CC BY 4.0", len(membership["large-scale"])),
            source("genai-incidents", "GenAI Incidents Registry", "incidents", "See upstream NOTICE-DATA and row-level attribution", len(incident_rows), source_generated=incident_doc.get("generated")),
            source("oecd-aim-method", "OECD AI Incidents and Hazards Monitor — methodology", "oecd_method", "OECD website terms", None),
            source("epoch-capabilities", "Epoch AI Capability and Benchmarking Hub", "epoch_benchmarks", "See upstream terms", None),
            source("iea-energy-ai", "IEA Energy and AI", "iea_energy", "CC BY 4.0", None),
        ],
    },
    "models": models,
    "set_counts": {name: sum(name in model["sets"] for model in models) for name in ("frontier", "notable", "large-scale", "all")},
    "incidents": {
        "total": len(incident_rows),
        "years": sorted(({"year": year, "count": count} for year, count in incident_years.items()), key=lambda row: row["year"]),
        "severity": dict(severity),
        "corpora": dict(corpora),
        "evidence_classes": dict(evidence_classes),
        "reviewed_count": len(reviewed),
        "reviewed_path": "data/incidents-reviewed-v2.json",
        "coverage_note": "This merged security and incident corpus includes real-world reports, vulnerability disclosures, research attacks, red-team findings, policy reports and CVEs. Source-reviewed means reviewed by the upstream data pipeline, not independently verified by this observatory. Counts are not a population incidence rate.",
    },
    "physical_footprint": {
        "scope": "Global data-centre electricity consumption; not AI-only.",
        "electricity_2024_twh": 415,
        "electricity_2030_twh": 945,
        "electricity_2035_twh": 1200,
        "status": "IEA Energy and AI base case: 2024 is estimated; 2030 and 2035 are projections. Values represent electricity consumption/demand, not electricity generation supplied to data centres.",
        "source_id": "iea-energy-ai",
    },
}

if len(models) < 1000:
    raise RuntimeError(f"validation failed: only {len(models)} model records")
if len(incident_rows) < 1000:
    raise RuntimeError(f"validation failed: only {len(incident_rows)} incident records")
if payload["set_counts"]["all"] != len(models) or min(payload["set_counts"][name] for name in ("frontier", "notable", "large-scale")) < 50:
    raise RuntimeError("validation failed: implausible Epoch AI set membership")
if max(model["year"] for model in models) < datetime.now(timezone.utc).year - 1:
    raise RuntimeError("validation failed: latest model year is unexpectedly old")
if len(payload["meta"]["sources"]) < 8 or any(len(item["sha256"]) != 64 for item in payload["meta"]["sources"]):
    raise RuntimeError("validation failed: incomplete evidence registry")

def atomic_json(target, document):
    encoded = json.dumps(document, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    with tempfile.NamedTemporaryFile(dir=OUT, prefix=f".{target.stem}-", suffix=".tmp", delete=False) as handle:
        handle.write(encoded)
        temporary = Path(handle.name)
    os.chmod(temporary, 0o644)
    os.replace(temporary, target)

target = OUT / "snapshot-v2.json"
incident_target = OUT / "incidents-reviewed-v2.json"
atomic_json(incident_target, {"version": payload["meta"]["version"], "generated_utc": GENERATED_UTC, "classification_rule": "mr-evidence-class-v1", "records": reviewed})
# Publish metadata last. Clients reject mismatched generations rather than mixing records.
atomic_json(target, payload)
print(json.dumps({
    "models": len(models),
    "sets": payload["set_counts"],
    "incidents": len(incident_rows),
    "reviewed": len(reviewed),
    "output": str(target),
    "incident_output": str(incident_target),
}, indent=2))
