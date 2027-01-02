// Denize Sıfır: oyun akışı
'use strict';
const $=i=>document.getElementById(i),ekran=$('c'),ex=ekran.getContext('2d');
const kayit={oku(){try{return JSON.parse(localStorage.getItem('denize-sifir'))||{}}catch{return{}}},yaz(v){try{localStorage.setItem('denize-sifir',JSON.stringify(v))}catch{}}};
let W=200,H=400,hz=170,y0=300,cm=100,ve,on,arka,sn=0;
const G={sahne:'baslik',adim:'',t:1,hedef:1,perde:0,yer:'deniz',tente:1,masa:1,sandalye:1,isik:1,x:0,v:0,hizHedef:0,tas:1};

// ---------- Arayüz ----------
const msg=m=>{if($('msg').textContent!=m)$('msg').textContent=m};
function dug(...l){const odakta=$('dug').contains(document.activeElement);$('dug').replaceChildren(...l.filter(Boolean).map(d=>{const b=document.createElement('button');b.type='button';b.textContent=d.ad;if(d.ana)b.className='ana';if('secili'in d)b.setAttribute('aria-pressed',d.secili);
  if(d.bas){b.classList.add('bas');const a=e=>{e.preventDefault();G.bas=b},z=()=>{if(G.bas==b)G.bas=null};b.onpointerdown=a;b.onpointerup=b.onpointerleave=b.onpointercancel=b.onblur=z;b.onkeydown=e=>{if(e.key==' '||e.key=='Enter')a(e)};b.onkeyup=z;b.oncontextmenu=e=>e.preventDefault()}
  else b.onclick=()=>{Ses.tik();d.fn(b)};return b}));G.bas=null;if(odakta)$('dug').querySelector('button')?.focus()}
const bar=(ad,bolge,renk)=>{$('bar').hidden=!ad;if(!ad)return;$('barAd').textContent=ad;$('bolge').hidden=!bolge;if(bolge){$('bolge').style.left=bolge[0]*100+'%';$('bolge').style.width=(bolge[1]-bolge[0])*100+'%'}$('bar').style.setProperty('--r',renk||'#ef8a3c');$('imlec').hidden=!bolge};
const barDeger=(v,d)=>{v=clamp(v);$('dolu').style.transform=`scaleX(${v})`;$('imlec').style.left=v*100+'%';if($('barDurum').textContent!=d)$('barDurum').textContent=d};
for(const[k,ad]of[['cira','Çıra'],['dal','Zeytin dalı'],['mese','Meşe']]){const b=document.createElement('button');b.type='button';const c=document.createElement('canvas');c.width=27;c.height=9;odun(c.getContext('2d'),13,4,k,-.12);b.append(c,ad);b.onclick=()=>odunAt(k);$('odunlar').append(b)}
$('ses').onclick=()=>{Ses.sus(Ses.acik);$('ses').textContent=Ses.acik?'Ses açık':'Ses kapalı';$('ses').setAttribute('aria-pressed',Ses.acik)};

// ---------- Ateş ----------
const TIP={cira:{tut:.08,hiz:1.4,guc:.2,omur:14},dal:{tut:.24,hiz:.75,guc:.21,omur:34},mese:{tut:.45,hiz:.5,guc:.34,omur:85}};
const Ates={F:0,uf:0,kor:0,ruz:0,odun:[],
  sifir(){Object.assign(this,{F:0,uf:0,kor:0,ruz:0,odun:[]});Alev.d.fill(0);Alev.kiv=[]},
  kare(dt){const tas=G.yer=='deniz'&&G.sahne=='kamp';this.ruz=Math.sin(sn*.9)*.35+(tas?clamp(Math.sin(sn*.37)*3-2)*1.6:0);this.uf=Math.max(0,this.uf-dt*1.1);let s=0;
    for(const o of this.odun){if(o.dus>0){o.dus=Math.max(0,o.dus-dt*3.2);continue}const q=TIP[o.tip];if(this.F>q.tut)o.h=Math.min(1,o.h+(this.F-q.tut+.06)*q.hiz*dt);else if(o.h<1)o.h=Math.max(0,o.h-.02*dt);
      o.m-=o.h*dt*(1+this.uf*.5)/q.omur*(G.adim=='ates'?1:.65);s+=o.h*q.guc*clamp(o.m*4);if(o.m<=0&&o.tip!='cira')this.kor=Math.min(1,this.kor+.3)}
    this.odun=this.odun.filter(o=>o.m>0);this.kor=Math.max(0,this.kor-dt*.008);
    const h=Math.min(1,s*(1+.3*this.uf)-Math.max(0,this.ruz-.5)*.12);this.F=clamp(this.F+(h-this.F)*dt*(h>this.F?1.5:.55));if(this.F<.015)this.F=0}};
function odunAt(k){if(Ates.odun.length>=8){msg('Ateş doldu. Biraz yansın, sonra yenisini atarsın.');return}const n=Ates.odun.length;Ates.odun.push({tip:k,h:0,m:1,dus:1,a:[-.5,.5,-.15,.25,-.7,.7,.05,-.3][n%8]+(Math.random()-.5)*.3,x:[-3,3,0,-4,4,0,2,-2][n%8]});Ses.odun();
  if(G.adim=='ates'&&!G.yandi){const c=Ates.odun.filter(o=>o.tip=='cira').length;msg(c<2?'Altına en az iki çıra koy, kibriti onlar tutar.':'Çıralar hazır. Kibriti çakabilirsin.')}}
