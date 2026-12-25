// Masaüstü odası: pencerede seçilen yerin canlı havası, yanan soba, gezen kedi.
// ?yer=İstanbul/Silivri  ?bayram=1 (yılbaşı süsü zorla)  ?dene=snow,21 (deneme: hava, saat)
(()=>{
const W=480,H=300,Q=new URLSearchParams(location.search),YER=Q.get('yer')||'İstanbul',DENE=Q.get('dene')?.split(',');
const ek=document.getElementById('oda'),g=ek.getContext('2d'),uyg=document.getElementById('uyg'),TZ='Europe/Istanbul';
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(B[(y&3)*4+(x&3)]+.5)/16;
let tohum=7;const rs=()=>(tohum=(tohum*16807)%2147483647)/2147483647;
const kat=(w=W,h=H,oku)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:!!oku})]};
const r=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const el=(c,k,x,y,a,b,f)=>{c.fillStyle=k;for(let j=-Math.ceil(b);j<=b;j++)for(let i=-Math.ceil(a);i<=a;i++)if((i*i)/(a*a)+(j*j)/(b*b)<=1&&(!f||f(x+i,y+j,i/a,j/b)))c.fillRect(Math.round(x+i),Math.round(y+j),1,1)};
const hat=(c,k,x0,y0,x1,y1,w=1)=>{c.fillStyle=k;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w)};
const ZEMIN=214,PX=160,PY=30,PW=160,PH=126; // pencere
const camda=(x,y)=>{const cx=PX+PW/2,rr=PW/2;return x>=PX&&x<PX+PW&&y<PY+PH&&(y>=PY+46||((x+.5-cx)/rr)**2+((y-PY-46)/46)**2<=1)&&y>=PY};

