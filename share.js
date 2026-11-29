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
 box.append(status);host.append(box);
}
window.contentShare=controls;
document.addEventListener('DOMContentLoaded',()=>{const a=document.querySelector('article[data-share]');if(a)controls(a,a.querySelector('h1').textContent,document.querySelector('link[rel=canonical]').href,a.querySelector('h1 + p')?.textContent||'','')});
})();
