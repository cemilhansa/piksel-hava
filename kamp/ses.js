// Sesler dosyasız, tarayıcıda üretilir: dalga, ateş, motor, cırcır böceği, seyrek teller
'use strict';
const Ses={ac:null,acik:true,sonraki:{},
  baslat(){if(this.ac){this.ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{this.ac=new A()}catch{return}const a=this.ac;
    this.ana=a.createGain();this.ana.gain.value=this.acik?.9:0;this.ana.connect(a.destination);
    const n=this.gur=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const kanal=(tip,f,q)=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=n;s.loop=true;b.type=tip;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(this.ana);s.start(0,Math.random()*2);return{b,g:g.gain}};
    this.dalga=kanal('lowpass',520,.3);this.alev=kanal('bandpass',380,.5);this.agustos=kanal('bandpass',5200,9);this.sis=kanal('highpass',3800,.4);
    const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=46;f.type='lowpass';f.frequency.value=170;g.gain.value=0;o.connect(f).connect(g).connect(this.ana);o.start();this.motor={o,g:g.gain}},
  sus(v){this.acik=!v;if(this.ac)this.ana.gain.setTargetAtTime(v?0:.9,this.ac.currentTime,.05)},
  ayar(k,v){if(this.ac)this[k].g.setTargetAtTime(v,this.ac.currentTime,.12)},
  ton(f,sure,guc,tip='sine',f2=f,ge=0){const a=this.ac;if(!a)return;const t=a.currentTime+ge,o=a.createOscillator(),g=a.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+sure);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(guc,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+sure);o.connect(g).connect(this.ana);o.start(t);o.stop(t+sure+.02)},
  pat(f,q,sure,guc,ge=0){const a=this.ac;if(!a)return;const t=a.currentTime+ge,s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=this.gur;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(guc,t);g.gain.exponentialRampToValueAtTime(.0001,t+sure);s.connect(b).connect(g).connect(this.ana);s.start(t,Math.random()*2.5,sure+.02)},
  // Telli çalgı (Karplus-Strong)
  tel(f,guc=.16,ge=0){const a=this.ac;if(!a)return;this.teller??={};const b=this.teller[f]??=(()=>{const sr=a.sampleRate,n=sr/f|0,L=sr*2.2|0,o=a.createBuffer(1,L,sr),d=o.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;for(let k=0;k<3;k++)for(let i=1;i<n;i++)d[i]=(d[i]+d[i-1])/2;for(let i=n;i<L;i++)d[i]=(d[i-n]+d[i-n+1>0?i-n+1:0])*.4975;return o})();
    const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=guc;s.connect(g).connect(this.ana);s.start(a.currentTime+ge)},
  tik(){this.ton(520,.07,.07,'triangle',700)},iyi(){[293.66,369.99,440,587.33].forEach((f,i)=>this.tel(f,.2,i*.09))},
  korna(){this.ton(370,.16,.09,'square');this.ton(466,.16,.07,'square');this.ton(370,.3,.09,'square',370,.22);this.ton(466,.3,.07,'square',466,.22)},
  marti(){for(let i=0;i<3;i++)this.ton(1500,.2,.025,'triangle',900,i*.24+.2)},
  odun(){this.pat(300,1.5,.12,.5);this.pat(900,2,.06,.25,.03)},kibrit(){this.pat(3200,.8,.45,.25)},ufle(){this.pat(700,.5,.5,.22)},
  baykus(){this.ton(760,.32,.07,'sine',1020);this.ton(760,.32,.06,'sine',1020,1.3)},su(){for(let i=0;i<7;i++)this.ton(420+i*55,.09,.05,'sine',620+i*60,i*.1)},
  foto(){this.pat(2400,2,.04,.4);this.pat(1600,2,.05,.35,.09)},horoz(){this.ton(620,.18,.04,'sawtooth',760);this.ton(780,.16,.04,'sawtooth',900,.2);this.ton(980,.6,.045,'sawtooth',640,.38)},
  // Her karede: ortam seslerini sahneye göre ayarla
  kare(sn,o){if(!this.ac)return;const dalga=(.5+.5*Math.sin(sn*.72))**2;this.ayar('dalga',(.05+.3*dalga)*o.deniz);this.ayar('sis',.022*dalga*o.deniz);this.ayar('alev',.07*o.ates);this.ayar('agustos',.02*o.gunduz*(.6+.4*Math.sin(sn*9)));this.ayar('motor',.16*o.motor);this.motor.o.frequency.setTargetAtTime(38+o.motor*22,this.ac.currentTime,.2);
    const ara=(k,en,ek,fn)=>{if(!(sn<(this.sonraki[k]??0))){if(this.sonraki[k])fn();this.sonraki[k]=sn+en+Math.random()*ek}};
    if(o.ates>.05)ara('cit',.08,.5/o.ates,()=>this.pat(1200+Math.random()*2600,3,.03+Math.random()*.03,.12+Math.random()*.25*o.ates));
    if(o.gece>.4)ara('circir',.9,1.4,()=>{for(let i=0;i<4;i++)this.ton(4300,.035,.012*o.gece,'sine',4350,i*.06)});
    const D=[146.83,220,246.94,293.66,329.63,369.99,440,493.88];ara('tel',2.2,3.4,()=>{const i=Math.random()*5|0;this.tel(D[i],.09);if(Math.random()<.6)this.tel(D[i+2],.07,.28);if(Math.random()<.35)this.tel(D[i+3],.06,.56)})}};
