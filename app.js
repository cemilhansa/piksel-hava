(()=>{'use strict';
/* Piksel Hava: sahneler, dithering, arayüz. Şehir listesi cities.js içinde. */
const TZ='Europe/Istanbul';
const COND={ // ad (gündüz, gece), bulut, yağmur, kar, sis
  clear:['Güneşli','Açık gece',.12,0,0,0], partly:['Parçalı bulutlu','Az bulutlu gece',.45,0,0,0],
  cloudy:['Kapalı','Bulutlu gece',.95,0,0,0], fog:['Sisli','Sisli gece',.5,0,0,1],
  drizzle:['Hafif yağmurlu','Hafif yağmurlu',.9,.35,0,0], rain:['Sağanak yağmurlu','Yağmurlu gece',1,1,0,0],
  snow:['Kar yağışlı','Karlı gece',.9,0,1,.25], storm:['Gök gürültülü','Gök gürültülü',1,1,0,0]};
// 5 renk (koyudan açığa) + sayfa zemini
const PAL={
  night:['#0b1526','#14294a','#214872','#6b95b0','#f5e9bf','#1b2c47'],
  dawn:['#2a2b47','#833650','#c14a5c','#ee9681','#fdebc8','#f0c3a6'],
  morning:['#16424a','#1d6e74','#2a9d98','#8fd6bf','#fdf1cf','#efe3bc'],
  noon:['#123b4a','#1a5a80','#2280ac','#7fcacb','#fff6da','#eae4c0'],
  dusk:['#1d3336','#2b5f57','#36887a','#e8b557','#fdf0c2','#ead093'],
  grey:['#1a3340','#2e5263','#4a7585','#9dbab6','#f3edd4','#d5d3bd'],
  rain:['#14222a','#264049','#3b5c64','#8aa8a0','#ece6ca','#93a79b'],
  snow:['#26364f','#47618a','#7893b5','#bccfdd','#fffdf3','#dce4e6']};
/* ---------- 2. YARDIMCILAR ---------- */
const $=i=>document.getElementById(i),W=240,HZ=130,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
for(const k in PAL)PAL[k].c=PAL[k].map(rgb);
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),bay=(x,y)=>B[(y&3)*4+(x&3)];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const grid=Array.from({length:64*64},rnd),g=(x,y)=>grid[(y&63)*64+(x&63)];
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)};
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1,y*2.1)*.3+noise(x*4.3,y*4.3)*.15;
// Gri tonlu katman çiz, sonra [ton, var/yok] dizisi olarak oku
const layer=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});draw(x,(v,...r)=>{x.fillStyle=`rgb(${v*255},0,0)`;if(r.length)x.fillRect(...r)});
  const d=x.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]>127?d[i*4]/255:-1;return o};
const poly=(x,...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.fill()};
const dome=(x,cx,y,r,h=r)=>{x.beginPath();x.ellipse(cx,y,r,h,0,Math.PI,0);x.fill()};

/* ---------- 3. MANZARA KATMANLARI ---------- */
const mosque=(x,f,cx,y,s)=>{f(.36);
    dome(x,cx,y-13*s,12*s,11*s);x.fillRect(cx-13*s,y-13*s,26*s,4*s);dome(x,cx-14*s,y-6*s,8*s);dome(x,cx+14*s,y-6*s,8*s);
    x.fillRect(cx-24*s,y-7*s,48*s,12*s);x.fillRect(Math.round(cx),y-28*s,1,6*s);
    for(const m of[-28,-20,20,28]){const X=Math.round(cx+m*s),h=(Math.abs(m)>24?31:37)*s,w=s>.7?2:1;x.fillRect(X,y-h,w,h+5);x.fillRect(X-1,y-h*.68,w+2,1);if(w>1)x.fillRect(X-1,y-h*.45,w+2,1);poly(x,X-.6,y-h,X+w/2,y-h-7*s,X+w+.6,y-h)}
    f(.6);dome(x,cx-3*s,y-14*s,6*s,7*s);f(.36);dome(x,cx-1.5*s,y-13*s,6*s,6*s)};
