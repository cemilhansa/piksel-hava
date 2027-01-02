// Denize Sıfır: piksel çizim araçları, gökyüzü ve deniz, ışık, sahnedeki nesneler
'use strict';
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>BAY[(y&3)*4+(x&3)];
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// Döşenebilir gürültü (bulut, taş, toprak dokusu)
const NS=128,NOISE=(()=>{const o=new Float32Array(NS*NS);let amp=.55;
  for(const cell of[32,16,8,4]){const n=NS/cell,r=rng(cell*7),g=Array.from({length:n*n},r);
    for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const i=x/cell|0,j=y/cell|0;let u=x/cell-i,v=y/cell-j;u*=u*(3-2*u);v*=v*(3-2*v);
      const a=g[j*n+i],b=g[j*n+(i+1)%n],c=g[((j+1)%n)*n+i],d=g[((j+1)%n)*n+(i+1)%n];o[y*NS+x]+=amp*lerp(lerp(a,b,u),lerp(c,d,u),v)}
    amp*=.5}
  return o})();
const noise=(x,y)=>NOISE[((y|0)&127)*NS+((x|0)&127)];

const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const x=c.getContext('2d');x.imageSmoothingEnabled=false;return x};
// Kenar yumuşatması olmayan temel şekiller
const R=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const disc=(c,col,cx,cy,r,ry=r)=>{c.fillStyle=col;cx=Math.round(cx);cy=Math.round(cy);for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.round(r*Math.sqrt(Math.max(0,1-y*y/((ry+.4)**2))));c.fillRect(cx-w,cy+y,w*2+1,1)}};
const line=(c,col,x0,y0,x1,y1,t=1)=>{c.fillStyle=col;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)|0;for(let i=0;i<=n;i++)c.fillRect(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),t,t)};
const poly=(c,col,...p)=>{c.fillStyle=col;const n=p.length/2;let a=1e9,b=-1e9;for(let i=0;i<n;i++){a=Math.min(a,p[i*2+1]);b=Math.max(b,p[i*2+1])}
  for(let y=Math.floor(a);y<=b;y++){const xs=[];for(let i=0;i<n;i++){const j=(i+1)%n,y0=p[i*2+1],y1=p[j*2+1];if((y+.5>=y0)!=(y+.5>=y1))xs.push(p[i*2]+(y+.5-y0)*(p[j*2]-p[i*2])/(y1-y0))}xs.sort((q,w)=>q-w);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]);c.fillRect(l,y,Math.max(1,Math.round(xs[i+1])-l),1)}}};
// Yaprak kümesi: sol üstten ışık alan, dithering'li, kenarı tırtıklı elips
const clump=(c,cx,cy,rx,ry,cols,seed=0)=>{cx|=0;cy|=0;for(let y=-ry-2|0;y<=ry+2;y++)for(let x=-rx-2|0;x<=rx+2;x++){const n=noise(x*3+seed*17+900,y*3+seed*31+900),d=Math.hypot(x/rx,y/ry);if(d>.78+n*.42)continue;
  const l=clamp(.5-x/rx*.22-y/ry*.45+(n-.5)*1.1),i=clamp(Math.floor(l*cols.length+bay(cx+x,cy+y)-.5),0,cols.length-1);c.fillStyle=cols[i];c.fillRect(cx+x,cy+y,1,1)}};
const textured=(c,x,y,w,h,cols,sx=1,sy=1,bias=0)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=clamp((noise((x+i)*sx+400,(y+j)*sy+400)-.28)*2+bias);c.fillStyle=cols[clamp(Math.floor(v*cols.length+bay(i+x,j+y)-.5),0,cols.length-1)];c.fillRect(x+i,y+j,1,1)}};
const sprite=(c,x,y,rows,pal,flip)=>{x=Math.round(x);y=Math.round(y);rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=r[flip?r.length-1-i:i];if(pal[k]){c.fillStyle=pal[k];c.fillRect(x+i,y+j,1,1)}}})};

