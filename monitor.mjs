import fs from 'node:fs';
import crypto from 'node:crypto';
const d=JSON.parse(fs.readFileSync('data.json','utf8'));
const targets=Object.entries(d.sources).map(([id,s])=>({id,url:s[1],type:'source'}));
targets.push(...[
['uba-news','https://www.umweltbundesamt.de/presse/pressemitteilungen'],
['dog-news','https://dog.org/pressemeldungen'],
['bam-news','https://www.bam.de/Navigation/DE/Aktuelles/Pressemitteilungen/pressemitteilungen.html'],
['berlin-police','https://www.berlin.de/polizei/polizeimeldungen/'],
['berlin-fire','https://www.berliner-feuerwehr.de/aktuelles/'],
].map(([id,url])=>({id,url,type:'news-candidate'})));
let old={};try{old=JSON.parse(fs.readFileSync('monitor-state.json','utf8'))}catch{}
const state={...old},report=[];
for(const {id,url,type} of targets){
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'BoellerFakten source monitor'}});if(!r.ok)throw Error('HTTP '+r.status);
 const raw=Buffer.from(await r.arrayBuffer());const hash=crypto.createHash('sha256').update(raw).digest('hex');const previous=old[id];const status=!previous?'baseline':previous===hash?'unchanged':'changed-review-required';state[id]=hash;report.push({id,url,type,status});
 }catch(e){report.push({id,url,type,status:'unverified',error:e.message});}
}
fs.writeFileSync('monitor-state.json',JSON.stringify(state,null,2)+'\n');
fs.writeFileSync('monitor-report.json',JSON.stringify({checkedAt:new Date().toISOString(),note:'Page-level change detection only; no automatic factual claims or news publication. Candidate endpoints require validation.',report},null,2)+'\n');
for(const r of report)console.log(r.status,r.id,r.url);
if(report.some(r=>['unverified','changed-review-required'].includes(r.status)))process.exitCode=1;