const landLayer=(plants,white)=>layer(W,W,(x,f)=>{f(0);x.beginPath();x.moveTo(0,W);for(let i=0;i<=W;i++)x.lineTo(i,176+3*Math.sin(i/40)-8*Math.pow(Math.abs(i-125)/125,2)-(noise(i/2,20)*3));x.lineTo(W,W);x.fill();
  x.strokeStyle='#000';x.lineWidth=1;for(let i=0;i<150;i++){const a=rnd()*W,e=Math.abs(a-125)/125,h=3+rnd()*(4+12*e*e);x.beginPath();x.moveTo(a,178);x.lineTo(a+(rnd()-.5)*4,174-7*e*e-h);x.stroke()}
  plants(x,f);
  // kedi (Van'da beyaz, iki gözü farklı)
  if(white){f(1);x.strokeStyle='#f00'}
  x.beginPath();x.ellipse(62,168,5.5,8,0,0,7);x.fill();x.beginPath();x.arc(64,158,4.2,0,7);x.fill();poly(x,60,157,60,151,64,155);poly(x,64,155,68,151,68,157);x.lineWidth=2;x.beginPath();x.moveTo(58,174);x.quadraticCurveTo(48,175,49,166);x.stroke();if(white){f(0,62,157,1,2);f(.5,66,157,1,2);f(0,64,160,1,1)}
});
const palm=(x,f,a,y,h,v=.2)=>{f(v);x.fillRect(a,y-h,1.6,h);x.strokeStyle=`rgb(${v*255},0,0)`;x.lineWidth=1.6;for(const[dx,dy]of[[-9,4],[-8,-2],[-4,-6],[4,-6],[8,-2],[9,4]]){x.beginPath();x.moveTo(a+.8,y-h);x.quadraticCurveTo(a+dx*.6,y-h+dy-3,a+dx,y-h+dy+1);x.stroke()}};
const blocks=(x,f,v,list)=>{for(const[a,w,h]of list){f(v,a,HZ-h,w,h);f(v+.16,a+1,HZ-h+2,1,h)}};
const hills=(x,f,v,fn)=>{f(v);x.beginPath();x.moveTo(0,HZ);for(let i=0;i<=W;i++)x.lineTo(i,HZ-fn(i));x.lineTo(W,HZ);x.fill()};
const flag=(x,f,a,y,h)=>{f(.3,a,y,1,h);f(.35,a+1,y,8,5);f(.95,a+3,y+1,2,2);f(.95,a+6,y+2,1,1)};
const ferry={w:36,h:17,y:HZ-15,speed:5,smoke:1,draw(x,f){f(.08);poly(x,0,11,36,11,33,17,3,17);f(.95,3,8,29,3);f(.95,7,5,20,3);f(.12,5,9,25,1);f(.12,9,6,16,1);f(.1,16,0,4,5);f(.75,16,1,4,1);f(.95,24,3,4,2)}};
const SPOTS=[[8,34],[16,26],[25,30],[214,24],[224,33],[233,27]];
const SCENES={
istanbul:{far(x,f){
  f(.62);x.beginPath();x.moveTo(0,HZ);for(let i=0;i<=W;i+=2)x.lineTo(i,HZ-9-7*Math.sin(i/38+.4)-5*noise(i/9,3));x.lineTo(W,HZ);x.fill();
  f(.36);x.beginPath();x.moveTo(0,HZ);for(let i=0;i<=W;i++){const h=i<125?13*Math.sin(clamp(i/125)*2.7+.35):0,k=i>172?12*Math.sin((i-172)/68*1.9):0;x.lineTo(i,HZ-3-Math.max(h,k)-(noise(i/3,9)*4|0))}x.lineTo(W,HZ);x.fill();
  mosque(x,f,47,116,1);mosque(x,f,105,123,.5);
  // Galata Kulesi
  f(.36,209,96,11,24);f(.52,210,97,3,22);f(.3,208,95,13,2);f(.36,210,91,9,4);f(.3);poly(x,209,91,214.5,78,220,91);f(.36,214,75,1,4);
  for(const[a,h]of[[180,5],[187,9],[193,7],[200,10],[222,11],[229,8],[235,12]]){f(.36,a,115-h,6,h+8)}
},
hero(x,f){ // Kız Kulesi
  x.translate(-24,0);  f(.12);x.beginPath();x.moveTo(128,137);x.lineTo(133,132);x.lineTo(140,130);x.lineTo(188,130);x.lineTo(196,133);x.lineTo(201,137);x.fill();f(.3,137,129,54,2);
  f(.92,142,117,28,12);f(.55,170,117,17,12);f(.2);poly(x,140,117,145,111,184,111,189,117);f(.4,146,112,20,1);
  for(const a of[146,152,158,164,173,179])f(.1,a,121,2,4);f(.1,168,123,3,6);
  f(.96,153,84,8,28);f(.55,161,84,6,28);for(const a of[89,97,105])f(.1,156,a,2,3);
  f(.15,150,83,20,2);f(.8,151,80,18,1);f(.9,155,75,6,8);f(.5,161,75,4,8);f(.1,157,77,2,4);
  f(.15);dome(x,160,75,7.5,6);f(.6,155,71,2,2);f(.15,157,66,6,4);dome(x,160,66,3,3);f(.15,160,52,1,12);f(.35,161,52,7,5);f(.95,163,53,2,2);
},
plants(x,f){for(const[a,h]of[[8,34],[16,26],[25,30],[214,24],[224,33],[233,27]]){const y=176-h;x.fillRect(a,y,1,h);x.beginPath();x.ellipse(a+.5,y,2.6,4,0,0,7);x.fill();poly(x,a-2.4,y,a-3,y-6,a,y-3);poly(x,a+1,y-3,a+4,y-6,a+3.4,y);poly(x,a-1,y-3,a+.5,y-7,a+2,y-3);poly(x,a+1,y+18,a+5,y+7,a+3,y+20)}},ship:ferry},

izmir:{far(x,f){
  hills(x,f,.62,i=>16+16*Math.sin(i/52+.6)+7*noise(i/12,5));
  hills(x,f,.48,i=>12+15*Math.exp(-(((i-52)/34)**2))+9*Math.exp(-(((i-215)/40)**2))+3*noise(i/5,8));
  f(.4,34,101,38,5);for(let i=34;i<72;i+=4)f(.4,i,99,2,3);f(.4,32,97,6,8);f(.4,51,96,6,8);f(.4,69,98,6,8); // Kadifekale
  let a=0;const l=[];while(a<W){const w=7+rnd()*7|0;l.push([a,w-1,8+rnd()*12|0]);a+=w}blocks(x,f,.36,l);
  f(.4,204,84,9,40);f(.56,205,86,2,38);f(.3,202,82,13,3);f(.36,205,77,7,5);f(.36,186,95,18,2);f(.36,188,97,1,20) // Asansör
 },hero(x,f){
  f(.5,66,126,174,4);f(.18,66,130,174,8);for(let i=70;i<W;i+=9)f(.32,i,131,1,5);
  palm(x,f,82,126,25);palm(x,f,166,126,30);palm(x,f,190,126,24);palm(x,f,217,126,31);
  f(.75,100,123,42,4);f(.92,103,120,36,3);
  for(const c of[105,137]){f(.9,c-5,109,10,12);f(.18);dome(x,c,109,6,5);f(.18,c,101,1,4);f(.15,c-2,113,4,8)}
  f(.95,111,103,13,18);f(.6,124,103,7,18);f(.1,118,109,6,12);f(.18,109,102,24,2);
  f(.95,113,87,10,15);f(.58,123,87,6,15);f(.1,118,91,5,9);f(.18,111,86,20,2);
  f(.95,115,72,8,14);f(.6,123,72,5,14);f(1);x.beginPath();x.arc(121,79,4.6,0,7);x.fill();f(.16);x.beginPath();x.arc(121,79,3.4,0,7);x.fill();f(1,121,76,1,4);f(1,121,79,3,1);
  f(.18,113,70,17,2);f(.9,116,63,2,7);f(.9,120,63,2,7);f(.6,125,63,2,7);f(.18);dome(x,121.5,63,7,6);f(.18,121,51,1,7);f(.18,120,53,3,1)
 },plants(x,f){for(const[a,h]of SPOTS){const y=178-h*.8;f(0,a,y,1,h);x.beginPath();x.arc(a+.5,y,3.6,0,7);x.fill();x.beginPath();x.arc(a+4,y+9,2,0,7);x.fill();f(0,a,y+10,4,1)}},ship:ferry},

ankara:{dry:1,far(x,f){
  hills(x,f,.62,i=>17+9*Math.sin(i/30+2)+5*noise(i/10,2));
  hills(x,f,.44,i=>9+27*Math.exp(-(((i-38)/24)**4))+4*noise(i/4,8));
  f(.34);x.fillRect(16,88,45,8);for(let i=16;i<61;i+=4)x.fillRect(i,86,2,3);for(const a of[14,25,37,49,58]){x.fillRect(a,83,6,14);x.fillRect(a,81,2,3);x.fillRect(a+4,81,2,3)}f(.34,30,76,9,14);flag(x,f,34,65,12); // Kale
  for(let i=0;i<34;i++){const a=4+rnd()*66,b=101+rnd()*22;f(.62,a,b,4,3);f(.3,a-1,b-1,6,1)}
  mosque(x,f,190,122,.62);
  f(.36,220,86,4,44);f(.52,221,88,1,40);f(.32);poly(x,212,82,232,82,227,89,217,89);f(.6,214,83,16,1);dome(x,222,81,6,5);f(.32,222,68,1,9); // Atakule
  blocks(x,f,.36,[[72,8,13],[152,9,15],[162,7,11],[206,8,16],[231,9,13]])
 },hero(x,f){ // Anıtkabir
  for(const[a,h]of[[60,18],[68,23],[165,24],[174,18],[182,14]]){f(.2);poly(x,a-5,130,a,130-h,a+5,130)}
  for(let i=0;i<5;i++){f(i%2?.7:.88,76+i*2-4,130-i*3,88-i*4+8,3)}
  f(.8,82,112,76,4);f(.24,85,89,70,23);f(.5,150,89,5,23);
  for(let i=0;i<8;i++){const a=86+i*9;f(.97-.02,a,89,4,23);f(.62,a+3,89,1,23)}
  f(.95,82,82,70,7);f(.6,152,82,6,7);f(.4,82,88,76,1);f(.9,94,76,46,6);f(.55,140,76,6,6);f(.4,94,81,52,1);
  f(.62,72,125,8,8);f(.62,160,125,8,8);flag(x,f,120,58,18)
 },plants(x,f){x.strokeStyle='#000';x.lineWidth=1;for(let i=0;i<34;i++){const a=i<20?rnd()*48:195+rnd()*45,h=14+rnd()*20,k=(rnd()-.4)*5;x.beginPath();x.moveTo(a,178);x.lineTo(a+k,176-h);x.stroke();for(let j=0;j<4;j++){x.fillRect(a+k-1,174-h+j*2,1,1);x.fillRect(a+k+1,175-h+j*2,1,1)}x.fillRect(a+k-.5,172-h,1.4,9)}}, // başaklar
 ship:{w:74,h:9,y:HZ-8,speed:20,draw(x,f){f(.95);poly(x,0,8,3,3,9,0,65,0,71,3,74,8);f(.3,2,7,70,2);f(.12,9,2,56,2);for(let i=16;i<62;i+=6)f(.95,i,2,1,2);f(.45,6,5,62,1)}}},

antalya:{falls:1,far(x,f){ // Beydağları
  const P=[[-10,30],[14,44],[30,38],[52,58],[70,44],[88,51],[112,33],[140,42],[165,34],[190,45],[215,36],[250,40]],m=i=>{let k=0;while(P[k+1][0]<i)k++;const[a,b]=P[k],[c,d]=P[k+1];return mix(b,d,(i-a)/(c-a))+3*noise(i/3,4)-1.5};
  hills(x,f,.5,m);for(let i=0;i<W;i++){const h=m(i),up=m(i+3)>h,cap=clamp((h-37)*.75+4*noise(i/2,11)-1,0,16);if(up)f(.66,i,HZ-h,1,h-6-noise(i/4,2)*10);if(cap>1)f(up?1:.8,i,HZ-h,1,cap)}
  hills(x,f,.36,i=>6+8*noise(i/16,6)+3*noise(i/3,1))
 },hero(x,f){ // Falezler, Yivli Minare, Hıdırlık Kulesi, şelale
  f(.42);x.beginPath();x.moveTo(104,138);for(let i=104;i<=W;i++)x.lineTo(i,i<112?138-(i-104)*3.6:108+noise(i/6,7)*2);x.lineTo(W,138);x.fill();
  for(let i=108;i<W;i+=2){const v=noise(i/2,13);f(v>.5?.62:.22,i,112+v*6,v>.7?2:1,8+noise(i,2)*16)}f(.2,109,108,131,3);
  f(.97,203,109,9,29);f(.97,216,111,3,27);f(.95,199,135,24,3);
  f(.85,121,95,9,14);f(.5,130,95,5,14);f(.1,126,101,3,8);f(.2,120,94,16,1);
  for(let i=0;i<9;i++)f(i>6?.4:i%2?.55:.95,124+i,69,1,25);f(.25,121,67,15,2);f(.9,125,60,5,7);f(.5,130,60,2,7);f(.2);poly(x,123,60,128.5,48,134,60);
  f(.9,164,91,13,18);f(.55,177,91,9,18);f(.1,171,99,4,10);f(.25,163,90,24,1);f(.88,167,83,10,7);f(.52,177,83,6,7);f(.25,166,82,18,1);
  for(const[a,w,h]of[[142,13,9],[190,12,10],[222,16,11]]){f(.92,a,109-h,w*.65,h);f(.55,a+w*.65,109-h,w*.35,h);f(.24);poly(x,a-2,109-h,a+3,104-h,a+w-3,104-h,a+w+2,109-h);f(.1,a+2,111-h,2,3);f(.1,a+w*.5,111-h,2,3)}
  palm(x,f,158,109,20);palm(x,f,206,109,22);palm(x,f,115,110,15)
 },plants(x,f){f(0);x.strokeStyle='#000';x.lineWidth=2;for(const[c,k]of[[12,1],[230,1.05]])for(let i=-4;i<=4;i++){x.beginPath();x.moveTo(c,180);x.quadraticCurveTo(c+i*2*k,158-(4-Math.abs(i))*4,c+i*7*k,158-(4-Math.abs(i))*5+Math.abs(i));x.stroke()}x.fillRect(12,122,1.5,52);x.fillRect(229,128,1.5,48);for(const c of[12.5,229.5])for(let i=0;i<5;i++){x.beginPath();x.ellipse(c,(c<99?122:128)+i*6,5-Math.abs(i-1.5)*.7,1.6,0,0,7);x.fill()}}, // sabır otu
 ship:{w:38,h:32,y:HZ-29,speed:3.5,draw(x,f){f(.15);poly(x,0,24,38,22,33,32,5,32);f(.9,2,25,33,1);f(.15,13,1,1,24);f(.15,25,4,1,20);f(.95);poly(x,12,3,12,22,2,22);poly(x,15,3,24,21,15,22);f(.7);poly(x,27,6,35,21,27,21)}}},

trabzon:{far(x,f){ // Kaçkarlar + ladinli yamaçlar
  hills(x,f,.66,i=>40+14*Math.sin(i/23+1)+10*Math.sin(i/9.5)+5*noise(i/4,3));
  hills(x,f,.52,i=>24+20*Math.exp(-(((i-215)/45)**2))+7*Math.sin(i/14)+3*noise(i/3,9));
  f(.36);for(let i=0;i<W;i+=3){const b=HZ-6-20*Math.exp(-(((i-225)/38)**2))-14*Math.exp(-((i/40)**2)),h=8+noise(i,5)*8;poly(x,i-3,HZ,i-3,b,i,b-h,i+3,b,i+3,HZ)}
 },hero(x,f){ // Sümela + göl kıyısındaki cami
  f(.44);x.beginPath();x.moveTo(6,134);for(let i=6;i<=152;i++){const u=(i-6)/146;x.lineTo(i,134-70*Math.pow(Math.sin(Math.pow(u,.8)*Math.PI),.42)-noise(i/5,3)*9)}x.lineTo(152,134);x.fill();
  x.globalCompositeOperation='source-atop';for(let i=10;i<150;i+=2){const v=noise(i/3,17);f(v>.55?.64:.26,i,62+v*14+noise(i,4)*22,v>.7?2:1,12+noise(i,2)*26)}
  f(.2);x.beginPath();x.ellipse(80,84,43,9,-.06,0,7);x.fill();x.globalCompositeOperation='source-over';
  f(.96,46,85,62,21);f(.58,94,85,14,21);f(.96,38,92,9,14);f(.9,108,91,11,15);f(.55,115,91,4,15);
  f(.2,44,83,66,2);f(.2,36,90,11,2);f(.2,108,89,12,2);f(.5,46,106,62,3);f(.4,40,106,79,2);
  for(let a=49;a<106;a+=6)for(const b of[88,94,100])f(.1,a,b,2,3);f(.1,41,96,2,3);f(.1,111,95,2,3);f(.1,111,101,2,3);
  f(.6);for(let i=0;i<9;i++)x.fillRect(119+i*2,107+i*2,3,1);
  for(let i=8;i<152;i+=5){const h=11+noise(i,7)*10,b=134-(i<30||i>138?0:noise(i/3,2)*9);f(.19);for(let k=0;k<3;k++)poly(x,i-5+k,b-k*h*.27,i,b-k*h*.27-h*.5,i+5-k,b-k*h*.27);x.fillRect(i-4,b,8,136-b)}
  f(.2,2,132,238,5);
  for(const m of[171,213]){f(.95,m,84,3,46);f(.55,m+2,84,1,46);f(.25,m-1,96,5,1);f(.25,m-1,108,5,1);f(.2);poly(x,m-1,84,m+1.5,75,m+4,84)}
  f(.94,178,114,31,18);f(.58,199,114,10,18);f(.22);dome(x,193.5,114,14,12);f(.5);dome(x,190,113,6,7);f(.22);dome(x,192,113,6,6);f(.22,193,96,1,7);f(.22,177,113,33,2);for(const a of[182,188,194,201])f(.1,a,119,3,6);
  f(.8,221,121,15,11);f(.22);poly(x,218,121,224,113,233,113,239,121);f(.1,225,125,2,3);f(.1,231,125,2,3)
 },plants(x,f){f(0);for(const[a,h]of[[4,58],[15,42],[27,30],[236,60],[225,40],[214,27]])for(let k=0;k<5;k++){const y=180-h*k*.17,w=(5-k)*1.7+2;poly(x,a-w,y,a+.5,y-h*.34,a+1+w,y)}
  for(let i=34;i<208;i+=9){x.beginPath();x.ellipse(i,177,7,4+noise(i,3)*4,0,0,7);x.fill()}}, // ladinler, çay ocakları
 ship:{front:1,w:32,h:18,y:HZ-6,speed:6,draw(x,f){f(.12);poly(x,0,6,4,10,26,10,32,3,28,18,5,18);f(.9,4,11,24,1);f(.6,6,14,21,1);f(.95,7,4,8,6);f(.15,6,3,10,1);f(.15,9,6,2,2);f(.15,20,0,1,10);f(.15,20,1,7,1)}}},

gaziantep:{dry:1,far(x,f){
  hills(x,f,.62,i=>13+7*Math.sin(i/33)+4*noise(i/9,4));
  blocks(x,f,.44,[[0,12,17],[13,9,22],[70,10,17],[158,12,20],[171,10,25],[182,13,18],[196,9,24],[206,14,19],[221,18,23]]);
  mosque(x,f,30,121,.85);
  for(const[a,w,h]of[[60,13,12],[163,17,13],[182,19,15],[203,15,12],[220,20,16]]){f(.36,a,HZ-h,w,h);f(.36,a-1,HZ-h-1,w+2,1);for(let i=3;i<w-3;i+=5){f(.62,a+i,HZ-h+4,2,4);dome(x,a+i+1,HZ-h+4,1.4,1.5)}} // taş evler
  f(.36,212,90,3,26);f(.36,210,100,7,2);poly(x,211,90,213.5,80,216,90)
 },hero(x,f){ // Gaziantep Kalesi, höyüğün üstünde
  f(.5);x.beginPath();x.moveTo(52,134);x.quadraticCurveTo(76,124,86,101);x.lineTo(158,101);x.quadraticCurveTo(168,124,192,134);x.fill();
  f(.3);x.beginPath();x.moveTo(136,134);x.quadraticCurveTo(146,118,144,101);x.lineTo(158,101);x.quadraticCurveTo(168,124,192,134);x.fill();
  for(let i=0;i<90;i++){const b=106+rnd()*25,k=(b-101)*.75;f(rnd()>.5?.66:.24,88-k+rnd()*(68+2*k),b,2+rnd()*3|0,1)}
  f(.9,86,90,72,13);f(.56,140,90,18,13);for(let i=86;i<158;i+=4)f(i<140?.9:.56,i,88,2,3);for(let i=88;i<156;i+=5)f(i<140?.66:.36,i,95+(i%3),3,1);
  for(const[a,w,h]of[[80,11,20],[98,9,17],[128,10,18],[143,9,17],[154,11,21]]){const y=104-h,d=a>140;f(d?.7:.97,a,y,w*.6,h);f(d?.4:.58,a+w*.6,y,w*.4,h);for(let i=0;i<w;i+=3)f(d?.5:.9,a+i,y-2,2,3);f(.18,a,y+2,w,1);f(.1,a+(w/2|0)-1,y+7,2,4)}
  f(.95,109,80,17,24);f(.58,120,80,6,24);for(let i=0;i<17;i+=3)f(i<11?.95:.58,109+i,78,2,3);f(.1,115,92,5,11);f(.1);dome(x,117.5,92,2.5,3);f(.18,109,85,17,1);flag(x,f,117,62,17);
  for(let i=0;i<9;i++){const w=8+i*1.5;f(i%2?.92:.66,117.5-w/2,104+i*3,w,3)}
  f(.8,100,129,35,5);f(.3,100,128,35,1);f(.1,106,130,4,4);f(.1,125,130,4,4)
 },plants(x,f){f(0);x.strokeStyle='#000';x.lineWidth=1.6;for(const[a,b,c,d]of[[-2,150,34,126],[-2,166,46,152],[242,146,206,128],[242,166,196,154]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2,Math.min(b,d)-4,c,d);x.stroke();
   for(let i=1;i<6;i++){const t=i/5.5,X=mix(a,c,t),Y=mix(b,d,t)-3*Math.sin(t*3);x.beginPath();x.ellipse(X,Y-5,2.4,5,.5,0,7);x.fill();if(i%2)for(const[p,q]of[[0,4],[-3,7],[3,7],[0,10]]){x.beginPath();x.ellipse(X+p,Y+q,1.7,2.3,0,0,7);x.fill()}}}}, // fıstık dalları
 ship:{w:46,h:11,y:HZ-10,speed:9,draw(x,f){f(.95,1,2,44,7);f(.3,1,7,44,2);f(.12,3,3,40,3);for(let i=9;i<42;i+=7)f(.95,i,3,1,3);f(.4,22,1,2,9);f(.16,4,9,6,2);f(.16,36,9,6,2);f(.16,14,0,8,1)}}},

van:{whiteCat:1,far(x,f){ // Süphan, Artos ve Van Kalesi
  const m=i=>Math.max(60*Math.exp(-Math.pow(Math.abs(i-52)/40,1.25)),40*Math.exp(-Math.pow(Math.abs(i-196)/34,1.2)),26*Math.exp(-Math.pow(Math.abs(i-122)/30,1.4)))+8+3*noise(i/3,4);
  hills(x,f,.5,m);for(let i=0;i<W;i++){const h=m(i),L=i<52||i>150&&i<196||i>100&&i<122,cap=clamp((h-24)*.8+7*noise(i/2,11)-3,0,40);if(L)f(.64,i,HZ-h,1,h);if(cap>1)f(L?1:.78,i,HZ-h,1,cap)}
  hills(x,f,.38,i=>5+4*noise(i/14,6)+2*noise(i/3,1));
  f(.34);x.beginPath();x.moveTo(166,HZ);x.lineTo(174,117);x.lineTo(188,112);x.lineTo(236,109);x.lineTo(W,113);x.lineTo(W,HZ);x.fill();for(let i=180;i<236;i+=4)x.fillRect(i,107-(i>205?2:0),2,3);x.fillRect(182,109,54,5);for(const a of[184,203,222])x.fillRect(a,101,7,12);flag(x,f,206,86,15)
 },hero(x,f){ // Akdamar Adası ve Kilisesi
  f(.3);x.beginPath();x.moveTo(76,137);for(let i=76;i<=186;i++)x.lineTo(i,136-15*Math.pow(Math.sin((i-76)/110*Math.PI),.55)-noise(i/4,5)*3);x.lineTo(186,137);x.fill();
  x.globalCompositeOperation='source-atop';for(let i=78;i<184;i+=2)f(noise(i/3,8)>.5?.58:.16,i,124+noise(i,3)*9,2,1+noise(i,6)*4);x.globalCompositeOperation='source-over';
  for(const[a,b,k]of[[91,122,6],[99,119,7],[163,120,7],[172,123,6]]){f(.22,a,b,1,7);x.beginPath();x.arc(a,b-2,k,0,7);x.fill();f(.8);for(let i=0;i<7;i++)x.fillRect(a-k*.7+rnd()*k*1.4,b-2-k*.7+rnd()*k*1.3,1,1)} // badem ağaçları
  f(.95,104,107,46,16);f(.58,136,107,20,16);f(.22);poly(x,101,107,107,100,150,100,159,107);
  f(.97,117,97,17,26);f(.6,134,97,6,26);f(.22);poly(x,114,98,125.5,87,137,98);f(.4);poly(x,128,88,137,98,142,98,132,88);
  f(.95,118,79,10,14);f(.6,128,79,7,14);f(.75,123,79,1,14);f(.1,120,83,2,6);f(.1,125,83,2,6);f(.1,130,83,2,6);f(.22,117,78,19,2);f(.24);poly(x,116,78,126.5,60,137,78);f(.5);poly(x,119,77,126.5,61,125,77);f(.22,126,54,1,7);f(.22,124,56,5,1);
  f(.1,123,111,5,12);f(.1);dome(x,125.5,111,2.5,3);f(.1,124,100,3,5);for(const a of[108,113,140,147])f(.1,a,112,2,5);
  for(let i=105;i<156;i+=3)f(i<136?.66:.36,i,109,2,1);for(let i=118;i<133;i+=3)f(.66,i,107,2,1);f(.5,102,122,56,2)
 },plants(x,f){x.strokeStyle='#000';x.lineWidth=1.2;for(const[a,h]of SPOTS){const y=172-h;f(0,a,y,1.4,h+4);for(let i=0;i<5;i++){x.beginPath();x.moveTo(a+.5,y+3);x.lineTo(a+(i-2)*2.4,y-4-(i%2)*2);x.stroke()}for(const d of[-5,0,5]){x.beginPath();x.moveTo(a+.5,y+1);x.quadraticCurveTo(a+d,y-1,a+d,y+4);x.stroke();poly(x,a+d-.8,y+3,a+d+1.8,y+3,a+d+3,y+9,a+d-2,y+9)}}}, // ters laleler
 ship:ferry}};