// --- Günün saatleri: 0 ikindi, 1 gün batımı, 2 alacakaranlık, 3 gece, 4 şafak ---
const SAAT=[
 {top:'#2f83bd',mid:'#7cc4dc',low:'#f9e4b4',sf:'#63b9c6',sn:'#1b7b93',amb:'#fff2dc',isl:'#86abbd',cl:'#fff6e0',sx:.74,sy:.52,st:0},
 {top:'#35478c',mid:'#d66f88',low:'#ffc46c',sf:'#eda274',sn:'#3b5c8c',amb:'#f3b08c',isl:'#85608a',cl:'#ff9d7c',sx:.74,sy:.05,st:0},
 {top:'#1a2150',mid:'#4d4180',low:'#d4768c',sf:'#84648f',sn:'#223264',amb:'#837bb0',isl:'#3f3868',cl:'#8a5686',sx:.74,sy:-.3,st:.45},
 {top:'#090e2c',mid:'#131e49',low:'#2c4076',sf:'#2f477a',sn:'#0c183a',amb:'#4a578f',isl:'#161f45',cl:'#22305e',sx:.2,sy:-1,st:1},
 {top:'#5578ba',mid:'#eda9a6',low:'#ffe3a4',sf:'#f2c3a2',sn:'#4a8ba6',amb:'#ffdcc0',isl:'#a98ba6',cl:'#ffd0b4',sx:.2,sy:.12,st:.06}];
const SA=SAAT.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,typeof v=='string'?hex(v):v])));
const saatRengi=t=>{t=clamp(t,0,4);const i=Math.min(3,t|0),f=t-i,o={};for(const k in SA[0]){const a=SA[i][k],b=SA[i+1][k];o[k]=a.map?a.map((v,j)=>lerp(v,b[j],f)):lerp(a,b,f)}return o};
const css=(c,a=1)=>`rgba(${c.map(v=>v|0).join()},${a})`;
const u32=(r,g,b)=>255<<24|(b&255)<<16|(g&255)<<8|(r&255);

// Gökyüzü ve deniz: her kare piksel piksel boyanır
const Gok={w:0,h:0,img:null,buf:null,yildiz:[],
  boyut(w,h){this.w=w;this.h=h;this.ctx=canvas(w,h);this.img=this.ctx.createImageData(w,h);this.buf=new Uint32Array(this.img.data.buffer);const r=rng(11);this.yildiz=Array.from({length:w*.55|0},()=>[r()*w|0,r()**1.3*.94,r()*TAU,r()])},
  // hz: ufuk çizgisi, alt: denizin bittiği satır, kay: yatay kayma
  ciz(c,t,hz,alt,sn,kay=0){const P=saatRengi(t),W=this.w,b=this.buf,N=26,M=18;
    const gok=[],den=[];
    for(let i=0;i<=N;i++){const k=i/N,a=k<.55?P.top:P.mid,d=k<.55?P.mid:P.low,f=k<.55?k/.55:(k-.55)/.45;gok.push(a.map((v,j)=>lerp(v,d[j],f)))}
    for(let i=0;i<=M;i++)den.push(P.sf.map((v,j)=>lerp(v,P.sn[j],Math.pow(i/M,.7))));
    const gp=gok.map(v=>u32(...v)),gb=gok.map(v=>u32(...v.map((q,j)=>lerp(q,P.cl[j],.55)))),gb2=gok.map(v=>u32(...v.map((q,j)=>lerp(q,P.cl[j],.85))));
    const sx=P.sx*W,sy=hz-P.sy*hz,ay=P.st>.35,ax=W*.27,ayy=hz*.3;
    for(let y=0;y<hz;y++){const row=y*W,f=y/hz*N,band=clamp(1-Math.abs(y/hz-.62)/.34);
      for(let x=0;x<W;x++){const th=bay(x,y),i=Math.min(N,f+th|0);let v=gp[i];
        if(band>0){const n=noise((x+kay*.3+sn*.7)*.55+y*.3,y*2.6+40)+band*.3-.18;if(n>.66+th*.1)v=gb2[i];else if(n>.58+th*.1)v=gb[i]}
        b[row+x]=v}}
    // yıldızlar
    if(P.st>.02)for(const[x,y,p,k]of this.yildiz){const yy=y*hz|0;if(k>P.st*1.2)continue;const tw=.62+.38*Math.sin(sn*1.7+p*3),a=P.st*(.45+k*.55)*tw*clamp((1-y)*3),i=yy*W+x,o=b[i];const m=(s,z)=>lerp(o>>s&255,z,a)|0;b[i]=u32(m(0,255),m(8,246),m(16,224));if(k>.93&&yy>0){const s=u32(m(0,190),m(8,196),m(16,226));if(x>0)b[i-1]=s;if(x<W-1)b[i+1]=s;b[i-W]=s;b[i+W]=s}}
    // güneş ve halesi
    const koy=(cx,cy,r,col,hale)=>{for(let y=Math.max(0,cy-r*3.4|0);y<Math.min(hz,cy+r*3.4);y++)for(let x=Math.max(0,cx-r*3.4|0);x<Math.min(W,cx+r*3.4);x++){const d=Math.hypot(x-cx,y-cy)/r;if(d<1)b[y*W+x]=col;else if(hale&&(3.3-d)/2.3*.42>bay(x,y)){const o=b[y*W+x];b[y*W+x]=u32(lerp(o&255,hale[0],.35),lerp(o>>8&255,hale[1],.35),lerp(o>>16&255,hale[2],.35))}}};
    if(P.sy>-.25)koy(sx,sy,Math.max(7,hz*.062),t<1?u32(255,lerp(246,222,t),lerp(214,140,t)):u32(255,226,150),[255,214,130]);
    if(ay){const r=Math.max(5,hz*.042);koy(ax,ayy,r,u32(246,240,214),[150,170,220]);for(let y=-r|0;y<=r;y++)for(let x=-r|0;x<=r;x++)if(Math.hypot(x,y)<r-.5&&noise(x*6+30,y*6+70)>.6)b[(ayy+y|0)*W+(ax+x|0)]=u32(214,208,190)}
    // deniz
    const dp=den.map(v=>u32(...v)),hi=den.map(v=>u32(...v.map((q,j)=>lerp(q,P.low[j],.42)))),dk=den.map(v=>u32(...v.map(q=>q*.86)));
    const gx=ay?ax:sx,gun=ay?u32(196,206,226):u32(255,232,168),guc=ay?P.st*.75:clamp(1-P.sy*1.1,.25,1),H=Math.max(1,alt-hz);
    for(let y=hz;y<alt;y++){const row=y*W,k=(y-hz)/H,f=k*M,boy=.55-k*.33,hiz=sn*(3+k*9);
      for(let x=0;x<W;x++){const th=bay(x,y),i=Math.min(M,f+th|0);let v=dp[i];
        const n=noise((x+kay*(.15+k*.5))*boy*1.4+hiz+y*13,y*5.3+Math.sin(sn*.5+y)*1.5);
        if(n>.66)v=hi[i];else if(n<.34)v=dk[i];
        const d=Math.abs(x-gx)/(5+k*W*.15);if(d<1&&n*.9+(1-d)*guc*.42>.68+th*.12)v=gun;
        b[row+x]=v}}
    c.putImageData(this.img,0,0,0,0,W,Math.min(this.h,Math.max(hz,alt)));return P}};

