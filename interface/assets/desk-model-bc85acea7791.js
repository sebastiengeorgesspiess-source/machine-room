(()=>{
const page=document.currentScript.dataset.view,host=document.createElement('div'),root=host.attachShadow({mode:'open'}),q=new URLSearchParams(location.search),de=(q.get('read')||q.get('lang')||'en')==='de',t=(a,b)=>de?a:b,loc=t('de-CH','en-GB'),$=s=>root.querySelector('#'+s),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),n=(v,d=0)=>Number.isFinite(v)?v.toLocaleString(loc,{maximumFractionDigits:d}):'—',day=(v,z='UTC')=>new Date(v).toLocaleDateString(loc,{day:'numeric',month:'short',year:'numeric',timeZone:z}),put=(id,v)=>$(id).innerHTML=v
const title={nexus:t('Konflikte im Zeitverlauf','Conflict timeline'),energy:t('Schweizer Stromcockpit','Swiss electricity dashboard'),machine:t('KI-Modelle vergleichen','Compare AI models')}[page],sub={nexus:'Conflict Nexus',energy:'Power & Energy',machine:'Machine Room'}[page]
const get=async path=>{const r=await fetch(path,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error();return r.json()}
host.lang=t('de','en');host.id='compare';host.setAttribute('translate','no');
const tabs=[
 ['compare',t('Vergleich','Compare'),'#compare','M4 5h16M4 12h9M4 19h13M17 9v6'],
 ['proliferation',t('Modelle','Models'),'#pulse,#proliferation','M3 18l6-8 5 3 7-9M3 21h18M16 4h5v5'],
 ['incidents',t('Vorfälle','Incidents'),'#incidents,#provider-operations','M12 2 4 5v6q0 6 8 11 8-5 8-11V5ZM12 8v5M12 16v1'],
 ['footprint',t('Energie','Energy'),'#footprint','M13 2 4 14h7l-1 8 10-12h-8Z'],
 ['governance',t('KI-Agenten','AI agents'),'#governance','M9 3h6M10 3v7l-6 9q-1 2 1 2h14q2 0 1-2l-6-9V3M8 14h8'],
 ['evidence',t('Quellen','Sources'),'#changes,.audience-guide,.glossary,#reading-guide,#evidence','M4 3h11l5 5v13H4ZM14 3v6h6M8 12h8M8 16h6']
];
const nav=document.createElement('nav');nav.className='od-topics';nav.setAttribute('translate','no');nav.setAttribute('aria-label',t('Themen','Topics'));
nav.innerHTML=tabs.map(([key,label,,d])=>'<button type="button" aria-controls="'+key+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'+label+'</button>').join('');
document.getElementById('overview').after(nav,host);
root.innerHTML='<link rel="stylesheet" href="/assets/orbit-focus-224007e6b0b5.css"><article class="compare"><div class="row"><h2 id="title">'+title+'</h2><div id="controls" class="flex"></div></div><p id="state" role="status"></p><div id="content"></div></article>';
let tab=-1;
function choose(){
 const hash=location.hash.slice(1),node=document.getElementById(hash);
 let idx=tabs.findIndex(([id,,sel])=>id===hash||node?.closest(sel));
 if(idx<0)idx=['incident_year','severity','corpus','evidence_class'].some(v=>q.has(v))?2:['dataset','year','domain','org','country','access','display'].some(v=>q.has(v))?1:0;
 if(idx===tab)return;
 tab=idx;
 if(typeof playing!=='undefined'&&playing&&tab!==1)document.getElementById('play').click();
 tabs.forEach(([id,,sel],i)=>{
   nav.children[i].setAttribute('aria-pressed',i===tab);
   document.querySelectorAll(sel).forEach(el=>el.toggleAttribute('data-od-off',i!==tab))
 });
 if(tab===1||tab===2)requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
}
nav.addEventListener('click',ev=>{const button=ev.target.closest('button');if(!button)return;
 const url=new URL(location);url.hash=button.getAttribute('aria-controls');url.searchParams.delete('focus');history.pushState(null,'',url);choose();
});
window.addEventListener('hashchange',()=>{choose();const to=document.getElementById(location.hash.slice(1));if(to&&!to.closest('[data-od-off]'))to.scrollIntoView({block:'start'})});
const late=new MutationObserver(chooseLater);function chooseLater(){const node=document.querySelector('#provider-operations');if(node){node.toggleAttribute('data-od-off',tab!==2);late.disconnect()}}
late.observe(document.querySelector('main'),{childList:true});choose();chooseLater();
function fail(){put('state',t('Daten nicht verfügbar.','Data unavailable.')+' <button id="retry">'+t('Erneut laden','Retry')+'</button>');$('retry').onclick=()=>machine().catch(fail)}
async function ready(){
 for(let i=0;i<100&&!((typeof D!=='undefined')&&D?.models);i++)await new Promise(resolve=>setTimeout(resolve,90));
 return (typeof D!=='undefined'&&D?.models)?D:await get('/machine-room/data/snapshot-v2.json')
}
put('state',t('Modelle werden geladen …','Loading models …'));
machine().catch(fail);

async function machine(){
 const data=await ready(),models=data.models.filter(m=>m.name&&m.date&&Number.isFinite(Date.parse(m.date))).sort((a,b)=>a.name.localeCompare(b.name)||b.date.localeCompare(a.date));
 if(!models.length)throw Error();
 const css=document.createElement('style');css.textContent=`
 dialog{width:min(900px,96vw);padding:clamp(12px,2.4vw,30px)}#state{margin:4px 0 15px}#content h3{font-size:20px;margin:4px 0;color:inherit}#content .pair,#content .bars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
 .pair section{min-width:0;padding:0 0 8px;border:0}.pair input,.pair select{display:block;width:100%;min-width:0;margin:6px 0;font:inherit;color:#f3faff;background:#101e2d;border:1px solid #476579;padding:8px;height:43px;border-radius:5px}.pair .meta{font-size:14px;line-height:1.5;color:#cae0ea;overflow-wrap:anywhere}
 .axis{border:0;border-radius:0;background:none;border-top:1px solid #32485a;padding:12px 2px}.pair section{background:none}.pair input::placeholder{color:#b8cbdc}.axis strong{color:#deedf8;font-size:15px}.axis small{font:14px system-ui;letter-spacing:0;text-transform:none;color:#ffdfaf}.bars{margin-top:6px}.bars b{font:600 clamp(13px,2vw,17px) ui-monospace,monospace;white-space:normal}.bars i{height:9px;display:block;background:var(--tone);border-radius:2px}.bars .track{height:9px;margin-top:6px;border-radius:2px}.bars>div,.pair b{color:var(--tone)}
 #note{margin:0 0 10px;font-size:14px}#swap{font-size:14px;min-height:40px}footer{font-size:14px;line-height:1.45;padding-top:12px}
 @media(max-width:550px){#content .pair,#content .bars{gap:10px}.pair input,.pair select{font-size:16px}.pair .meta{font-size:13px}#content h3{font-size:16px;overflow-wrap:anywhere}dialog{max-height:94dvh}dialog .row{flex-wrap:wrap}#title{font-size:24px}#state{font-size:13px}.axis{padding:9px 0}.axis .row{gap:3px}.axis small{font-size:12px}}

 :host{margin:0 0 18px}
 .compare{padding:clamp(14px,2.4vw,32px);background:radial-gradient(ellipse at 82% 0%,#14374d88,transparent 65%),#081622;border:1px solid #354f64;border-radius:12px}
 .compare #title{font:normal clamp(24px,2.4vw,38px)/1.1 Georgia,serif;letter-spacing:-.03em}
 .compare .row{gap:8px;flex-wrap:wrap}
 .compare #swap{border-radius:6px;min-height:42px;color:#a5efdd;padding:7px 12px}
 .compare .axis .track{height:8px;background:#203546;position:relative;margin:0;border-radius:6px;overflow:visible}
 .compare .axis .track i{border-radius:6px;position:relative;height:8px;background:linear-gradient(90deg,color-mix(in srgb,var(--tone) 38%,#101e2f),var(--tone))}
 .compare .track i:after{content:'';position:absolute;border-radius:50%;width:10px;height:10px;background:var(--tone);border:2px solid #0c2132;right:-5px;top:-1px}
 .compare #axes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 32px}
 .compare #content .bars{display:grid;grid-template-columns:1fr;margin:10px 0 6px;gap:8px}
 .compare .bars>div{display:grid;align-items:center;grid-template-columns:1em minmax(25px,1fr) minmax(7.5em,max-content);gap:10px}
 .compare .bars b{font:600 clamp(13px,1.1vw,16px)/1.5 Consolas,monospace;text-align:right}
 .compare .bars>div>span{font:bold 13px Consolas,monospace}
 .compare #note{color:#bdd7ea;font-size:14px;margin-top:14px}
 .compare footer{display:flex;gap:12px;flex-wrap:wrap;border-top:1px solid #354f64}
 .compare footer span{flex:1 1 280px}
 .compare .meta h3{margin:12px 0 4px!important;word-break:normal;overflow-wrap:anywhere}
 .compare #state{font:13px/1.45 Consolas,monospace;color:#bcd9eb}
 @media(max-width:850px){.compare #axes{grid-template-columns:1fr}.compare #swap{font-size:13px;padding:6px}.compare #content .pair{gap:12px}}
 @media(max-width:380px){.compare #title{font-size:21px}.compare #swap{font-size:12px}.compare #content .pair select{font-size:14px}}

 article.compare{display:block;margin:0}
 .compare #pair-title{margin:12px 0 6px}
 #pair-title b{display:block;font:600 clamp(15px,1.5vw,22px)/1.35 system-ui;overflow-wrap:anywhere}
 #pair-title small{display:block;letter-spacing:0;text-transform:none;color:#c2d8eb;font-size:14px;margin-top:6px}
 .edit summary{font:600 15px/1.4 system-ui;cursor:pointer;padding:12px 0;color:#96efd7}
 .compare .edit .pair{margin:6px 0 0}
 .compare #note{margin:2px 0 6px;font-size:14px}
 .compare .axis strong{font-size:15px}
 @media(max-width:520px){.compare #content .edit .pair{grid-template-columns:1fr}.compare #title{font-size:21px}.compare #swap{font-size:13px;padding:5px 7px}.compare #state{margin:8px 0 4px}.compare .axis{margin:1px 0}.compare .axis .row{gap:4px}}

 `;root.append(css);
 const tone=i=>i?'#8bbfff':'#8bf0cd';
 put('state','Epoch AI · '+n(models.length)+t(' Modelle · Stand ',' models · As of ')+day(data.meta.generated_utc));
 put('controls','<button id="swap">⇄ '+t('Tauschen','Swap')+'</button>');
 put('content','<div class="pair" id="pair-title"><div id="model-a"></div><div id="model-b"></div></div><details class="edit"><summary>'+t('Andere Modelle wählen','Choose other models')+'</summary><div class="pair">'+[0,1].map(i=>'<section style="--tone:'+tone(i)+'"><label for="search'+i+'"><b>'+t('Modell ','Model ')+(i?'B':'A')+'</b></label><input type="search" placeholder="'+t('Suchen …','Search …')+'" id="search'+i+'"><select aria-label="'+t('Auswahl ','Selection ')+(i?'B':'A')+'" id="model'+i+'"></select><div class="meta" id="info'+i+'"></div></section>').join('')+'</div></details><p role="status" id="note"></p><div id="axes"></div><footer><span>'+t('Pro Kennzahl gilt dieselbe Skala für beide Modelle. Fehlt ein Wert, entfallen die Balken. Trainingswerte sind teils geschätzt und sagen nichts über die Qualität der Antworten aus.','Each metric has a shared scale for both models. Bars are omitted if a value is missing. Some training data are estimates. These figures do not measure answer quality.')+'</span><a href="https://epoch.ai/data/all_ai_models.csv">Epoch AI · CC BY 4.0 ↗</a></footer>');
 const metrics=[['parameters',t('Parameter','Parameters'),x=>n(x/1e9,4)+t(' Mrd.',' B')],['compute',t('Rechenaufwand beim Training','Training compute'),x=>x.toExponential(2).replace(/e\+?(.*)/,(_,e)=>' × 10'+[...e].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]||c).join(''))+' FLOP'],['duration',t('Trainingsdauer','Training time'),x=>n(x,1)+' h'],['power',t('Leistung beim Training','Training power'),x=>n(x/1e6,4)+' MW']];
 const chosen=i=>$("model"+i).selectedIndex<0?undefined:models[$('model'+i).value];
 function options(i,idx){
   const term=$('search'+i).value.trim().toLowerCase(),sel=$('model'+i);
   const list=models.map((m,j)=>[m,j]).filter(([m])=>(m.name+' '+m.organization).toLowerCase().includes(term));
   sel.replaceChildren(...list.map(([m,j])=>new Option(m.name+' · '+m.date.slice(0,4),j)));sel.disabled=!list.length;
   if(idx>=0&&list.some(x=>x[1]===idx))sel.value=idx;sel.title=chosen(i)?.name||'';
 }
 function draw(){
  const pair=[chosen(0),chosen(1)];
  $('swap').disabled=!pair.every(Boolean);
  pair.forEach((m,i)=>put('info'+i,!m?t('Keine Treffer','No match'):'<h3>'+esc(m.name)+'</h3>'+esc(m.organization||'—')+' · '+day(m.date)+(/^https:\/\//.test(m.link)?' · <a target="_blank" rel="noopener noreferrer" href="'+esc(m.link)+'">'+t('Quelle','Source')+' ↗</a>':'')));
  pair.forEach((m,i)=>put(i?'model-b':'model-a','<b style="color:'+tone(i)+'">'+(i?'B':'A')+'　'+esc(m?.name||'—')+'</b><small>'+esc(m?day(m.date):t('Keine Treffer','No match'))+'</small>'));
  let matched=0;
  put('axes',metrics.map(([k,l,format])=>{
    const vs=pair.map(m=>(k==='duration'&&m?.duration_unit!=='hours')||!Number.isFinite(m?.[k])||m[k]<=0?null:m[k]);
    const both=vs.every(v=>v!==null),hi=Math.max(...vs),ratio=both?hi/Math.min(...vs):0;
    matched+=+both;
    const desc=!both?t('Vergleich offen','Incomplete'):ratio===1?t('Gleich','Equal'):(vs[0]>vs[1]?'A / B':'B / A')+' ≈ '+n(ratio,2)+'×';
    return '<section class="axis"><div class="row"><strong>'+l+'</strong><small>'+desc+'</small></div><div class="bars">'+vs.map((v,i)=>'<div style="--tone:'+tone(i)+'"><span>'+(i?'B':'A')+'</span>'+(both?'<div class="track"><i style="width:'+100*v/hi+'%"></i></div>':'<span></span>')+'<b>'+(v===null?'—':format(v))+'</b></div>').join('')+'</div></section>'
  }).join(''));
  put('note',!pair.every(Boolean)?t('Bitte die Suche anpassen.','Try a different search.'):pair[0]===pair[1]?t('Zweimal dasselbe Modell.','The same model is selected twice.'):matched+t(' von 4 Kennzahlen vergleichbar',' out of 4 metrics comparable'));
 }
 ;['DeepSeek-V3','Llama 3.1-405B'].forEach((name,i)=>{options(i,models.findIndex(m=>m.name===name));let timer;$('search'+i).oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{options(i);draw()},110)};$('model'+i).onchange=draw});
 $('swap').onclick=()=>{let a=+$('model0').value,b=+$('model1').value;$('search0').value=$('search1').value='';options(0,b);options(1,a);draw()};draw()
}
})()