/* ---------- ÜRETİLEN MANZARALAR ----------
   Kendi çizimi olmayan her yer için adından türetilen, hep aynı kalan bir manzara.
   Bölge, rakım ve denize uzaklık neyin çizileceğini belirler. */
const house=(x,f,a,y,w,h,t=.92)=>{a|=0;y|=0;w|=0;h|=0;const k=w*.62|0;f(t,a,y-h,k,h);f(t*.6,a+k,y-h,w-k,h);f(.22);poly(x,a-2,y-h,a+3,y-h-Math.max(3,w*.35|0),a+w-3,y-h-Math.max(3,w*.35|0),a+w+2,y-h);for(let i=2;i<w-3;i+=5)f(.1,a+i,y-h+3,2,3)};
const spruce=(x,f,a,y,h,v=.2)=>{f(v);for(let k=0;k<3;k++)poly(x,a-h*.28+k,y-k*h*.27,a,y-k*h*.27-h*.48,a+h*.28-k,y-k*h*.27);x.fillRect(a-.5,y-2,1.5,4)};
const round=(x,f,a,y,h,v=.22)=>{f(v,a-.5,y-h*.5,2,h*.5+1);for(const[q,w,k]of[[0,.72,.3],[-.22,.55,.22],[.24,.56,.23]]){x.beginPath();x.arc(a+q*h,y-h*w,h*k,0,7);x.fill()}f(v+.24);for(let i=0;i<h/3;i++)x.fillRect(a-h*.25+(i*7%5)*h*.08,y-h*.95+(i*5%7)*h*.07,2,1)};
const poplar=(x,f,a,y,h,v=.22)=>{f(v);x.beginPath();x.ellipse(a,y-h*.52,Math.max(2,h*.13),h*.48,0,0,7);x.fill();x.fillRect(a-.5,y-3,1.5,4)};
const smallMosque=(x,f,a,y,s)=>{f(.94,a,y-12*s,18*s,12*s);f(.58,a+18*s,y-12*s,7*s,12*s);f(.22);dome(x,a+12.5*s,y-12*s,10*s,9*s);f(.1,a+4*s,y-8*s,2,4);f(.1,a+11*s,y-8*s,2,4);const m=Math.round(a+28*s),h=Math.round(38*s);f(.95,m,y-h,3,h);f(.55,m+2,y-h,1,h);f(.25,m-1,y-h*.72,5,1);f(.2);poly(x,m-1,y-h,m+1.5,y-h-8*s,m+4,y-h)};
const ships={
 taka:{...SCENES.trabzon.ship},gulet:{...SCENES.antalya.ship},vapur:ferry,
 kayik:{w:22,h:9,y:HZ+3,speed:3,front:1,draw(x,f){f(.14);poly(x,0,4,22,4,18,9,4,9);f(.9,2,5,18,1);f(.14,9,0,3,5);f(.9,9,0,3,1);f(.3,4,3,14,1)}},
 traktor:{w:26,h:13,y:HZ-10,speed:5,smoke:0,draw(x,f){f(.9,2,5,12,5);f(.5,2,8,12,2);f(.14,12,0,8,1);f(.5,13,1,6,8);f(.14,12,1,1,8);f(.14,19,1,1,8);f(.14,4,0,1,5);f(.14);x.beginPath();x.arc(18,8.5,4,0,7);x.fill();x.beginPath();x.arc(5,10,2.6,0,7);x.fill();f(.7,17,8,2,2)}},
 tren:{...SCENES.ankara.ship},yok:{w:1,h:1,y:0,speed:0,draw(){}}};