function kibrit(){Ses.kibrit();const c=Ates.odun.filter(o=>o.tip=='cira');if(!c.length){msg(Ates.odun.length?'Kalın odun kibritle tutuşmaz. Yanına çıra koy.':'Önce ocağa biraz çıra koy.');return}
  for(const o of c){o.h=Math.max(o.h,c.length>1?.6:.35);o.dus=0}Ates.F=Math.max(Ates.F,.22);G.yandi=1;msg(c.length>1?'Tuttu. Üfle, sonra ince dal ekle.':'Cılız tuttu. Hemen bir çıra daha at ve üfle.');atesDug()}
function ufle(){if(!G.yandi)return;Ses.ufle();if(Ates.F<.05&&Ates.kor>.1){const c=Ates.odun.find(o=>o.tip=='cira');if(c){c.h=.6;Ates.F=.25;msg('Kor canlandı, çıra yeniden tuttu.')}}
  Ates.uf=Math.min(1,Ates.uf+.5);if(Ates.F>.03)Ates.F=Math.min(1,Ates.F+.035)}
const atesDug=()=>G.yandi?dug({ad:'Üfle',ana:1,fn:ufle},{ad:'Kibrit',fn:kibrit}):dug({ad:'Kibrit çak',ana:1,fn:kibrit});
const atesSoz=F=>F<.05?'Sönük':F<.3?'Cılız':F<.6?'Canlanıyor':F<.9?'Harlı':'Çok harlı';

// ---------- Yol ----------
const SON=2750,HIZ=64;
const DURAK=[
 {x:560,id:'su',ad:'Köy çeşmesi',gel:'İleride köy çeşmesi var. Suyu güzel, çaya yakışır.'},
 {x:1270,id:'pazar',ad:'Köy pazarı',gel:'Köy pazarı kurulmuş. Akşam için bir şey alınır.'},
 {x:2010,id:'tapinak',ad:'Seyir noktası',gel:'Tepede Athena Tapınağı göründü.'}];
function yol(){gecis(()=>{Object.assign(G,{sahne:'yol',adim:'yol',t:0,hedef:0,x:0,v:0,hizHedef:HIZ,durak:0,durdu:null,su:0,yemek:null,tapinak:0,marti:[],tente:0,masa:0,sandalye:0,isik:0,tas:0,yandi:0,cay:null,bardak:0,ocak:null,misafir:0,misafirK:0,kare:null,pisme:null,kay:null});Ates.sifir();$('odunlar').hidden=true;bar();$('yer').textContent='Assos sahil yolu';
  msg('Kampa az kaldı. Yolun keyfini çıkar. Ekrana dokunursan korna çalar.');dug()})}
function yolKare(dt){G.v+=(G.hizHedef-G.v)*Math.min(1,dt*1.8);const d=DURAK[G.durak];
  if(G.duracak&&d){const k=d.x-G.x;G.v=Math.min(G.v,Math.max(5,k*1.15));if(k<1){G.v=0;G.hizHedef=0;G.duracak=0;durus(d)}}
  G.x+=G.v*dt;G.hedef=clamp(G.x/SON)*.72;
  if(d&&!G.durdu&&!G.duracak){if(G.x>d.x-235&&G.x<d.x-22){if(G.teklif!=d.id){G.teklif=d.id;msg(d.gel);dug({ad:'Dur: '+d.ad,ana:1,fn(){G.duracak=1;dug()}})}}
    else if(G.x>=d.x-22){G.durak++;msg('Geçtik, olsun. Yol güzel.');dug()}}
  if(G.x>SON-60&&G.adim=='yol'){G.adim='varis';dug();varis()}}
function durus(d){G.durdu=d;const dev=m=>{msg(m);dug({ad:'Devam et',ana:1,fn(){G.durdu=null;G.durak++;G.hizHedef=HIZ;msg('Solda zeytinlikler, karşıda Midilli.');dug()}})};
  if(d.id=='su'){msg('Soğuk kaynak suyu akıyor.');dug({ad:'Bidonu doldur',ana:1,fn(){G.su=1;Ses.su();dev('Bidon doldu. Akşam çayı bundan demlenecek.')}})}
  if(d.id=='pazar'){msg('Akşama ne pişirelim?');dug(...[['sardalya','Sardalya'],['biber','Biber'],['ekmek','Ekmek, peynir']].map(([k,ad])=>({ad,fn(){G.yemek=k;dev({sardalya:'Bu sabah tutulmuş sardalya. Köz ister.',biber:'Bahçeden yeni toplanmış. Közde güzel olur.',ekmek:'Köy ekmeği ve Ezine peyniri. Ateşte kızaracak.'}[k])}})))}
  if(d.id=='tapinak'){msg('İki bin beş yüz yıllık sütunlar, denize bakıyor.');dug({ad:'Fotoğraf çek',ana:1,fn(){G.tapinak=1;G.flas=1;Ses.foto();dev('Güzel çıktı. Deftere yapıştırırız.')}})}}
function korna(){Ses.korna();Ses.marti();for(let i=0;i<4;i++)G.marti.push({x:W*(.4+Math.random()*.5),y:y0-30-Math.random()*20,vx:18+Math.random()*26,vy:-22-Math.random()*20,f:Math.random()*6})}

