"""Fetch public preview JSON; never overwrite existing data. Standard library only."""
from pathlib import Path
from urllib.request import urlopen, Request
from datetime import datetime, timezone
import hashlib
import json

NAMES = ('snapshot-v2.json', 'incidents-reviewed-v2.json', 'aiid-direct.json',
         'energy-regions.json', 'dashboard-changes.json')
BASE = 'https://sebastienspiess.ch/machine-room/data/'

def main():
    destination = Path(__file__).resolve().parent / 'site/machine-room/data'
    destination.mkdir(parents=True, exist_ok=True)
    targets = [destination / name for name in (*NAMES, 'preview-manifest.json')]
    if any(p.exists() for p in targets):
        raise SystemExit('Existing preview files found; refusing to overwrite. Use a fresh checkout.')
    manifest = []
    for name in NAMES:
        with urlopen(Request(BASE + name, headers={'User-Agent': 'MachineRoomSourcePreview/2.4.1'}), timeout=60) as response:
            payload = response.read(30 * 1024 * 1024 + 1)
        if len(payload) > 30 * 1024 * 1024:
            raise ValueError('Unexpectedly large dataset: ' + name)
        json.loads(payload)
        with (destination / name).open('xb') as target:
            target.write(payload)
        manifest.append({'file': name, 'source': BASE + name,
                         'retrieved_utc': datetime.now(timezone.utc).isoformat(),
                         'sha256': hashlib.sha256(payload).hexdigest()})
        print('Fetched', name)
    with targets[-1].open('x', encoding='utf-8') as target:
        json.dump({'notice': 'Sequential retrieval, not an atomic live snapshot.', 'files': manifest}, target, indent=2)

if __name__ == '__main__':
    main()