function makeScene(key,reg,elev,sea){
  let q=2166136261;for(const c of key)q=Math.imul(q^c.codePointAt(0),16777619)>>>0;
  const R=()=>{q=(q+0x6D2B79F5)>>>0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rg=(a,b)=>a+R()*(b-a),pick=(...a)=>a[R()*a.length|0];
  for(let i=0;i<4;i++)R();
  const green=reg=='trabzon',warm=reg=='izmir'||reg=='antalya',high=elev>1100&&reg!='ankara'&&reg!='gaziantep';
  const kind=sea<=8?'sahil':green||high?pick('yayla','yayla','gol','koy'):reg=='ankara'||reg=='gaziantep'?pick('bozkir','bozkir','koy','gol'):pick('koy','bozkir','gol','koy');
  const wet=kind=='sahil'||kind=='gol',A=sea<=8?rg(12,green?42:28):clamp(12+elev/42,14,50),snowy=elev>850,off=rg(0,50),flip=R()<.5;
  const peaks=Array.from({length:2+R()*4|0},(_,i,a)=>[rg(-10,W+10),A*rg(.55,1),rg(20,48),rg(1.1,1.9)]);
  const mt=i=>{let m=0;for(const[c,h,w,e]of peaks)m=Math.max(m,h*Math.exp(-Math.pow(Math.abs(i-c)/w,e)));return m+7+4*noise(i/4,off)};
  const tree=green||high?spruce:warm?pick(round,poplar):pick(poplar,round,poplar),plants=SCENES[R()<.65?reg:pick('ankara','izmir','trabzon')].plants;
  const focus=kind=='sahil'?pick('fener','iskele','koy','fener'):kind=='gol'?pick('kulube','kopru','iskele'):kind=='bozkir'?pick('degirmen','agac','ev'):kind=='yayla'?pick('ahsap','ahsap','suru'):pick('tepe','cami','tepe');
  const F=rg(86,128)|0,cap=wet?0:pick(0,0,F),ship=kind=='sahil'?(green?pick('taka','taka','kayik'):pick('gulet','kayik','vapur','taka')):kind=='gol'?pick('kayik','kayik','yok'):kind=='bozkir'?pick('traktor','tren','yok'):kind=='koy'?pick('traktor','yok'):'yok';
  const seeds=Array.from({length:60},R),n=i=>seeds[i%60];
  return{dry:!wet,dirt:1+R()*50,path:cap,ship:{...ships[ship],speed:ships[ship].speed*rg(.7,1.3)},plants,kind:kind+'/'+focus+'/'+ship,
  far(x,f){
    hills(x,f,.52,mt);for(let i=0;i<W;i++){const h=mt(i),up=mt(i+3)>h;if(up)f(.66,i,HZ-h,1,h);if(snowy){const c=clamp((h-A*.55)*.7+6*noise(i/2,off+9)-2,0,30);if(c>1)f(up?1:.8,i,HZ-h,1,c)}}
    const a=rg(3,9),b=rg(16,40),v=rg(.38,.46);hills(x,f,v,i=>8+a*Math.sin(i/b+off)+3*noise(i/3,off+4)+(green?6:0));
    if(green||high)for(let i=0;i<34;i++)spruce(x,f,n(i)*W,HZ-2-n(i+7)*11,8+n(i+3)*8,.36);
    else for(let i=0;i<14;i++)tree(x,f,n(i)*W,HZ-1-n(i+7)*6,8+n(i+3)*6,.34);
    const c=flip?rg(10,50):rg(165,200);for(let i=0;i<4+n(1)*5;i++){const X=c+(i-3)*8+n(i)*5|0,Y=HZ-3-n(i+20)*9|0;f(.62,X,Y-4,6,5);f(.34,X-1,Y-6,8,2)}
  },
  hero(x,f){
    const G=HZ+1;
    if(kind=='sahil'||kind=='gol'){ // burun ya da kıyı şeridi
      const w=focus=='koy'?rg(110,140):rg(70,105),hh=focus=='koy'?rg(20,30):rg(7,13),e=flip?i=>i:i=>W-i;
      f(green?.36:.44);x.beginPath();x.moveTo(e(-2),HZ+7);for(let i=-2;i<=w;i++)x.lineTo(e(i),HZ+6-hh*Math.pow(clamp(1-i/w),.45)-3-noise(i/5,off)*3);x.lineTo(e(w+6),HZ+7);x.fill();
      x.globalCompositeOperation='source-atop';for(let i=0;i<w;i+=2)f(n(i)>.5?.6:.24,e(i),HZ-hh+3+n(i+5)*hh,n(i+2)>.6?3:1,1+n(i+9)*3);x.globalCompositeOperation='source-over';
      const top=i=>HZ+6-hh*Math.pow(clamp(1-i/w),.45)-2;
      if(focus=='koy'){for(let k=0;k<11;k++){const i=6+k*(w-26)/11+n(k)*4,W2=9+n(k+4)*6|0;house(x,f,flip?i:W-i-W2,top(i)+2+(k%2)*8,W2,8+n(k+8)*4)}smallMosque(x,f,flip?w*.28:W-w*.28-30,top(w*.28)+3,.6)}
      else for(let k=0;k<4;k++){const i=4+k*13+n(k)*5,W2=9+n(k+4)*5|0;house(x,f,flip?i:W-i-W2,top(i)+3,W2,8+n(k+8)*4)}
      for(let k=0;k<5;k++){const i=n(k+30)*w*.7;(warm&&kind=='sahil'&&k%2?palm:tree)(x,f,e(i),top(i)+2,13+n(k+12)*10)}
      if(focus=='fener'){const X=F;f(.2);poly(x,X-30,HZ+7,X-22,HZ+1,X+24,HZ+1,X+32,HZ+7);for(let i=-24;i<26;i+=5)f(.42,X+i,HZ+2+n(i+30)*2,3,2);
        for(let y=74;y<HZ+1;y++){const h=5+(y-74)*.07,b=((y-74)/9|0)%2;f(b?.42:.96,X-h,y,h*1.2,1);f(b?.24:.6,X+h*.2,y,h*.8,1)}f(.2,X-8,72,16,2);f(.94,X-4,64,8,8);f(.1,X-2,66,4,5);f(.2);dome(x,X,64,6,5);f(.2,X,55,1,5);house(x,f,X+10,HZ+1,13,9)}
      if(focus=='iskele'){const X=F-34;f(.3,X,HZ+1,70,2);f(.62,X,HZ,70,1);for(let i=2;i<70;i+=8)f(.2,X+i,HZ+3,2,5);house(x,f,X+44,HZ,18,12);f(.2,X+8,HZ-8,1,8);f(.95,X+6,HZ-10,5,3);for(const k of[14,28]){f(.14);poly(x,X+k,HZ+5,X+k+13,HZ+5,X+k+10,HZ+8,X+k+3,HZ+8);f(.2,X+k+6,HZ-9,1,14)}}
      if(focus=='kulube'){const X=F-14;f(.3,X-12,HZ,54,2);for(let i=0;i<54;i+=9)f(.2,X-12+i,HZ+2,2,5);house(x,f,X,HZ,30,17);f(.3,X+20,HZ-32,4,9);tree(x,f,X-16,HZ,30);tree(x,f,X+42,HZ,24)}
      if(focus=='kopru'){const X=F-42;f(.8);x.beginPath();x.moveTo(X,HZ+4);x.quadraticCurveTo(X+42,HZ-36,X+84,HZ+4);x.fill();x.globalCompositeOperation='source-atop';for(let i=0;i<70;i++)f(n(i)>.5?.95:.58,X+n(i+3)*84,HZ-20+n(i+11)*24,4,1);x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(X+42,HZ+5,20,17,0,Math.PI,0);x.fill();for(const a of[X+13,X+71]){x.beginPath();x.ellipse(a,HZ+5,6,7,0,Math.PI,0);x.fill()}x.globalCompositeOperation='source-over'}
      return}
    if(kind=='bozkir'){
      for(let k=0;k<5;k++)tree(x,f,(flip?168:14)+k*12+n(k)*6,G,14+n(k+3)*12);
      house(x,f,flip?20:178,G,16,10);house(x,f,flip?42:204,G,12,8);
      if(focus=='degirmen'){const X=F;f(.96);poly(x,X-11,G,X-7,G-36,X+2,G-36,X+3,G);f(.58);poly(x,X+3,G,X+2,G-36,X+7,G-36,X+11,G);f(.22);poly(x,X-9,G-35,X,G-47,X+9,G-35);f(.1,X-3,G-11,5,11);f(.1,X-3,G-27,3,4);x.strokeStyle='rgb(40,0,0)';x.lineWidth=1.4;const t=rg(.2,1.2);for(let i=0;i<4;i++){const a=t+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);x.beginPath();x.moveTo(X,G-37);x.lineTo(X+c*25,G-37+s*25);x.stroke();f(.8);poly(x,X+c*8,G-37+s*8,X+c*24,G-37+s*24,X+c*24-s*6,G-37+s*24+c*6,X+c*8-s*6,G-37+s*8+c*6)}}
      else if(focus=='agac'){f(.42);x.beginPath();x.ellipse(F,G+2,46,9,0,Math.PI,0);x.fill();round(x,f,F,G-4,50,.2);f(.9,F+16,G-7,7,2);f(.3,F+17,G-5,1,3);f(.3,F+21,G-5,1,3)}
      else{house(x,f,F-18,G,36,17);house(x,f,F+22,G,17,11,.7);f(.3,F-10,G-33,4,9);poplar(x,f,F-27,G,38);poplar(x,f,F-35,G,32);for(let i=0;i<9;i++){f(.75,F+44+i*5,G-5,1,5)}f(.75,F+44,G-4,42,1)}
      return}
    if(kind=='yayla'){
      f(.42);x.beginPath();x.moveTo(20,G+1);x.quadraticCurveTo(F,G-24,220,G+1);x.fill();
      for(let k=0;k<13;k++){const X=n(k+15)*W;if(Math.abs(X-F)>30)spruce(x,f,X,G,20+n(k+2)*24,.18+n(k)*.05)}
      const cabin=(X,Y,w)=>{const h=w*.42|0;f(.72,X,Y-h,w*.62,h);f(.42,X+w*.62,Y-h,w*.38,h);for(let i=2;i<h;i+=3)f(.42,X,Y-i,w*.62,1);f(.8,X,Y-2,w,3);f(.2);poly(x,X-4,Y-h+1,X+w*.28,Y-h-w*.36,X+w*.72,Y-h-w*.36,X+w+4,Y-h+1);f(.1,X+w*.14,Y-h+4,3,4);f(.1,X+w*.42,Y-h+4,3,4);f(.1,X+w*.75,Y-h+4,3,4);f(.3,X+w*.62,Y-h-w*.46,3,8)};
      if(focus=='ahsap'){cabin(F-19,G-9,38);cabin(F+34,G-3,20);cabin(F-54,G-2,18)}
      else{cabin(F+22,G-7,26);for(let i=0;i<11;i++){const X=F-46+n(i+5)*62,Y=G-3-n(i+25)*8;f(.98,X,Y-3,5,3);f(.2,X+5,Y-4,2,2);f(.2,X+1,Y,1,2);f(.2,X+4,Y,1,2)}}
      return}
    // köy
    f(.46);const H=focus=='tepe'?rg(26,36):8;x.beginPath();x.moveTo(F-88,G+1);x.bezierCurveTo(F-44,G-2,F-34,G-H,F,G-H);x.bezierCurveTo(F+34,G-H,F+44,G-2,F+88,G+1);x.fill();
    const gy=X=>{const t=Math.abs(X-F)/80;return G-H*Math.pow(clamp(1-t*t),1.6)};
    for(let k=0;k<6;k++)tree(x,f,F-86+n(k+6)*172,gy(F-86+n(k+6)*172)+2,15+n(k)*14);
    if(focus=='tepe'){for(let row=0;row<3;row++)for(let k=0;k<4+row*2;k++){const w=9+n(k+row*7)*5|0,X=F+(k-(3+row*2)/2)*14-4+n(k+row*3)*4;house(x,f,X,gy(X)+row*10-3,w,8+n(k+9)*4,.8+n(k+row)*.15)}smallMosque(x,f,F-14,G-H+2,.72)}
    else{for(let k=0;k<7;k++){const X=F-74+k*24;if(Math.abs(X-F+4)>22)house(x,f,X,gy(X)+3,13+n(k)*5|0,9+n(k+4)*5)}smallMosque(x,f,F-20,G-5,1.12);poplar(x,f,F-28,G-3,32)}
  }}}