/* ---------- duran oda ---------- */
const[oda,o]=kat(W,H,true);
(()=>{
  // duvar: ince çizgili duvar kağıdı, aşağı doğru koyulaşır
  for(let y=0;y<ZEMIN;y++)for(let x=0;x<W;x++){const v=.35+.5*Math.hypot((x-240)/300,(y-90)/190),k=v+(bay(x,y)-.5)*.35;r(o,k>.95?'#17353d':k>.7?'#1c414a':k>.45?'#225059':'#295e66',x,y,1,1)}
  for(let x=6;x<W;x+=24)for(let y=8;y<150;y+=24){const X=x+((y/24|0)%2)*12;r(o,'#326d72',X,y,1,5);r(o,'#326d72',X-2,y+2,5,1);r(o,'#3d7d7e',X,y+2,1,1)}
  // çini kuşağı
  r(o,'#e9e3cb',0,164,W,16);r(o,'#1f5f8f',0,164,W,1);r(o,'#1f5f8f',0,179,W,1);
  for(let x=0;x<W;x+=16){r(o,'#c9cbb8',x,165,1,14);el(o,'#2470a3',x+8,172,3,3);r(o,'#e9e3cb',x+8,172,1,1);for(const[a,b]of[[-6,-5],[6,-5],[-6,5],[6,5]])r(o,'#2a9d8f',x+8+a*.8,172+b*.8,2,2);r(o,'#c9423a',x+8,166,1,2);r(o,'#c9423a',x+8,177,1,2);r(o,'#c9423a',x+3,172,2,1);r(o,'#c9423a',x+12,172,2,1)}
  // lambri
  r(o,'#5b3423',0,180,W,ZEMIN-180);r(o,'#7a4a30',0,180,W,2);r(o,'#3a2018',0,ZEMIN-5,W,5);r(o,'#6b402b',0,ZEMIN-5,W,1);
  for(let x=0;x<W;x+=20){r(o,'#48291c',x,182,1,27);r(o,'#6d412b',x+1,182,1,27)}
  // tavan kirişi
  r(o,'#3a2119',0,0,W,14);r(o,'#5d3726',0,12,W,2);r(o,'#29160f',0,14,W,1);for(let i=0;i<70;i++)r(o,'#4a2b1f',rs()*W,rs()*11,8+rs()*24,1);
  // zemin
  for(let y=ZEMIN;y<H;y++){const d=(y-ZEMIN)/(H-ZEMIN);r(o,d<.08?'#3b2117':'#5a3525',0,y,W,1)}
  for(let i=0,y=ZEMIN+2,h=8;y<H;i++,y+=h,h+=2){r(o,'#3d2318',0,y,W,1);r(o,'#6b4230',0,y+1,W,1);for(let x=(i%2)*37-20;x<W;x+=74)r(o,'#3d2318',x+rs()*18,y,1,h);for(let k=0;k<26;k++)r(o,rs()<.5?'#522f20':'#643c2a',rs()*W,y+2+rs()*(h-3),6+rs()*26,1)}
  // kilim
  for(let y=230;y<296;y++){const d=(y-230)/66,a=118-d*40,b=362+d*40;for(let x=Math.round(a);x<b;x++){const u=(x-a)/(b-a),e=Math.min(u,1-u),kx=Math.abs(((u*5)%1)-.5)*2,ky=Math.abs(d-.5)*2,m=kx+ky;let k;
    if(e<.018)k=(y%3)?'#e8d9b0':null;else if(e<.045||d<.07||d>.93)k='#1f2f4d';else if(e<.075||d<.13||d>.87)k=((u*46|0)+(d*12|0))%2?'#e0a63c':'#7e1f26';else k=m<.2?'#f0dcae':m<.42?'#1f2f4d':m<.62?'#d98c35':m<.8?'#f0dcae':m<.92?'#2a6b6a':((u*60|0)%6==0&&(y%8<2))?'#e0a63c':'#a32c2e';
    if(k)r(o,k,x,y,1,1)}}
  // kitaplık
  const kx=12,ky=44,kw=104,kh=172;r(o,'#2b1710',kx-2,ky-4,kw+4,kh+4);r(o,'#7a4a30',kx-4,ky-7,kw+8,4);r(o,'#94603f',kx-4,ky-7,kw+8,1);r(o,'#1d0f0a',kx+3,ky,kw-6,kh-4);
  const kr=['#8e2f2c','#c65b3a','#d9a441','#2f6b62','#26466e','#6d3a5e','#c9b48a','#3f7f8c','#8a5a34','#eadbb2'];
  for(let s=0;s<5;s++){const y=ky+3+s*33+29;r(o,'#7a4a30',kx,y,kw,4);r(o,'#94603f',kx,y,kw,1);r(o,'#3a2018',kx,y+4,kw,1);
    let x=kx+5;const son=kx+kw-6;const sus=[60,20,78,8,50][s];
    while(x<son){if(s!=3&&x>kx+sus&&x<kx+sus+18){x=kx+sus+22;continue}const w=3+(rs()*4|0),h=17+(rs()*10|0),k=kr[rs()*10|0];if(x+w>son)break;r(o,k,x,y-h,w,h);r(o,'#00000040',x+w-1,y-h,1,h);r(o,'#ffffff30',x,y-h,1,h);if(w>4){r(o,'#f0d48a',x+1,y-h+4,w-2,1);r(o,'#f0d48a',x+1,y-6,w-2,1)}x+=w+(rs()<.12?3:0)}
    const X=kx+sus+11;
    if(s==0){r(o,'#8a4a2a',X-5,y-8,10,8);r(o,'#a95d36',X-6,y-9,12,2);for(const[a,b]of[[-6,-14],[-3,-19],[1,-21],[5,-17],[7,-12]]){hat(o,'#3f8a55',X,y-9,X+a,y+b,1);el(o,'#57a869',X+a,y+b,2,2)}}
    if(s==1){el(o,'#2f7fb0',X,y-13,8,8,(a,b,i,j)=>1);el(o,'#59a86a',X-2,y-15,4,3);el(o,'#59a86a',X+4,y-10,2,3);r(o,'#b98a3a',X-1,y-5,2,3);r(o,'#b98a3a',X-5,y-2,10,2)}
    if(s==2){r(o,'#b98a3a',X-7,y-20,15,20);r(o,'#e9e3cb',X-5,y-18,11,16);r(o,'#7fcacb',X-5,y-18,11,8);r(o,'#d9c9a0',X-1,y-16,3,10);r(o,'#2a6b8a',X-5,y-6,11,4)}
    if(s==4){r(o,'#c98a3c',X-7,y-9,15,9);r(o,'#8a5a2a',X-7,y-6,15,1);el(o,'#d9534a',X-3,y-11,4,4);el(o,'#4a86c9',X+4,y-10,3,3)}}
  r(o,'#5d3726',kx-2,ky-4,4,kh+4);r(o,'#5d3726',kx+kw-2,ky-4,4,kh+4);r(o,'#94603f',kx-2,ky-4,1,kh+4);r(o,'#94603f',kx+kw-2,ky-4,1,kh+4);
  // pencere kasası
  for(let y=PY-7;y<PY+PH+3;y++)for(let x=PX-8;x<PX+PW+8;x++){const cx=PX+PW/2,ic=camda(x,y),A=PW/2+7,dis=y>=PY+46||((x+.5-cx)/A)**2+((y-PY-46)/53)**2<=1;if(!ic&&dis&&x>=PX-7&&x<PX+PW+7)r(o,x<PX-5||y<PY-4?'#a87048':x>PX+PW+4?'#5d3726':'#87553a',x,y,1,1)}
  r(o,'#a87048',PX-12,PY+PH,PW+24,3);r(o,'#6b402b',PX-12,PY+PH+3,PW+24,4);
  // sedir ve minderler
  r(o,'#3a2018',146,206,188,9);r(o,'#6b402b',148,186,184,24);r(o,'#87553a',148,186,184,1);for(let x=150;x<330;x+=36){r(o,'#4e2d1f',x+2,191,32,15);r(o,'#7a4a30',x+3,192,30,13);r(o,'#d9a441',x+16,198,4,2)}
  r(o,'#7e1f26',144,174,192,13);r(o,'#a32c2e',144,174,192,9);r(o,'#c9423a',144,174,192,2);for(let x=150;x<334;x+=12){r(o,'#e8c87a',x,179,4,1);r(o,'#e8c87a',x+1,178,2,3)}for(let x=145;x<335;x+=3)r(o,'#e8c87a',x,187,1,3);
  const minder=(x,y,a,b,d)=>{r(o,b,x,y+1,26,20);r(o,a,x+1,y,24,19);for(let j=2;j<17;j++)for(let i=2;i<22;i++){const m=Math.abs(i-12)+Math.abs(j-9.5);if(m<3||(m>6&&m<8))r(o,d,x+1+i,y+j,1,1)}r(o,'#ffffff28',x+1,y,24,1)};
  minder(148,155,'#2a6b8a','#1d4d66','#f0dcae');minder(170,157,'#d98c35','#a9651f','#7e1f26');minder(306,155,'#2f7f6c','#205a4c','#f0dcae');
  // sehpa + ince belli çay
  r(o,'#5d3726',126,196,3,20);r(o,'#5d3726',137,196,3,20);r(o,'#94603f',121,192,24,4);r(o,'#6b402b',121,195,24,1);
  el(o,'#d9c9a0',133,191,6,1);r(o,'#e6f0ea',130,182,7,8);r(o,'#b5381d',131,184,5,5);r(o,'#d9562c',131,184,2,5);r(o,'#e6f0ea',130,185,1,2);r(o,'#1c414a',130,186,1,1);r(o,'#1c414a',136,186,1,1);
  // nazar boncuğu
  r(o,'#d9c9a0',345,112,1,8);el(o,'#1d4fa0',345,126,7,7);el(o,'#f4f6f0',345,126,4.4,4.4);el(o,'#59b7e0',345,126,3,3);el(o,'#0d1524',345,126,1.4,1.4);r(o,'#ffffff90',341,121,2,1);
  // saat gövdesi
  r(o,'#3a2018',333,40,25,50);r(o,'#7a4a30',334,41,23,48);r(o,'#94603f',334,41,1,48);el(o,'#f4ead0',345,53,9,9);el(o,'#d9c9a0',345,53,9,9,(a,b,i,j)=>i*i+j*j>.82);r(o,'#1d0f0a',338,66,15,20);
  hat(o,'#87553a',333,39,345,31,2);hat(o,'#87553a',357,39,345,31,2);
  // soba nişi: taş zemin, tuğla arka
  for(let y=96;y<ZEMIN;y+=6)for(let x=372+((y/6)%2?-6:0);x<462;x+=12){const a=Math.max(372,x),b=Math.min(462,x+11);if(b>a)r(o,['#8a4a34','#94523a','#7d412e'][rs()*3|0],a,y,b-a,5)}
  for(let y=101;y<ZEMIN;y+=6)r(o,'#4e2a20',372,y,90,1);r(o,'#a87048',368,91,98,5);r(o,'#c48a5c',368,91,98,1);
  r(o,'#8c8a80',362,212,110,8);r(o,'#a8a598',362,212,110,2);for(let x=380;x<470;x+=22)r(o,'#6d6b63',x,214,1,6);
  // boru
  r(o,'#24292e',411,15,12,117);r(o,'#4a535b',412,15,3,117);r(o,'#15181b',421,15,2,117);for(const y of[40,84])r(o,'#5b656e',410,y,14,3);
  // soba
  r(o,'#1a1e22',384,206,5,8);r(o,'#1a1e22',445,206,5,8);r(o,'#2a3036',380,132,74,76);r(o,'#3b444c',380,132,74,3);r(o,'#1a1e22',380,205,74,3);r(o,'#4a535b',376,128,82,5);r(o,'#66727c',376,128,82,1);r(o,'#3b444c',382,136,1,68);
  r(o,'#15181b',390,142,54,42);r(o,'#5b656e',389,141,56,1);r(o,'#c9973c',446,160,3,8);r(o,'#1a1e22',390,190,54,9);for(let x=394;x<442;x+=6)r(o,'#5b3a24',x,192,3,5);
  // çift çaydanlık
  r(o,'#b9c4c4',388,115,20,13);r(o,'#dfe8e4',390,116,4,10);r(o,'#8b9797',404,115,4,13);hat(o,'#b9c4c4',386,124,381,116,2);r(o,'#8b9797',387,114,22,1);
  r(o,'#c9534a',391,103,14,11);r(o,'#e0776a',392,104,3,8);hat(o,'#c9534a',389,110,385,104,2);r(o,'#8e2f2c',390,102,16,1);r(o,'#e9e3cb',396,99,4,3);hat(o,'#3a2018',406,104,409,107,2);hat(o,'#3a2018',409,107,406,112,2);
  // odun sepeti
  for(let y=196;y<218;y++)for(let x=466;x<W;x++)r(o,(x+y)%4<2?'#b98a4a':'#8a6231',x,y,1,1);for(const[x,y]of[[471,192],[478,190],[474,186]]){el(o,'#6b402b',x,y,5,5);el(o,'#d0a06a',x,y,3.4,3.4);el(o,'#a9743f',x,y,1.6,1.6)}
  // pencerenin camı boş kalır
  for(let y=PY;y<PY+PH;y++)for(let x=PX;x<PX+PW;x++)if(camda(x,y))o.clearRect(x,y,1,1);
  r(o,'#87553a',PX+PW/2-2,PY,4,PH);r(o,'#a87048',PX+PW/2-2,PY,1,PH);r(o,'#87553a',PX,PY+52,PW,4);r(o,'#a87048',PX,PY+52,PW,1);
  // tül perde
  for(const y0 of[0])for(let y=PY-10;y<PY+PH+14;y++)for(let i=0;i<2;i++){const d=(y-PY+10)/(PH+24),gen=d<.62?26-d*22:12+(d-.62)*34,x0=i?PX+PW+12-gen:PX-12;for(let k=0;k<gen;k++){const f=Math.sin((k+(i?0:3))*.95);r(o,f>.5?'#d06a4e':f>-.3?'#b6503c':'#8e3a30',x0+k,y,1,1)}if(d>.6&&d<.64)r(o,'#e0a63c',x0-1,y,gen+2,1)}
  r(o,'#c9973c',PX-20,PY-13,PW+40,3);r(o,'#f0d48a',PX-20,PY-13,PW+40,1);el(o,'#c9973c',PX-21,PY-12,3,3);el(o,'#c9973c',PX+PW+20,PY-12,3,3);
})();

