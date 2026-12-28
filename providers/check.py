"""Synthetic contract checks. No HTTP or stored observations."""
import json
from pathlib import Path
import sys
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime

if __name__ == '__main__':
    private = Path(__file__).resolve().parent.name == 'tools'
    if private:
        sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'commissions'))
        import app as m
    else:
        import providers as m
    def status():
        return m._statuspage('Mistral AI', 'test:summary', 'test:source')
    def fixture(value):
        m._read_json = lambda url: value
    fixture({'status':{'indicator':'none','description':'All systems operational'}})
    assert status()['state']=='operational'
    fixture({})
    assert status()['state']=='unknown' and m._aws_status()['state']=='error'
    fixture([])
    assert m._aws_status()['active_incidents']==0
    fixture([dict(service='bedrock-region', service_name='Amazon Bedrock', region_name='Demo')])
    assert m._aws_status()['state']=='degraded'
    fixture([dict(service='multipleservices-region', service_name='Multiple',summary='Bedrock under review')])
    assert m._aws_status()['state']=='unknown'
    stamp=format_datetime(datetime.now(timezone.utc)-timedelta(hours=2))
    item='<item><title>[Demo] Issue</title><guid>same</guid><category>disruption</category><category>active</category><pubDate>'+stamp+'</pubDate></item>'
    def rss(items):
        return '<rss><channel><link>https://status.x.ai</link>'+items+'</channel></rss>'
    body=rss(item+item.replace('Demo','Another'))
    rows=m._parse_xai(body)
    assert len(rows)==1 and len(rows[0]['components'])==2
    m._read_text=lambda *args:body
    assert m._xai_status()['active_incidents']==1
    assert m._xai_history()['coverage']=='source_unavailable'
    m._xai_cache.clear()
    m._read_text=lambda *args:rss(item.replace('active','resolved').replace('</item>','<description>Resolved: '+stamp+'</description></item>'))
    assert m._xai_status()['active_incidents']==0
    m._xai_cache.clear()
    m._read_text=lambda *args:'<html/>'
    assert m._xai_status()['state']=='error'
    print('OK · Mistral summary, AWS regional events, deduplication, incomplete history and invalid feeds')
