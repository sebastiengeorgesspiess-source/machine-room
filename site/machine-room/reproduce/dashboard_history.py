"""Daily content comparisons. Stores hashes, not copied report text. Stdlib only."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, os

def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()

def atomic(path, value):
    temp = path.with_name('.'+path.name+'.tmp')
    temp.write_text(json.dumps(value, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    os.replace(temp, path)

def collection(name, rows, identity):
    # Collision groups preserve multiplicity and avoid silently dropping source rows.
    groups = {}
    for row in rows:
        key = digest(identity(row))
        groups.setdefault(key, []).append(digest(row))
    return {'name': name, 'count': len(rows), 'latest_date': max((r.get('date','') for r in rows), default=''),
            'items': {k:digest(sorted(v)) for k,v in groups.items()}}

def compare(current, previous):
    result = []
    for key, c in current['collections'].items():
        p = previous['collections'].get(key) if previous else None
        a, b = c['items'], p['items'] if p else {}
        result.append({**{k:v for k,v in c.items() if k!='items'},
            'added': len(a.keys()-b.keys()) if p else None,
            'removed': len(b.keys()-a.keys()) if p else None,
            'updated': sum(a[k]!=b[k] for k in a.keys() & b.keys()) if p else None})
    sources = []
    for key, value in current['sources'].items():
        old = previous['sources'].get(key) if previous else None
        sources.append({'name':key,'checked':value['checked'],'changed':value['hash']!=old['hash'] if old else None})
    return {'checked_utc':current['checked_utc'], 'previous_utc':previous['checked_utc'] if previous else None,
            'collections':result, 'sources':sources,
            'method':'Stable-key groups: model name + source link; archive corpus + record id; AIID canonical id. Identity corrections may appear as removal/addition. Counts of edits refer to identity groups; current records preserve source multiplicity.'}

def main():
    root=Path(os.environ.get('MACHINE_ROOM_OUTPUT',Path(__file__).parent.parent/'data'))
    read=lambda name:json.loads((root/name).read_text(encoding='utf-8'))
    snapshot=read('snapshot-v2.json')
    archive=read(Path(snapshot['incidents']['reviewed_path']).name)
    assert archive['generated_utc']==snapshot['meta']['generated_utc'], 'Mismatched dataset generation'
    aiid=read('aiid-direct.json')
    assert snapshot['models'] and archive['records'] and aiid['records'], 'Empty source; comparison not saved'
    aliases=aiid.get('aliases',{})
    def canonical(value):
        value=str(value).removeprefix('AIID-');seen=set()
        while value in aliases and value not in seen:
            seen.add(value);value=str(aliases[value])
        return value
    canonical_rows={}
    for row in aiid['records']:
        key=canonical(row['id'])
        if key not in canonical_rows or str(row['id']).removeprefix('AIID-')==key:
            canonical_rows[key]=row
    now=datetime.now(timezone.utc)
    current={'checked_utc':now.isoformat(), 'collections':{
        'models':collection('Documented models',snapshot['models'],lambda r:[r['name'],r.get('link','')]),
        'archive':collection('Historical security archive',archive['records'],lambda r:[r.get('corpus'),r['id']]),
        'aiid':collection('AIID canonical records',list(canonical_rows.values()),lambda r:canonical(r['id']))},
        'sources':{s['id']:{'hash':s.get('sha256'),'checked':s.get('retrieved_utc') or s.get('last_verified_utc')} for s in snapshot['meta']['sources']}}
    current['sources']['AIID export']={'hash':aiid['sha256'],'checked':aiid.get('checked_utc',aiid['retrieved_utc'])}
    energy=read('energy-regions.json')
    current['sources']['Regional energy dataset']={'hash':digest(energy),'checked':energy.get('verified')}
    history=root/'change-history';history.mkdir(exist_ok=True)
    today=now.strftime('%Y-%m-%d')
    files=sorted(history.glob('????-??-??.json'))
    older=[p for p in files if p.stem<today]
    previous=json.loads(older[-1].read_text(encoding='utf-8')) if older else None
    report=compare(current,previous)
    atomic(history/(today+'.json'),current)
    atomic(root/'dashboard-changes.json',report)
    # Retain only this script's dated snapshots, never other data.
    for path in sorted(history.glob('????-??-??.json'))[:-31]:
        datetime.strptime(path.stem,'%Y-%m-%d')
        assert path.resolve().parent==history.resolve()
        path.unlink()
    print(json.dumps({'baseline':previous is None,'collections':[(r['name'],r['count']) for r in report['collections']]}))

if __name__=='__main__':main()