/* ---------- ışık katmanları (önceden titretilir, sonra yanıp söner) ---------- */
const isik=(cx,cy,R,renk,guc,yas=1)=>{const[c,x]=kat();x.fillStyle=renk;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=(1-Math.hypot(i-cx,(j-cy)*yas)/R)*guc;const k=Math.floor(v*6+bay(i,j));if(k>0){x.globalAlpha=Math.min(1,k/6);x.fillRect(i,j,1,1)}}return c};
const ATES=[0,1,2].map(k=>isik(417,170,150+k*9,'#ff8a2e',.95+k*.05,1.1)),YAKIN=[0,1,2].map(k=>isik(417,176,78+k*6,'#ffb24a',.9,1.2)),CAMDAN=isik(240,120,190,'#8fd0e0',.8,.9);
const[karanlik,kk]=kat();for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=Math.min(1,.25+Math.hypot((i-270)/330,(j-150)/210)*.75),k=Math.floor(v*7+bay(i,j))/7;kk.fillStyle=`rgb(${210-150*k|0},${215-140*k|0},${235-115*k|0})`;if(camda(i,j)&&o.getImageData(i,j,1,1).data[3]<9)kk.fillStyle='#fff';kk.fillRect(i,j,1,1)}

/* ---------- kedi ---------- */
const kareler={};for(const p in KEDI.kare)kareler[p]=KEDI.kare[p].map((s,n)=>[0,1].map(bere=>[0,1].map(ters=>{const[c,x]=kat(52,52);if(ters){x.translate(52,0);x.scale(-1,1)}
  const ciz=(m,sx,sy)=>m.split('/').forEach((l,y)=>{let X=0;for(const[,a,k]of l.matchAll(/(\d*)([.A-Z])/g)){const w=+a||1;if(k!='.')r(x,KEDI.renk[k],sx+X,sy+y,w,1);X+=w}});
  ciz(s,0,6);if(bere)ciz(KEDI.bere,KEDI.kafa[p][0],KEDI.kafa[p][1]+6);return c})));