let far,tower,land,ship,sprite,lamps,dry,falls,path=120,dirt;let built={};
function build(k,own){const s=own||SCENES[k];if(Object.keys(built).length>12)built={};built[k]??=(()=>{const far=layer(W,HZ,s.far.bind(s)),o={far,tower:layer(W,HZ+8,s.hero.bind(s)),land:landLayer(s.plants,s.whiteCat),ship:s.ship,sprite:layer(s.ship.w,s.ship.h,s.ship.draw),dry:s.dry,falls:s.falls,path:s.path??120,dirt:s.dirt};
  o.lamps=Array.from({length:46},()=>[rnd()*W|0,HZ-2-(rnd()*11|0)]).filter(([a,b])=>far[b*W+a]>=0);return o})();({far,tower,land,ship,sprite,lamps,dry,falls,path,dirt}=built[k])}
const CW=480,cumulus=layer(CW,HZ,(x,f)=>{for(const[cx,cy,s]of[[30,88,1],[118,100,.7],[215,92,1.15],[300,76,.8],[375,98,1.1],[445,84,.7]])for(let p=0;p<2;p++)for(let i=0;i<9;i++){const a=(i/8-.5)*52*s,r=(10-Math.abs(i-4)*1.7+(i*7%4))*s;f(p?1:.74);x.save();x.beginPath();x.rect(0,0,CW,cy+3*s);x.clip();x.beginPath();x.arc(cx+a-p*1.5,cy-r*.35-p*2.5*s,r*(p?.86:1),0,7);x.fill();x.restore()}});
const stars=Array.from({length:75},()=>[rnd()*W|0,rnd()*95|0,rnd()*6]);
const drops=Array.from({length:95},()=>[rnd()*280,rnd()*190,.7+rnd()*.6]),rings=Array.from({length:20},()=>[rnd()*W,140+rnd()*32,rnd()]);

/* ---------- 4. PİKSEL RAKAMLAR ---------- */
const DW=30,DH=54,GL={0:'0,4 4,0 14,0 18,4 18,36 14,40 4,40 0,36 0,4',1:'3,7 9,0 9,40|1,40 17,40',2:'0,7 0,4 4,0 14,0 18,4 18,14 0,33 0,40 18,40',3:'0,4 4,0 14,0 18,4 18,15 14,19 6,19|14,19 18,23 18,36 14,40 4,40 0,36',4:'11,0 0,28 18,28|13,18 13,40',5:'17,0 1,0 1,17 14,17 18,21 18,36 14,40 4,40 0,36',6:'16,0 8,0 0,10 0,36 4,40 14,40 18,36 18,22 14,18 0,18',7:'0,0 18,0 18,7 7,40',8:'4,0 14,0 18,4 18,15 14,19 4,19 0,15 0,4 4,0|4,19 0,23 0,36 4,40 14,40 18,36 18,23 14,19',9:'18,20 4,20 0,16 0,4 4,0 14,0 18,4 18,30 10,40 3,40','-':'3,20 15,20'};
for(const k in GL){const s=GL[k];GL[k]=layer(DW,DH,x=>{x.strokeStyle='#f00';x.lineWidth=6;x.lineCap=x.lineJoin='round';for(const l of s.split('|')){x.beginPath();for(const p of l.split(' '))x.lineTo(...p.split(',').map(v=>+v+5));x.stroke()}})}
const slots=[0,1,2].map(()=>({cur:' ',old:' ',p:1}));

/* ---------- 5. DURUM ---------- */
const EMPTY=[{temp:Array(24).fill(0),cond:Array(24).fill('partly'),rise:7,set:18.5}];
const placeOf=id=>{const[il,ilce]=id.split('/'),c=CITIES[il];if(!c)return null;if(!ilce)return{il,name:il,lat:c[0],lon:c[1],elev:MERKEZ[il][0],sea:MERKEZ[il][1],own:FEATURED.includes(il),reg:c[2]};
  const d=ILCE[il].find(d=>d[0]==ilce);return d&&{il,name:ilce,lat:d[1],lon:d[2],elev:d[3],sea:d[4],own:FEATURED.includes(il)&&dist(d[1],d[2],c[0],c[1])<40,reg:c[2]}};