// Midilli: ufukta, denizin ötesinde
const midilli=(c,P,hz,W,kay=0)=>{const a=css(P.isl),b=css(P.isl.map((v,i)=>lerp(v,P.low[i],.3)));for(let x=0;x<W;x++){const u=(x+kay)/Math.max(W,230);const h=Math.max(0,(6+9*Math.exp(-(((u-.36)/.13)**2))+6*Math.exp(-(((u-.6)/.1)**2)))*clamp((.94-u)*5)*clamp((u-.02)*5)+(noise(x+kay,5)-.5)*3);if(h>=1){R(c,a,x,hz-h,1,h);if(h>4&&((x+(h|0))&1))R(c,b,x,hz-2,1,1)}}};

// --- Nesneler (gündüz renginde çizilir, ışığı Isik katmanı verir) ---
const ZEY=['#3d4f3c','#587050','#7d9468','#a5b787'],MAKI=['#3a4a2c','#566a37','#7c8a48','#a5a860'],TAS=['#8d8274','#a89a87','#c2b399','#d8cab0'];
function zeytin(h,seed){const c=canvas(h*1.25,h),w=c.canvas.width,cx=w/2|0,r=rng(seed);const g=h*.085;
  for(let y=0;y<h*.5;y++){const k=y/(h*.5),t=g*(1+Math.pow(1-k,3)*1.1-k*.3),sap=Math.sin(k*4+seed)*h*.035;for(let x=-t|0;x<=t;x++){const n=noise(x*5+seed*9,(h-y)*1.5);c.fillStyle=x<-t*.35?'#9b8872':n>.5?'#7d6a56':'#5c4b3f';c.fillRect(cx+x+sap|0,h-1-y|0,1,1)}}
  line(c,'#5c4b3f',cx,h*.55,cx-h*.22,h*.36,2);line(c,'#7d6a56',cx,h*.55,cx+h*.22,h*.34,2);
  for(const[x,y,a,b]of[[-.3,.36,.24,.16],[.31,.35,.25,.17],[-.1,.3,.28,.2],[.14,.24,.26,.17],[-.2,.21,.22,.14],[.02,.16,.22,.13]])clump(c,cx+x*h+(r()-.5)*4,y*h+(r()-.5)*3,a*h,b*h,ZEY,seed+x*10);
  return c.canvas}
