"""AIID incident metadata only, adapted under CC BY-SA 4.0. No report text."""
import csv,hashlib,io,json,os,re,sys,tarfile,tempfile,urllib.request
from pathlib import Path
from datetime import datetime,timezone
PAGE='https://incidentdatabase.ai/research/snapshots/'
PATTERN=r'https://pub-72b2b2fc36ec423189843747af98f80e\.r2\.dev/backup-(\d{14})\.tar\.bz2'
def request(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SebastienSpiess-MachineRoom/AIID-metadata (admin@sebastienspiess.ch)'}),timeout=120)
def atomic(path,data):
    fd,name=tempfile.mkstemp(dir=path.parent,prefix='.aiid-')
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as f:json.dump(data,f,ensure_ascii=False,separators=(',',':'))
        os.chmod(name,0o644);os.replace(name,path)
    finally:
        if os.path.exists(name):os.unlink(name)
def build(archive,url,stamp):
    with tarfile.open(archive,'r:bz2') as t:
        def read(name):return list(csv.DictReader(io.TextIOWrapper(t.extractfile('mongodump_full_snapshot/'+name),encoding='utf-8-sig')))
        raw=read('incidents.csv');duplicates=read('duplicates.csv')
    aliases={str(int(r['duplicate_incident_number'])):str(int(r['true_incident_number'])) for r in duplicates}
    result=[];seen=set()
    for r in raw:
        ident=str(int(r['incident_id']));date=r['date'];title=r['title'].strip()
        if ident in seen:raise ValueError('Duplicate AIID id')
        seen.add(ident)
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',date) or not title:raise ValueError('Invalid required field')
        datetime.strptime(date,'%Y-%m-%d')
        result.append(dict(id='AIID-'+ident,title=title,date=date,year=int(date[:4]),severity='Not supplied',corpus='AIID direct',evidence_class='Reported real-world / post-deployment',quality_tier='AIID indexed; not independently verified',tags=['aiid-direct'],primary_reference='https://incidentdatabase.ai/cite/'+ident+'/',license='CC BY-SA 4.0'))
    if len(result)<1000:raise ValueError('Unexpectedly small AIID export')
    return dict(records=sorted(result,key=lambda r:r['date'],reverse=True),aliases=aliases,source='AI Incident Database — Responsible AI Collaborative and contributors',source_url=PAGE,archive_url=url,snapshot_date=stamp[:4]+'-'+stamp[4:6]+'-'+stamp[6:8],retrieved_utc=datetime.now(timezone.utc).isoformat(),license='CC BY-SA 4.0',license_url='https://creativecommons.org/licenses/by-sa/4.0/',adaptation='Selected incident metadata; renamed fields. No report text. AIID indexing is not independent verification.',sha256=hashlib.file_digest(open(archive,'rb'),'sha256').hexdigest())
def main():
    out=Path(os.environ.get('MACHINE_ROOM_OUTPUT',Path(__file__).parent));out.mkdir(parents=True,exist_ok=True);target=out/'aiid-direct.json'
    if len(sys.argv)>1:
        archive=Path(sys.argv[1]);stamp='20260907101103';url='https://pub-72b2b2fc36ec423189843747af98f80e.r2.dev/backup-'+stamp+'.tar.bz2';data=build(archive,url,stamp)
    else:
        with request(PAGE) as r:html=r.read(3000000).decode('utf-8')
        stamps=re.findall(PATTERN,html)
        if not stamps:raise ValueError('No official export found')
        stamp=max(stamps);url='https://pub-72b2b2fc36ec423189843747af98f80e.r2.dev/backup-'+stamp+'.tar.bz2'
        if target.exists():
            previous=json.loads(target.read_text(encoding='utf-8'))
            if previous.get('archive_url')==url:
                previous['checked_utc']=datetime.now(timezone.utc).isoformat();atomic(target,previous);print('AIID export unchanged; checked successfully');return
        with tempfile.TemporaryDirectory() as temp:
            archive=Path(temp)/'export.tar.bz2';size=0
            with request(url) as r,archive.open('wb') as f:
                while chunk:=r.read(1024*1024):
                    size+=len(chunk)
                    if size>250*1024*1024:raise ValueError('Export size limit')
                    f.write(chunk)
            data=build(archive,url,stamp)
    data['checked_utc']=datetime.now(timezone.utc).isoformat();atomic(target,data);print(json.dumps({'records':len(data['records']),'snapshot':data['snapshot_date'],'latest_event_date':max(r['date'] for r in data['records'])}))
if __name__=='__main__':main()
