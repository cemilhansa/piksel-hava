// Gece treni: kadife koltuklar, camdan akan manzara
{
const p={x:138,y:40,w:204,h:112,sx:18,sy:52},cam=(x,y)=>{const a=Math.max(p.x+12-x-1,x-(p.x+p.w-12),0),b=Math.max(p.y+12-y-1,y-(p.y+p.h-12),0);return x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h&&a*a+b*b<=144};
function koltuk(o,x0,ters){const X=x=>ters?W-x0-x:x0+x,R=(k,x,y,w,h)=>r(o,k,ters?W-x0-x-w:x0+x,y,w,h);
  R('#1d0f0a',0,204,106,10);R('#4e2d1f',2,188,102,17);R('#6b402b',2,188,102,1);
  for(let y=98;y<172;y++)for(let x=0;x<100;x++){const u=(x%20)/20-.5,v=((y-98)%18)/18-.5,d=.55+.45*Math.cos(u*6.28)*Math.cos(v*6.28)*.6-Math.max(0,x-88)*.03,k=['#5a1420','#74202c','#8f2c38','#a83c46'][Math.max(0,Math.min(3,Math.floor(d*3+bay(x,y))))];R(k,x,y,1,1)}
  for(let y=107;y<170;y+=18)for(let x=10;x<96;x+=20)R('#d9a441',x,y,2,2);R('#c9534a',0,96,101,3);R('#7a4a30',-3,92,106,4);R('#a87048',-3,92,106,1);
  R('#f0e6cc',34,96,32,22);R('#d9c9a0',34,117,32,1);for(let x=34;x<66;x+=3)R('#f0e6cc',x,118,1,3);for(let x=38;x<62;x+=5)R('#c9b48a',x,112,3,2);
  for(let y=170;y<189;y++)for(let x=0;x<106;x++){const d=1-(y-170)/19;R(['#5a1420','#74202c','#8f2c38','#b5444c'][Math.max(0,Math.min(3,Math.floor(d*3+bay(x,y))))],x,y,1,1)}
  R('#7a4a30',99,146,8,44);R('#a87048',99,146,8,3);R('#4e2d1f',105,149,2,41)}
const valiz=(o,x,y,w,h,k,a,b)=>{r(o,b,x,y,w,h);r(o,k,x+1,y+1,w-2,h-3);r(o,a,x+1,y+1,w-2,1);r(o,'#3a2018',x+w/2-5,y-3,10,2);r(o,'#3a2018',x+w/2-5,y-3,2,4);r(o,'#3a2018',x+w/2+3,y-3,2,4);for(const q of[.22,.72]){r(o,b,x+w*q,y,3,h);r(o,'#e0b75a',x+w*q,y+h/2-1,3,3)}};
function ciz(o){
  // ahşap kaplama
  gecis(o,['#4a2818','#60361f','#764529','#8a5533'],0,0,W,ZEMIN,(x,y)=>.55+.22*Math.sin(x*.05+Math.sin(y*.11)*2.2)+.12*Math.sin(x*.4+y*.03)-Math.abs(x-240)/900);
  r(o,'#d8c7a0',0,0,W,12);r(o,'#efe2c0',0,0,W,3);r(o,'#a08a62',0,11,W,2);r(o,'#c9973c',0,13,W,1);r(o,'#3a2018',0,14,W,2);
  for(const[x,w]of[[6,122],[352,122]]){r(o,'#3a2018',x,20,w,1);r(o,'#3a2018',x,88,w,1);r(o,'#d0a060',x+2,22,w-4,1);r(o,'#d0a060',x+2,86,w-4,1);r(o,'#d0a060',x+2,22,1,65);r(o,'#d0a060',x+w-3,22,1,65)}
  // bagaj rafları
  valiz(o,16,33,44,19,'#a5673a','#c98a55','#6b3a1f');valiz(o,64,37,34,15,'#2f6b62','#4a8f82','#1c443e');r(o,'#d9a441',101,42,14,10);r(o,'#f0c25a',101,42,14,2);
  valiz(o,372,36,38,16,'#8e2f2c','#b5514a','#5a1a1a');valiz(o,416,31,46,21,'#26466e','#416a9a','#162a45');
  for(const x of[8,362]){r(o,'#e0b75a',x,52,110,2);r(o,'#8a6a2a',x,54,110,1);for(let k=0;k<110;k+=6)r(o,'#c9973c',x+k,55,1,5);r(o,'#e0b75a',x,60,110,1);for(const k of[2,106]){r(o,'#e0b75a',x+k,46,2,18);r(o,'#8a6a2a',x+k+1,60,1,8)}}
  // zemin ve yolluk
  for(let y=ZEMIN;y<H;y++){r(o,(y-ZEMIN)%13==0?'#24140e':'#3d241a',0,y,W,1);const d=(y-ZEMIN)/86,a=150-d*70,b=330+d*70;for(let x=Math.round(a);x<b;x++){const u=(x-a)/(b-a),e=Math.min(u,1-u),kx=Math.abs(((u*4)%1)-.5)*2,ky=Math.abs(((Math.log(1+d*2)*3.4)%1)-.5)*2,m=kx+ky;r(o,e<.03?'#e0b75a':e<.06?'#3a0f18':e<.075?'#e0b75a':m<.3?'#e0b75a':m<.5?'#24405f':m<.62?'#d9c08a':m>1.75?'#d9c08a':'#7a1f2a',x,y,1,1)}}r(o,'#1d0f0a',0,ZEMIN,W,2);
  koltuk(o,8,false);koltuk(o,8,true);
  // pencere
  for(let y=p.y-9;y<p.y+p.h+9;y++)for(let x=p.x-9;x<p.x+p.w+9;x++){const q=(m)=>{const a=Math.max(p.x+12-x-1,x-(p.x+p.w-12),0),b=Math.max(p.y+12-y-1,y-(p.y+p.h-12),0);return a*a+b*b<=(12+m)**2};if(cam(x,y))o.clearRect(x,y,1,1);else if(q(2))r(o,'#1a1e22',x,y,1,1);else if(q(6))r(o,y<p.y?'#e8ecec':y>p.y+p.h?'#7d8a8e':'#b3bfc0',x,y,1,1);else if(q(8))r(o,'#4a535b',x,y,1,1)}
  r(o,'#b3bfc0',p.x,p.y+34,p.w,3);r(o,'#e8ecec',p.x,p.y+34,p.w,1);r(o,'#4a535b',p.x,p.y+37,p.w,1);for(const x of[p.x+50,p.x+p.w-62])r(o,'#e8ecec',x,p.y+30,12,4);
  // perdeler
  r(o,'#c9973c',p.x-16,p.y-13,p.w+32,3);r(o,'#f0d48a',p.x-16,p.y-13,p.w+32,1);for(let y=p.y-10;y<p.y+p.h+12;y++)for(const i of[0,1]){const d=(y-p.y+10)/(p.h+22),w=d<.6?26-d*20:14+(d-.6)*18;for(let k=0;k<w;k++){const f=Math.sin((k+i*2)*.9);r(o,f>.45?'#3f6a92':f>-.35?'#2c5178':'#1c3857',i?p.x+p.w+14-k:p.x-15+k,y,1,1)}if(d>.58&&d<.63)r(o,'#e0b75a',i?p.x+p.w+14-w:p.x-15,y,w+1,1)}
  // masa
  r(o,'#4a535b',237,172,6,42);r(o,'#2a3036',224,210,32,4);r(o,'#6b402b',184,166,112,6);r(o,'#a87048',184,164,112,4);r(o,'#c9925f',184,164,112,1);r(o,'#c9973c',184,170,112,1);
  // masadakiler: abajur, çay, simit, kitap
  r(o,'#c9973c',203,160,12,4);r(o,'#e0b75a',207,150,3,11);for(let k=0;k<13;k++)r(o,k<2?'#fff0c8':'#f2d79a',203-k*.45,138+k,11+k*.9,1);r(o,'#c9534a',197,151,23,1);
  r(o,'#e6f0ea',232,154,7,10);r(o,'#b5381d',233,156,5,7);r(o,'#c9973c',231,159,9,5);r(o,'#e0b75a',231,159,9,1);r(o,'#c9973c',240,160,2,3);
  el(o,'#e9e3cb',257,163,11,2);el(o,'#b5702f',257,159,7,4,(x,y,i,j)=>i*i+j*j>.18);el(o,'#d99a50',256,158,6,3,(x,y,i,j)=>i*i+j*j>.3);for(let k=0;k<9;k++)r(o,'#f6e6b8',251+k*1.5,156+(k*5%4),1,1);
  r(o,'#2f6b62',272,160,20,4);r(o,'#eadbb2',273,159,18,1);r(o,'#8e2f2c',274,155,18,4);r(o,'#eadbb2',275,156,16,1);
  // okuma lambaları
  for(const x of[58,422]){r(o,'#c9973c',x-2,72,5,8);for(let k=0;k<7;k++)r(o,k<1?'#fff0c8':'#f2d79a',x-3-k*.6,78+k,7+k*1.2,1)}
}
const hiz=96,gurul=x=>Math.abs(Math.sin(x*.021)*9+Math.sin(x*.057+1)*6+Math.sin(x*.13+2)*3);
TEMA.tren={ad:'Gece treni',p,cam,ciz,sicak:300,
  kay:t=>[18+17*Math.sin(t/45),p.sy+(Math.sin(t*6.3)>.93?1:0)],
  // yakın plan: çalılar, direkler ve teller hızla akar
  disari(t,z){const kar=z.cond=='snow',k1=z.gece?'#0d1a30':kar?'#b9cbd6':z.kapali?'#24433f':'#2a6a4e',k2=z.gece?'#080f1e':kar?'#e6eef0':z.kapali?'#17302d':'#1b4a38',kd=z.gece?'#060b16':'#2a1a14',alt=p.y+p.h;
    for(let x=p.x;x<p.x+p.w;x++){const a=8+gurul(x+t*hiz*.45)*.9,b=2+gurul((x+t*hiz)*1.4+300)*.62;r(g,k1,x,alt-a,1,a);r(g,k2,x,alt-b,1,b)}
    const D=150,ofs=(t*hiz*1.15)%D;for(let x=p.x+p.w+D-ofs;x>p.x-D;x-=D){for(let u=0;u<=D;u+=2){const y=52+4*(u/D)*(1-u/D)*9;for(const e of[0,7])if(x+u>=p.x&&x+u<p.x+p.w)r(g,kd,x+u,y+e,2,1)}if(x>=p.x-6&&x<p.x+p.w){r(g,kd,x,46,4,alt-46);r(g,kd,x-7,51,18,2);r(g,kd,x-5,58,14,2)}}},
  isik:[{x:208,y:148,R:96,renk:'#ffb85a',guc:.95,gece:.34,gunduz:.07},{x:58,y:92,R:92,renk:'#ffb85a',guc:.85,gece:.28,gunduz:.06},{x:422,y:92,R:92,renk:'#ffb85a',guc:.85,gece:.28,gunduz:.06}],
  sonra(t,z){buhar(235,152,t,8,20);const a=Math.sin(t*3.1)*2;hat(g,'#e0b75a',220,152,220+a*.4,158,1);r(g,'#c9534a',219+a*.6,158,2,3);
    if(z.gece&&Math.sin(t*.37)>.96){const q=((t*3)%1)*p.w;g.globalAlpha=.16;for(let y=p.y;y<p.y+p.h;y++)for(let x=0;x<16;x++){const X=p.x+q+x-(y-p.y)*.2;if(cam(X|0,y))r(g,'#ffe9b0',X,y,1,1)}g.globalAlpha=1}
    if(z.bayram)ipli(t,14)}};
}
