import fs from 'node:fs';import crypto from 'node:crypto';
const feeds=[['UBA','https://www.umweltbundesamt.de/presse'],['BAM','https://bam.de/aktuelles/presse-news'],['DOG','https://dog.org/feed/']];
const file='news.json';let old={items:[]};try{old=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
const items=new Map(old.items.map(x=>[x.url,x]));const statuses=[];
const decode=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/<[^>]+>/g,'').trim();
const field=(s,k)=>decode(s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]||'');
export function parseFeed(xml,source,endpoint){if(!/<(?:rss|feed|rdf:RDF)\b/i.test(xml))throw Error('No supported RSS/Atom feed');const out=[];for(const m of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)){const s=m[2],title=field(s,'title');if(!/feuerwerk|silvester|böller|pyrotechnik/i.test(title+' '+field(s,'description')+' '+field(s,'summary')))continue;const raw=field(s,'link')||s.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1];const date=field(s,'pubDate')||field(s,'published')||field(s,'updated');try{const u=new URL(raw,endpoint);const host=u.hostname.replace(/^www\./,'');const allowed=new URL(endpoint).hostname.replace(/^www\./,'');if(u.protocol!=='https:'||host!==allowed||!title||!date||!Number.isFinite(Date.parse(date)))continue;u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^fbclid$/i.test(k))u.searchParams.delete(k);out.push({title,url:u.href,source,published:new Date(date).toISOString()})}catch{}}return out}
export function parseHtml(html,source,endpoint){const out=[];let recognized=false;for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){let data;try{data=JSON.parse(m[1])}catch{continue}const visit=x=>{if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(visit);return}if(['NewsArticle','Article','PressRelease'].some(t=>[x['@type']].flat().includes(t))){recognized=true;const title=x.headline||x.name,date=x.datePublished,raw=x.url||x.mainEntityOfPage?.['@id'];if(typeof title==='string'&&/feuerwerk|silvester|böller|pyrotechnik/i.test(title)&&typeof raw==='string'&&Number.isFinite(Date.parse(date))){try{const u=new URL(raw,endpoint);if(u.protocol==='https:'&&u.hostname.replace(/^www\./,'')===new URL(endpoint).hostname.replace(/^www\./,'')){u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^fbclid$/i.test(k))u.searchParams.delete(k);out.push({title,url:u.href,source,published:new Date(date).toISOString()})}}catch{}}}Object.values(x).forEach(visit)};visit(data)}if(!recognized)return parseListing(html,source,endpoint);return out}
async function run(){for(const [source,url] of feeds){try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();const found=/<(?:rss|feed|rdf:RDF)\b/i.test(raw)?parseFeed(raw,source,url):parseHtml(raw,source,url);for(const x of found)items.set(x.url,x);statuses.push({source,status:'ok',matches:found.length})}catch(e){statuses.push({source,status:'unverified',error:e.message})}}const list=dedupe([...items.values()]);fs.writeFileSync(file,JSON.stringify({checkedAt:new Date().toISOString(),statuses,items:list},null,2)+'\n');if(statuses.every(x=>x.status!=='ok'))process.exitCode=1}
export function dedupe(entries){const seen=new Set();return [...new Map(entries.map(x=>[x.url,x])).values()].sort((a,b)=>b.published.localeCompare(a.published)).filter(x=>{const k=crypto.createHash('sha256').update(x.source+'|'+x.title.toLowerCase().replace(/\s+/g,' ').trim()).digest('hex');if(seen.has(k))return false;seen.add(k);return true}).slice(0,100);}

if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href)await run();

export function parseListing(html,source,endpoint){
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||html;
 const heads=[...main.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
 let recognized=0;const out=[];
 for(let i=0;i<heads.length;i++){
 const h=heads[i],a=h[2].match(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
 const start=h.index+h[0].length,end=heads[i+1]?.index??main.length;
 const section=main.slice(start,end);
 const surrounding=a?null:main.slice(Math.max(0,h.index-1500),h.index).match(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>(?:(?!<\/a>)[\s\S])*$/i);
 const raw=a?.[1]||surrounding?.[1];if(!raw)continue;
 const title=decode(a?.[2]||h[2]);if(!title)continue;
 const text=decode(section.replace(/<[^>]*>/g,' '));
 const dates=[...text.matchAll(/\b(\d{2})\.(\d{2})\.(20\d{2})\b/g)];
 if(dates.length!==1)continue;
 const [,day,month,year]=dates[0];const iso=year+'-'+month+'-'+day;const date=new Date(iso+'T00:00:00Z');
 if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==iso||+date>Date.now()+86400000)continue;
 let u;try{u=new URL(decode(raw),endpoint)}catch{continue}
 if(u.protocol!=='https:'||u.hostname.replace(/^www\./,'')!==new URL(endpoint).hostname.replace(/^www\./,''))continue;
 if(source==='UBA'&&!u.pathname.startsWith('/presse/pressemitteilungen/'))continue;
 if(source==='BAM'&&(!u.pathname.startsWith('/aktuelles/')||u.pathname===new URL(endpoint).pathname||/\/silvester\/?$/.test(u.pathname)))continue;
 recognized++;if(!/feuerwerk|silvester|böller|pyrotechnik/i.test(title+' '+text))continue;
 u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^fbclid$/i.test(k))u.searchParams.delete(k);
 out.push({title,url:u.href,source,published:date.toISOString()});
 }
 if(!recognized)throw Error('No dated press listing entries recognized');
 return out;
}
