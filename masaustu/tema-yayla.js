// Yayla evi: ahşap veranda, semaver, sallanan sandalye
{
const p={x:122,y:24,w:236,h:150,sx:2,sy:22},cam=(x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<148;
const TAHTA=['#3a2216','#54331f','#6e452b','#875a3a','#9e6e49'];
function kutuk(o,x,y,w,h){gecis(o,TAHTA,x,y,w,h,(X,Y)=>{const k=(Y-y+.5)/h;return Math.max(0,.85-Math.abs(k-.32)*1.35+Math.sin(X*.09+y)*.05)});r(o,'#24140c',x,y+h-1,w,1);for(let i=0;i<w/40;i++){const a=x+rs()*(w-14),b=y+3+rs()*(h-7);r(o,'#4a2c1b',a,b,8+rs()*10,1)}}
const dikme=(o,x,w)=>{gecis(o,TAHTA,x,14,w,ZEMIN-14,(X,Y)=>.9-Math.abs((X-x+.5)/w-.32)*1.4);r(o,'#24140c',x+w-1,14,1,200);for(let y=40;y<200;y+=46){r(o,'#3a2216',x+3,y,3,2);r(o,'#54331f',x+2,y+2,4,1)}};
function ciz(o){
  for(let y=14;y<ZEMIN;y+=15){kutuk(o,0,y,118,15);kutuk(o,362,y,118,15)}
  // güverte
  for(let y=ZEMIN;y<H;y++){const d=(y-ZEMIN)/86,s=24*(1+d*1.5);for(let x=0;x<W;x++){const u=(x-240)/s+50,n=Math.floor(u),f=u-n,v=((n*7919)%13)/13;r(o,f<.05?'#2b190f':f<.1?'#8a5c3b':((x*3+n*17+(y>>1)*5)%61<3)?'#5a3823':v<.33?'#68432b':v<.66?'#724a30':'#7c5235',x,y,1,1)}}r(o,'#24140c',0,ZEMIN,W,2);
  // yuvarlak örgü kilim
  el(o,'#1c100a',240,265,108,27);el(o,'#a32c2e',240,263,108,27,(x,y,i,j)=>1);const halka=['#f0dcae','#2a6b6a','#e0a63c','#a32c2e','#f0dcae','#1f2f4d','#d98c35','#a32c2e'];for(let k=0;k<8;k++)el(o,halka[k],240,263,100-k*12.5,25-k*3.1);for(let a=0;a<6.28;a+=.05)for(let k=1;k<9;k++)if(((a*20|0)+k)%3==0)r(o,'#00000022',240+Math.cos(a)*(104-k*12),263+Math.sin(a)*(26-k*3),2,1);
  // açıklık, direkler, çatı
  o.clearRect(p.x,p.y,p.w,p.h);r(o,'#24140c',118,170,244,44);for(let x=124;x<358;x+=13){r(o,'#54331f',x,156,5,56);r(o,'#875a3a',x+1,156,1,56);r(o,'#3a2216',x+4,156,1,56)}
  dikme(o,112,13);dikme(o,355,13);kutuk(o,0,0,W,13);kutuk(o,0,12,W,12);for(const x of[118,361]){for(let k=0;k<18;k++)r(o,k%4?'#6e452b':'#875a3a',x+(x<200?7+18-k:-19+k),23+k,5,1)}
  kutuk(o,118,148,244,8);kutuk(o,118,200,244,8);
  // sardunyalar
  for(const x of[136,212,288]){r(o,'#7a3f26',x,140,50,9);r(o,'#a95d36',x,140,50,2);for(let k=0;k<30;k++)el(o,rs()<.5?'#2f7a4c':'#3f9a5c',x+3+rs()*44,138-rs()*6,2,2);for(let k=0;k<13;k++){const a=x+3+rs()*44,b=133-rs()*6;el(o,['#e0483f','#f07a8a','#fff0dc'][k%3],a,b,2,2);r(o,'#ffd15a',a,b,1,1)}}
  // sol duvar: asılı dokuma, bakır tava, kemençe
  r(o,'#c9973c',26,38,54,2);for(let y=40;y<92;y++)for(let x=30;x<76;x++){const i=Math.abs(((x-30)%23)-11),j=Math.abs(((y-40)%26)-13),m=i/11+j/13,e=x<33||x>72;r(o,e?'#1f2f4d':m<.25?'#f0dcae':m<.5?'#d98c35':m<.72?'#7e1f26':m<.9?'#f0dcae':'#2a6b6a',x,y,1,1)}for(let x=30;x<76;x+=3)r(o,'#f0dcae',x,92,1,5);
  hat(o,'#3a2216',96,40,96,62,3);r(o,'#24140c',93,38,9,6);el(o,'#b5672f',97,76,7,17);el(o,'#d98c4a',95,73,3,11);r(o,'#24140c',94,72,1,7);r(o,'#24140c',99,72,1,7);for(const x of[95,97,99])hat(o,'#e9e3cb',x,42,x,88,1);hat(o,'#6e452b',108,48,105,96,1);
  // sallanan sandalye ve keşan örtü
  const ah='#4a2a1a',ac='#8a5a38';for(let a=-1;a<=1;a+=.01)r(o,ah,62+a*46,212-a*a*9,3,3);hat(o,ac,38,206,34,140,4);hat(o,ac,34,140,30,120,4);hat(o,ah,76,206,80,178,4);hat(o,ac,36,178,84,178,4);hat(o,ac,34,160,82,160,3);hat(o,ah,80,160,80,178,3);for(let y=124;y<176;y++){const x=31+(y-124)*.13;for(let k=0;k<13;k++)r(o,['#7e1f26','#7e1f26','#f0dcae','#1a1412','#c9423a'][(y>>1)%5],x+k+3,y,1,1)}
  for(let x=38;x<82;x++){for(let y=172;y<180;y++)r(o,['#7e1f26','#c9423a','#f0dcae','#1a1412','#7e1f26'][(x>>1)%5],x,y,1,1);if(x<66)for(let y=180;y<194+(x%5);y++)r(o,['#7e1f26','#c9423a','#f0dcae','#1a1412','#7e1f26'][(x>>1)%5],x,y,1,1)}
  // sağ: masa ve odunlar
  r(o,'#54331f',384,184,5,30);r(o,'#54331f',462,184,5,30);for(let y=0;y<3;y++)for(let x=0;x<6-y;x++){const a=399+x*11+y*5.5,b=209-y*9;el(o,'#54331f',a,b,5.4,5.4);el(o,'#d0a06a',a,b,4,4);el(o,'#a9743f',a,b,2,2)}r(o,'#9e6e49',376,177,100,7);r(o,'#c08c60',376,177,100,2);r(o,'#54331f',376,183,100,1);
  // semaver
  const ba='#b5672f',bk='#7f3f1c',bc='#eaa566';r(o,bk,410,172,28,5);r(o,ba,413,167,22,5);for(let y=134;y<168;y++){const k=(y-134)/34,w=9+Math.sin(k*3.1)*8;for(let x=-w;x<=w;x++){const c=x/w;r(o,c<-.55?bk:c<-.35?ba:c<-.05?bc:c<.55?ba:bk,424+x,y,1,1)}}r(o,bk,414,131,21,4);r(o,bc,414,131,21,1);r(o,ba,419,121,11,10);r(o,bc,421,121,2,10);for(const s of[-1,1]){hat(o,bk,424+s*17,142,424+s*22,146,2);hat(o,bk,424+s*22,146,424+s*18,152,2)}hat(o,bc,408,160,401,160,2);r(o,bk,402,156,2,4);r(o,bk,401,162,2,3);for(let x=416;x<434;x+=4)r(o,'#ff8a2e',x,169,2,2);
  r(o,'#e9e3cb',417,110,14,11);r(o,'#c9423a',417,114,14,2);hat(o,'#e9e3cb',417,117,411,112,2);r(o,'#c9423a',422,107,5,3);hat(o,'#e9e3cb',431,112,435,116,2);
  for(const x of[388,396,450]){r(o,'#e6f0ea',x,168,6,8);r(o,'#b5381d',x+1,170,4,5);r(o,'#d9c9a0',x-1,176,8,1)}el(o,'#b98a4a',465,173,8,4);for(let k=0;k<9;k++)el(o,k%2?'#8a5a2a':'#b5793c',459+k*1.5,169-(k%3),2,2);
  // sağ duvar: mısır ve biber dizileri, bakır tava
  for(let k=0;k<5;k++){const x=376+k*9;hat(o,'#b98a4a',x+2,24,x+2,34,1);el(o,'#e9b53c',x+2,43,3,8);for(let y=37;y<50;y+=2)r(o,'#c98a1c',x+1+(y%4?0:2),y,1,1);el(o,'#8fa860',x+2,35,3,3)}for(let k=0;k<11;k++)el(o,k%3?'#c9302a':'#8e1f1c',436+(k%2)*4,30+k*5,3,2);hat(o,'#8a5a2a',438,24,438,86,1);
  el(o,'#b5672f',462,66,11,11);el(o,'#d98c4a',459,63,6,6);hat(o,'#54331f',462,55,462,38,2);
}
const SIN=Array.from({length:16},()=>[rs()*236,rs()*70,rs()*6.28,.4+rs()*.6]);
function fener(t,gece){const a=Math.sin(t*.8)*.12,x=300+Math.sin(a)*34,y=24+Math.cos(a)*34;hat(g,'#24140c',300,23,x,y-12,1);r(g,'#2a3036',x-6,y-12,13,3);r(g,'#2a3036',x-5,y+8,11,4);r(g,'#5b656e',x-6,y-12,13,1);r(g,'#ffd98a',x-4,y-9,9,17);r(g,'#2a3036',x-5,y-9,1,17);r(g,'#2a3036',x+5,y-9,1,17);const h=6+(Math.sin(t*8)>0?1:0);r(g,'#ff9a3a',x-1,y+7-h,3,h);r(g,'#fff6d0',x,y+4,1,3);return[x,y]}
TEMA.yayla={ad:'Yayla evi',p,cam,ciz,sicak:330,
  isik:[{x:300,y:58,R:120,renk:'#ffb04a',guc:.95,gece:.34,gunduz:.05,titre:5},{x:424,y:160,R:86,renk:'#ff8a2e',guc:.9,gece:.3,gunduz:.07,titre:5}],
  once(t){for(let x=416;x<434;x+=4)if(Math.sin(t*4+x)>0)r(g,'#ffd15a',x,169,2,2)},
  sonra(t,z){fener(t);buhar(411,108,t,9,30);buhar(424,104,t+5,7,34);buhar(391,166,t+2,5,14);
    if(z.gece&&!/rain|storm|snow|drizzle/.test(z.cond))for(const[x,y,f,h]of SIN){const a=Math.sin(t*h*1.6+f);if(a>.1){const X=126+(x+Math.sin(t*.3*h+f)*16+236)%228,Y=64+y+Math.cos(t*.4+f)*6;g.globalAlpha=a*.35;el(g,'#e8f07a',X,Y,2,2);g.globalAlpha=a;r(g,'#fbffb0',X,Y,1,1);g.globalAlpha=1}}
    if(z.bayram)ipli(t,22)}};
}