function calilik(w,h,cols,seed){const c=canvas(w+4,h+2);clump(c,w*.32,h*.6,w*.33,h*.5,cols,seed);clump(c,w*.68,h*.62,w*.33,h*.46,cols,seed+3);clump(c,w*.5,h*.45,w*.3,h*.45,cols,seed+5);c.clearRect(0,h,w+4,4);return c.canvas}
function tasEv(w,h,seed,kapi='#39708a'){const c=canvas(w+6,h+12),r=rng(seed);const x=3,y=12;textured(c,x,y,w,h,TAS.slice(1),5,5,.1);
  for(let j=3;j<h;j+=4)for(let i=(j%8?1:4);i<w-2;i+=7+(r()*3|0))R(c,'#8d8274',x+i,y+j,3+r()*3,1);
  R(c,'#8d8274',x+w-3,y,3,h);poly(c,'#b5573b',0,y+1,w*.5+3,1,w+6,y+1);for(let i=2;i<w+4;i+=3){const t=y-Math.round((1-Math.abs(i-w*.5-3)/(w*.5+3))*10);line(c,'#8f3f2d',i,Math.max(3,t+1),i,y)}R(c,'#d07a55',1,y,w+4,1);
  const kx=x+w*.18|0;R(c,'#6b5c4c',kx-1,y+h-15,9,15);R(c,kapi,kx,y+h-14,7,14);R(c,'#244b60',kx+3,y+h-14,1,14);
  for(const q of w>34?[.48,.74]:[.6]){const px=x+w*q|0;R(c,'#6b5c4c',px-1,y+6,8,9);R(c,'#2c3a4c',px,y+7,6,7);R(c,kapi,px-3,y+7,2,7);R(c,kapi,px+7,y+7,2,7);R(c,'#9fc3cc',px,y+7,2,2)}
  return c.canvas}
function tapinak(){const c=canvas(74,46),t='#e6d7b8',g='#b9a587';R(c,g,4,40,66,2);R(c,t,2,42,70,2);R(c,g,0,44,74,2);
  [[8,26],[17,26],[26,26],[35,26],[46,18],[56,11],[64,21]].forEach(([x,h],i)=>{R(c,t,x,40-h,4,h);R(c,g,x+3,40-h,2,h);if(i<4||i==6)R(c,t,x-1,39-h,7,2);for(let y=5;y<h;y+=6)R(c,g,x,40-y,5,1)});
  R(c,t,6,9,36,3);R(c,g,6,12,36,1);R(c,t,9,7,20,2);return c.canvas}
function cesme(){const c=canvas(34,36);textured(c,4,8,26,28,TAS.slice(1),6,6,.15);poly(c,'#a89a87',2,10,17,0,32,10);poly(c,'#d8cab0',5,9,17,1,29,9);for(let y=14;y<34;y+=5)R(c,'#a0927e',4,y,26,1);
  R(c,'#6f6456',9,13,16,14);R(c,'#8d8274',11,12,12,1);R(c,'#8d8274',10,14,14,13);R(c,'#4a433b',16,18,3,2);R(c,'#8d8274',6,28,22,8);R(c,'#4f9fb0',8,29,18,3);R(c,'#d8cab0',6,27,22,1);return c.canvas}
function pazar(){const c=canvas(58,42);R(c,'#6b4a34',4,10,2,32);R(c,'#6b4a34',52,10,2,32);for(let i=0;i<9;i++){const k=i%2?'#f3e6c8':'#d1573c';R(c,k,2+i*6,4,6,7);disc(c,k,4+i*6,11,2,2)}R(c,'#a33f2c',2,3,54,1);
  R(c,'#8a6242',2,26,54,3);R(c,'#6b4a34',4,29,50,11);for(let i=8;i<54;i+=9)R(c,'#8a6242',i,30,1,10);
  for(let i=0;i<5;i++)disc(c,i%2?'#d6472f':'#ef6a45',7+i*3,25-(i%2)*2,1.6);for(let i=0;i<6;i++)disc(c,i%2?'#6d8f3a':'#8fae4a',23+i*2.4,25-(i%2)*2,1.4);R(c,'#a9c6cf',39,21,14,5);for(let i=0;i<3;i++){R(c,'#6c8fa6',40+i*4,22,3,1);R(c,'#e6f0ee',40+i*4,23,3,1)}
  R(c,'#3c5c7a',25,15,8,11);disc(c,'#e0a983',29,12,3);R(c,'#f3e6c8',26,8,7,2);return c.canvas}