// ---------- Kamp ----------
function varis(){gecis(()=>{Object.assign(G,{sahne:'kamp',adim:'varis',hedef:.85,v:0});G.t=Math.max(G.t,.7);$('yer').textContent='Assos, denize sıfır bir koy';yerSec(G.yer)})}
function yerSec(y){G.yer=y;zemin();msg(y=='deniz'?'Denizin dibi: dalga ayağının ucunda, ama ateş rüzgâr yer.':'Zeytin altı: rüzgâr kesik, geceleri dallarda birileri olur.');
  dug({ad:'Denizin dibi',secili:y=='deniz',fn:()=>yerSec('deniz')},{ad:'Zeytin altı',secili:y=='zeytin',fn:()=>yerSec('zeytin')},{ad:'Buraya kur',ana:1,fn:tenteAc})}
function tenteAc(){G.adim='tente';G.hedef=1;msg('Tenteyi aç. Düğmeyi basılı tut.');dug({ad:'Kolu çevir',ana:1,bas:1})}
function kurulum(){const s=[['masa','Masayı aç','Yer hazır. Şimdi masa.'],['sandalye','Sandalyeyi koy','Bir de oturacak yer.'],['isik','Işıkları as','Son olarak ışıklar.'],['tas','Ocağın taşlarını diz','Ateş için taşları çevirelim.']].find(q=>!G[q[0]]);
  if(!s)return atesBasla();G.adim='kurulum';msg(s[2]);dug({ad:s[1],ana:1,fn(){G[s[0]]=1;Ses.odun();kurulum()}})}
function atesBasla(){G.adim='ates';G.hedef=1.35;G.otur=0;msg('Altına iki çıra koy, üstüne ince dal. Meşe en son.');$('odunlar').hidden=false;bar('Ateş',[.6,.9]);atesDug()}
function atesKare(dt){barDeger(Ates.F,atesSoz(Ates.F));const r=Ates.ruz>.9;
  if(G.yandi){const say=k=>Ates.odun.filter(o=>o.tip==k).length;if(r)msg('Rüzgâr vurdu. Üfleyip toparla.');else if(Ates.F<.05)msg(Ates.kor>.1?'Kor duruyor. Çıra at ve üfle.':'Söndü. Dert değil, çıra koyup yeniden yak.');else if(Ates.F<.3)msg(say('dal')?'Üfle, dal tutuşsun.':'Şimdi zeytin dalı ekle.');else if(Ates.F<.6)msg(say('mese')?'Üfle, meşe yavaş tutuşur.':say('dal')<2?'Güzel gidiyor. Bir dal daha.':'Artık meşe atabilirsin.');else msg('Oldu bu. Bırak biraz otursun.')}
  G.otur=clamp(G.otur+(Ates.F>.6?dt:-dt*.5),0,3);if(G.otur>=3){Ses.iyi();cayBasla()}}
// Çay ve yemekte ateş de elde tutulur
function cayBasla(){G.adim='cay0';G.hedef=1.9;bar();msg(G.su?'Ateş oturdu. Çeşme suyuyla çay koyalım mı?':'Ateş oturdu. Karavandaki suyla çay koyalım mı?');dug({ad:'Çaydanlığı koy',ana:1,fn(){G.ocak='cay';G.sic=0;G.adim='cay1';Ses.odun();bar('Su',null,'#5fb4cc');msg('Su ısınıyor. Ateş düşerse odun at.');dug({ad:'Üfle',fn:ufle})}})}
function cayKare(dt){if(G.adim=='cay1'){G.sic=clamp(G.sic+(Ates.F>.2?Ates.F*.105:-.01)*dt);barDeger(G.sic,G.sic<.35?'Soğuk':G.sic<.8?'Isınıyor':'Kaynamak üzere');if(Ates.F<.22)msg('Ateş düştü, su ısınmıyor. Dal at, üfle.');else msg('Su ısınıyor. Ateş düşerse odun at.');
    if(G.sic>=1){G.adim='cay2';Ses.su();msg('Kaynadı. Çayı at.');dug({ad:'Çayı demle',ana:1,fn(){G.adim='cay3';G.dem=0;bar('Dem',[.58,.78],'#b8431f');msg('Yeşil aralık tavşan kanı. O anda doldur.');dug({ad:'Bardağa doldur',ana:1,fn:doldur})}})}}
  if(G.adim=='cay3'){G.dem=Math.min(1,G.dem+dt*.075);barDeger(G.dem,G.dem<.35?'Açık':G.dem<.58?'Demleniyor':G.dem<=.78?'Tavşan kanı':'Koyu')}}
function doldur(){const d=G.dem;G.cay=d<.35?'Paşa çayı':d<.58?'Biraz açık':d<=.78?'Tavşan kanı':'Zift gibi';G.adim='cay4';G.bardak=1;G.ocak=null;G.hedef=2.35;bar();Ses.su();if(d>=.58&&d<=.78)Ses.iyi();
  msg({'Paşa çayı':'Bu daha çok sıcak su oldu ama içi ısıtıyor.','Biraz açık':'Biraz açık, içimi yumuşak.','Tavşan kanı':'Tam tavşan kanı. Denize karşı, başka bir şey istemez.','Zift gibi':'Kaşık dik durur bunda. Uykun kaçacak.'}[G.cay]);
  dug({ad:'Yemeğe geç',ana:1,fn:yemekBasla})}