const dist=(a,b,c,d)=>111.2*Math.hypot(a-c,(b-d)*Math.cos(a*Math.PI/180));
let city='İstanbul',cityT=1,oldImg=null,ready=false,days=EMPTY,day=0,hour=12,playing=0,pal=PAL.noon,bgFrom=PAL.noon,bgT=1,bgAt=[0,0];
const S={h:12,cloud:.12,rain:0,snow:0,fog:0,night:0,c:PAL.noon.c.map(a=>[...a])};
const isNight=(d,h)=>h<d.rise-.7||h>d.set+.7;
const palette=(d,h,c)=>isNight(d,h)?PAL.night:c=='snow'?PAL.snow:/rain|storm|drizzle/.test(c)?PAL.rain:/cloudy|fog/.test(c)?PAL.grey:h<d.rise+1.3?PAL.dawn:h>d.set-1.6?PAL.dusk:h<d.rise+4?PAL.morning:PAL.noon;
// şu anki saatteyken dakikayı da gösterir ve zamanla birlikte ilerler; başka bir saat seçiliyken tahminin saatini yazar
let live=false;
function label(){const n=nowParts();live=ready&&!playing&&day==0&&hour==n.hour;const s=String(hour).padStart(2,'0')+':'+(live?n.min:'00');if($('hour').textContent!=(ready?s:''))$('hour').textContent=ready?s:'';return s}
function tick(){if(!live||document.hidden)return;const n=nowParts();
  if(n.date!=days[0].date||n.hour!=hour){const rec=store.get('veri:'+city);if(n.date!=days[0].date&&rec)show(rec);else select(n.hour);if(Date.now()-stamp>9e5)load(city)}else label()}
function select(h,snap){
  hour=h;const d=days[day],c=d.cond[h],n=isNight(d,h),np=palette(d,h,c),t=Math.round(d.temp[h]);
  if(np!=pal){bgFrom=pal;pal=np;bgT=snap||still?1:0}
  const s=(t<0?'-':'')+Math.abs(t),str=ready?s.padStart(3,' '):'   ';
  slots.forEach((o,i)=>{if(o.cur!=str[i]){o.old=o.cur;o.cur=str[i];o.p=snap||still?1:0}});
  const name=COND[c][n?1:0],hh=label();
  $('cond').textContent=ready?name:'';$('range').value=h;
  $('range').setAttribute('aria-valuetext',`${hh}, ${t} derece, ${name}`);
  const r=document.documentElement.style;r.setProperty('--cream',np[4]);r.setProperty('--light',np[3]);r.setProperty('--ink',n?np[4]:np[0]);r.setProperty('--bg',np[5]);$('theme').content=np[5];details();
  if(snap||still)ease(1);if(still){frame(0);paintBg()}
}
function ease(k){const d=days[day],c=COND[d.cond[hour]];S.h=mix(S.h,hour,Math.min(1,k*1.7));
  S.cloud=mix(S.cloud,c[2],k);S.rain=mix(S.rain,c[3],k);S.snow=mix(S.snow,c[4],k);S.fog=mix(S.fog,c[5],k);S.night=mix(S.night,isNight(d,hour)?1:0,k);
  S.c.forEach((a,i)=>a.forEach((_,j)=>a[j]=mix(a[j],pal.c[i][j],k)))}

/* ---------- 6. ÇİZİM: gri tonlu sahne -> dithering -> 5 renk ---------- */
const cx=$('scene').getContext('2d'),img=cx.createImageData(W,W),L=new Float32Array(W*W);
const put=(x,y,v)=>{x|=0;y|=0;if(x>=0&&x<W&&y>=0&&y<176)L[y*W+x]=v};
function frame(t){
  const d=days[day],{cloud,rain,snow,fog,night}=S,dayLen=d.set-d.rise;
  const moon=S.h<d.rise-.35||S.h>d.set+.35,q=moon?((S.h-d.set+24)%24)/(24-dayLen):(S.h-d.rise)/dayLen;
  const sx=mix(24,moon?200:212,q),sy=HZ-2-Math.sin(clamp(q,0,1)*Math.PI)*(moon?88:84),sr=moon?10:13,vis=clamp(1.5-cloud*1.45)*(1-fog*.8);
  const over=clamp((cloud-.5)*2.2),top=mix(.3,.06,night),bot=mix(.72,.36,night),drift=still?0:t*1.6;
  for(let y=0;y<HZ;y++){const v=y/HZ,base=mix(top,bot,v*v*.55+v*.45);
    for(let x=0;x<W;x++){const i=y*W+x;let l=base;
      const dx=x-sx,dy=y-sy,r=Math.sqrt(dx*dx+dy*dy);
      l+=vis*(moon?.26:.42)*Math.exp(-r/(moon?20:27));
      if(r<sr&&vis>.25)l=moon&&noise(x/4-sx/4+40,y/4-sy/4+40)>.62?.72:1.1;
      if(over<1){const c=cumulus[y*CW+((x+drift|0)%CW)];if(c>=0&&bay(x,y)<cloud*3-.2)l=mix(l,c*mix(1,.5,night),1-over)}
      if(over>0){const n=fbm(x/34+drift/40,y/13+3);l=mix(l,mix(.12,.62,clamp(v*.75+(n-.5)*1.1))*mix(1.1,.6,night)+snow*.25,over)}
      const f=far[i];if(f>=0){const lit=mix(f,f*.35,night);l=mix(lit,mix(.62,.3,night),clamp(fog*.9+rain*.35+.08));if(snow>.4&&(y<1||far[i-W]<0))l=.95}
      if(fog>.02)l=mix(l,mix(.72,.38,night)+(fbm(x/40+drift/25,y/9)-.5)*.5,fog*clamp(v*1.7-.2)*.93);
      L[i]=l}}
  if(night>.5&&cloud<.8)for(const[a,b,p]of stars)if(far[b*W+a]<0&&Math.hypot(a-sx,b-sy)>sr+3&&(still||Math.sin(t*1.3+p)>-.6))put(a,b,p>5?1:.7);
  if(night>.5&&fog<.6)for(const[a,b]of lamps)if(far[b*W+a]>=0)put(a,b,.95);
  // vapur
  const fw=ship.w,fx=Math.round(still?70:(t*ship.speed+70)%(W+fw*2)-fw);const sail=()=>{for(let y=0;y<ship.h;y++)for(let x=0;x<fw;x++){const v=sprite[y*fw+x];if(v>=0)put(fx+x,ship.y+y,v>.5?mix(v,.62,night):v<.13&&dry&&night>.5?.9:v)}};if(!ship.front)sail();
  if(!still&&ship.smoke)for(let i=0;i<9;i++){const a=(t*.5+i/9)%1;if(bay(i*3,i*5)>a)for(let k=0;k<3+a*4;k++)put(fx+17-a*26+(k%3),HZ-17-a*9+(k/3|0),.7)}
  // bozkır + taş yol (denizsiz şehir)
  if(dry)for(let y=HZ;y<182;y++){const e=y-HZ,row=Math.log(e+5)*7|0,hw=16+e*1.15;for(let x=0;x<W;x++){const u=(x-path)/hw*(dirt?1.9:1),on=path&&Math.abs(u)<(dirt?.8+noise(y/3,x/60)*.4:1);
    let l=on&&dirt?.66+(noise(x/3,y/2)-.5)*.3:on?.7-((Math.log(e+5)*7%1)<.13||Math.abs(((u*4+(row&1)*.5)%1+1)%1)<.05?.3:0)-(Math.abs(u)>.93?.35:0):dirt?.5+(Math.sin((x-120)/(e*.55+7)*6)>.1?.13:-.1)+(noise((x-120)/(e+12)*2.2,dirt)-.5)*.42-e*.003+(noise(x/2,y)-.5)*.14:.36+(noise(x/18,y/2.2)-.5)*.5;
    l+=vis*.22*Math.exp(-(((x-sx)/45)**2))-rain*.12;if(snow>.05)l=mix(l,on?.8:.95-noise(x/14,y/3)*.25,snow);L[y*W+x]=clamp(l*mix(1,.42,night))}}
  // deniz: gökyüzünün dalgalı yansıması + ışık yolu
  else for(let y=HZ;y<182;y++){const e=y-HZ,w=Math.sin(e*1.7+t*2)*(1+e*.05)+Math.sin(e*.6-t*1.3)*1.2,my=Math.max(0,HZ-1-Math.round(e*1.35));
    for(let x=0;x<W;x++){const X=clamp(Math.round(x+w),0,W-1),tw=my<HZ?tower[my*W+X]:-1;let l=tw>=0?tw*.75:L[my*W+X];
      const n=noise(x/15+t*.25,y/1.7+t*.35);l=l*.62+(n-.5)*.42+mix(.08,.0,night);
      if(vis>.3){const g=noise(x/5+t*.6,y*.9-t*1.1),wd=4+e*.42;if(Math.abs(x-sx)<wd*(.5+g)&&g>.42)l=1}
      L[y*W+x]=l}}
  // simge yapı
  for(let y=44;y<HZ+8;y++)for(let x=0;x<W;x++){const v=tower[y*W+x];if(v>=0){let l=mix(v,v*.7,Math.max(night,rain*.45));l=mix(l,.66,fog*.55);if(v>.08&&v<.12&&night>.5&&y<128)l=1;if(falls&&v>.965&&v<.985)l=(noise(x*.9,y/4-t*6)>.42?1:.7)*mix(1,.75,night);if(snow>.4&&tower[(y-1)*W+x]<0)l=1;L[y*W+x]=l}}
  if(ship.front)sail();
  // martılar
  if(night<.4&&rain<.2&&snow<.3)for(let i=0;i<5;i++){const a=(i*47+t*(4+i%3))%(W+20)-10,b=62+i*9%26+Math.sin(t+i)*3,u=still||Math.sin(t*5+i*2)>0?1:0;put(a,b,.1);put(a-1,b-u,.1);put(a+1,b-u,.1);put(a-2,b-u*2+1-u,.1);put(a+2,b-u*2+1-u,.1)}
  if(rain>.05){const n=drops.length*rain;for(let i=0;i<n;i++){const[a,b,s]=drops[i],y=(b+t*150*s)%182,x=a-y*.28;for(let k=0;k<6*s;k++)if(x>96||y>50)put(x-k*.35,y+k,.92)}
    for(let i=0;i<rings.length*rain;i++){const[a,b,p]=rings[i],k=(p+t*.8)%1,r=1+k*8*(b-120)/45;if(k<.8)for(let j=0;j<26;j++)put(a+Math.cos(j/26*6.283)*r,b+Math.sin(j/26*6.283)*r*.32,.85)}}
  if(snow>.05)for(let i=0;i<drops.length*1.6*snow;i++){const[a,b,s]=drops[i%drops.length],o=i>=drops.length?67:0,y=(b+o+t*17*s)%180,x=(a+o*2+Math.sin(t*s+i)*5)%W;if(x<96&&y<50)continue;put(x,y,1);if(s>1)put(x+1,y,1)}
  // boyama
  const D=img.data,P=S.c,ink=(i,p)=>{D[i*4]=P[p][0];D[i*4+1]=P[p][1];D[i*4+2]=P[p][2];D[i*4+3]=255};
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=y*W+x;ink(i,land[i]>.9?4:land[i]>.4?2:y>181||land[i]>=0?0:clamp(Math.floor(clamp(L[i])*4+bay(x,y)*.98),0,4))}
  // rakamlar
  const digit=(gx,ox,oy,a)=>{const s=GL[gx];if(!s)return;for(let pass=0;pass<2;pass++)for(let y=0;y<DH;y++)for(let x=0;x<DW;x++)if(s[y*DW+x]>=0){const Y=Math.round(oy+y)+(pass?0:2),X=ox+x+(pass?0:2);if(X<W&&Y>=0&&Y<78&&bay(X,Y)<Math.min(a,(Y-6)/6,(74-Y)/6))ink(Y*W+X,pass?4:0)}};
  slots.forEach((o,i)=>{const k=1-Math.pow(1-o.p,3),X=113+i*30-(i==2?0:o.cur=='1'||o.cur=='-'?-3:0);if(o.p<1)digit(o.old,X,12-k*56,1.05-k*.4);digit(o.cur,X,12+(1-k)*56,1.05)});
  if(ready)for(let pass=0;pass<2;pass++)for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y);if(r<8.6&&r>3.8)ink((22+y+(pass?0:2))*W+212+x+(pass?0:2),pass?4:0)}
  // saat çubukları
  $('hour').style.left=clamp(7+86*(S.h+.5)/24,9,91)+'%';
  const lo=Math.min(...d.temp),hi=Math.max(...d.temp),pitch=W*.86/24,x0=W*.07,mx=x0+pitch*(S.h+.5);
  if(ready)for(let h=0;h<24;h++){const c=x0+pitch*(h+.5),near=clamp((Math.abs(c-mx)-7)/7),H=Math.round((6+19*(d.temp[h]-lo)/(hi-lo||1))*near),wet=/rain|snow|drizzle|storm/.test(d.cond[h]);
    for(let y=0;y<H;y++)for(let x=0;x<5;x++){const X=Math.round(c-2.5)+x,Y=222-y;if(wet&&(X+Y&1))continue;ink(Y*W+X,c<mx?3:2)}}
  const ic=d.cond[hour],n=isNight(d,hour),mX=Math.round(mx);
  if(ready)for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){let on;
    if(ic=='snow')on=(Math.abs(x)<1||Math.abs(y)<1||Math.abs(Math.abs(x)-Math.abs(y))<1)&&Math.hypot(x,y)<9||Math.hypot(x,y)<3;
    else if(/rain|drizzle|storm/.test(ic))on=y>1?Math.hypot(x,y-1)<8:Math.abs(x)<=(y+10)*.68;
    else if(ic=='fog')on=[-5,-4,0,1,5,6].includes(y)&&Math.abs(x+(y%2?1:0))<9;
    else if(ic=='cloudy')on=y<6&&(Math.hypot(x+4,y-1)<5.2||Math.hypot(x-1,y+2)<6||Math.hypot(x-6,y-2)<4.2);
    else on=Math.hypot(x,y)<8.4&&!(n&&Math.hypot(x-4,y+3)<7.4);
    if(on)ink((213+y)*W+mX+x,4)}
  if(cityT<1&&oldImg)for(let i=0;i<W*W;i++){const x=i%W,y=i/W|0;if(bay(x>>1,y>>1)>cityT*1.9-x/W*.9)for(let j=0;j<3;j++)D[i*4+j]=oldImg[i*4+j]}
  cx.putImageData(img,0,0);
}
let px=4;const bg=$('bg'),bx=bg.getContext('2d');
function paintBg(){const w=bg.width,h=bg.height,im=bx.createImageData(w,h),a=bgFrom.c[5],b=pal.c[5],R=Math.hypot(w,h),k=bgT*1.5,sz=$('card').offsetWidth/2/px;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ex=Math.max(0,Math.abs(x-bgAt[0])-sz+4),ey=Math.max(0,Math.abs(y-bgAt[1]-1.5)-sz+4),sh=Math.hypot(ex,ey),c=bay(x,y)<k-Math.hypot(x-bgAt[0],y-bgAt[1])/R*.9||bgT>=1?b:a,m=bay(x,y)>sh/9?.86:1,i=(y*w+x)*4;for(let j=0;j<3;j++)im.data[i+j]=c[j]*m;im.data[i+3]=255}
  bx.putImageData(im,0,0)}
