// Kahveci: kumda kahve, gramofon, damalı zemin
{
const p={x:134,y:36,w:172,h:122,sx:34,sy:36},cam=(x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h;
const HARF={K:'101110100110101',A:'010101111101101',H:'101101111101101',V:'101101101010010',E:'111100110100111',S:'111100111001111',L:'100100100100111',P:'110101110100100',Y:'101101010010010','Ç':'111100100111010'};
const yazi=(o,k,m,x,y,b=2)=>[...m].forEach((c,n)=>[...HARF[c]].forEach((v,i)=>v=='1'&&r(o,k,x+n*4*b+(i%3)*b,y+(i/3|0)*b,b,b)));
function sandalye(o,x,yon){const k='#2a1a14',a='#5b3423';hat(o,a,x,168,x+yon*3,214,3);hat(o,a,x+yon*24,190,x+yon*26,214,3);hat(o,k,x+yon*6,192,x+yon*4,214,2);r(o,a,Math.min(x,x+yon*26),188,28,4);r(o,'#a33a34',Math.min(x,x+yon*26)+1,184,26,5);r(o,'#c9534a',Math.min(x,x+yon*26)+1,184,26,1);el(o,a,x-yon*1,158,4,13,(X,Y,i,j)=>i*i+j*j>.45);hat(o,a,x-yon,148,x-yon,170,1)}
function ciz(o){
  // tuğla duvar
  r(o,'#3a211c',0,0,W,ZEMIN);for(let y=14,n=0;y<170;y+=7,n++)for(let x=(n%2?-8:0);x<W;x+=16){const v=rs();r(o,v<.2?'#6e3c30':v<.75?'#7d4736':'#8c553f',x,y,15,6);r(o,'#ffffff12',x,y,15,1);if(v>.93)r(o,'#a56b4f',x+2,y+2,7,2)}
  // tavan
  r(o,'#1d1613',0,0,W,14);r(o,'#3a2b24',0,13,W,1);for(let x=30;x<W;x+=60)r(o,'#2a201b',x,0,14,13);
  // lambri
  r(o,'#1f3f38',0,166,W,48);r(o,'#3b6a5c',0,166,W,2);r(o,'#142b27',0,209,W,5);for(let x=4;x<W;x+=30){r(o,'#163029',x,173,24,32);r(o,'#285046',x+1,174,23,31)}
  // damalı zemin
  for(let y=ZEMIN;y<H;y++){const d=(y-ZEMIN)/86,s=15+d*22,v=Math.floor(7.5*Math.log(1+d*2.6));for(let x=0;x<W;x++){const u=Math.floor((x-240)/s+100);const a=(u+v)&1;r(o,a?(bay(x,y)<.12?'#a8926d':'#b9a47e'):(bay(x,y)<.12?'#2b4a41':'#24403a'),x,y,1,1)}}r(o,'#0f1f1b',0,ZEMIN,W,1);
  // vitrin pencere
  r(o,'#14181a',p.x-6,p.y-6,p.w+12,p.h+12);r(o,'#39444a',p.x-6,p.y-6,p.w+12,1);r(o,'#5b3423',p.x-10,p.y+p.h+6,p.w+20,5);r(o,'#87553a',p.x-10,p.y+p.h+6,p.w+20,1);
  o.clearRect(p.x,p.y,p.w,p.h);for(const x of[p.x+56,p.x+113])r(o,'#14181a',x,p.y,3,p.h);r(o,'#14181a',p.x,p.y+30,p.w,3);
  // çizgili tente
  for(let i=0;i<24;i++){const k=i%2?'#eadfc0':'#b5423a',x=p.x-10+i*8;r(o,k,x,p.y-12,8,15);r(o,i%2?'#c9bb98':'#8f302c',x,p.y+1,8,2);r(o,k,x+1,p.y+3,6,2);r(o,k,x+2,p.y+5,4,1)}r(o,'#5b3423',p.x-12,p.y-14,p.w+24,3);
  // kara tahta
  r(o,'#6b402b',18,34,92,74);r(o,'#94603f',18,34,92,1);r(o,'#22302c',22,38,84,66);for(let k=0;k<30;k++)r(o,'#2c3c37',24+rs()*76,40+rs()*60,4+rs()*8,1);
  yazi(o,'#f4ead0','KAHVE',30,43);yazi(o,'#f2b45a','SALEP',30,59);yazi(o,'#9fd6c2','ÇAY',30,75);for(const y of[52,68,84])for(let x=74;x<92;x+=4)r(o,'#7d8f88',x,y,1,1);for(const y of[43,59,75])r(o,'#f4ead0',95,y+3,5,5);
  r(o,'#f4ead0',56,94,14,6);r(o,'#22302c',57,94,12,1);r(o,'#f4ead0',70,95,3,3);r(o,'#22302c',70,96,2,1);r(o,'#7d8f88',53,101,20,1);
  // gramofon dolabı
  r(o,'#4e2d1f',22,170,82,44);r(o,'#7a4a30',20,166,86,5);r(o,'#a87048',20,166,86,1);for(const x of[26,65]){r(o,'#3a2018',x,176,35,32);r(o,'#5d3726',x+1,177,34,31);r(o,'#d9a441',x+(x<40?31:2),190,2,5)}
  r(o,'#6b402b',36,152,40,14);r(o,'#94603f',36,152,40,2);r(o,'#d9a441',54,158,5,3);r(o,'#14181a',34,149,44,3);
  for(let i=0;i<26;i++){const w=3+(i/25)**2*19,x=72+i*.55,y=146-i*1.45;for(let k=-w;k<=w;k++){const c=k/w;r(o,c<-.5?'#8a5a1c':c<.1?'#c98f32':c<.6?'#f0c25a':'#b98030',x+k*.92,y-k*.35,1,2)}}el(o,'#6b4214',86,108,20,7,(X,Y,i,j)=>1);el(o,'#3a2410',86,108,14,4);hat(o,'#d9a441',74,150,72,146,2);
  // saksı
  r(o,'#8a4a2a',112,190,16,24);r(o,'#a95d36',110,188,20,4);for(const[a,b]of[[-13,-26],[-6,-40],[2,-46],[9,-36],[15,-22],[-9,-14],[12,-10]]){hat(o,'#2c6b48',120,188,120+a,188+b,1);el(o,'#3f8a55',120+a,188+b,5,3);el(o,'#5fae6c',120+a-1,187+b,2,1)}
  // sandalyeler ve masa
  sandalye(o,172,1);sandalye(o,268,-1);r(o,'#14181a',218,184,4,28);r(o,'#14181a',206,211,28,3);el(o,'#3a2018',220,182,24,4);el(o,'#a87048',220,180,24,4);el(o,'#c48a5c',218,179,16,2);
  el(o,'#d9c9a0',208,179,7,2);r(o,'#f4ead0',204,171,9,8);r(o,'#5a2f1c',205,171,7,1);r(o,'#f4ead0',213,173,2,3);r(o,'#26466e',222,177,14,3);r(o,'#eadbb2',223,176,12,1);r(o,'#8e2f2c',223,174,12,2);r(o,'#e9e3cb',238,172,4,7);
  // raflar
  const kv=['#f4ead0','#c9534a','#2f7f8c','#e0a63c','#e9e3cb'];
  for(const[y,n]of[[72,0],[104,1],[136,2]]){r(o,'#6b402b',324,y,150,4);r(o,'#94603f',324,y,150,1);r(o,'#2a1510',324,y+4,150,2);for(let x=330,i=0;x<466;i++){if(n==0){r(o,kv[i%5],x,y-8,10,8);r(o,'#ffffff40',x+1,y-7,1,6);r(o,kv[i%5],x+10,y-6,2,4);x+=17}else if(n==1){r(o,'#cfdcd4',x,y-17,12,17);r(o,['#5a2f1c','#7a4326','#b98a4a','#8e2f2c'][i%4],x+1,y-12,10,11);r(o,'#94603f',x,y-19,12,3);r(o,'#ffffff70',x+2,y-15,1,11);x+=19}else{if(i%3==2){r(o,'#c98f32',x,y-13,9,13);r(o,'#f0c25a',x+1,y-12,2,11);hat(o,'#c98f32',x+9,y-11,x+16,y-14,2);x+=24}else{r(o,['#7a4a30','#2f6b62'][i%2],x,y-19,14,19);r(o,'#eadbb2',x+2,y-14,10,8);r(o,'#5a2f1c',x+5,y-12,4,4);r(o,'#00000030',x+12,y-19,2,19);x+=20}}}}
  // tezgâh
  r(o,'#2a1510',318,172,162,42);r(o,'#1f4a40',320,174,160,38);for(let x=324;x<W;x+=26){r(o,'#17382f',x,179,22,27);r(o,'#2b5e51',x+1,180,21,26)}r(o,'#a87048',312,165,168,7);r(o,'#d0986a',312,165,168,2);r(o,'#7a4a30',312,171,168,1);
  // kum tepsisi
  r(o,'#8a5a1c',334,155,76,10);r(o,'#d9a441',334,155,76,2);r(o,'#f0d48a',338,153,68,3);for(let x=338;x<406;x+=2)r(o,rs()<.5?'#d9b86a':'#f6e0a0',x,153+(rs()*3|0),1,1);for(let x=338;x<408;x+=8)r(o,'#f0c25a',x,160,4,2);
  for(const x of[346,367,388]){r(o,'#a5562a',x,143,11,12);r(o,'#d98350',x+1,144,2,10);r(o,'#7a3a1c',x+9,143,2,12);r(o,'#c9703c',x-1,142,13,2);hat(o,'#3a2018',x+11,145,x+20,139,2)}
  // fanus
  r(o,'#d9c9a0',424,162,38,3);el(o,'#8fb3ad',443,152,16,14,(X,Y,i,j)=>Y<162&&(i*i+j*j>.8));el(o,'#e9e3cb',443,137,2,2);r(o,'#8a4a2a',431,154,24,8);r(o,'#f4ead0',431,152,24,3);for(const x of[434,442,450])r(o,'#c9423a',x,150,3,3);
  // sarkıt lambalar
  for(const[x,y]of[[220,20],[352,26],[404,26],[456,26],[64,20]]){r(o,'#0d0a08',x,0,1,y-6);r(o,'#b98030',x-2,y-7,5,3);for(let k=0;k<8;k++)r(o,k<2?'#f0c25a':'#c98f32',x-3-k,y-4+k,7+k*2,1);r(o,'#fff0b0',x-7,y+4,15,2)}
}
function plak(t){const a=t*3;r(g,'#c9534a',54+Math.round(Math.cos(a)*3),149,3,1);r(g,'#5b656e',40+(t*9|0)%4,150,8,1);for(let i=0;i<3;i++){const q=(t*.22+i/3)%1,x=94+q*26+Math.sin(q*8+i*2)*5,y=100-q*46;g.globalAlpha=Math.min(1,q*5)*(1-q);const k=['#f2b45a','#9fd6c2','#f4ead0'][i];r(g,k,x,y,3,2);r(g,k,x+2,y-6,1,7);r(g,k,x+3,y-6,2,1);g.globalAlpha=1}}
TEMA.kafe={ad:'Kahveci',p,cam,ciz,sicak:300,
  isik:[{x:404,y:70,R:135,renk:'#ffb45a',guc:.95,gece:.3,gunduz:.1},{x:220,y:60,R:80,renk:'#ffb45a',guc:.7,gece:.2,gunduz:.05},{x:64,y:60,R:90,renk:'#ffb45a',guc:.85,gece:.26,gunduz:.08},{x:240,y:172,R:54,renk:'#ffa03c',guc:.9,gece:.3,gunduz:.08,titre:4}],
  once(t){for(const[i,x]of[346,367,388].entries()){const h=Math.max(0,Math.sin(t*.7+i*2.1))*4;r(g,'#5a2f1c',x+1,142-h,9,h+1);if(h>1)for(let k=0;k<4;k++)r(g,'#b98a5a',x+1+((k*3+(t*4|0))%9),142-h,1,1)}},
  sonra(t,z){plak(t);const h=3+(Math.sin(t*9)>0?1:0);r(g,'#ff9a3a',239,171-h,2,h);r(g,'#fff0b0',239+(Math.sin(t*5)>.4?1:0),170,1,2);buhar(208,169,t,8,22);[351,372,393].forEach((x,i)=>buhar(x,139,t+i*1.7,6,24));if(z.bayram)ipli(t,14)}};
}