const kedi={x:250,yon:1,is:'otur',bas:0,sure:5,hedef:250},SOBA=332;
function kediYeni(t,h){const gece=h>=23||h<7,z=Math.random();kedi.bas=t;
  if(kedi.is=='yuru'){kedi.is=kedi.hedef==SOBA&&(gece||z<.6)?'uyu':z<.5?'otur':'yala';kedi.sure=kedi.is=='uyu'?(gece?600:50+Math.random()*50):5+Math.random()*8;if(kedi.is=='uyu')kedi.yon=1;return}
  if(z<.22&&kedi.is!='uyu'){kedi.is=kedi.is=='otur'?'yala':'otur';kedi.sure=5+Math.random()*6;return}
  kedi.is='yuru';kedi.hedef=gece||Math.random()<.35?SOBA:70+Math.random()*250|0;if(Math.abs(kedi.hedef-kedi.x)<40)kedi.hedef=kedi.x>200?80:300;kedi.yon=kedi.hedef>kedi.x?1:-1;kedi.sure=1e9}
function kediCiz(t,dt,h,kar){
  if(kedi.is=='yuru'){kedi.x+=kedi.yon*dt*20;if((kedi.hedef-kedi.x)*kedi.yon<=0){kedi.x=kedi.hedef;kediYeni(t,h)}}else if(t-kedi.bas>kedi.sure)kediYeni(t,h);
  const p=kedi.is,s=t-kedi.bas,n=p=='yuru'?(t*8|0)%6:p=='otur'?(s%4>3.8?2:(s*1.2|0)%2):p=='yala'?(s%3<2.2?(s*6|0)%4:0):(t*.7|0)%2,x=Math.round(kedi.x),y=266;
  g.globalAlpha=.35;el(g,'#0a0d14',x+26,y-1,21,3);g.globalAlpha=1;g.drawImage(kareler[p][n][kar?1:0][kedi.yon<0?1:0],x,y-52);
  if(p=='uyu')for(let i=0;i<3;i++){const q=(t*.35+i/3)%1,X=x+(kedi.yon<0?20:30)+q*14+Math.sin(q*9+i)*2,Y=y-24-q*26,b=3+(q*3|0);g.globalAlpha=1-q;r(g,'#cfe0d8',X,Y,b,1);r(g,'#cfe0d8',X,Y+b-1,b,1);for(let k=0;k<b;k++)r(g,'#cfe0d8',X+b-1-k,Y+k,1,1);g.globalAlpha=1}}

