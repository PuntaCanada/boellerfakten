'use strict';
(function(){
const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
function controls(host,title,url,description,source){
 const box=make('div','');box.className='content-share';box.setAttribute('role','group');box.setAttribute('aria-label','Diesen Inhalt teilen');
 const text=title+' – BöllerFakten';const q=encodeURIComponent;const targets=[['WhatsApp','https://wa.me/?text='+q(text+' '+url)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+q(url)],['X','https://twitter.com/intent/tweet?text='+q(text)+'&url='+q(url)],['Telegram','https://t.me/share/url?url='+q(url)+'&text='+q(text)]];
 for(const [name,href] of targets){const a=make('a',name);a.href=href;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
 const status=make('span','');status.setAttribute('role','status');
 function button(label,fn){const b=make('button',label);b.type='button';b.addEventListener('click',fn);box.append(b)}
 button('Link kopieren',async()=>{try{await navigator.clipboard.writeText(url);status.textContent='Link kopiert'}catch{status.textContent=url}});
 if(navigator.share)button('Teilen …',async()=>{try{await navigator.share({title:text,text:description,url})}catch(e){if(e.name!=='AbortError')status.textContent='Bitte Link kopieren'}});
 button('Bildkarte für Instagram',async()=>{
  try{
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');
   ctx.fillStyle='#142b36';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#fff';ctx.textBaseline='top';
   function wrap(value,size,y,maxHeight){ctx.font=''+size+'px system-ui';const words=String(value).split(/\s+/);let line='',lines=[];for(const word of words){for(const part of word.match(/.{1,45}/gu)||[]){if(ctx.measureText(line+' '+part).width>920&&line){lines.push(line);line=part}else line+=(line?' ':'')+part}}if(line)lines.push(line);const step=size*1.3;if(lines.length*step>maxHeight)throw Error('Text zu lang');for(const l of lines){ctx.fillText(l,80,y);y+=step}return y}
   ctx.font='bold 48px system-ui';ctx.fillText('BöllerFakten',80,65);
   let y=wrap(title,48,175,330)+40;y=wrap(description,34,y,780-y)+35;
   const src=source||host.querySelector('a[href^="https:"]')?.href||'';
   y=wrap('Quelle: '+src,26,820,230);wrap(url,24,1090,200);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Bild nicht verfügbar');
   const a=make('a','');const objectUrl=URL.createObjectURL(blob);a.href=objectUrl;a.download='boellerfakten.png';a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);status.textContent='Bild gespeichert – in Instagram manuell teilen';
  }catch{status.textContent='Bildkarte nicht verfügbar; bitte den Link teilen'}
 });
 box.append(status);host.append(box);
}
window.contentShare=controls;
document.addEventListener('DOMContentLoaded',()=>{const a=document.querySelector('article[data-share]');if(a)controls(a,a.querySelector('h1').textContent,document.querySelector('link[rel=canonical]').href,a.querySelector('h1 + p')?.textContent||'',a.dataset.shareSource||'')});
})();

(()=>{const b=document.createElement('button');b.type='button';b.className='back-to-top';b.hidden=true;b.textContent='↑';b.title='Nach oben';b.setAttribute('aria-label',b.title);document.body.append(b);const update=()=>{b.hidden=scrollY<400};addEventListener('scroll',update,{passive:true});addEventListener('pageshow',update);update();b.onclick=()=>{const h=document.querySelector('h1')||document.body;if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');h.focus({preventScroll:true});scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}})();
