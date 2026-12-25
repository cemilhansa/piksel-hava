// Masaüstü duvar kağıdı motoru: pencerede seçilen yerin canlı havası, önünde oda ve gezen kedi.
// ?yer=İstanbul/Silivri  ?oda=soba|kafe|yayla|tren|karisik (her gün değişir)  ?bayram=1 (yılbaşı süsü zorla)  ?dene=snow,21 (deneme: hava, saat)
(()=>{
const YER=Q.get('yer')||'İstanbul',DENE=Q.get('dene')?.split(','),uyg=document.getElementById('uyg'),ODALAR=Object.keys(TEMA),istek=Q.get('oda');
const bugunku=()=>istek=='karisik'?ODALAR[Math.floor((Date.now()+108e5)/864e5)%ODALAR.length]:TEMA[istek]?istek:'soba';
let secili='',T,oda,karanlik,CAMDAN,ISIK;
function odaKur(){const k=bugunku();if(k==secili)return;secili=k;T=TEMA[k];tohum=7;const p=T.p,[c,o]=kat(W,H,true);oda=c;T.ciz(o);
  const saydam=o.getImageData(0,0,W,H).data,[kc,kk]=kat();karanlik=kc;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=Math.min(1,.25+Math.hypot((i-270)/330,(j-150)/210)*.75),n=Math.floor(v*7+bay(i,j))/7;kk.fillStyle=saydam[(j*W+i)*4+3]<9?'#fff':`rgb(${210-150*n|0},${215-140*n|0},${235-115*n|0})`;kk.fillRect(i,j,1,1)}
  CAMDAN=isik(p.x+p.w/2,p.y+p.h*.75,190,'#8fd0e0',.8,.9);ISIK=T.isik.map(a=>({...a,k:(a.titre?[0,1,2]:[0]).map(n=>isik(a.x,a.y,a.R+n*(a.titre||0),a.renk,a.guc,a.yas||1))}))}

/* ---------- kedi ---------- */
const kareler={};for(const p in KEDI.kare)kareler[p]=KEDI.kare[p].map((s,n)=>[0,1].map(bere=>[0,1].map(ters=>{const[c,x]=kat(52,52);if(ters){x.translate(52,0);x.scale(-1,1)}
  const ciz=(m,sx,sy)=>m.split('/').forEach((l,y)=>{let X=0;for(const[,a,k]of l.matchAll(/(\d*)([.A-Z])/g)){const w=+a||1;if(k!='.')r(x,KEDI.renk[k],sx+X,sy+y,w,1);X+=w}});
  ciz(s,0,6);if(bere)ciz(KEDI.bere,KEDI.kafa[p][0],KEDI.kafa[p][1]+6);return c})));
const kedi={x:250,yon:1,is:'otur',bas:0,sure:5,hedef:250},EN_AZ=70,EN_COK=320;
function kediYeni(t,h){const gece=h>=23||h<7,z=Math.random();kedi.bas=t;
  if(kedi.is=='yuru'){kedi.is=kedi.hedef==T.sicak&&(gece||z<.6)?'uyu':z<.5?'otur':'yala';kedi.sure=kedi.is=='uyu'?(gece?600:50+Math.random()*50):5+Math.random()*8;if(kedi.is=='uyu')kedi.yon=1;return}
  if(z<.22&&kedi.is!='uyu'){kedi.is=kedi.is=='otur'?'yala':'otur';kedi.sure=5+Math.random()*6;return}
  kedi.is='yuru';kedi.hedef=gece||Math.random()<.35?T.sicak:EN_AZ+Math.random()*(EN_COK-EN_AZ)|0;if(Math.abs(kedi.hedef-kedi.x)<40)kedi.hedef=kedi.x>200?80:300;kedi.yon=kedi.hedef>kedi.x?1:-1;kedi.sure=1e9}
function kediCiz(t,dt,h,kar){
  if(kedi.is=='yuru'){kedi.x+=kedi.yon*dt*20;if((kedi.hedef-kedi.x)*kedi.yon<=0){kedi.x=kedi.hedef;kediYeni(t,h)}}else if(t-kedi.bas>kedi.sure)kediYeni(t,h);
  const p=kedi.is,s=t-kedi.bas,n=p=='yuru'?(t*8|0)%6:p=='otur'?(s%4>3.8?2:(s*1.2|0)%2):p=='yala'?(s%3<2.2?(s*6|0)%4:0):(t*.7|0)%2,x=Math.round(kedi.x),y=266;
  g.globalAlpha=.35;el(g,'#0a0d14',x+26,y-1,21,3);g.globalAlpha=1;g.drawImage(kareler[p][n][kar?1:0][kedi.yon<0?1:0],x,y-52);
  if(p=='uyu')for(let i=0;i<3;i++){const q=(t*.35+i/3)%1,X=x+(kedi.yon<0?20:30)+q*14+Math.sin(q*9+i)*2,Y=y-24-q*26,b=3+(q*3|0);g.globalAlpha=1-q;r(g,'#cfe0d8',X,Y,b,1);r(g,'#cfe0d8',X,Y+b-1,b,1);for(let k=0;k<b;k++)r(g,'#cfe0d8',X+b-1-k,Y+k,1,1);g.globalAlpha=1}}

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
function kare(ms){const t=ms/1000,dt=Math.min(.2,t-once);once=t;const s=zaman(),p=T.p;
  if(U&&Date.now()-alinan>30*6e4)havaAl();
  g.globalCompositeOperation='source-over';g.globalAlpha=1;r(g,'#14294a',p.x,p.y,p.w,p.h);let d={h:s.saat,gece:true};
  if(U){d=manzara(s);const kx=T.kay?T.kay(t):[p.sx,p.sy];g.drawImage(U.pikselCanli(t),Math.round(kx[0]),Math.round(kx[1]),p.w,p.h,p.x,p.y,p.w,p.h)}
  const kapali=/rain|storm|cloudy|fog|drizzle/.test(cond),z={saat:d.h,dk:s.dk,gece:d.gece,kapali,cond,bayram:Q.get('bayram')=='1'||s.ay==12&&s.gun>9||s.ay==1&&s.gun<9};
  T.disari?.(t,z);g.drawImage(oda,0,0);T.once?.(t,z);
  g.globalCompositeOperation='multiply';g.globalAlpha=d.gece?.78:kapali?.5:.2;g.drawImage(karanlik,0,0);g.globalCompositeOperation='lighter';
  if(!d.gece){g.globalAlpha=kapali?.07:.16;g.drawImage(CAMDAN,0,0)}
  if(Math.random()<.35)titre=Math.random()*3|0;for(const a of ISIK){g.globalAlpha=d.gece?a.gece:a.gunduz;g.drawImage(a.k[titre%a.k.length],0,0)}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;T.sonra?.(t,z);
  if(cond=='storm'&&Math.sin(t*.9)>.985){g.globalAlpha=.25;for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x+(y&1);x<p.x+p.w;x+=2)if(T.cam(x,y))r(g,'#ffffff',x,y,1,1);g.globalAlpha=1}
  kediCiz(t,dt,d.h,cond=='snow')}
function boy(){const k=Math.max(innerWidth/W,innerHeight/H);ek.style.width=W*k+'px';ek.style.height=H*k+'px'}
addEventListener('resize',boy);boy();odaKur();if(istek=='karisik')setInterval(odaKur,6e4);
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;let onceki=0;
function dongu(ms){if(!az)requestAnimationFrame(dongu);if(ms-onceki<80&&!az)return;onceki=ms;if(!U)basla();kare(ms)}
requestAnimationFrame(dongu);if(az)setInterval(()=>{if(!U)basla();kare(performance.now())},6e4);
window.odaDene={kedi,kare};
})();