function tabela(){const c=canvas(40,30);R(c,'#8b8f93',6,12,2,18);R(c,'#8b8f93',32,12,2,18);R(c,'#f3ead2',1,1,38,13);R(c,'#7a4a2c',2,2,36,11);yazi(c,'ASSOS',8,5,'#f3ead2',1);return c.canvas}
// Küçük piksel harfler
const HARF={A:'.#.#.#####.##.#',D:'##.#.##.##.###.',E:'####..##.#..###',F:'####..##.#..#..',I:'.#..#..#..#..#.',N:'#..###.##.###..##..#',O:'####.##.##.####',R:'##.#.###.#.##.#',S:'.###...#...###.',Z:'###..#.#.#..###'};
const yazi=(c,s,x,y,col,k=1)=>{for(const h of s){const m=HARF[h];if(m){const w=m.length/5;for(let i=0;i<m.length;i++)if(m[i]=='#')R(c,col,x+(i%w)*k,y+(i/w|0)*k,k,k);x+=(w+1)*k}else x+=2*k}return x};

// Karavan: sağa bakar, 78x44; tekerlek tabanı y+43
const KW=78,KH=44;
function karavan(c,x,y,aci=0,far=false,bagaj=true){x=Math.round(x);y=Math.round(y);const kr='#f6ead0',kg='#d9c6a2',kz='#cf5638',kk='#a03c2a',cam='#8fc4cf',ck='#4f8797';
  if(bagaj){R(c,'#4b5560',x+12,y+5,40,1);for(const i of[13,31,50])R(c,'#4b5560',x+i,y+5,1,4);disc(c,'#4a7f74',x+20,y+2,5,2);R(c,'#356158',x+16,y+2,10,1);disc(c,'#b98d5a',x+37,y+2,7,2);R(c,'#8d6840',x+31,y+3,13,1);R(c,'#e2c78f',x+36,y,1,5)}
  // gövde
  R(c,kr,x+6,y+8,58,1);R(c,kr,x+4,y+9,62,2);R(c,kr,x+3,y+11,65,12);R(c,kr,x+68,y+15,2,8);R(c,kr,x+70,y+19,2,4);R(c,'#fff8e6',x+7,y+9,54,1);
  R(c,kz,x+2,y+23,71,11);R(c,kz,x+3,y+34,70,3);R(c,kk,x+2,y+33,71,2);R(c,'#e8795a',x+3,y+24,69,1);R(c,'#fff8e6',x+2,y+22,71,1);
  // camlar, perdeler
  for(const[a,w]of[[7,15],[25,15],[43,13]]){R(c,kg,x+a-1,y+12,w+2,10);R(c,cam,x+a,y+13,w,8);R(c,ck,x+a,y+18,w,3);line(c,'#d5eef0',x+a+w-5,y+13,x+a+w-8,y+18)}
  for(const a of[7,25]){R(c,'#e9b25c',x+a,y+13,3,7);R(c,'#e9b25c',x+a+12,y+13,3,7);R(c,'#c98f3f',x+a+1,y+13,1,7);R(c,'#c98f3f',x+a+13,y+13,1,7)}
  poly(c,kg,x+58,y+12,x+66,y+12,x+71,y+22,x+58,y+22);poly(c,cam,x+59,y+13,x+65,y+13,x+70,y+21,x+59,y+21);R(c,ck,x+60,y+18,7,3);
  R(c,kk,x+41,y+24,1,10);R(c,kk,x+57,y+24,1,10);R(c,kk,x+23,y+24,1,10);R(c,'#f6ead0',x+44,y+26,4,1);R(c,'#f6ead0',x+26,y+26,4,1);
  R(c,'#c9cdc9',x,y+35,7,2);R(c,'#c9cdc9',x+69,y+35,7,2);disc(c,far?'#fff6c4':'#f3e3b0',x+71,y+27,2);R(c,'#ffb347',x+72,y+31,2,1);R(c,'#8e2a20',x+2,y+26,2,4);
  for(const q of[16,58]){disc(c,'#7c2d20',x+q,y+37,8,8);disc(c,'#26262e',x+q,y+38,6);disc(c,'#e9e2cf',x+q,y+38,3);disc(c,'#9a9a98',x+q,y+38,1);for(let i=0;i<3;i++){const a=aci+i*TAU/3;R(c,'#8b8b88',x+q+Math.cos(a)*2.4,y+38+Math.sin(a)*2.4,1,1)}}}