function yemekBasla(){G.yemek??='patates';G.adim='yemek';G.ocak='yemek';G.hedef=2.75;G.yuz=0;G.pis=[0,0];bar('Birinci yüz',[.62,.84]);msg((G.yemek=='patates'?'Pazara uğramadık, dolapta patates varmış. ':'')+'Yeşil aralıkta çevir, yakma.');Ses.pat(4000,1,.8,.1);dug({ad:'Çevir',ana:1,fn:cevir},{ad:'Üfle',fn:ufle})}
function yemekKare(dt){const i=G.yuz;G.pis[i]=Math.min(1.1,G.pis[i]+dt*(.025+.085*Ates.F));barDeger(G.pis[i],G.pis[i]<.62?'Çiğ':G.pis[i]<=.84?'Tam kıvamında':'Yanıyor')}
function cevir(){Ses.pat(3500,1,.5,.16);if(!G.yuz){G.yuz=1;G.ters=1;bar('İkinci yüz',[.62,.84]);dug({ad:'Ateşten al',ana:1,fn:cevir},{ad:'Üfle',fn:ufle});return}
  const n=G.pis.filter(p=>p>=.62&&p<=.84).length,y=G.pis.some(p=>p>.95);G.pisme=n==2?'Tam kıvamında':y?'Biraz yanık':G.pis.some(p=>p<.45)?'Az pişmiş':'Lezzetli';G.ocak=null;if(n==2)Ses.iyi();bar();gece()}
function gece(){G.adim='gece';G.hedef=3;G.sakin=0;G.geceT=0;msg({'Tam kıvamında':'Tam kıvamında. Parmaklarını yersin.','Biraz yanık':'Kenarı yandı ama açık havada her şey güzel.','Az pişmiş':'Biraz diri kaldı, olsun.','Lezzetli':'Eline sağlık, güzel oldu.'}[G.pisme]+' Hava karardı.');dug({ad:'Gökyüzüne bak',ana:1,fn:yildizSoz})}
function yildizSoz(){G.adim='bekle';G.sakin=0;G.odun0=Ates.odun.length;msg('Gökyüzüne dokunursan yıldız kayar. Bir de sus, kıpırdamadan dinle.');dug()}
const MIS={zeytin:['kukumav','Kukumav','Bir kukumav geldi. Athena\'nın kuşu, tapınağın dibinde.'],deniz:['fok','Akdeniz foku','Bir Akdeniz foku kafasını çıkardı. Dünyada çok az kaldı.']};
function bekleKare(dt){G.sakin+=dt;G.geceT+=dt;if(G.adim=='bekle'&&G.t>2.8){if(G.sakin>7.5){G.adim='misafir';const m=MIS[G.yer];msg(m[2]);if(G.yer=='zeytin')Ses.baykus();else Ses.su();const k=kayit.oku();k.misafir={...k.misafir,[m[0]]:1};kayit.yaz(k);G.misafir=1;setTimeout(()=>{if(G.adim=='misafir'){fotoAl();dug({ad:'Uyu',ana:1,fn:uyu})}},2600)}else if(G.sakin>3)msg(G.yer=='zeytin'?'Dallarda bir kıpırtı var. Dokunma.':'Suda bir şey var. Dokunma.')}}
function urk(){if(G.adim!='bekle')return;if(G.sakin>3)msg('Ürktü. Biraz sessiz kal, geri gelir.');G.sakin=0}
function fotoAl(){const a=Math.max(0,hz*.45|0),h=Math.min(H-a,y0+44-a),w=Math.min(W,h*1.15|0),x=clamp(cm-w/2|0,0,W-w),f=canvas(w,h);f.drawImage(ve.canvas,x,a,w,h,0,0,w,h);G.kare=f.canvas}
function uyu(){$('odunlar').hidden=true;G.adim='uyku';msg('İyi geceler.');dug();gecis(()=>{G.t=3.55;G.hedef=4;G.misafir=0;G.misafirK=0;Ates.odun=[];Ates.F=0;Ates.kor=.4;G.adim='sabah';Ses.horoz();msg('Günaydın. Deniz çarşaf gibi.');dug({ad:'Defteri aç',ana:1,fn:defter})},1.4)}
function damgaCiz(c){const k='#b5432a';c.clearRect(0,0,64,64);for(let a=0;a<TAU;a+=.012)for(const r of[30,29,26])if(noise(a*40,r*9)>.3)R(c,k,32+Math.cos(a)*r,32+Math.sin(a)*r,1,1);
  R(c,k,15,18,24,2);R(c,k,18,16,18,1);for(let i=0;i<5;i++)R(c,k,16+i*5,21,2,12);R(c,k,14,34,26,1);disc(c,k,45,22,3);for(let i=0;i<32;i+=1){R(c,k,16+i,39+Math.round(Math.sin(i*.9)),1,1)}yazi(c,'ASSOS',23,44,k,1)}