/* ---------- hareketli parçalar ---------- */
const kor=Array.from({length:14},()=>({x:rs()*46,f:rs()*6.3,h:9+rs()*20}));
function ates(t){for(let i=0;i<54;i++){const u=i/53,z=Math.sin(u*Math.PI)**.6,h=z*(17+7*Math.sin(t*5+i*.45)+6*Math.sin(t*8.3-i*.8)+4*Math.sin(t*13+i*1.7));for(let k=0;k<Math.min(39,h);k++){const v=k/h;if(v>.72&&bay(i+(t*12|0),k)<(v-.72)*3)continue;r(g,v<.28?'#fff0b0':v<.5?'#ffc94a':v<.75?'#ff8a2e':'#d9432a',390+i,180-k,1,1)}}
  for(const k of kor){const q=(t*.8+k.f)%1;r(g,'#ffd27a',392+k.x+Math.sin(t*3+k.f)*2,180-q*(k.h+14),1,1)}
  r(g,'#3a1d12',394,179,46,5);r(g,'#6b3a22',398,177,17,4);r(g,'#6b3a22',419,177,18,4);r(g,'#ff9a3a',400+(t*3|0)%9,178,6,1);r(g,'#ff9a3a',422+(t*2|0)%8,178,5,1);
  r(g,'#2a3036',416,142,2,42);r(g,'#2a3036',390,162,54,2)}