// Tente: a=0..1 açılma
function tente(c,x,y,a,yer,sn){if(a<=0)return;const w=Math.round(48*a),sal=Math.sin(sn*1.4)*.7;for(let i=0;i<w;i++){const k=i/48,yy=Math.round(y+k*6+Math.sin(k*Math.PI)*1.6+sal*k),s=(i/6|0)%2;R(c,s?'#f6ead0':'#d1573c',x+i,yy,1,4);R(c,s?'#d9c6a2':'#a03c2a',x+i,yy+4,1,1);if(i%6==2||i%6==3)R(c,s?'#f6ead0':'#d1573c',x+i,yy+5,1,1)}
  if(a>.97){R(c,'#6e5a46',x+46,y+10,1,yer-y-9);line(c,'#d8cab0',x+47,y+9,x+52,yer-3)}}
function masa(c,x,y){R(c,'#b98d5a',x,y-12,22,2);R(c,'#8d6840',x,y-10,22,1);line(c,'#6e5238',x+3,y-9,x+17,y-1);line(c,'#6e5238',x+18,y-9,x+4,y-1);R(c,'#4f9fb0',x+3,y-15,3,3);R(c,'#d6472f',x+9,y-14,2,2);R(c,'#e9b25c',x+13,y-14,5,2)}
function isiklar(c,x0,y0,x1,y1,sn,yanik){for(let i=0;i<=14;i++){const k=i/14,x=lerp(x0,x1,k),y=lerp(y0,y1,k)+Math.sin(k*Math.PI)*7;R(c,'#3b3440',x,y,2,1);if(i%2){R(c,yanik?(Math.sin(sn*2+i)>-.6?'#ffe29a':'#ffc766'):'#e9dfc8',x,y+1,2,2)}}}
// Kampçı: sandalyede oturur, sağa (ateşe) bakar
const INSAN=['...rrrr...','..rrrrrr..','..wwwwww..','..ksssss..','..ksstst..','...sssss..','....ss....','..bbbbb...','.bbbbbbb..','.bbBbbbss.','.bbBBBBss.','.bbbbbb...','.pppppppp.','..pppppppp','......pp..','......pp..','......pp..','......kkk.'];
const IPAL={r:'#d1573c',w:'#f6ead0',k:'#4a3328',s:'#e5b08a',t:'#33241f',b:'#3f7f86',B:'#2c5d66',p:'#4c5470'};
function kampci(c,x,y,bardak,sn){line(c,'#5b4a3c',x-1,y-12,x+1,y-5,1);R(c,'#c98f3f',x,y-13,2,8);R(c,'#c98f3f',x,y-6,9,2);line(c,'#5b4a3c',x+1,y-4,x+8,y-1);line(c,'#5b4a3c',x+8,y-4,x+1,y-1);
  const n=Math.sin(sn*1.1)>.3?0:0;sprite(c,x+1,y-18+n,INSAN,IPAL);if(bardak){R(c,'#fff6e0',x+10,y-11,3,1);R(c,'#b8431f',x+10,y-10,3,3);R(c,'#fff6e0',x+9,y-7,5,1)}}