function defter(){const k=kayit.oku();k.gece=(k.gece||0)+1;kayit.yaz(k);const m=k.misafir||{},n=Object.keys(m).length,f=$('foto');f.hidden=!G.kare;if(G.kare){f.width=G.kare.width;f.height=G.kare.height;f.getContext('2d').drawImage(G.kare,0,0)}damgaCiz($('damga').getContext('2d'));
  $('notlar').replaceChildren(...[['Kamp yeri',G.yer=='deniz'?'Denizin dibi':'Zeytin altı'],['Çay',G.cay+(G.su?', çeşme suyuyla':'')],['Yemek',YEMEK[G.yemek].ad+', '+G.pisme.toLocaleLowerCase('tr')],['Misafir',MIS[G.yer][1]],G.tapinak&&['Yolda','Athena Tapınağı']].filter(Boolean).map(([a,b])=>{const l=document.createElement('li'),s=document.createElement('span'),q=document.createElement('b');s.textContent=a;q.textContent=b;l.append(s,q);return l}));
  $('kalan').textContent=n>1?'Assos\'un iki gece misafirini de gördün. Bu '+k.gece+'. gecendi.':'Gece misafirleri: 2\'de '+n+'. Diğeri için bir dahaki sefere '+(G.yer=='deniz'?'zeytin altına':'denizin dibine')+' kur.';
  $('defter').hidden=false;$('dbas').focus();Ses.iyi();msg('');dug()}
$('tekrar').onclick=()=>{$('defter').hidden=true;G.yer=G.yer=='deniz'?'zeytin':'deniz';yol()};

// ---------- Geçiş ----------
let gec=null;const gecis=(fn,bek=.25)=>{gec={fn,k:0,bek,y:1}};
function gecisKare(dt){if(!gec){G.perde=0;return}if(gec.y>0){gec.k+=dt*2.2;if(gec.k>=1+gec.bek*2.2){gec.fn();gec.y=-1;gec.k=1}}else{gec.k-=dt*1.6;if(gec.k<=0){gec=null;G.perde=0;return}}G.perde=clamp(gec.k)}

// ---------- Sahne çizimi ----------
let yolKat={},S={};
const kiyi=()=>G.yer=='deniz'?y0-26:y0-44,dalgaY=(x,k)=>k+Math.sin(x*.045)*3+Math.sin(x*.13+1)*1.2;
function zemin(){arka=canvas(W,H);const k=kiyi(),d=G.yer=='deniz',kum=d?['#a8977f','#c4b192','#dccaa6','#eedfbd']:['#86774f','#a3925f','#bda973','#d0c089'],r=rng(d?3:8);
  for(let x=0;x<W;x++){const t=dalgaY(x,k)+4|0;for(let y=t;y<H;y++){const q=(y-t)/(H-t),v=clamp(noise(x*1.1+50,y*2.6)*1.15-.1+(.2-q*.55)+(y-t<4?-.35:0));arka.fillStyle=kum[clamp(Math.floor(v*4+bay(x,y)-.3),0,3)];arka.fillRect(x,y,1,1)}}
  for(let i=0;i<W*(d?.9:.35);i++){const x=r()*W,y=k+12+r()**.8*(H-k-12),s=1+(y-k)/70;disc(arka,['#8f8677','#b7ad9b','#77706a','#cfc4ae'][r()*4|0],x,y,s*(1+r()*.7),s*.7);R(arka,'#e6dcc6',x-s*.5,y-s*.6,1,1)}
  if(!d)for(let i=0;i<W*.5;i++){const x=r()*W,y=k+10+r()*(H-k-10);line(arka,r()<.5?'#7c8a48':'#a5a860',x,y,x-1+r()*3,y-3-r()*3)}
  const m=cm;
  if(d){arka.drawImage(calilik(34,15,MAKI,4),m-W*.5-10,y0-22);arka.drawImage(calilik(26,12,MAKI,9),W-20,y0-8);for(const[a,b,q]of[[.86,-20,6],[.93,-16,8],[.8,-17,4]]){disc(arka,'#7b7268',W*a,y0+b,q,q*.7);disc(arka,'#a89f92',W*a-1,y0+b-1,q*.7,q*.4)}}
  else{const z=S.zb;arka.drawImage(z,m+22,y0-z.height+2);arka.drawImage(S.zk,m-118,y0-S.zk.height-4);arka.drawImage(calilik(30,14,MAKI,6),m+78,y0-8)}}