function buhar(x,y,t,n,boy){for(let i=0;i<n;i++){const q=(t*.28+i/n)%1;if(bay(i,(q*20|0))<1-q){g.globalAlpha=.55*(1-q);const X=x+Math.sin(q*7+i*2+t*.6)*(1+q*4),b=1+(q*3|0);r(g,'#e9f0ea',X,y-q*boy,b,b+1);g.globalAlpha=1}}}
const AMPUL=['#ff6a5a','#ffd15a','#5ad0a0','#6ab8ff','#ff9ad0'];
function ipli(t){for(let k=0;k<4;k++){const x0=k*120,x1=x0+120;let e=null;for(let x=x0;x<=x1;x+=2){const u=(x-x0)/120,y=15+4*u*(1-u)*17;r(g,'#14261f',x,y,2,1);if((x-x0)%12==6){const i=(x/12|0),a=.55+.45*Math.sin(t*1.6+i*1.9);g.globalAlpha=a*.28;el(g,AMPUL[i%5],x,y+3,5,5);g.globalAlpha=1;r(g,AMPUL[i%5],x-1,y+1,2,4);if(a>.8)r(g,'#ffffff',x-1,y+2,1,1)}}}}
const[agac,ag]=kat(48,90);(()=>{r(ag,'#5d3726',22,72,4,8);r(ag,'#8a4a2a',15,78,18,11);r(ag,'#a95d36',14,77,20,3);for(let k=0;k<4;k++)for(let y=0;y<24;y++){const w=(4+y*.62)*(.62+k*.2),Y=6+k*15+y;for(let x=-w;x<=w;x++)r(ag,bay(x+50|0,Y)<.45+x/w*.35?'#1f5a45':'#2f7a58',24+x,Y,1,1)}
  r(ag,'#ffd15a',23,0,2,8);r(ag,'#ffd15a',20,3,8,2);r(ag,'#fff0b0',23,3,2,2)})();
const SUS=[[24,20],[18,30],[30,33],[22,42],[33,48],[13,50],[25,57],[37,62],[11,65],[20,69],[31,72]];
function yilbasi(t){g.drawImage(agac,328,126);SUS.forEach(([x,y],i)=>{const a=.5+.5*Math.sin(t*1.3+i*2.3);g.globalAlpha=.3*a;el(g,AMPUL[i%5],328+x,126+y,4,4);g.globalAlpha=1;r(g,AMPUL[i%5],327+x,125+y,2,2)});
  for(const[x,y,w,h,a,b]of[[322,204,15,11,'#a32c2e','#f0d48a'],[362,207,11,9,'#26466e','#e9e3cb']]){r(g,a,x,y,w,h);r(g,b,x+w/2-1,y,2,h);r(g,b,x,y+3,w,1);r(g,b,x+w/2-3,y-2,2,2);r(g,b,x+w/2+1,y-2,2,2)}}
function saat(z){const a=(z.saat%12+z.dk/60)/12*6.283,b=z.dk/60*6.283;hat(g,'#1d0f0a',345,53,345+Math.sin(a)*4.4,53-Math.cos(a)*4.4,1);hat(g,'#1d0f0a',345,53,345+Math.sin(b)*7,53-Math.cos(b)*7,1);r(g,'#c9423a',345,53,1,1);
  const s=Math.sin(performance.now()/1000*Math.PI)*4;hat(g,'#c9973c',345,66,345+s,79,1);el(g,'#f0d48a',345+s,80,2,2)}