function tasHalka(c,x,y,on){const t=on?[[-10,1],[-5,3],[1,3],[7,2],[11,0]]:[[-9,-2],[-3,-4],[4,-4],[9,-2]];for(const[a,b]of t){disc(c,'#6e675e',x+a,y+b,3,2);R(c,'#a89f92',x+a-2,y+b-1,3,1)}}
const ODUN={cira:['#e0b06c','#b07d3e',9,1],dal:['#8d6a48','#5f4430',14,2],mese:['#6f4f38','#40291d',17,3]};
function odun(c,x,y,tip,aci,kor=0){const[a,b,u,k]=ODUN[tip],dx=Math.cos(aci)*u/2,dy=Math.sin(aci)*u/2;line(c,kor>.5?'#3a2420':b,x-dx,y-dy+1,x+dx,y+dy+1,k);line(c,kor>.5?(kor>.8?'#ff8a3a':'#b5432a'):a,x-dx,y-dy,x+dx,y+dy,Math.max(1,k-1))}
function caydanlik(c,x,y,sn,sic){R(c,'#3b3f4a',x-13,y+8,27,1);R(c,'#3b3f4a',x-12,y+9,1,9);R(c,'#3b3f4a',x+12,y+9,1,9);
  disc(c,'#4f8ea6',x,y+3,7,4);R(c,'#8cc0cf',x-5,y+1,3,2);R(c,'#33657a',x-5,y+6,11,1);line(c,'#4f8ea6',x+6,y+3,x+10,y-1,2);R(c,'#33657a',x-9,y+1,2,4);
  disc(c,'#6fb0c4',x,y-4,4,3);R(c,'#a9d6e0',x-3,y-5,2,2);R(c,'#33657a',x-3,y-2,7,1);R(c,'#33657a',x-7,y-5,2,3);R(c,'#33657a',x-1,y-8,2,1);line(c,'#6fb0c4',x+4,y-4,x+6,y-6);
  if(sic>.6)for(let i=0;i<5;i++){const k=(sn*.5+i/5)%1;c.globalAlpha=(1-k)*.55*sic;R(c,'#f4f0ea',x+10+Math.sin(sn*2+i*2)*2*k,y-3-k*20,2,2);c.globalAlpha=1}}
function izgara(c,x,y,y2,renk){R(c,'#3b3f4a',x-13,y+8,27,1);R(c,'#3b3f4a',x-12,y+9,1,9);R(c,'#3b3f4a',x+12,y+9,1,9);YEMEK[y2].ciz(c,x,y+5,renk)}
const pis=(ham,tam,yan,k)=>{const a=hex(k<.7?ham:tam),b=hex(k<.7?tam:yan),f=clamp(k<.7?k/.7:(k-.7)/.35);return css(a.map((v,i)=>lerp(v,b[i],f)))};
const YEMEK={
  sardalya:{ad:'Sardalya',ciz(c,x,y,k){for(let i=0;i<3;i++){const g=pis('#9db8c6','#c98b45','#2b2220',k),q=x-9+i*7;disc(c,g,q,y,2.4,1.5);R(c,g,q-4,y-1,1,3);R(c,'#1d1a20',q+1,y-1,1,1)}}},
  biber:{ad:'Közde biber',ciz(c,x,y,k){for(let i=0;i<3;i++){const g=i==1?pis('#d6472f','#b5432a','#2b2220',k):pis('#7fa63a','#6b7a32','#2b2220',k);disc(c,g,x-8+i*8,y,3,1.6);R(c,'#4c6a2a',x-12+i*8,y-1,1,1)}}},
  ekmek:{ad:'Köy ekmeği, Ezine peyniri',ciz(c,x,y,k){for(let i=0;i<2;i++){R(c,pis('#eed9ac','#c98b45','#2b2220',k),x-9+i*10,y-1,8,3);R(c,'#fff8e6',x-8+i*10,y-2,6,1)}}},
  patates:{ad:'Közde patates',ciz(c,x,y,k){for(let i=0;i<3;i++)disc(c,pis('#d9b778','#b5803e','#2b2220',k),x-7+i*7,y,2.6,1.8)}}};
// Gece misafirleri
const KUKUMAV=['..bbbbbb..','.bbwbbwbb.','bbwwwwwwbb','bwykwwykwb','bwyywwyywb','bbwwoowwbb','.bbwwwwbb.','.bwbwbwbb.','.bbwbwbbb.','.bwbwbwbb.','..bbbbbb..','..bb..bb..','...o..o...'];
function kukumav(c,x,y,sn){const g=(sn%4.3)<.16,pal={b:'#8a6a4c',w:'#eadcc0',y:g?'#8a6a4c':'#ffd34d',k:g?'#8a6a4c':'#17130f',o:'#c98f3f'};sprite(c,x-5,y-13,KUKUMAV,pal,(sn%9)>6)}
function fok(c,x,y,sn,cik){const h=Math.round(13*cik);if(h<1)return;const t=canvas(26,14);disc(t,'#6b6f7c',12,8,7,7);R(t,'#6b6f7c',5,8,15,6);disc(t,'#8f93a0',14,9,4,3);R(t,'#17130f',9,5,2,2);R(t,'#17130f',15,5,2,2);R(t,'#fff',9,5,1,1);R(t,'#fff',15,5,1,1);R(t,'#22222b',12,8,3,2);line(t,'#c9ccd4',17,10,22,9);line(t,'#c9ccd4',17,11,22,12);line(t,'#c9ccd4',8,10,3,9);line(t,'#c9ccd4',8,11,3,12);
  const s=Math.round(Math.sin(sn*1.2));c.drawImage(t.canvas,0,0,26,h,Math.round(x-13),Math.round(y-h+s),26,h);R(c,'#a9c0d8',x-11,y+s,22,1);R(c,'#a9c0d8',x-7-Math.sin(sn*2)*3,y+s+2,14,1)}