const kx=()=>Math.round(cm-94),ax=()=>Math.round(cm+44),ay=()=>y0+25;
function kampCiz(dt){const P=Gok.ciz(ve,G.t,hz,kiyi()+12,sn);midilli(ve,P,hz,W);
  // ufukta bir tekne
  const tx=W*.62+Math.sin(sn*.05)*14;R(ve,css(P.isl.map(v=>v*.7)),tx,hz+2,9,1);R(ve,css(P.isl.map(v=>v*.7)),tx+1,hz+3,7,1);R(ve,css(P.isl.map(v=>v*.7)),tx+4,hz-5,1,7);if(P.st>.3)R(ve,'#ffd98a',tx+4,hz-5,1,1);
  if(G.yer=='deniz'&&G.misafirK>0)fok(ve,cm+52,kiyi()-12,sn,G.misafirK);
  on.clearRect(0,0,W,H);on.drawImage(arka.canvas,0,0);
  // kıyı köpüğü
  const k=kiyi(),q=Math.sin(sn*.72)*3+1;for(let x=0;x<W;x++){const y=dalgaY(x,k)+q+Math.sin(x*.21+sn)*1|0;if(y>dalgaY(x,k)+4){R(on,css(P.sn.map((v,i)=>lerp(v,P.sf[i],.35))),x,dalgaY(x,k)+4|0,1,y-(dalgaY(x,k)+4|0))}R(on,'#fdf6e6',x,y,1,1);if((x+y)%3)R(on,'#e6e4dc',x,y+1,1,1);if(noise(x*3,sn*2)>.55)R(on,'#d6e6e6',x,y-4,1,1)}
  const X=kx(),Y=y0-KH+2;poly(on,'#00000040',X+4,y0,X+KW-2,y0,X+KW-8,y0+4,X-2,y0+4);karavan(on,X,Y);
  tente(on,X+KW-10,Y+9,G.tente,y0+6,sn);if(G.masa)masa(on,X+KW+6,y0+5);
  const A=ax(),B=ay();if(G.sandalye)kampci(on,A-34,B+2,G.bardak,sn);
  if(G.tas)tasHalka(on,A,B,false);
  disc(on,'#3a322e',A,B,8,2);if(Ates.kor>.05||Ates.F>.1)for(let i=0;i<8;i++)R(on,(Math.sin(sn*3+i*2)+1)*.5<Math.max(Ates.kor,Ates.F)?'#e8602a':'#6b2a1c',A-7+i*2,B-1+(i%3),1,1);
  for(const o of Ates.odun){const e=o.dus*o.dus;odun(on,A+o.x-e*40,B-2-e*6-Math.sin(o.dus*Math.PI)*26,o.tip,o.a+e*5,o.h)}
  // ışık
  const L=[],F=Ates.F*(1+.05*Math.sin(sn*13)+.04*Math.sin(sn*7.3));if(Ates.F>0)L.push([A,B-8,42+F*88,[255,190,120],F*.95]);else if(Ates.kor>.05)L.push([A,B-2,20,[255,140,90],Ates.kor*.5]);
  const gec_=P.st>.1||G.t>1.3;if(G.isik)L.push([X+KW+12,Y+20,58,[255,222,170],gec_?.5:0]);if(gec_&&G.sahne!='baslik'||G.t>1.6)L.push([X+20,Y+18,26,[255,200,120],.4]);
  if(G.yer=='zeytin'&&G.misafirK>0){const s=S.dal;kukumav(on,cm+22+s[0],y0-S.zb.height+2+s[1]+(1-G.misafirK)*-14,sn);L.push([cm+22+s[0],y0-S.zb.height-4+s[1],24,[255,236,200],1.1*G.misafirK])}
  Isik.uygula(on,P,L);ve.drawImage(on.canvas,0,0);
  // ışığın kendisi: karartılmaz
  if(gec_)for(const a of[7,25,43]){ve.globalAlpha=.75;R(ve,'#ffd98a',X+a+(a==43?0:3),Y+13,a==43?13:9,7);ve.globalAlpha=1}
  if(G.isik)isiklar(ve,X+KW-10,Y+10,X+KW+37,Y+17,sn,gec_);
  if(Ates.F>0)Alev.ciz(ve,A,B+1,Ates.F,Ates.uf,Ates.ruz,dt);else if(Ates.kor>.1||Ates.odun.length&&G.yandi){for(let i=0;i<6;i++){const u=(sn*.22+i/6)%1;ve.globalAlpha=(1-u)*.35;R(ve,'#cfc8c4',A+Math.sin(sn+i*2)*3*u+u*6,B-4-u*34,2,2)}ve.globalAlpha=1}
  on.clearRect(0,0,W,H);if(G.tas)tasHalka(on,A,B,true);if(G.ocak=='cay')caydanlik(on,A,B-20,sn,G.sic);if(G.ocak=='yemek')izgara(on,A,B-20,G.yemek,G.pis[G.yuz]);Isik.uygula(on,P,L);ve.drawImage(on.canvas,0,0);
  if(G.kay){const q=G.kay;q.o-=dt*1.3;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.o<=0||q.y>hz-4)G.kay=null;else for(let i=0;i<16;i++){ve.globalAlpha=q.o*(1-i/16);R(ve,'#fff6dc',q.x-q.vx*i*.006,q.y-q.vy*i*.006,i?1:2,1)}ve.globalAlpha=1}
  return P}