/* ---------- hava ---------- */
const zaman=()=>{const p={};for(const x of new Intl.DateTimeFormat('en-CA',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:TZ}).formatToParts(new Date()))p[x.type]=x.value;return{ay:+p.month,gun:+p.day,saat:+p.hour,dk:+p.minute}};
let U=null,gun=null,cond='partly',son='',alinan=0,yer=null;
const anahtar=()=>'piksel-oda:'+yer.id,taze=j=>{try{gun=U.pikselGun(j)}catch{gun=null}};
async function havaAl(){if(!yer||DENE)return;alinan=Date.now();try{const q=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${yer.lat}&longitude=${yer.lon}&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=${encodeURIComponent(TZ)}`);if(!q.ok)throw q.status;const j=await q.json();try{localStorage.setItem(anahtar(),JSON.stringify(j))}catch{}taze(j)}
  catch{alinan=Date.now()-25*6e4;/* 5 dakika sonra yeniden dene */try{const j=JSON.parse(localStorage.getItem(anahtar()));if(j)taze(j)}catch{}}}
function manzara(z){const h=DENE?.[1]!=null?+DENE[1]:z.saat;cond=DENE?DENE[0]:gun?gun.cond[z.saat]:'partly';const rise=gun?.rise??7.5,set=gun?.set??18,k=[h,cond,rise,set].join();if(k!=son){son=k;U.pikselHavasi(h,cond,rise,set)}return{h,gece:h<rise-.7||h>set+.7}}
function basla(){const w=uyg.contentWindow;if(!w?.pikselCanli)return false;U=w;yer=(U.pikselAra(YER.split('/').pop())||[]).find(a=>a.id==YER)||U.pikselAra(YER.split('/').pop())[0]||U.pikselAra('istanbul')[0];U.pikselYer(yer.id);document.title=yer.ad+' odası';havaAl();return true}

/* ---------- döngü ---------- */
let once=0,titre=0;
function kare(ms){const t=ms/1000,dt=Math.min(.2,t-once);once=t;const z=zaman();
  if(U&&Date.now()-alinan>30*6e4)havaAl();
  g.globalCompositeOperation='source-over';r(g,'#14294a',0,0,W,H);let d={h:z.saat,gece:true};
  if(U){d=manzara(z);g.drawImage(U.pikselCanli(t),0,10,240,190,PX-40,PY-22,240,190)}
  g.drawImage(oda,0,0);
  ates(t);saat({saat:d.h,dk:z.dk});const bayram=Q.get('bayram')=='1'||z.ay==12&&z.gun>9||z.ay==1&&z.gun<9;if(bayram)yilbasi(t);
  // karartma ve ışık
  const kapali=/rain|storm|cloudy|fog|drizzle/.test(cond);
  g.globalCompositeOperation='multiply';g.globalAlpha=d.gece?.78:kapali?.5:.2;g.drawImage(karanlik,0,0);
  if(!d.gece){g.globalAlpha=kapali?.07:.16;g.globalCompositeOperation='lighter';g.drawImage(CAMDAN,0,0)}
  if(Math.random()<.35)titre=Math.random()*3|0;g.globalCompositeOperation='lighter';g.globalAlpha=d.gece?.3:.1;g.drawImage(ATES[titre],0,0);g.globalAlpha=d.gece?.28:.1;g.drawImage(YAKIN[titre],0,0);
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  ipli(t);buhar(385,102,t,9,26);buhar(133,180,t+3,6,16);
  if(cond=='storm'&&Math.sin(t*.9)>.985){g.globalAlpha=.25;for(let y=PY;y<PY+PH;y+=1)for(let x=PX+(y&1);x<PX+PW;x+=2)if(camda(x,y))r(g,'#ffffff',x,y,1,1);g.globalAlpha=1}
  kediCiz(t,dt,d.h,cond=='snow')}
function boy(){const k=Math.max(innerWidth/W,innerHeight/H);ek.style.width=W*k+'px';ek.style.height=H*k+'px'}
addEventListener('resize',boy);boy();
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;let onceki=0;
function dongu(ms){if(!az)requestAnimationFrame(dongu);if(ms-onceki<80&&!az)return;onceki=ms;if(!U)basla();kare(ms)}
requestAnimationFrame(dongu);if(az)setInterval(()=>{if(!U)basla();kare(performance.now())},6e4);
window.odaDene={kedi,kare};
})();