function size(){const dpr=devicePixelRatio||1,a=Math.min(innerWidth-20,Math.max(280,innerHeight-330),600),q=a*dpr/W,k=q<2?q:Math.floor(q);$('card').style.width=k*W/dpr+'px';
  bg.width=Math.ceil(innerWidth/px);bg.height=Math.ceil(innerHeight/px);bg.style.width=bg.width*px+'px';bg.style.height=bg.height*px+'px';
  const r=$('card').getBoundingClientRect();bgAt=[(r.left+r.width/2)/px,(r.top+r.height/2)/px];paintBg()}

/* ---------- 7. VERİ (Open-Meteo, anahtarsız) ---------- */
const store={get(k){try{return JSON.parse(localStorage.getItem('piksel-hava:'+k))}catch{return null}},set(k,v){try{localStorage.setItem('piksel-hava:'+k,JSON.stringify(v))}catch{}}};
const wmo=(c,cl)=>c>=95?'storm':c>=85&&c<=86||c>=71&&c<=77?'snow':[61,63,65,66,67,80,81,82].includes(c)?(c==61||c==80?'drizzle':'rain'):c>=51?'drizzle':c>=45?'fog':c==3||cl>85?'cloudy':c==2?'partly':'clear';
const clock=s=>+s.slice(11,13)+s.slice(14,16)/60;
const nowParts=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:TZ}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,hour:+p.hour,min:p.minute}};
function parse(j){const H=j.hourly,today=nowParts().date;return j.daily.time.map((d,i)=>{const cut=k=>H[k].slice(i*24,i*24+24),cl=cut('cloud_cover');return{date:d,name:d==today?'Bugün':new Date(d+'T12:00').toLocaleDateString('tr-TR',{weekday:'short'}),
  temp:cut('temperature_2m'),feel:cut('apparent_temperature'),hum:cut('relative_humidity_2m'),pop:cut('precipitation_probability'),wind:cut('wind_speed_10m'),cond:cut('weather_code').map((c,n)=>wmo(c,cl[n])),
  main:wmo(j.daily.weather_code[i],0),max:j.daily.temperature_2m_max[i],min:j.daily.temperature_2m_min[i],rise:clock(j.daily.sunrise[i]),set:clock(j.daily.sunset[i])}}).filter(d=>d.date>=today&&d.temp.length==24&&!d.temp.includes(null))}