function yolHazirla(){const E=(y0-hz)/148,w=SON*.3+W+60|0,h=Math.round(150*Math.max(.8,E)),c=canvas(w,h),T=DURAK[2].x*.3+W*.5,M=['#7d7a4c','#9a955d','#b5ad70','#c9be84'],r=rng(21);
  const hy=x=>Math.max(5,(20+Math.sin(x*.021)*12+Math.sin(x*.053+2)*6+Math.sin(x*.008+4)*9)*E+(h*.4)*Math.min(1,1.5*Math.exp(-(((x-T)/40)**2)))*(.93+noise(x*2,77)*.14));
  for(let x=0;x<w;x++){const u=hy(x),e=hy(x+2)-hy(x-2),kaya=Math.abs(x-T)<58;for(let y=0;y<u;y++){const v=clamp(noise(x*1.3,(h-u+y)*1.6+90)*1.1-.15-e*.07+(1-y/u)*.25);c.fillStyle=(kaya&&y<u*.6?['#8a8072','#a69a86','#bdb097','#d3c6aa']:M)[clamp(Math.floor(v*4+bay(x,y)-.3),0,3)];c.fillRect(x,h-u+y|0,1,1)}}
  for(let i=0;i<w/5;i++){const x=r()*w,u=hy(x);if(Math.abs(x-T)<26)continue;const y=h-u*(.15+r()*.85),s=3+r()*3;clump(c,x,y-s*.5,s,s*.75,r()<.75?ZEY:MAKI,i)}
  for(const[a,n]of[[DURAK[1].x*.3+W*.35,5],[T+66,3]])for(let i=0;i<n;i++){const x=a+i*17+r()*4,u=hy(x),e=tasEv(17+r()*6|0,11+r()*4|0,i*5+n);c.drawImage(e,x-e.width/2|0,h-u*(.55+(i%2)*.22)-e.height+6|0)}
  const t=tapinak();c.drawImage(t,T-37|0,h-hy(T)-42|0);yolKat={orta:c.canvas,h};
  const z=canvas(256,H-y0+40),zw=z.canvas.height;for(let x=0;x<256;x++)for(let y=0;y<zw;y++){const v=noise(x+20,y*2.2);let col;if(y<14)col=['#8f8350','#a89a62','#bfae76'][Math.floor(v*2.2+bay(x,y)*.8)];else if(y<16)col='#e6dcc0';else if(y<50)col=v>.6?'#7d7f88':v<.35?'#666873':'#72747e';else if(y<52)col='#e6dcc0';else col=['#8a7a50','#a3925f','#bda973','#d0c089'][clamp(Math.floor(v*3.4+bay(x,y)-.2),0,3)];z.fillStyle=col||'#bfae76';z.fillRect(x,y,1,1)}
  yolKat.zem=z.canvas;
  const q=[],o=[];for(let x=-60;x<SON+W+80;x+=26+r()*34){if([...DURAK.map(d=>d.x),SON-150].some(d=>Math.abs(x-d-50)<62))continue;const t=r();q.push([x,t<.45?S.yz[r()*3|0]:t<.8?S.yc[r()*3|0]:S.duv])}
  for(let x=0;x<(SON+W)*1.5;x+=70+r()*120)o.push([x,S.yc[r()*3|0]]);yolKat.q=q;yolKat.o=o;yolKat.on=Array.from({length:((SON+W)*1.9)/62|0},(_,i)=>[i*62+r()*40,S.oc[r()*3|0],r()*26]);
  yolKat.p=[[DURAK[0].x+52,S.ces],[DURAK[1].x+54,S.paz],[SON-150,S.tab]]}
function yolCiz(dt){const x=G.x,P=Gok.ciz(ve,G.t,hz,y0-4,sn,x*.06);midilli(ve,P,hz,W,Math.round(x*.008));on.clearRect(0,0,W,H);const ty=y0-18,VX=Math.round(cm-58);
  on.drawImage(yolKat.orta,-Math.round(x*.3),ty+6-yolKat.h);
  const o=-Math.round(x)%256;for(let i=o;i<W;i+=256)on.drawImage(yolKat.zem,i,ty);
  const koy=([a,s],d=0)=>{const q=Math.round(a-x+VX);if(q>-90&&q<W+10)on.drawImage(s,q,ty+9-s.height+d)};yolKat.q.forEach(a=>koy(a));yolKat.p.forEach(a=>koy(a,4));
  for(let i=-Math.round(x)%34;i<W;i+=34)R(on,'#e6dcc0',i,ty+33,15,2);
  const z=G.v>8?Math.round(Math.sin(x*.19)*.6):0,Y=y0+18-KH+z;poly(on,'#00000050',VX+3,y0+17,VX+KW-2,y0+17,VX+KW-6,y0+21,VX,y0+21);karavan(on,VX,Y,x/6,true);
  if(G.v>20)for(let i=0;i<4;i++){const u=(sn*1.3+i/4)%1;on.globalAlpha=(1-u)*.4;R(on,'#d9cba6',VX-4-u*22,y0+15-u*7,2+u*3,2+u*2);on.globalAlpha=1}
  for(const[a,s]of yolKat.o){const q=Math.round(a-x*1.5);if(q>-60&&q<W+10)on.drawImage(s,q,y0+44-s.height+8)}for(const[a,s,d]of yolKat.on){const q=Math.round(a-x*1.9);if(q>-90&&q<W+10)on.drawImage(s,q,y0+66+d-s.height*.5|0)}
  Isik.uygula(on,P,[]);ve.drawImage(on.canvas,0,0);
  G.marti=G.marti.filter(m=>{m.x+=(m.vx-G.v*.3)*dt;m.y+=m.vy*dt;const k=Math.sin(sn*13+m.f)>0?-1:1;R(ve,'#fff',m.x-3,m.y+k,3,1);R(ve,'#fff',m.x+1,m.y+k,3,1);R(ve,'#8b93a3',m.x,m.y,1,1);return m.y>-8&&m.x<W+10});
  if(G.flas>0){ve.globalAlpha=clamp(G.flas);R(ve,'#fff',0,0,W,H);ve.globalAlpha=1;G.flas-=dt*2}return P}
