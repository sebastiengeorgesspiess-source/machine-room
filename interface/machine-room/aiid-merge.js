'use strict';
const AIIDMerge={merge(archive,direct){
 const aliases=direct.aliases||{},canonical=id=>{const seen=new Set();while(aliases[id]&&!seen.has(id)){seen.add(id);id=aliases[id];}return id;};
 const key=r=>{try{const u=new URL(r.primary_reference);return u.hostname==='incidentdatabase.ai'?canonical(u.pathname.match(/^\/cite\/(\d+)\/?$/)?.[1]):null;}catch{return null;}};
 const unique=new Map();for(const r of direct.records){const id=key(r);if(id&&(!unique.has(id)||r.id==='AIID-'+id))unique.set(id,r);}
 let matched=0;const retained=archive.filter(r=>{const id=key(r);if(id&&unique.has(id)){matched++;return false;}return true;});
 return {records:[...retained,...unique.values()].sort((a,b)=>b.date.localeCompare(a.date)),matched};
}};
if(typeof module!=='undefined')module.exports=AIIDMerge;
