"""Read public status information. Only the main command makes network requests."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen
import json
import re
import time

def _provider_context():
 # Use the operating system bundle on minimal hosts without the OpenSSL cert.pem symlink.
 import ssl
 bundle=Path('/etc/ssl/certs/ca-certificates.crt')
 return ssl.create_default_context(cafile=str(bundle) if bundle.is_file() else None)

_PROVIDER_TLS=_provider_context()

def _read_json(url):
 req=Request(url,headers={'User-Agent':'Sebastien-Spiess-Provider-Observatory/1.0 (+https://sebastienspiess.ch/machine-room/providers/)'})
 with urlopen(req,timeout=8,context=_PROVIDER_TLS) as response: return json.load(response)
def _read_text(url,limit=1200000):
 req=Request(url,headers={'User-Agent':'Sebastien-Spiess-Provider-Observatory/1.0 (+https://sebastienspiess.ch/machine-room/providers/)'})
 with urlopen(req,timeout=10,context=_PROVIDER_TLS) as response: return response.read(limit).decode('utf-8','replace')
def _statuspage(name,url,source,group='direct'):
 try:
  data=_read_json(url); status=data.get('status',{}); indicator=status.get('indicator','unknown').lower(); state='operational' if indicator in ('none','operational') else ('degraded' if indicator in ('minor','maintenance') else 'outage' if indicator in ('major','critical') else 'unknown')
  components=data.get('components',[]); affected=[x.get('name') for x in components if x.get('status') not in (None,'operational')][:6]; incidents=data.get('incidents',[])
  return {'name':name,'group':group,'state':state,'description':status.get('description','Status supplied without a description.'),'updated_at':data.get('page',{}).get('updated_at'),'source':source,'mode':'Machine-readable official summary','scope':'Aggregate public service status; customer, region and model experience may differ.','active_incidents':len(incidents),'affected_components':affected}
 except Exception:
  return {'name':name,'group':group,'state':'error','description':'Official status feed unavailable; no service condition inferred.','updated_at':None,'source':source,'mode':'Machine-readable official summary','scope':'Feed retrieval failed.','active_incidents':None,'affected_components':[]}
def _parse_time(value):
 if not value:return None
 try:return datetime.fromisoformat(value.replace('Z','+00:00')).astimezone(timezone.utc)
 except (TypeError,ValueError):return None
def _history_incident(provider,group,item,source):
 start=_parse_time(item.get('started_at') or item.get('created_at')); end=_parse_time(item.get('resolved_at'))
 if not start:return None
 impact=(item.get('impact') or 'minor').lower()
 if impact not in ('minor','major','critical'):impact='minor'
 return {'provider':provider,'group':group,'name':item.get('name') or 'Published service incident','impact':impact,'status':item.get('status') or ('resolved' if end else 'active'),'started_at':start.isoformat(timespec='seconds'),'resolved_at':end.isoformat(timespec='seconds') if end else None,'source':source}
def _statuspage_history(provider,url,source,group='direct'):
 try:
  data=_read_json(url)
  if not isinstance(data.get('incidents'),list):raise ValueError('incident list')
  incidents=[_history_incident(provider,group,x,source) for x in data['incidents']]
  return {'provider':provider,'group':group,'coverage':'official_machine_history','source':source,'incidents':[x for x in incidents if x]}
 except Exception:
  return {'provider':provider,'group':group,'coverage':'source_unavailable','source':source,'incidents':[]}
# Public notifications only. A quiet feed says nothing about a particular account.
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree
from threading import Lock
_XAI='https://status.x.ai/feed.xml'
_AWS='https://health.aws.amazon.com/public/currentevents'
_xai_cache={}
_xai_lock=Lock()
def _rss_utc(value):
 dt=parsedate_to_datetime(value)
 if dt.tzinfo is None:raise ValueError('missing zone')
 return dt.astimezone(timezone.utc)
def _parse_xai(text):
 if '<!DOCTYPE' in text.upper() or '<!ENTITY' in text.upper():raise ValueError('DTD')
 root=ElementTree.fromstring(text)
 channel=root.find('channel')
 if channel is None or channel.findtext('link','').rstrip('/')!='https://status.x.ai':raise ValueError('feed identity')
 grouped={}
 for item in channel.findall('item'):
  categories={(c.text or '').strip().lower() for c in item.findall('category')}
  states=categories&{'active','resolved'}
  levels=categories&{'info','disruption','outage'}
  if len(states)!=1 or len(levels)!=1:raise ValueError('feed category')
  state=states.pop();level=levels.pop()
  if level=='info':continue
  key=item.findtext('guid');title=item.findtext('title','').strip()
  if not key or not title:raise ValueError('feed item')
  description=item.findtext('description','')
  start=_rss_utc(item.findtext('pubDate')); end=None
  if state=='resolved':
   stamp=re.search(r'Resolved:\s*([^<]+)',description,re.I)
   if not stamp:raise ValueError('resolution time')
   end=_rss_utc(stamp[1])
   if end<start:
    # Retrospective notices may be published after resolution. No inferred duration.
    if end<datetime.now(timezone.utc)-timedelta(days=30):continue
    start=end
  link=item.findtext('link','')
  if not link.startswith('https://status.x.ai/'):link='https://status.x.ai/'
  part,_,subject=title.partition('] ')
  row=grouped.setdefault(key,{'provider':'xAI','group':'direct','name':subject or title,'impact':'critical' if level=='outage' else 'minor','status':state,'started_at':start.isoformat(),'resolved_at':end.isoformat() if end else None,'source':link,'components':[]})
  if row['status']!=state or row['impact']!=('critical' if level=='outage' else 'minor'):raise ValueError('inconsistent group')
  name=part.lstrip('[') if subject else title
  if name not in row['components']:row['components'].append(name)
 if not grouped:raise ValueError('empty feed')
 return list(grouped.values())
def _xai_rows():
 with _xai_lock:
  now=time.monotonic()
  if now-_xai_cache.get('stamp',float('-inf'))>=295:
   try:rows=_parse_xai(_read_text(_XAI,2200000))
   except Exception:rows=None
   _xai_cache.update(stamp=now,rows=rows)
  return _xai_cache['rows']
def _xai_history():
 rows=_xai_rows()
 # The feed is bounded. Never colour missing older days clear.
 full=rows and min(_parse_time(x['started_at']) for x in rows)<datetime.now(timezone.utc)-timedelta(days=30)
 return dict(provider='xAI',group='direct',source=_XAI,coverage='official_machine_history' if full else 'source_unavailable',incidents=[dict(x) for x in rows] if full else [])
def _event_report(name,source,group,mode,scope,read):
 state='error';message='Could not validate the public incident feed.';names=[];active=None;updated=None
 try:
  state,message,names,active,updated=read()
 except Exception:pass
 return dict(name=name,source=source,group=group,state=state,description=message,mode=mode,scope=scope,affected_components=names[:8],active_incidents=active,updated_at=updated,public_events_only=True)
def _xai_status():
 def check():
  rows=_xai_rows()
  if rows is None:raise ValueError('missing RSS')
  current=[r for r in rows if r['status']=='active']
  state='outage' if any(r['impact']=='critical' for r in current) else 'degraded' if current else 'operational'
  message=current[0]['name'] if current else 'No active disruption in the public xAI incident feed.'
  names=sorted({n for row in current for n in row['components']})
  stamp=max(r['resolved_at'] or r['started_at'] for r in rows)
  return state,message,names,len(current),stamp
 return _event_report('xAI',_XAI,'direct','Official xAI RSS, grouped by incident ID','Covers xAI products. One report may affect multiple products. The timestamp marks the latest published start or resolution. Product issues do not imply a platform-wide outage.',check)
def _aws_status():
 def check():
  events=_read_json(_AWS)
  if not isinstance(events,list):raise ValueError('expected list')
  hits={};partial=False
  for event in events:
   if not isinstance(event,dict) or not event.get('service') or not event.get('service_name'):raise ValueError('bad AWS event')
   code=event['service'].lower()
   direct=bool(re.match(r'^(?:amazon)?bedrock(?:-|$)',code)) or bool(re.search(r'\bbedrock\b',event['service_name'],re.I))
   broad=code.startswith('multipleservices')
   if not (direct or broad):continue
   latest=max(event.get('event_log') or [{}],key=lambda row:int(row.get('timestamp') or 0))
   if broad and not direct:
    if re.search(r'\bbedrock\b',str(event.get('summary',''))+' '+str(latest.get('message','')),re.I):partial=True
    continue
   key=event.get('arn') or (event['service'],event.get('date'))
   hits[key]=event.get('region_name') or code
  if hits:return 'degraded','AWS lists a public Bedrock event. Check the affected regions on AWS Health.',sorted(set(hits.values())),len(hits),None
  if partial:return 'unknown','AWS mentions Bedrock in a broader update. Specific impact is unclear.',[],None,None
  return 'operational','No Bedrock-specific event in the public AWS Health list.',[],0,None
 return _event_report('AWS Bedrock','https://health.aws.amazon.com/health/status','cloud','AWS Health public events by service','Public Bedrock events across regions only. Private account health and individual model availability are not included. The history uses local checks.',check)


def report():
 summary='https://status.mistral.ai/api/v2/summary.json'
 incidents='https://status.mistral.ai/api/v2/incidents.json'
 with ThreadPoolExecutor(max_workers=4) as pool:
  m=pool.submit(_statuspage,'Mistral AI',summary,'https://status.mistral.ai/')
  x=pool.submit(_xai_status)
  aws=pool.submit(_aws_status)
  past=pool.submit(_statuspage_history,'Mistral AI',incidents,'https://status.mistral.ai/')
  providers=[m.result(),x.result(),aws.result()]
  histories=[past.result(),_xai_history()]
 return {'observed_at':datetime.now(timezone.utc).isoformat(timespec='seconds'),'providers':providers,'histories':histories}

if __name__=='__main__':
 print(json.dumps(report(),indent=2,ensure_ascii=False))
