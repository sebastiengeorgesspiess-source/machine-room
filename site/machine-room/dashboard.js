/* Dataset counts, not product adoption or capability measurements. */
const MRDashboard = (() => {
  const E = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = s => s && Number.isFinite(Date.parse(s)) ? new Date(s).toISOString().slice(0,10) : 'Not supplied';
  const palette = ['#72ddff','#ffb454','#b79cff','#70deb4'];
  function aggregate(models, options, values) {
    const end = Number(options.year);
    const rows = models.filter(m => Number.isInteger(m.year) && m.year<=end && m.sets.includes(options.set) && Object.entries(options.filters).every(([f,v])=>v==='all'||values(m,f).includes(v)));
    const first = rows.length ? Math.min(...rows.map(m=>m.year)) : end;
    const start = options.window==='all' ? first : Math.max(first,end-9);
    const visible = rows.filter(m=>m.year>=start);
    const counts = new Map();
    if(options.group!=='total') visible.forEach(m=>values(m,options.group).forEach(v=>counts.set(v,(counts.get(v)||0)+1)));
    const groups = options.group==='total' ? ['All matching records'] : [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4).map(r=>r[0]);
    return {groups, rows:Array.from({length:Math.max(1,end-start+1)},(_,i)=>{const year=start+i, items=visible.filter(m=>m.year===year);return {year,total:items.length,counts:groups.map(g=>options.group==='total'?items.length:items.filter(m=>values(m,options.group).includes(g)).length)};}), count:visible.length};
  }
  function render(data, options, values) {
    const group=document.getElementById('trend-group').value, window=document.getElementById('trend-window').value;
    const result=aggregate(data.models,{...options,group,window},values);
    const {rows,groups}=result, end=+options.year;
    const currentYear=new Date().getUTCFullYear(), partial=end===currentYear;
    function chart(mobile) {
    const w=mobile?320:Math.max(720,rows.length*16+80),h=280,left=mobile?38:52,right=22,top=32,bottom=42;
    const rawMax=Math.max(1,...rows.flatMap(r=>r.counts)), step=Math.pow(10,Math.floor(Math.log10(rawMax))), max=Math.ceil(rawMax/step)*step;
    const x=i=>left+(i+.5)*(w-left-right)/rows.length, y=n=>h-bottom-n/max*(h-top-bottom);
    const suffix=mobile?'mobile':'desktop';
    let svg=`<svg class="trend-${suffix}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="trend-chart-title-${suffix}"><title id="trend-chart-title-${suffix}">Annual documented model records through ${end}.${partial?' '+end+' is year to date, not a full year.':''} Exact values are in the expandable table.</title><defs><pattern id="trend-partial-${suffix}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#173747"/><path d="M0 6L6 0" stroke="#72ddff" stroke-width="2"/></pattern></defs>`;
    if(partial)svg+=`<text x="${w-right}" y="17" text-anchor="end">${end} · year to date</text>`;
    for(const n of new Set(Array.from({length:5},(_,i)=>Math.ceil(max*i/4)))){svg+=`<line x1="${left}" x2="${w-right}" y1="${y(n)}" y2="${y(n)}" stroke="#293d4b"/><text x="${left-8}" y="${y(n)+5}" text-anchor="end">${n}</text>`;}
    groups.forEach((g,k)=>{
      if(group==='total') rows.forEach((r,i)=>{const bw=Math.max(1,(w-left-right)/rows.length*.62);svg+=`<rect x="${x(i)-bw/2}" y="${y(r.counts[k])}" width="${bw}" height="${h-bottom-y(r.counts[k])}" fill="${r.year===currentYear?'url(#trend-partial-'+suffix+')':palette[k]}"><title>${r.year}${r.year===currentYear?' · year to date':''}: ${r.counts[k]} records</title></rect>`;});
      else {const solid=partial?rows.slice(0,-1):rows;svg+=`<polyline points="${solid.map((r,i)=>`${x(i)},${y(r.counts[k])}`).join(' ')}" fill="none" stroke="${palette[k]}" stroke-width="3"/>`;if(partial&&rows.length>1){const i=rows.length-1;svg+=`<line x1="${x(i-1)}" y1="${y(rows[i-1].counts[k])}" x2="${x(i)}" y2="${y(rows[i].counts[k])}" stroke="${palette[k]}" stroke-width="3" stroke-dasharray="5 5"/>`;}rows.forEach((r,i)=>svg+=`<circle cx="${x(i)}" cy="${y(r.counts[k])}" r="${mobile?2.5:4}" fill="${palette[k]}"><title>${E(g)} · ${r.year}${r.year===currentYear?' · year to date':''}: ${r.counts[k]} records</title></circle>`);}
    });
    rows.forEach((r,i)=>{if(mobile?[0,Math.floor((rows.length-1)/2),rows.length-1].includes(i):rows.length<=15||i%5===0||i===rows.length-1)svg+=`<text x="${x(i)}" y="${h-14}" text-anchor="${mobile&&i===0?'start':mobile&&i===rows.length-1?'end':'middle'}">${r.year}</text>`;});
    svg+='</svg>';
    return svg;
    }
    document.getElementById('trend-chart').innerHTML=result.count?chart(false)+chart(true):'<p>No documented models match these filters.</p>';
    document.getElementById('trend-legend').innerHTML=groups.map((g,i)=>`<span><i style="background:${palette[i]}"></i>${E(g)}</span>`).join('');
    document.getElementById('trend-note').textContent=`${result.count.toLocaleString('en-GB')} matching records, ${rows[0].year}–${end}. Annual counts; the year slider sets the end year. The field’s annual/cumulative switch does not change this chart. `+(group==='total'?'': 'Top four groups in this period; multi-group records can overlap. ')+(end===new Date().getUTCFullYear()?`${end} is incomplete; do not compare it as a full year.`:'Zero means no matching records in this snapshot, not proof that no models existed.');
    document.getElementById('trend-table').innerHTML=`<table><caption>Annual counts · current dataset and category filters</caption><thead><tr><th scope="col">Year</th>${groups.map(g=>`<th scope="col">${E(g)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r.year}</th>${r.counts.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const subset=data.models.filter(m=>m.sets.includes(options.set));
    const latest=subset.map(m=>m.date).filter(Boolean).sort().at(-1);
    const sid=options.set==='large-scale'?'epoch-large':'epoch-'+options.set, source=data.meta.sources.find(s=>s.id===sid);
    document.getElementById('model-freshness').textContent=`Latest recorded date: ${date(latest)} · Source retrieved: ${date(source?.retrieved_utc)} · Coverage: ${subset.length.toLocaleString('en-GB')} dated records in this subset, not a complete market census.`;
  }
  async function changes() {
    const node=document.getElementById('changes-content');
    try {
      const response=await fetch('data/dashboard-changes.json',{cache:'no-store'});if(!response.ok)throw Error('unavailable');const d=await response.json();
      if(!Array.isArray(d.collections)||!d.checked_utc)throw Error('schema');
      const stale=Date.now()-Date.parse(d.checked_utc)>36*3600000;
      document.getElementById('changes-summary').textContent=d.previous_utc?`Compared with ${date(d.previous_utc)}`:'Starting snapshot saved';
      node.innerHTML=`<p>${stale?'Update overdue · ':''}Last successful comparison: ${E(d.checked_utc)}. ${d.previous_utc?'Compared with '+E(d.previous_utc)+'.':'The first snapshot is the baseline. Changes will appear after a later successful daily update.'}</p><div class="dashboard-scroll"><table><thead><tr><th scope="col">Collection</th><th scope="col">Current records</th><th scope="col">Added</th><th scope="col">Updated</th><th scope="col">Removed</th><th scope="col">Latest recorded date</th></tr></thead><tbody>${d.collections.map(c=>`<tr><th scope="row">${E(c.name)}</th><td>${c.count}</td>${['added','updated','removed'].map(k=>`<td>${c[k]===null?'—':c[k]}</td>`).join('')}<td>${E(c.latest_date||'Not supplied')}</td></tr>`).join('')}</tbody></table></div><p>Changes are dataset edits, not necessarily new events or releases. Older records may be added later. Collections are compared separately and may overlap. Daily comparison snapshots are retained for 31 days.</p><details><summary>Source versions</summary><ul>${d.sources.map(s=>`<li>${E(s.name)}: ${s.changed===null?'baseline':s.changed?'content changed':'content unchanged'} · retrieved / checked ${E(s.checked||'not supplied')}</li>`).join('')}</ul><a href="data/dashboard-changes.json">Download comparison data</a></details>`;
    } catch {document.getElementById('changes-summary').textContent='Comparison unavailable';node.textContent='No change count can be established. The other dashboards load independently.';}
  }
  return {aggregate,render,changes};
})();
if(typeof module!=='undefined') module.exports=MRDashboard;
