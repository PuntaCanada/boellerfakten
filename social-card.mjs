import {deflateSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
// Self-contained raster card; no external fonts, packages or network.
const W=1200,H=630, pixels=Buffer.alloc((W*3+1)*H);
function rect(x,y,w,h,c){for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++){let k=j*(W*3+1)+1+i*3;pixels[k]=c[0];pixels[k+1]=c[1];pixels[k+2]=c[2]}}
const glyphs={Q:'01110/10001/10001/10001/10101/10010/01101',C:'01111/10000/10000/10000/10000/10000/01111',A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',G:'01110/10001/10000/10111/10001/10001/01110',H:'10001/10001/10001/11111/10001/10001/10001',I:'111/010/010/010/010/010/111',K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/10101/10011/10001/10001/10001',O:'01110/10001/10001/10001/10001/10001/01110',Ö:'10001/00000/01110/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/11011/10001',Z:'11111/00001/00010/00100/01000/10000/11111','.':'0/0/0/0/0/0/1',' ':'000/000/000/000/000/000/000'};
function text(t,x,y,s,c){for(const ch of t){if(!glyphs[ch])throw Error('Missing social card glyph: '+ch);const g=glyphs[ch].split('/');for(let j=0;j<7;j++)for(let i=0;i<g[j].length;i++)if(g[j][i]==='1')rect(x+i*s,y+j*s,s,s,c);x+=(g[0].length+1)*s}}
const bg=[18,34,31],white=[248,250,246],mint=[155,224,180],muted=[207,222,214];
rect(0,0,W,H,bg);rect(0,0,18,H,mint);rect(74,65,1052,2,[68,103,87]);
text('BÖLLERFAKTEN',74,91,6,mint);
text('ARGUMENTE',74,196,15,white);text('STATT KNALLEREI.',74,326,10,white);
rect(74,440,1052,2,[68,103,87]);text('MENSCHEN. TIERE. UMWELT.',74,478,6,muted);
text('FAKTEN UND ORIGINALQUELLEN',74,556,4,mint);
function crc(b){let c=0xffffffff;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(t,d){const name=Buffer.from(t),a=Buffer.alloc(4),z=Buffer.alloc(4);a.writeUInt32BE(d.length);z.writeUInt32BE(crc(Buffer.concat([name,d])));return Buffer.concat([a,name,d,z])}
const h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(H,4);h[8]=8;h[9]=2;
export function writeSocialCard(path){writeFileSync(path,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]))}