let stamp=0,busy='';
function show(rec,snap,keep){days=parse(rec.j);if(!days.length){days=EMPTY;ready=false;return false}stamp=rec.t;ready=true;if(!keep){day=0;hour=nowParts().hour}day=Math.min(day,days.length-1);strip();select(hour,snap);status();return true}
async function load(name,keep){if(busy==name)return;busy=name;status();const c=placeOf(name);try{
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&forecast_days=7&timezone=${encodeURIComponent(TZ)}`);
  if(!r.ok)throw r.status;const rec={t:Date.now(),j:await r.json()};store.set('veri:'+name,rec);if(name==city){busy='';show(rec,false,keep)}
}catch{if(name==city){busy='';status(true)}}finally{if(busy==name)busy=''}}
const abroad=()=>new Date().toLocaleTimeString('tr-TR',{hour:'2-digit'})!=new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',timeZone:TZ});
function status(fail){const t=stamp&&new Date(stamp).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:TZ})+(abroad()?' (Türkiye saati)':''),old=Date.now()-stamp>36e5*3;
  $('status').textContent=!ready?(fail?'Hava verisi alınamadı. İnternetini kontrol et.':'Hava verisi alınıyor…'):fail?`Bağlantı yok, son veri ${old?new Date(stamp).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' ':''}${t}`:`Güncellendi ${t}`;
  $('retry').hidden=!fail}

/* ---------- 8. ARAYÜZ ---------- */
function remember(id){const l=[id,...(store.get('son')||[]).filter(n=>n!=id)];store.set('son',l.slice(0,8));for(const n of l.slice(8))try{localStorage.removeItem('piksel-hava:veri:'+n)}catch{}}
function setCity(name,first){const was=pal,P=placeOf(name);stop();oldImg=first?null:img.data.slice();city=name;P.own?build(P.reg):build(name,makeScene(name,P.reg,P.elev,P.sea));cityT=still||first?1:0;store.set('sehir',name);remember(name);
  const sub=P.name!=P.il;$('name').textContent=P.name;$('name').classList.toggle('long',P.name.length>12);$('il').textContent=sub?P.il:'';$('card').classList.toggle('sub',sub);$('card').setAttribute('aria-label',P.name+' saatlik hava durumu');document.title=P.name+' | Piksel Hava';
  const rec=store.get('veri:'+name);let ok=false;stamp=0;if(rec)try{ok=show(rec,true)}catch{}
  if(!ok){ready=false;days=EMPTY;day=0;strip();select(nowParts().hour,true);status()}
  if(was!=pal&&!still&&!first){bgFrom=was;bgT=0}
  if(!ok||Date.now()-stamp>9e5)load(name)}
const wet=c=>/rain|drizzle|storm/.test(c);
function catSays(){const d=days[day],from=day?0:hour,today=day==0,at=f=>{for(let h=from;h<24;h++)if(f(d.cond[h],h))return h;return-1},hh=h=>String(h).padStart(2,'0')+':00';
  const s=at(c=>c=='storm'),r=at(wet),k=at(c=>c=='snow'),f=Math.min(...d.feel.slice(from)),m=Math.max(...d.feel.slice(from)),w=Math.max(...d.wind.slice(from));
  if(s>=0)return`${hh(s)} gibi gök gürleyecek. Ben koltuğun altındayım.`;
  if(k>=0)return today&&k==hour?'Kar yağıyor! Patilerim dondu, botlarını giy.':`${hh(k)} gibi kar var. Atkını unutma.`;
  if(r>=0)return today&&r==hour?'Yağıyor. Şemsiyesiz çıkma, ıslanmayı sevmem.':`${hh(r)} gibi yağmur var. Şemsiyeni al.`;
  if(w>=45)return'Rüzgâr sert, şapkana sahip çık.';if(m>=33)return'Çok sıcak. Gölge bul, bol su iç.';if(f<=2)return'Hava buz gibi, kalın giyin.';if(f<=11)return'Serin, üstüne bir ceket al.';
  if(d.cond.slice(from).includes('fog'))return'Sis var, yolda yavaş git.';return'Hava güzel, balkona çıkıyorum.'}
function details(){$('info').hidden=!ready;if(!ready)return;const d=days[day],h=hour,n=v=>v==null?'–':Math.round(v);
  $('feel').textContent=n(d.feel[h])+'°';$('pop').textContent='%'+n(d.pop[h]);$('wind').textContent=n(d.wind[h])+' km/sa';$('hum').textContent='%'+n(d.hum[h]);$('cat').textContent=catSays();
  $('now').hidden=day==0&&hour==nowParts().hour}
function strip(){$('days').replaceChildren(...(ready?days:[]).map((d,i)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',i==day);
  for(const[t,x]of[['b',d.name],['span',COND[d.main][0]],['i',`${Math.round(d.max)}° / ${Math.round(d.min)}°`]]){const e=document.createElement(t);e.textContent=x;b.append(e)}
  b.onclick=()=>{stop();day=i;[...$('days').children].forEach((c,k)=>c.setAttribute('aria-pressed',k==i));select(i?12:nowParts().hour)};return b}))}
function stop(){clearInterval(playing);playing=0;$('play').textContent='Günü oynat';label()}
$('range').addEventListener('input',e=>{stop();if(ready)select(+e.target.value)});
$('play').onclick=()=>{if(playing)return stop();if(!ready)return;$('play').textContent='Durdur';select((hour+1)%24);playing=setInterval(()=>select((hour+1)%24),900)};
$('now').onclick=()=>{stop();day=0;strip();select(nowParts().hour)};
$('retry').onclick=()=>load(city,ready);
// şehir seçici
const fold=s=>s.toLocaleLowerCase('tr').replace(/[ıİ]/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ALL=[];for(const il of Object.keys(CITIES).sort((a,b)=>a.localeCompare(b,'tr'))){ALL.push([il,fold(il),'']);for(const d of ILCE[il])ALL.push([il+'/'+d[0],fold(d[0]),il])}
let openIl='';
function item(id,label,small){const b=document.createElement('button');b.append(label);if(small){const e=document.createElement('small');e.textContent=small;b.append(e)}b.setAttribute('aria-pressed',id==city);b.onclick=()=>{$('picker').close();setCity(id)};return b}
const bul=q=>ALL.filter(a=>a[1].includes(q)||a[2]&&fold(a[2]+' '+a[0].split('/')[1]).includes(q)).map(a=>[a,a[1]==q?0:a[1].startsWith(q)?1:a[1].includes(q)?2:3]).sort((a,b)=>a[1]-b[1]||!!a[0][2]-!!b[0][2]);
function list(){const q=fold($('q').value.trim()),names=il=>[item(il,il+' merkez'),...ILCE[il].map(d=>item(il+'/'+d[0],d[0]))];
  $('home').hidden=!!q||!!openIl;$('ilbar').hidden=!!q||!openIl;$('all').hidden=!q&&!openIl;$('none').hidden=true;
  if(q){const hit=bul(q).slice(0,60);
    $('all').replaceChildren(...hit.map(([a])=>item(a[0],a[0].split('/').pop(),a[2]||'il merkezi')));$('none').hidden=!!hit.length;return}
  if(openIl){$('ilname').textContent=openIl;$('all').replaceChildren(...names(openIl));return}
  const son=(store.get('son')||[]).filter(placeOf);$('sonbox').hidden=son.length<2;$('son').replaceChildren(...son.map(n=>item(n,n.split('/').pop(),n.split('/')[1]&&n.split('/')[0])));
  $('iller').replaceChildren(...Object.keys(CITIES).sort((a,b)=>a.localeCompare(b,'tr')).map(il=>{const b=document.createElement('button');b.textContent=il;b.setAttribute('aria-pressed',il==city.split('/')[0]);b.onclick=()=>{openIl=il;list();$('picker').firstElementChild.scrollTop=0;$('geri').focus()};return b}))}
$('geri').onclick=()=>{openIl='';list()};
$('open').onclick=()=>{$('q').value='';openIl='';$('geo').textContent='Bana en yakın yer';list();$('picker').showModal();$('picker').firstElementChild.scrollTop=0};$('close').onclick=()=>$('picker').close();
$('picker').onclick=e=>{if(e.target==$('picker'))$('picker').close()};$('q').addEventListener('input',list);
$('geo').onclick=()=>{const g=$('geo');if(!navigator.geolocation)return g.textContent='Bu cihazda konum yok';g.textContent='Konum aranıyor…';
  navigator.geolocation.getCurrentPosition(p=>{const{latitude:a,longitude:o}=p.coords;let best,bd=1e9;for(const[id]of ALL){const P=placeOf(id),d=dist(a,o,P.lat,P.lon);if(d<bd){bd=d;best=id}}
    if(bd>80)return g.textContent='Türkiye dışındasın, listeden seç';$('picker').close();setCity(best)},()=>g.textContent='Konum izni verilmedi, listeden seç',{maximumAge:6e5,timeout:1e4})};
// ana ekrana ekleme
const standalone=matchMedia('(display-mode:standalone)').matches||navigator.standalone,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;let prompt=null;
const hint=on=>$('install').hidden=!on;
const inApp=/Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview/i.test(navigator.userAgent);
if(!standalone&&!store.get('ipucu')){if(inApp){$('howto').textContent='Ana ekranına eklemek için önce tarayıcıda aç: köşedeki ••• menüsünden “Tarayıcıda aç”ı seç.';$('add').hidden=true;hint(true)}else if(ios){$('howto').textContent='Uygulama gibi kullan: Safari\'de Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun.';$('add').hidden=true;hint(true)}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;$('howto').textContent='Piksel Hava\'yı ana ekranına ekle.';$('add').hidden=false;hint(true)})}
$('add').onclick=async()=>{if(!prompt)return;prompt.prompt();await prompt.userChoice;hint(false)};$('later').onclick=()=>{store.set('ipucu',1);hint(false)};
const widget=new URLSearchParams(location.search).has('widget');
if(!widget){setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{tick();if(!document.hidden&&Date.now()-stamp>9e5)load(city)});
addEventListener('online',()=>load(city,ready));addEventListener('resize',size)}
let last=0;function loop(ms){requestAnimationFrame(loop);if(ms-last<40)return;const dt=Math.min(.1,(ms-last)/1000);last=ms;
  cityT=Math.min(1,cityT+dt*1.6);ease(1-Math.exp(-dt*5));slots.forEach(o=>o.p=Math.min(1,o.p+dt*2.4));if(bgT<1){bgT=Math.min(1,bgT+dt*1.4);paintBg()}frame(ms/1000)}
if(widget){
  // widget/ için: arayüzü başlatmadan yer arar ve manzarayı yazısız, 3 kat büyük PNG olarak verir
  const buyuk=document.createElement('canvas');buyuk.width=buyuk.height=W*3;const bx=buyuk.getContext('2d');bx.imageSmoothingEnabled=false;
  window.pikselAra=q=>bul(fold(q.replace(/[,/]/g,' ').replace(/\s+/g,' ').trim())).slice(0,8).map(([a])=>{const P=placeOf(a[0]);return{id:a[0],ad:P.name,il:P.il,lat:P.lat,lon:P.lon}});
  window.pikselYer=id=>{const P=placeOf(id);P.own?build(P.reg):build(id,makeScene(id,P.reg,P.elev,P.sea));ready=false;cityT=1;return{en:DW,boy:DH,rakam:Object.fromEntries([...'0123456789-'].map(k=>{const g=GL[k],o=[];for(let y=0;y<DH;y++)for(let x=0;x<DW;x++)if(g[y*DW+x]>=0){let n=1;while(x+n<DW&&g[y*DW+x+n]>=0)n++;o.push([x,y,n]);x+=n}return[k,o]}))}};
  // masaustu/ için: pencereden görünen manzarayı canlı çizer
  window.pikselGun=j=>parse(j)[0];
  window.pikselHavasi=(h,c,rise,set)=>{ready=false;days=[{temp:Array(24).fill(0),cond:Array(24).fill(c),rise,set}];day=0;select(h,true)};
  window.pikselCanli=t=>{frame(t);return $('scene')};
  window.pikselKare=(h,c)=>{ready=false;days=[{temp:Array(24).fill(0),cond:Array(24).fill(c),rise:7,set:19}];day=0;select(h,true);frame(3);bx.drawImage($('scene'),0,0,W*3,W*3);return{png:buyuk.toDataURL('image/png').split(',')[1],renk:pal.c.map(a=>'#'+[...a].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))}};
}else{
const saved=store.get('sehir');setCity(typeof saved=='string'&&placeOf(saved)?saved:'İstanbul',true);size();if(!still)requestAnimationFrame(loop);}
if(navigator.serviceWorker&&(location.protocol=='https:'||location.hostname=='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