function baslikYaz(){const k=Math.max(3,Math.min(5,Math.floor((W-16)/34))),g=s=>{let w=0;for(const h of s)w+=HARF[h]?(HARF[h].length/5+1)*k:2*k;return w-k},y=Math.max(Math.round(52*H/innerHeight),hz*.34|0);
  const kon=(s,yy)=>{const x=(W-g(s))/2|0;for(const[a,b]of[[1,1],[0,1],[1,0],[0,2],[1,2]])yazi(ve,s,x+a,yy+b,'#7a2a3c',k);yazi(ve,s,x,yy,'#fff3da',k);return x};
  const x=kon('DENIZE',y);kon('SIFIR',y+7*k+2)
  // İ noktası
  const nx=x+(HARF.D.length/5+1+HARF.E.length/5+1+HARF.N.length/5+1+1)*k;R(ve,'#7a2a3c',nx+1,y-2*k+1,k,k);R(ve,'#fff3da',nx,y-2*k,k,k)}

// ---------- Boyut ve döngü ----------
function boyut(){const d=Math.min(3,devicePixelRatio||1),pw=Math.round(innerWidth*d),ph=Math.round(innerHeight*d),s=Math.max(1,Math.floor(Math.min(pw/188,ph/(innerHeight<560?225:300))));W=Math.ceil(pw/s);H=Math.ceil(ph/s);ekran.width=W;ekran.height=H;ekran.style.width=W*s/d+'px';ekran.style.height=H*s/d+'px';
  const yan=innerHeight<560&&innerWidth>innerHeight;cm=yan?Math.round(Math.max(100,W*.27)):W/2|0;const ui=Math.round((yan?24:282)*d/s);y0=Math.max(H*.48|0,H-ui-30);hz=Math.round(y0*.52);ve=canvas(W,H);on=canvas(W,H);Gok.boyut(W,H);Isik.boyut(W,H);
  const E=clamp((y0-hz)/120,.8,1.15);S={zb:zeytin(104*E|0,4),zk:zeytin(84*E|0,7),yz:[1,2,3].map(i=>zeytin(34+i*6,i*3)),yc:[1,2,3].map(i=>calilik(16+i*5,9+i*2,i==2?ZEY:MAKI,i*4)),oc:[1,2,3].map(i=>calilik(34+i*9,20+i*4,i==2?ZEY:MAKI,i*7)),ces:cesme(),paz:pazar(),tab:tabela()};
  const dv=canvas(38,10);textured(dv,0,2,38,8,TAS,6,6,.1);for(let i=0;i<38;i+=5)R(dv,'#8d8274',i+(i%2)*2,2+(i%3)*2,3,1);S.duv=dv.canvas;S.dal=[S.zb.width*.3|0,S.zb.height*.47|0];
  zemin();yolHazirla()}
function kare(dt){sn+=dt;G.t+=clamp(G.hedef-G.t,-dt*.09,dt*(G.adim=='sabah'?.14:.07));Ates.kare(dt);
  if(G.sahne=='yol')yolKare(dt);if(G.adim=='tente'){if(G.bas){G.tente=Math.min(1,G.tente+dt*.55);G.bas.style.setProperty('--k',G.tente);if(!(sn<G.cit)){Ses.pat(1800,4,.03,.2);G.cit=sn+.12}}if(G.tente>=1){Ses.iyi();kurulum()}}
  if(G.adim=='ates')atesKare(dt);if(G.adim.startsWith('cay'))cayKare(dt);if(G.adim=='yemek')yemekKare(dt);if(G.adim=='bekle'||G.adim=='misafir')bekleKare(dt);
  G.misafirK=clamp((G.misafirK||0)+(G.misafir?dt*.7:-dt*2));gecisKare(dt);
  const P=G.sahne=='yol'?yolCiz(dt):kampCiz(dt);if(G.sahne=='baslik')baslikYaz();Perde.ciz(ve,G.perde,W,H);ex.imageSmoothingEnabled=false;ex.drawImage(ve.canvas,0,0);
  Ses.kare(sn,{deniz:G.sahne=='yol'?.35:G.yer=='deniz'?1:.55,ates:Ates.F,motor:G.sahne=='yol'?.35+G.v/HIZ*.65:0,gunduz:clamp(1-G.t)*.9,gece:P.st})}
ekran.addEventListener('pointerdown',e=>{const x=e.offsetX/ekran.clientWidth*W,y=e.offsetY/ekran.clientHeight*H;if(G.sahne=='yol'&&!gec)korna();else if(G.sahne=='kamp'){if(y<hz&&G.t>2.5&&G.adim!='sabah'&&!G.kay){const s=Math.random()<.5?-1:1;G.kay={x,y,vx:s*(70+Math.random()*50),vy:34+Math.random()*16,o:1};Ses.tel(587.33,.1);Ses.tel(880,.07,.12)}else if(G.yandi&&Math.hypot(x-ax(),y-ay()+10)<26)ufle();urk()}});
$('odunlar').addEventListener('click',urk);
let son=0;function dongu(ms){requestAnimationFrame(dongu);if(ms-son<30)return;const dt=Math.min(.07,(ms-son)/1000);son=ms;if(!document.hidden)kare(dt)}
document.addEventListener('visibilitychange',()=>{if(Ses.ac)document.hidden?Ses.ac.suspend():Ses.ac.resume()});
addEventListener('resize',boyut);
boyut();G.t=G.hedef=1.12;G.yer='deniz';Ates.odun=[{tip:'mese',h:1,m:1e9,dus:0,a:-.3,x:-2},{tip:'dal',h:1,m:1e9,dus:0,a:.4,x:2}];Ates.F=.7;
dug({ad:'Yola çık',ana:1,fn(){Ses.baslat();yol()}});requestAnimationFrame(dongu);
