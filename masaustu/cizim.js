// Masaüstü odaları için ortak çizim araçları. Her oda TEMA'ya kendini ekler.
const W=480,H=300,Q=new URLSearchParams(location.search),TZ='Europe/Istanbul',ZEMIN=214,TEMA={};
const ek=document.getElementById('oda'),g=ek.getContext('2d');
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(B[(y&3)*4+(x&3)]+.5)/16;
let tohum=7;const rs=()=>(tohum=(tohum*16807)%2147483647)/2147483647;
const kat=(w=W,h=H,oku)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:!!oku})]};
const r=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const el=(c,k,x,y,a,b,f)=>{c.fillStyle=k;for(let j=-Math.ceil(b);j<=b;j++)for(let i=-Math.ceil(a);i<=a;i++)if((i*i)/(a*a)+(j*j)/(b*b)<=1&&(!f||f(x+i,y+j,i/a,j/b)))c.fillRect(Math.round(x+i),Math.round(y+j),1,1)};
const hat=(c,k,x0,y0,x1,y1,w=1)=>{c.fillStyle=k;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w)};
// titretilmiş renk geçişi: f(x,y) 0..1 değerini paletteki renklere dağıtır
const gecis=(c,pal,x0,y0,w,h,f)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const v=f(x,y);if(v!=null)r(c,pal[Math.max(0,Math.min(pal.length-1,Math.floor(v*(pal.length-1)+bay(x,y))))],x,y,1,1)}};
const isik=(cx,cy,R,renk,guc,yas=1)=>{const[c,x]=kat();x.fillStyle=renk;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=(1-Math.hypot(i-cx,(j-cy)*yas)/R)*guc;const k=Math.floor(v*6+bay(i,j));if(k>0){x.globalAlpha=Math.min(1,k/6);x.fillRect(i,j,1,1)}}return c};
function buhar(x,y,t,n,boy){for(let i=0;i<n;i++){const q=(t*.28+i/n)%1;if(bay(i,(q*20|0))<1-q){g.globalAlpha=.55*(1-q);const X=x+Math.sin(q*7+i*2+t*.6)*(1+q*4),b=1+(q*3|0);r(g,'#e9f0ea',X,y-q*boy,b,b+1);g.globalAlpha=1}}}
const AMPUL=['#ff6a5a','#ffd15a','#5ad0a0','#6ab8ff','#ff9ad0'];
function ipli(t,Y=15){for(let k=0;k<4;k++){const x0=k*120,x1=x0+120;let e=null;for(let x=x0;x<=x1;x+=2){const u=(x-x0)/120,y=Y+4*u*(1-u)*17;r(g,'#14261f',x,y,2,1);if((x-x0)%12==6){const i=(x/12|0),a=.55+.45*Math.sin(t*1.6+i*1.9);g.globalAlpha=a*.28;el(g,AMPUL[i%5],x,y+3,5,5);g.globalAlpha=1;r(g,AMPUL[i%5],x-1,y+1,2,4);if(a>.8)r(g,'#ffffff',x-1,y+2,1,1)}}}}