// Alev: klasik "doom fire" ısı yayılımı
const ALEVR=[null,'#3a1512','#6b1f14','#a3300f','#d24a12','#ef6c1c','#fb9230','#ffb84a','#ffdc7a','#fff3c4'];
const Alev={w:26,h:40,d:new Float32Array(26*40),biriken:0,kiv:[],r:rng(5),
  adim(F,uf,ruz){const{w,h,d,r}=this,ge=F<=.02?0:3+F*8.5;for(let x=0;x<w;x++){const u=Math.abs(x-w/2+.5)/ge;d[(h-1)*w+x]=ge&&u<1?clamp((1-u*u*.6)*(.7+F*.5+uf*.15)*(.75+r()*.4)):0}
    const so=.034+.05*(1-F)-uf*.008;for(let y=0;y<h-1;y++)for(let x=0;x<w;x++){const k=x+Math.round((r()-.5)*2.2-ruz*r());d[y*w+x]=k<0||k>=w?0:Math.max(0,d[(y+1)*w+k]-r()*so*1.75)}
    if(r()<F*.2+uf*.5)this.kiv.push({x:(r()-.5)*10,y:-4,v:14+r()*22,o:1,f:r()*TAU})},
  ciz(c,x,y,F,uf,ruz,dt){this.biriken+=dt;while(this.biriken>.045){this.biriken-=.045;this.adim(F,uf,ruz)}const{w,h,d}=this;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=d[j*w+i];if(v>.1){c.fillStyle=ALEVR[Math.min(9,1+v*8.9|0)];c.fillRect(x-w/2+i|0,y-h+j|0,1,1)}}
    this.kiv=this.kiv.filter(k=>{k.y-=k.v*dt;k.o-=dt*.75;k.x+=Math.sin(k.f+k.y*.12)*9*dt+ruz*14*dt;if(k.o>0)R(c,k.o>.6?'#ffdc7a':k.o>.3?'#fb9230':'#a3300f',x+k.x,y+k.y,1,1);return k.o>0})}};

// Işık haritası: ortam rengi + basamaklı ışık halkaları, ön plana çarpılır
const Isik={boyut(w,h){this.c=canvas(w,h);this.t=canvas(w,h)},
  uygula(fg,P,lamba){const c=this.c,w=c.canvas.width,h=c.canvas.height;c.globalCompositeOperation='source-over';c.fillStyle=css(P.amb);c.fillRect(0,0,w,h);const g=1-(P.amb[0]*.3+P.amb[1]*.59+P.amb[2]*.11)/255;
    for(const[x,y,r,col,q]of lamba)for(let i=0;i<12;i++){const k=1-i/12;c.fillStyle=css(col,clamp(q*(g*.62+.01)*(.12+i*.1)));const ry=r*k*.72;for(let j=-ry|0;j<=ry;j++){const e=r*k*Math.sqrt(Math.max(0,1-(j/ry)**2));c.fillRect(Math.round(x-e),Math.round(y+j),Math.round(e*2),1)}}
    const t=this.t;t.globalCompositeOperation='copy';t.drawImage(fg.canvas,0,0);fg.save();fg.globalCompositeOperation='multiply';fg.drawImage(c.canvas,0,0);fg.globalCompositeOperation='destination-in';fg.drawImage(t.canvas,0,0);fg.restore()}};
// Bayer geçişi: k=1 tamamen karanlık
const Perde={d:null,ciz(c,k,w,h,col='#0b1030'){if(k<=0)return;const t=canvas(4,4);for(let i=0;i<16;i++)if(k>=BAY[i]-.02)R(t,col,i&3,i>>2,1,1);c.fillStyle=c.createPattern(t.canvas,'repeat');c.fillRect(0,0,w,h)}};
