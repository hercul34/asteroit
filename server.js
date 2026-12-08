'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib'),{WebSocketServer}=require('ws');
let evs=[];
const fxp=o=>{if(evs.length<500){o.vx=o.vx||0;o.vy=o.vy||0;o.dl=o.dl||0;evs.push(['f',o])}};
const Z={push(o){if(evs.length<500)evs.push(['z',o])}};
let A=[],B=[],M=[],mt=0,leader=null,bots=[],humans=[],time=0,nextId=1,rosterDirty=true;

const SHIPS=[{"aw": 300, "ah": 278, "fl": [[0.0033, 0.5193, 0.2658, 0.129]], "col": [121, 123, 127]}, {"aw": 300, "ah": 279, "fl": [[0.005, 0.4643, 0.1947, 0.0941], [0.005, 0.5834, 0.1947, 0.0977]], "col": [99, 102, 112]}, {"aw": 300, "ah": 310, "fl": [[0.03, 0.45, 0.19, 0.07], [0.03, 0.58, 0.19, 0.07]], "col": [91, 95, 102]}, {"aw": 300, "ah": 283, "fl": [[0.11, 0.37, 0.17, 0.05], [0.14, 0.45, 0.17, 0.055], [0.14, 0.55, 0.17, 0.055], [0.11, 0.64, 0.17, 0.05]], "col": [83, 88, 94]}, {"aw": 300, "ah": 196, "fl": [[0.1397, 0.3539, 0.1772, 0.1266], [0.142, 0.6767, 0.142, 0.1122]], "col": [123, 124, 136]}, {"aw": 300, "ah": 185, "fl": [[0.1909, 0.3496, 0.1623, 0.1272], [0.1921, 0.6776, 0.1921, 0.1667]], "col": [113, 118, 129]}, {"aw": 300, "ah": 179, "fl": [[0.1859, 0.3492, 0.1571, 0.1272], [0.187, 0.6779, 0.1859, 0.1685], [0.265, 0.7784, 0.0716, 0.0358], [0.4712, 0.9217, 0.0662, 0.0314]], "col": [107, 116, 127]}, {"aw": 300, "ah": 193, "fl": [[0.1881, 0.3318, 0.1568, 0.1183], [0.1892, 0.641, 0.1881, 0.1594], [0.2681, 0.7354, 0.0724, 0.0319], [0.4778, 0.8687, 0.0692, 0.0268]], "col": [102, 111, 122]}, {"aw": 300, "ah": 147, "fl": [[0.171, 0.31, 0.155, 0.1], [0.176, 0.63, 0.17, 0.1], [0.178, 0.47, 0.16, 0.1]], "col": [118, 120, 129]}, {"aw": 300, "ah": 146, "fl": [[0.165, 0.29, 0.16, 0.1], [0.17, 0.49, 0.16, 0.1], [0.165, 0.68, 0.16, 0.1]], "col": [109, 112, 121]}, {"aw": 300, "ah": 183, "fl": [[0.02, 0.29, 0.15, 0.1], [0.015, 0.5, 0.15, 0.1], [0.02, 0.71, 0.15, 0.1]], "col": [79, 92, 102]}, {"aw": 300, "ah": 225, "fl": [[0.018, 0.3399, 0.1045, 0.0772], [0.019, 0.6634, 0.1035, 0.0785]], "col": [87, 89, 88]}, {"aw": 300, "ah": 219, "fl": [[0.0028, 0.3303, 0.0855, 0.0765], [0.0009, 0.5015, 0.0967, 0.0995], [0.0028, 0.6706, 0.0846, 0.0765]], "col": [62, 66, 67]}, {"aw": 300, "ah": 248, "fl": [[0.0133, 0.3596, 0.0839, 0.0685], [0.0009, 0.5028, 0.0998, 0.0867], [0.0133, 0.6445, 0.0839, 0.0685]], "col": [38, 49, 57]}, {"aw": 300, "ah": 243, "fl": [[0.0, 0.3542, 0.0831, 0.0762], [0.0, 0.4998, 0.0858, 0.0833], [0.0, 0.6441, 0.0831, 0.0751]], "col": [41, 52, 59]}];
const DRONES=[{"rel": 0.78}, {"rel": 1.0}, {"rel": 1.159}, {"rel": 1.227}];
const RC=[['#7a6c6c','#a89a96','#4a4248'],['#6a7488','#94a0b4','#3c4252'],['#9a6a4a','#c8946a','#5a3a2a'],['#6a6870','#98969c','#3c3c44']];
const R=3920,T=[0,10,25,50,85,135,200,285,390,520,680,880,1130,1430,1800],HP=[20,35,55,85,130,190,260,340,430,540,670,820,990,1180,1400];
const S0=[
{n:'Kıvılcım',r:14,sp:310,cd:.32,dm:2,g:[[0,0]],p:[[1,0],[-.8,.7],[-.4,0],[-.8,-.7]]},
{n:'Okçu',r:17,sp:285,cd:.3,dm:2,g:[[.45,0],[-.45,0]],p:[[1.1,0],[.2,.5],[-.9,.9],[-.5,0],[-.9,-.9],[.2,-.5]]},
{n:'Savaşçı',r:21,sp:260,cd:.3,dm:2,g:[[0,0],[0,.14],[0,-.14]],p:[[1.2,0],[.3,.45],[.1,1],[-.9,1.1],[-.6,.3],[-.9,0],[-.6,-.3],[-.9,-1.1],[.1,-1],[.3,-.45]]},
{n:'Muhafız',r:26,sp:235,cd:.36,dm:4,g:[[.75,0],[-.75,0]],p:[[1.1,0],[.6,.4],[.7,.9],[-.2,1.2],[-1,.8],[-.7,0],[-1,-.8],[-.2,-1.2],[.7,-.9],[.6,-.4]]},
{n:'Kruvazör',r:32,sp:210,cd:.36,dm:3,g:[[0,-.3],[0,-.15],[0,0],[0,.15],[0,.3]],p:[[1.3,0],[.7,.3],[.5,.8],[-.1,1.3],[-.9,1],[-.6,.4],[-1,0],[-.6,-.4],[-.9,-1],[-.1,-1.3],[.5,-.8],[.7,-.3]]},
{n:'Dretnot',r:40,sp:185,cd:.26,dm:5,g:[[.9,0],[-.9,0],[0,0],[0,.2],[0,-.2]],p:[[1.3,0],[.8,.35],[.9,.7],[.3,.75],[.2,1.4],[-.6,1.5],[-1,.9],[-.8,.3],[-1.1,0],[-.8,-.3],[-1,-.9],[-.6,-1.5],[.2,-1.4],[.3,-.75],[.9,-.7],[.8,-.35]]}
];
const WP=[
['Kıvılcım',[{k:'b',cd:.32,dm:2,g:[[0,0]]}]],
['Okçu',[{k:'b',cd:.3,dm:2,g:[[.45,0],[-.45,0]]}]],
['Savaşçı',[{k:'b',cd:.3,dm:2,g:[[0,0],[0,.14],[0,-.14]]}]],
['Lazer Avcısı',[{k:'l',cd:1,dm:9,len:364,wd:5,g:[[0,0]]}]],
['Roketatar',[{k:'r',cd:.9,dm:12,ex:75,g:[[.8,0],[-.8,0]]}]],
['Kruvazör',[{k:'b',cd:.36,dm:3,g:[[0,-.3],[0,-.15],[0,0],[0,.15],[0,.3]]}]],
['Çift Işın',[{k:'l',cd:1,dm:10,len:434,wd:5,g:[[.6,0],[-.6,0]]}]],
['Bombardıman',[{k:'r',cd:1.1,dm:14,ex:90,g:[[.9,0],[.3,0],[-.3,0],[-.9,0]]}]],
['Fırtına',[{k:'b',cd:.1,dm:2,g:[[.5,.03],[-.5,-.03]]}]],
['Işın Kalesi',[{k:'l',cd:1,dm:28,len:595,wd:14,g:[[0,0]]}]],
['Mihrak',[{k:'r',cd:1,dm:16,ex:110,g:[[0,-.25],[0,0],[0,.25]]}]],
['Yıldız Yakan',[{k:'l',cd:1,dm:14,len:490,wd:6,g:[[0,-.15],[0,0],[0,.15]]}]],
['Kıyamet',[{k:'r',cd:1.1,dm:18,ex:130,g:[[1,-.1],[.6,.05],[.2,-.05],[-.2,.05],[-.6,-.05],[-1,.1]]}]],
['Nova Hükümdarı',[{k:'l',cd:1,dm:35,len:665,wd:16,g:[[0,0]]},{k:'r',cd:.9,dm:16,ex:110,g:[[.9,0],[-.9,0]]}]],
['Galaksi Yıkıcı',[{k:'l',cd:1,dm:45,len:770,wd:20,g:[[0,0]]},{k:'r',cd:.8,dm:20,ex:140,g:[[1,-.15],[.5,0],[-.5,0],[-1,.15]]},{k:'b',cd:.12,dm:3,g:[[.7,0],[-.7,0]]}]]
];
function hull(i){const m=i-3,up=[];for(let j=0;j<m;j++){const x=.7-j*1.6/m;up.push([x+.35,.38],[x-.1,.75+.07*j+(i-6)*.03])}up.push([-1,.4]);
  return[[1.3,0],...up,[-1.1,0],...up.slice().reverse().map(([x,y])=>[x,-y])]}
const S=WP.map(([n,w],i)=>{const o=S0[i];return{n,w,r:o?o.r:40+(i-5)*5,sp:o?o.sp:Math.max(150,185-(i-5)*5),p:o?o.p:hull(i)}});
S[8].w.push({k:'h',cd:1.4,dm:7,g:[[.9,.15],[-.9,-.15]]});
S[10].w.push({k:'p',cd:1.6,dm:9,g:[[0,0]]});
S[11].w.push({k:'c',cd:.9,dm:8,j:3,rng:420,g:[[0,0]]});
S[12].w.push({k:'s',cd:3,dm:14,ex:190,g:[[0,0]]});
S[13].w.push({k:'h',cd:1.1,dm:8,g:[[.5,.25],[-.5,-.25],[0,0]]},{k:'p',cd:1.8,dm:10,g:[[0,0]]});
S[14].w.push({k:'c',cd:.8,dm:10,j:5,rng:480,g:[[0,0]]},{k:'s',cd:2.6,dm:18,ex:230,g:[[0,0]]},{k:'h',cd:1,dm:9,g:[[.6,.3],[-.6,-.3],[0,0]]},{k:'p',cd:1.5,dm:12,g:[[0,0]]});
const LWS=[44,52,62,74,92,104,116,128,142,156,172,188,206,226,248];
S.forEach((o,i)=>{o.sp*=i<10?1.2:1.3;o.LW=LWS[i];o.LH=LWS[i]*SHIPS[i].ah/SHIPS[i].aw;o.r=Math.round(.34*(o.LW+o.LH)/2)});
const MR=34,MHP=70,MCAP=60,MER=300;
function mkM(x,y){return{x,y,r:MR,hp:MHP,mhp:MHP,hf:0,o:null}}
function spawnBase(){const c=2*R/5,cnt=Array(25).fill(0);for(const m of M){const i=Math.max(0,Math.min(4,Math.floor((m.x+R)/c))),j=Math.max(0,Math.min(4,Math.floor((m.y+R)/c)));cnt[j*5+i]++}
  let mn=1e9,cs=[];cnt.forEach((v,k)=>{if(v<mn){mn=v;cs=[k]}else if(v===mn)cs.push(k)});const k=cs[(Math.random()*cs.length)|0],i=k%5,j=(k/5)|0;
  M.push(mkM(-R+i*c+rnd(130,c-130),-R+j*c+rnd(130,c-130)))}
function cell(o){const c=2*R/5,i=Math.max(0,Math.min(4,Math.floor((o.x+R)/c))),j=Math.max(0,Math.min(4,Math.floor((o.y+R)/c)));return String.fromCharCode(65+i)+(j+1)}
function feed(m,b){m.hp-=(b.dm||8);m.o=b.o||m.o;m.hf=time+.28;boom(m.x,m.y,'#ff6b6b',3)}
function mineBoom(m,o){const x=m.x,y=m.y,ER=MER;
  fireball(x,y,ER*.85,.8);fireball(x+rnd(-80,80),y+rnd(-80,80),ER*.55,.6,.06);fireball(x+rnd(-100,100),y+rnd(-100,100),ER*.45,.5,.12);
  flash(x,y,ER*1.5,'#fff',.22);flash(x,y,ER*1.2,'#5ee7ff',.4);
  ringfx(x,y,ER,'#5ee7ff',.7,10);ringfx(x,y,ER*.65,'#fff',.45,5);ringfx(x,y,ER*1.1,'#ff6b4a',.55,4,.08);
  sparks(x,y,'#ffd27a',40,ER*2.4,.75);sparks(x,y,'#5ee7ff',28,ER*2,.65);chips(x,y,10,'#667',320,5);puff(x,y,ER*.7,'#2a2a34',1,.5);
  for(const q of ships()){if(q.hp<=0)continue;const rr=ER+S[q.lv].r*.6,d=Math.hypot(q.x-x,q.y-y);
    if(d<rr){const f=1-.55*Math.min(1,d/rr);q.hp-=HP[q.lv]*.32*f;q.sl=time+3.5;q.hf=time+.25;
      if(q.human)note(q,'Mayın patladı!',1.5);if(q.hp<=0)killS(q,o&&o!==q?o:null)}}
  for(const a of A){if(Math.hypot(a.x-x,a.y-y)<ER+a.r){a.hp-=45;a.hf=time+.15;if(a.hp<=0){if(o)killA(a,o);else a.hp=1}}}
  for(const n of M){if(n!==m&&Math.hypot(n.x-x,n.y-y)<ER+n.r){n.hp-=55;n.o=o||n.o;n.hf=time+.2}}}
function mines(dt){
  for(let i=M.length-1;i>=0;i--){const m=M[i];
    for(const q of ships()){if(q.hp<=0||m.hp<=0)continue;const rr=m.r+S[q.lv].r*.8,dx=q.x-m.x,dy=q.y-m.y;
      if(dx*dx+dy*dy<rr*rr){
        if(q.lv>=5||S[q.lv].r*.8>=m.r*1.1){m.hp=0;m.o=q}
        else if(!(q.mc>time)){q.hp-=HP[q.lv]*.12;q.mc=time+1;q.sl=time+1.5;q.hf=time+.2;m.hf=time+.25;
          const d=Math.hypot(dx,dy)||1;q.vx+=dx/d*240;q.vy+=dy/d*240;
          flash(m.x,m.y,70,'#ffdcdc',.14);sparks(m.x,m.y,'#ff5a5a',16,260,.4);
          if(q.human)note(q,'Mayına çarptın!',1.5);if(q.hp<=0)killS(q,m.o||null)}}}
    if(m.hp<=0){M.splice(i,1);mineBoom(m,m.o)}}
  mt-=dt;if(mt<=0){mt=3;if(M.length<MCAP)spawnBase()}}
const canSplit=m=>true;
// ===== Şahin sınıfı: güçlenme / silah seçimi =====
const GENK=['n','r','s','d'],LUK=[['n','r','d','x'],['n','s','d','x'],['n','r','d','x'],['n','r','d','x']];
const GENN={n:'Ek Namlu',r:'Seri Ateş',s:'Hızlı Mermi',d:'Keskin Uç'},XN=['Soğutma','Delme','Ek Sekme','Güdüm'],LNN=['Seri Tüfek','İğne Yağmuru','Sekme Mermisi','Mini Roket Sürüsü'];
const pkOf=s=>s.human?((s.up.n&7)|((s.up.r&7)<<3)|((s.up.s&7)<<6)|((s.up.d&7)<<9)|((s.up.x&7)<<12)|(((s.wl+1)&7)<<15)|(((s.ev+1)&7)<<18)|(((s.fin+1)&7)<<21)|((s.up.e&7)<<24)):0;
function lvPick(s,L){if(!s.human)return;if(L>=1&&L<=3)s.pend.push('g');else if(L===4)s.pend.push('w');else if(L>=5&&L<=8)s.pend.push('l');else if(L===9)s.pend.push('v');else if(L>=10&&L<=13)s.pend.push('m');else if(L===14)s.pend.push('f')}
function sendPick(s){if(!s.human)return;if(s.pend.length)send(s,{t:'c',k:s.pend[0],L:s.wl,p:s.pend.length,v:s.ev});else send(s,{t:'c',k:null})}
function applyPick(s,i){if(!s.pend.length||!(i>=0&&i<=3))return;const k=s.pend[0];let nm='';
  if(k==='g'){const key=GENK[i];s.up[key]=Math.min(key==='n'?3:7,s.up[key]+1);nm=GENN[key]}
  else if(k==='w'){s.wl=i;nm=LNN[i]}
  else if(k==='v'){s.ev=i;nm=EVN[s.wl][i]}
  else if(k==='f'){s.fin=i;nm=FNN[s.wl][i]}
  else if(k==='m'){const key=MK[i];s.up[key]=Math.min(7,s.up[key]+1);nm=MN[i]}
  else{let key=LUK[s.wl][i];if(key==='n'&&s.up.n>=3)key=LUK[s.wl].includes('r')?'s':'r';s.up[key]=Math.min(key==='n'?3:7,s.up[key]+1);nm=key==='x'?XN[s.wl]:GENN[key]}
  s.pend.shift();const d=S[s.lv];ringfx(s.x,s.y,d.LW*.75,'#ffd166',.55,4);ringfx(s.x,s.y,d.LW*.45,'#fff',.35,3);flash(s.x,s.y,d.LW*.7,'#fff3c4',.22);sparks(s.x,s.y,'#ffd166',18,240,.55);
  note(s,nm+' kazandın!',2.2);sendPick(s)}
const EVN=[['Kızgın Namlu','Çifte Atış','Delici Kurşun','Zırh Delici'],['Çok Delici','Yelpaze','Mıknatıs İğne','Dikenli İğne'],['Zincir Sekme','Büyük Küre','Patlayan Küre','Hızlı Sekme'],['İkiz Roket','Ağır Başlık','Çevik Roket','Kümelenen Füze']];
const FNN=[['Gatling Cehennemi','Yaylım Topu','Mızrak Yağmuru','Ağır Makineli'],['İğne Sağanağı','Hayalet İğne','Parçalı Yağmur','Keskin Nişancı'],['Sonsuz Sekme','Ağır Küre','Dalga Küre','Çarpışan Yıldız'],['Roket Bataryası','Yıkım Füzesi','Akıllı Sürü','Zincir Patlama']];
const MK=['r','d','s','e'],MN=['Seri Ateş','Keskin Uç','Hızlı Mermi','Evrim Gücü'];
const EVM=[[{hm:.55},{fan:2,fw:.1,fdm:.7},{pn:2,dm:1.1},{dm:1.5,cd:1.15,sp:1.2}],[{pn:3},{fan:3,fw:.16,fdm:.6},{h:1,ht:2.5},{sp2:2}],[{bn:2},{dm:1.4,bn:1},{exb:70},{sp:1.4,cd:.8,bn:1}],[{fan:2,fw:.12,fdm:.75},{ex:70,dm:.9},{ht:3,sp:1.3},{sp2:3}]];
const FNM=[[{cd:.7,dm:.9},{burst:1},{pn:3,dm:1.3},{dm:2,cd:1.3,ex:60}],[{cd:.6,pn:2},{pn:99,dm:1.2},{sp2:3,fan:2,fw:.14,fdm:.7},{dm:3,sp:1.6,cd:1.6,pn:99}],[{bn:5},{dm:2,cd:1.3,ex:90},{sb:2},{rh:6,bn:2}],[{cd:.65,dm:1.2},{ex:150,dm:1.8,cd:1.4},{ht:8,fan:3,fw:.2,fdm:.55},{ex:100,sp2:4}]];
const FALL=[1,.8,.65,.55,.48,.42,.38,.35];
function sMods(s){const m={cd:1,dm:1,sp:1,life:1,cnt:0,pn:0,bn:0,ht:0,ex:0,exb:0,fan:1,fw:.1,fdm:1,sp2:0,sb:0,rh:0,hm:.5,h:0,burst:0},L=s.wl;if(L<0)return m;
  for(const o of[s.ev>=0?EVM[L][s.ev]:null,s.fin>=0?FNM[L][s.fin]:null]){if(!o)continue;for(const k in o){const v=o[k];if(k==='cd'||k==='dm'||k==='sp'||k==='life')m[k]*=v;else if(k==='cnt'||k==='pn'||k==='bn'||k==='ht')m[k]+=v;else if(k==='fdm')m[k]=Math.min(m[k],v);else m[k]=Math.max(m[k],v)}}
  if(s.ev>=0&&s.ev===s.fin)m.dm*=1.15;const e=s.up.e||0;m.dm*=1+.15*e;m.ex*=1+.12*e;m.exb*=1+.12*e;m.pn+=m.pn>0?Math.floor(e/2):0;m.bn+=m.bn>0?Math.floor(e/2):0;return m}
function splitB(b,n){n=n||b.sp2;if(!(n>0))return;b.sp2=0;const sp=Math.hypot(b.vx,b.vy)*.9,a0=Math.atan2(b.vy,b.vx);
  for(let k=0;k<n;k++){const a=a0+(k-(n-1)/2)*.6;B.push({x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:.55,o:b.o,dm:b.dm*.5,c:b.c,r:null,hs:new Set(),sh:b.sh,skip:b.lt,h:b.h,ht:b.ht})}
  sparks(b.x,b.y,b.c||'#fff',6,200,.3)}
const SPT=[{cd:.5,dm:.5,sp:1,life:.9},{cd:.87,dm:.75,sp:1.7,life:.8},{cd:1.05,dm:1,sp:.85,life:1.7},{cd:1.5,dm:1.15,sp:.55,life:2.2}];
function sahin(s){if(time<(s.sf||0))return;if(B.length>700)return;const u=s.up,L=s.wl,d=S[s.lv],c=Math.cos(s.a),n=Math.sin(s.a),m=sMods(s);
  let cd=.3,dm=2*(1+.35*s.lv),sp=760,life=.9;
  if(L>=0){const p=SPT[L];cd*=p.cd;dm*=p.dm;sp*=p.sp;life=p.life}
  cd*=Math.pow(.85,u.r)*Math.pow(.95,s.auto)*m.cd;dm*=Math.pow(1.2,u.d)*Math.pow(1.1,s.auto)*m.dm;sp*=Math.pow(1.25,u.s)*m.sp;life*=m.life;
  if(L===0){const dt2=time-(s.hl||0);s.heat=Math.max(0,(s.heat||0)-dt2*.8);cd*=1-(.4+(m.hm>.5?m.hm-.5:0))*s.heat;s.heat=Math.min(1,s.heat+.05*(1+.4*u.x));s.hl=time}
  s.sf=time+cd;const cnt=Math.min(4,1+u.n+m.cnt),per=cnt*m.fan+(m.burst?1:0),fl=per/40;if(s.sf-time<fl){const ratio=fl/Math.max(.001,s.sf-time);dm*=Math.pow(Math.min(4,ratio),.7);s.sf=time+fl}
  const ord=[...Array(cnt).keys()].sort((a,b)=>Math.abs(a-(cnt-1)/2)-Math.abs(b-(cnt-1)/2));
  s.vc=(s.vc||0)+1;
  for(let i=0;i<cnt;i++){const off=Math.max(-1.2,Math.min(1.2,(i-(cnt-1)/2)*.38)),bd=dm*FALL[ord.indexOf(i)]*(m.fan>1?m.fdm:1),
      ba=s.a+(cnt>4?(i-(cnt-1)/2)*.05:0)+(L===0?rnd(-.04,.04):L===3?rnd(-.1,.1):0),ox=s.x+c*d.LW*.4-n*off*d.r,oy=s.y+n*d.LW*.4+c*off*d.r;
    for(let j=0;j<m.fan;j++){const ang=ba+(j-(m.fan-1)/2)*m.fw,b={x:ox,y:oy,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,l:life,o:s,dm:bd,c:s.col,r:null,hs:new Set(),sh:L+1};
      let pn=m.pn,bn=m.bn,hh=m.h,ht=m.ht;if(L===1)pn+=1+u.x;if(L===2)bn+=2+u.x;if(L===3){hh=1;ht+=3+u.x*1.2}if(hh){b.h=true;b.ht=ht||3}
      if(pn>0)b.pn=pn;if(bn>0)b.bn=bn;if(m.ex)b.ex=m.ex;if(m.exb)b.exb=m.exb;if(m.sp2)b.sp2=m.sp2;if(m.sb)b.sb=m.sb;if(m.rh)b.rh=m.rh;
      B.push(b)}
    if(i===0||cnt<4)muz(ox,oy,s.col,{k:'b'})}
  if(m.burst&&s.vc%6===0){for(let k=0;k<5;k++){const ang=s.a+(k-2)*.2;B.push({x:s.x+c*d.LW*.4,y:s.y+n*d.LW*.4,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,l:life,o:s,dm:dm*.8,c:s.col,r:null,hs:new Set(),sh:L+1})}ringfx(s.x+c*d.LW*.5,s.y+n*d.LW*.5,d.LW*.3,s.col,.25,3)}}
function bounceB(b){const t=b.lt;if(!t)return;let nx=b.x-t.x,ny=b.y-t.y;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const dp=b.vx*nx+b.vy*ny;b.vx-=2*dp*nx;b.vy-=2*dp*ny;
  const rad=(t.r!==undefined?t.r:S[t.lv].r)+8;b.x=t.x+nx*rad;b.y=t.y+ny*rad;b.bn--;b.dm*=1.15;b.skip=t;b.lt=null;if(b.exb)exp(b.x,b.y,{o:b.o,r:{ex:b.exb,dm:b.dm*.5}});if(b.sb>0)splitB(b,b.sb);if(b.rh){b.h=true;b.ht=b.rh}sparks(b.x,b.y,b.c||'#fff',5,180,.25)}


function flee(b,tx,ty,d){let fx=-tx/d,fy=-ty/d;const e=380,wx=Math.max(0,(Math.abs(b.x)-(R-e))/e),wy=Math.max(0,(Math.abs(b.y)-(R-e))/e),sk=Math.hypot(b.vx,b.vy)<S[b.lv].sp*.3,q=b.dg||1;
  fx-=Math.sign(b.x)*wx*1.8;fy-=Math.sign(b.y)*wy*1.8;
  if(wx>.25||wy>.25||sk){fx+=(-ty/d)*q*1.3;fy+=(tx/d)*q*1.3}
  if(wx>.25&&wy>.25&&sk){fx=-Math.sign(b.x)+(-ty/d)*q;fy=-Math.sign(b.y)+(tx/d)*q}
  const l=Math.hypot(fx,fy)||1;return[fx/l,fy/l]}
const nd=s=>0;
const dwid=s=>S[s.lv].LW*.26*DRONES[Math.max(0,nd(s)-1)].rel;
function dpos(s,k,n){const a=time*1.6+k*6.283/n,d=S[s.lv],r=Math.max(d.LW,d.LH)*.5+dwid(s)*.75;return[s.x+Math.cos(a)*r,s.y+Math.sin(a)*r]}
function dfire(s){if(time<(s.dnf||0))return;s.dnf=time+(s.bot?.7:.5);const n=nd(s);
  for(let k=0;k<n;k++){const[x0,y0]=dpos(s,k,n),fw=dwid(s)*.45,x=x0+Math.cos(s.a)*fw,y=y0+Math.sin(s.a)*fw;B.push({x,y,vx:Math.cos(s.a)*720,vy:Math.sin(s.a)*720,l:.8,o:s,dm:1.5+n*.5,c:s.col,r:null})}}
function home(b,dt){if(b.ht&&b.o&&b.o.human&&b.o.in&&b.o.in.ax!==undefined){const tx=b.o.in.ax,ty=b.o.in.ay;if(b.sh===4&&(tx-b.x)**2+(ty-b.y)**2<14400){b.l=0;return}const sp=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),df=((Math.atan2(ty-b.y,tx-b.x)-a+3*Math.PI)%(2*Math.PI))-Math.PI,na=a+df*Math.min(1,dt*(b.ht||3));b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;return}let m=450*450,t=null;for(const q of A){const d=(q.x-b.x)**2+(q.y-b.y)**2;if(d<m){m=d;t=q}}
  for(const q of ships())if(q!==b.o&&q.hp>0){const d=(q.x-b.x)**2+(q.y-b.y)**2;if(d<m){m=d;t=q}}
  if(!t)return;const sp=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),df=((Math.atan2(t.y-b.y,t.x-b.x)-a+3*Math.PI)%(2*Math.PI))-Math.PI,na=a+df*Math.min(1,dt*(b.ht||3));b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp}
function chain(s,x,y,w){const hit=new Set(),pts=[[x,y]];let px=x,py=y,dm=w.dm;
  for(let j=0;j<=w.j;j++){let m=(j?240:w.rng)**2,t=null;
    for(const q of A)if(!hit.has(q)){const d=(q.x-px)**2+(q.y-py)**2;if(d<m){m=d;t=q}}
    for(const q of ships())if(q!==s&&q.hp>0&&!hit.has(q)){const d=(q.x-px)**2+(q.y-py)**2;if(d<m){m=d;t=q}}
    if(!t)break;hit.add(t);pts.push([t.x,t.y]);px=t.x;py=t.y;t.hp-=dm;dm*=.85;t.hf=time+.14;sparks(t.x,t.y,s.col,6,220,.3);sparks(t.x,t.y,'#fff',3,180,.2);flash(t.x,t.y,16,s.col,.14);
    if(t.hp<=0){if(t.lv===undefined)killA(t,s);else killS(t,s)}}
  if(pts.length>1){const jp=[];for(let j=0;j<pts.length-1;j++)jp.push(...jag(pts[j],pts[j+1]));jp.push(pts[pts.length-1]);Z.push({pts:jp,l:.24,m:.24,c:s.col,w:3});const jp2=[];for(let j=0;j<pts.length-1;j++)jp2.push(...jag(pts[j],pts[j+1]));jp2.push(pts[pts.length-1]);Z.push({pts:jp2,l:.18,m:.18,c:'#fff',w:1.4})}}
function nova(s,w){const x=s.x,y=s.y,ex=w.ex;flash(x,y,ex*.9,'#fff',.14);flash(x,y,ex*1.1,s.col,.25);ringfx(x,y,ex,s.col,.5,9);ringfx(x,y,ex*.65,'#fff',.35,4);sparks(x,y,s.col,24,ex*2.2,.5);
  for(const q of M)if((q.x-x)**2+(q.y-y)**2<(ex+q.r)**2)feed(q,{o:s,dm:w.dm});
  for(const q of A)if((q.x-x)**2+(q.y-y)**2<(ex+q.r)**2){q.hp-=w.dm;q.hf=time+.12;if(q.hp<=0)killA(q,s)}
  for(const q of ships())if(q!==s&&q.hp>0&&(q.x-x)**2+(q.y-y)**2<(ex+S[q.lv].r)**2){q.hp-=w.dm;q.hf=time+.16;if(q.hp<=0)killS(q,s)}}
function beam(s,x,y,a,w){const dx=Math.cos(a),dy=Math.sin(a),L=w.len;
  const seg=(px,py,r)=>{const t=(px-x)*dx+(py-y)*dy;if(t<0||t>L+r)return false;const cx=x+dx*t-px,cy=y+dy*t-py;return cx*cx+cy*cy<(r+w.wd)**2};
  for(const q of A)if(seg(q.x,q.y,q.r)){q.hp-=w.dm;q.hf=time+.1;{const t=Math.max(0,(q.x-x)*dx+(q.y-y)*dy)-q.r*.6;hitBeam(x+dx*t,y+dy*t,a,s.col,w.dm);chips(x+dx*t,y+dy*t,1,RC[q.k][1],100,3)}if(q.hp<=0)killA(q,s)}
  for(const m of M.slice())if(seg(m.x,m.y,m.r))feed(m,{o:s,vx:dx,vy:dy,dm:w.dm});
  for(const q of ships())if(q!==s&&q.hp>0&&seg(q.x,q.y,S[q.lv].r*.9)){q.hp-=w.dm;q.hf=time+.14;{const t=Math.max(0,(q.x-x)*dx+(q.y-y)*dy)-S[q.lv].r*.7;hitBeam(x+dx*t,y+dy*t,a,s.col,w.dm)}if(q.hp<=0)killS(q,s)}
  Z.push({x,y,x2:x+dx*L,y2:y+dy*L,l:.2,m:.2,c:s.col,w:w.wd});flash(x,y,w.wd*4+10,'#fff',.1);flash(x,y,w.wd*7+14,s.col,.16)}
function exp(x,y,b){const ex=b.r.ex,dm=b.r.dm;fireball(x,y,ex*.75,.55);fireball(x+rnd(-ex*.3,ex*.3),y+rnd(-ex*.3,ex*.3),ex*.5,.45,.05);flash(x,y,ex*1.3,'#fff',.14);ringfx(x,y,ex,'#ffb347',.35,5);sparks(x,y,'#ffd27a',16,320,.5);chips(x,y,4,'#555',200,4);puff(x,y,ex*.6,'#2a2a30',.8,.35);
  for(const q of M)if((q.x-x)**2+(q.y-y)**2<(ex+q.r)**2)feed(q,{o:b.o,dm:dm});
  for(const q of A)if((q.x-x)**2+(q.y-y)**2<(ex+q.r)**2){q.hp-=dm;q.hf=time+.12;if(q.hp<=0)killA(q,b.o)}
  for(const q of ships())if(q!==b.o&&q.hp>0&&(q.x-x)**2+(q.y-y)**2<(ex+S[q.lv].r)**2){q.hp-=dm;q.hf=time+.16;if(q.hp<=0)killS(q,b.o)}}
function miniBoom(x,y){fireball(x,y,24,.35);flash(x,y,34,'#fff',.1);ringfx(x,y,30,'#ffb347',.25,3);sparks(x,y,'#ffd27a',8,240,.35)}
function fire(s){dfire(s);const d=S[s.lv],c=Math.cos(s.a),n=Math.sin(s.a);s.nf=s.nf||[];
  d.w.forEach((w,i)=>{if(time<(s.nf[i]||0))return;s.nf[i]=time+w.cd*(s.bot?1.3:1);
    for(const[y,an]of w.g){const a=s.a+an,ox=s.x+c*d.LW*.4-n*y*d.r,oy=s.y+n*d.LW*.4+c*y*d.r,rk=w.k==='r',v=rk?300:720;
      muz(ox,oy,s.col,w);if(w.k==='l')beam(s,ox,oy,a,w);else if(w.k==='c')chain(s,ox,oy,w);else if(w.k==='s')nova(s,w);else if(w.k==='h'||w.k==='p')B.push({x:ox,y:oy,vx:Math.cos(a)*(w.k==='h'?420:260),vy:Math.sin(a)*(w.k==='h'?420:260),l:2.3,o:s,dm:w.dm,c:s.col,r:null,h:w.k==='h',pc:w.k==='p',hs:new Set()});
      else B.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rk?1.5:.9,o:s,dm:rk?0:w.dm,c:s.col,r:rk?w:null})}})}
function sparks(x,y,c,n,spd=220,life=.35,dir=null,spread=6.283){for(let i=0;i<n;i++){const a=dir===null?rnd(0,6.283):dir+rnd(-spread/2,spread/2),v=rnd(.3,1)*spd;fxp({t:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:rnd(.6,1)*life,c,lw:rnd(1.2,2.6)})}}
function chips(x,y,n,c,spd=160,sz=5,dl=0){for(let i=0;i<n;i++){const a=rnd(0,6.283),v=rnd(.3,1)*spd;fxp({t:'ch',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rnd(0,6),vr:rnd(-9,9),l:0,m:rnd(.6,1.1),c,s:rnd(.5,1)*sz,dl})}}
function puff(x,y,r,c,l=.6,a=.5,dl=0){fxp({t:'pf',x,y,r,c,l:0,m:l,a,vx:rnd(-25,25),vy:rnd(-25,25),dl})}
function flash(x,y,r,c='#fff',l=.18,dl=0){fxp({t:'fl',x,y,r,c,l:0,m:l,dl})}
function ringfx(x,y,r,c,l=.4,lw=4,dl=0){fxp({t:'rg',x,y,r,c,l:0,m:l,lw,dl})}
function fireball(x,y,r,l=.6,dl=0){fxp({t:'fb',x,y,r,l:0,m:l,vx:rnd(-25,25),vy:rnd(-25,25),dl})}
function jag(a,b){const out=[],n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/22)),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
  for(let i=0;i<n;i++){const t=i/n,o=i?rnd(-9,9):0;out.push([a[0]+dx*t-dy/L*o,a[1]+dy*t+dx/L*o])}return out}
function hitA(x,y,a,b){if(B.length>250&&Math.random()<.6)return;sparks(x,y,'#ffe2a8',3+Math.min(6,Math.round(b.dm*.6)),200,.3);chips(x,y,2,RC[a.k][(Math.random()*3)|0],110,3.5);flash(x,y,7+b.dm*.5,'#fff',.1)}
function hitS(x,y,s,b){if(B.length>250&&Math.random()<.6)return;const c=b.c||'#fff',ang=Math.atan2(-(b.vy||0),-(b.vx||1));sparks(x,y,c,4+Math.min(8,Math.round(b.dm*.7)),240,.3,ang,2.2);sparks(x,y,'#fff',2,180,.2,ang,2.6);flash(x,y,9+b.dm*.7,c,.12);ringfx(x,y,10+b.dm*.8,c,.2,2)}
function hitBeam(px,py,a,c,dm){sparks(px,py,c,6,260,.3,a+Math.PI,2.6);sparks(px,py,'#fff',3,200,.2,a+Math.PI,2.2);flash(px,py,10+dm*.4,c,.1)}
function muz(x,y,c,w){flash(x,y,7+(w.k==='l'?8:0)+(w.k==='r'?4:0),c,.07)}
function shipBoom(s){const d=S[s.lv],R0=d.LW*.55,pc=SHIPS[s.lv].col,cl=`rgb(${pc[0]},${pc[1]},${pc[2]})`,dk=`rgb(${pc[0]*.55|0},${pc[1]*.55|0},${pc[2]*.55|0})`;
  flash(s.x,s.y,R0*2.4,'#fff',.24);ringfx(s.x,s.y,R0*2.6,'#ffb86b',.6,7);ringfx(s.x,s.y,R0*1.6,'#fff',.38,3);
  fireball(s.x,s.y,R0*1.3,.8);
  const nf=5+Math.floor(s.lv*.9);
  for(let i=0;i<nf;i++){const a=rnd(0,6.283),r=rnd(0,R0*.8),dl=rnd(.04,.5);fireball(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,rnd(.35,.65)*R0,rnd(.4,.7),dl);if(i%2)flash(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,R0*.7,'#ffe6b0',.1,dl)}
  sparks(s.x,s.y,'#ffd27a',30+s.lv*4,200+R0*3,.7);sparks(s.x,s.y,'#fff',14,260+R0*2,.45);sparks(s.x,s.y,s.col,14+s.lv,220+R0*2,.6);
  chips(s.x,s.y,10+s.lv*2,cl,120+R0*2.2,3+R0*.07);chips(s.x,s.y,6+s.lv,dk,100+R0*2,2.5+R0*.06);chips(s.x,s.y,4,'#ffb347',140+R0,2.5);
  for(let i=0;i<4+Math.floor(s.lv/2);i++)puff(s.x+rnd(-R0,R0)*.6,s.y+rnd(-R0,R0)*.6,rnd(.5,.9)*R0,'#23232b',rnd(.9,1.5),.45,rnd(.1,.4))}
const BC=['#ff7a59','#ffc857','#b388ff','#7bd88f','#ff8fb1','#6fb7ff','#4dd0e1','#c0ca33','#f06292','#ffa726'],BN=['Nova','Vega','Orion','Lyra','Rigel','Altair','Sirius','Deneb','Polaris','Atlas'];
const rnd=(a,b)=>a+Math.random()*(b-a);
const lvOf=xp=>{let l=0;while(l<14&&xp>=T[l+1])l++;return l};
function mkA(){const r=rnd(10,26);return{k:(Math.random()*4)|0,hf:0,x:rnd(-R+60,R-60),y:rnd(-R+60,R-60),r,hp:r*.45,rot:rnd(0,6),vr:rnd(-.5,.5),dx:rnd(-8,8),dy:rnd(-8,8),v:Array.from({length:9},(_,i)=>[Math.cos(i/9*6.283)*rnd(.75,1.1),Math.sin(i/9*6.283)*rnd(.75,1.1)])}}
function mkShip(bot,xp,col,name){const lv=lvOf(xp);return{x:rnd(-R+200,R-200),y:rnd(-R+200,R-200),vx:0,vy:0,a:rnd(-3,3),xp,lv,hp:HP[lv],cd:0,bot,col,name,t:0,tg:null,err:0,rt:0,hf:0,up:{n:0,r:0,s:0,d:0,x:0,e:0},wl:-1,ev:-1,fin:-1,pend:[],auto:0,heat:0}}
function gain(s,n){if(s.hp<=0)return;s.xp+=n;const l=lvOf(s.xp);if(l>s.lv){for(let L=s.lv+1;L<=l;L++)lvPick(s,L);s.lv=l;s.hp=HP[l];sendPick(s);ringfx(s.x,s.y,S[l].LW*.9,'#5ee7ff',.5,5);flash(s.x,s.y,S[l].LW*.8,'#bff3ff',.2);sparks(s.x,s.y,'#5ee7ff',14,200,.5);if(s.human)note(s,S[l].n+' gemisine evrildin!',2.5);}}
function boom(x,y,c,n){sparks(x,y,c,Math.max(2,Math.round(n*.8)),200,.45)}
function killA(a,o){{const rc=RC[a.k];chips(a.x,a.y,7+Math.round(a.r/4),rc[1],150,3+a.r*.12);chips(a.x,a.y,5,rc[0],120,2.5+a.r*.1);chips(a.x,a.y,3,rc[2],100,3);puff(a.x,a.y,a.r*1.1,'#8a8590',.7,.4);sparks(a.x,a.y,'#ffe2a8',6,180,.35);flash(a.x,a.y,a.r*1.5,'#fff',.1);ringfx(a.x,a.y,a.r*1.6,'#c9c2d0',.28,2)}if(o.hp>0)gain(o,Math.max(1,Math.round(a.r/6*(1-o.lv*.035))));resp(a)}
function killS(s,o){shipBoom(s);if(o){const bn=12+Math.floor(s.xp*.5)+Math.max(0,s.lv-o.lv)*10+(s===leader?100+Math.floor(s.xp*.5):0);if(o.human)note(o,(s===leader?'Lideri yok ettin! +':'Gemi yok ettin! +')+bn+' XP',2.5);gain(o,bn)}
  if(s.human)send(s,{t:'d',l:s.lv});else s.rt=3}
function move(s,mx,my,dt){const d=S[s.lv],k=Math.min(1,dt*5),sp=d.sp*(time<(s.sl||0)?.5:1)*(s.nb||1);s.vx+=(mx*sp-s.vx)*k;s.vy+=(my*sp-s.vy)*k;
  s.x=Math.max(-R+d.r,Math.min(R-d.r,s.x+s.vx*dt));s.y=Math.max(-R+d.r,Math.min(R-d.r,s.y+s.vy*dt))}
const tf=s=>s.lv>=9?1-(.2+(s.lv-9)*.06):1;
function turn(s,t,dt){const d=((t-s.a+3*Math.PI)%(2*Math.PI))-Math.PI;s.a+=d*Math.min(1,dt*9*tf(s))}
function ai(b,dt){
  b.t-=dt;if(time>(b.dgT||0)){b.dgT=time+rnd(1.2,2.5);b.dg=Math.random()<.5?-1:1}
  if(b.t<=0){b.t=.5;b.err=rnd(-.15,.15);b.mt=Math.random()<.7;b.tg=null;
    {let m0=650*650;for(const q of ships())if(q!==b&&q.hp>0){const d=(q.x-b.x)**2+(q.y-b.y)**2;if(d<m0){m0=d;b.tg=q}}}
    if(leader&&leader!==b&&leader.hp>0&&bots.indexOf(b)%2===0&&(leader.x-b.x)**2+(leader.y-b.y)**2<900*900)b.tg=leader;
    if(!b.tg)
    {let m=1e18;for(const a of A){const d=(a.x-b.x)**2+(a.y-b.y)**2;if(d<m){m=d;b.tg=a}}}}
  const t=b.tg;
  if(!t||t.hp<=0){b.t=0;move(b,0,0,dt);return}
  const tx=t.x-b.x,ty=t.y-b.y,d=Math.hypot(tx,ty)||1;let mx=0,my=0,fr=false,lock=0,aim=Math.atan2(ty,tx)+b.err;
  if(t.lv!==undefined){if(t.lv>b.lv&&t!==leader){[mx,my]=flee(b,tx,ty,d);fr=d<500;
      if(t.lv>=5&&b.lv<t.lv){let m=null,md=750*750;for(const q of M){const e=(q.x-b.x)**2+(q.y-b.y)**2;if(e<md){md=e;m=q}}
        if(m){const dx=m.x-t.x,dy=m.y-t.y,dl=Math.hypot(dx,dy)||1,ex=m.x+dx/dl*125-b.x,ey=m.y+dy/dl*125-b.y,el=Math.hypot(ex,ey);
          if(el>40){mx=ex/el;my=ey/el;fr=false;aim=Math.atan2(m.y-b.y,m.x-b.x);lock=1}
          else{mx=my=0;aim=Math.atan2(m.y-b.y,m.x-b.x);fr=true;lock=1}}}}else{if(d>260){mx=tx/d;my=ty/d}fr=d<600}}
  else{if(d>t.r+110){mx=tx/d;my=ty/d}fr=d<420}
  turn(b,aim,dt*(lock?4:.8));move(b,mx*.85,my*.85,dt);if(lock&&fr&&Math.abs((((aim-b.a)%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI)>.1)fr=false;if(fr)fire(b)
}
const BX=[0,2,6,12,25,0,4,9,18,35],HC=['#5ee7ff','#ffd166','#ff6b9d','#7bd88f','#b388ff','#ff9f43','#4dd0e1','#e8f1ff','#f06292','#c0ca33','#6fb7ff','#ffa726'];
const ships=()=>[...humans,...bots];
const send=(s,o)=>{const c=s.ws;if(c&&c.readyState===1)c.send(JSON.stringify(o))};
const note=(s,x,d)=>send(s,{t:'m',x,d});
function resp(a){Object.assign(a,mkA());evs.push(['a',[a.id,a.k,a.x,a.y,a.r,a.rot,a.vr,a.dx,a.dy]])}
function adjustBots(){const tg=0;
  while(bots.length<tg){const i=bots.length,b=mkShip(true,BX[i%10],BC[i%10],BN[i%10]);b.id=nextId++;bots.push(b)}
  while(bots.length>tg)bots.pop();rosterDirty=true}
function init(){for(let i=0;i<1320;i++){const a=mkA();a.id=i;A.push(a)}for(let i=0;i<MCAP;i++)spawnBase();adjustBots()}
function step(dt){
  time+=dt;leader=null;let bx=-1;for(const s of ships())if(s.hp>0&&s.lv>=5&&s.xp>bx){bx=s.xp;leader=s}mines(dt);
  for(const s of humans){if(s.hp<=0)continue;const i=s.in;let mx=i.x,my=i.y;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
    if(i.c){if(Math.hypot(mx,my)>.25)turn(s,i.a,dt)}else if(s.lv>=9)turn(s,i.a,dt);else s.a=i.a;
    if(s.nit===undefined)s.nit=1;if(!i.n)s.nlock=false;let nb=1;
    if(i.n&&!s.nlock&&s.nit>0&&(mx||my)){nb=1.6;s.nit-=dt/3;if(s.nit<=0){s.nit=0;s.nlock=true}}else s.nit=Math.min(1,s.nit+dt/10);
    s.nb=nb;move(s,mx,my,dt);s.cd-=dt;if(i.f)sahin(s)}
  for(const b of bots){
    if(b.hp<=0){b.rt-=dt;if(b.rt<=0)Object.assign(b,mkShip(true,0,b.col,b.name));continue}
    b.cd-=dt;ai(b,dt)
  }
  for(const a of A){a.x+=a.dx*dt;a.y+=a.dy*dt;a.rot+=a.vr*dt;
    if(Math.abs(a.x)>R-20)a.dx*=-1;if(Math.abs(a.y)>R-20)a.dy*=-1}
  for(let i=B.length-1;i>=0;i--){
    const b=B[i];if(b.r){b.vx*=1+dt*.5;b.vy*=1+dt*.5}if(b.h)home(b,dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if(b.bn>0){if(Math.abs(b.x)>R){b.vx*=-1;b.x=Math.sign(b.x)*R;b.bn--}if(Math.abs(b.y)>R){b.vy*=-1;b.y=Math.sign(b.y)*R;b.bn--}}const to=b.l<=0;let hit=to;
    if(!hit)for(const m of M){if(b.skip===m)continue;if((m.x-b.x)**2+(m.y-b.y)**2<(m.r+(b.pc?14:3))**2){if(b.pc){if(b.hs.has(m))continue;b.hs.add(m)}feed(m,b);hit=!b.pc;b.lt=m;if(!b.pc)break}}
    if(!hit)for(const a of A){if(b.skip===a)continue;if((a.x-b.x)**2+(a.y-b.y)**2<(a.r+(b.pc?14:3))**2){if(b.pc){if(b.hs.has(a))continue;b.hs.add(a)}a.hp-=b.dm;a.hf=time+.1;hitA(b.x,b.y,a,b);hit=!b.pc;b.lt=a;if(a.hp<=0)killA(a,b.o);if(!b.pc)break}}
    if(!hit)for(const s of ships()){if(s===b.o||s.hp<=0||b.skip===s)continue;
      if((s.x-b.x)**2+(s.y-b.y)**2<(S[s.lv].r*.95+(b.pc?14:0))**2){if(b.pc){if(b.hs.has(s))continue;b.hs.add(s)}s.hp-=b.dm;s.hf=time+.14;hitS(b.x,b.y,s,b);hit=!b.pc;b.lt=s;if(s.hp<=0)killS(s,b.o);if(!b.pc)break}}
    if(hit&&!to&&b.lt){if(b.sp2>0)splitB(b);if(b.pn>0){b.pn--;b.skip=b.lt;b.lt=null;hit=false}else if(b.bn>0){bounceB(b);hit=false}}
    if(hit){if(b.ex)exp(b.x,b.y,{o:b.o,r:{ex:b.ex,dm:b.dm*.6}});if(b.r)exp(b.x,b.y,b);else if(b.h)miniBoom(b.x,b.y);B.splice(i,1)}
  }
}
const r0=Math.round,r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const rep=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*100)/100:v;
const roster=()=>ships().map(s=>[s.id,s.name,s.col,s.bot?1:0]);
const initMsg=()=>JSON.stringify({t:'init',A:A.map(a=>[a.id,a.k,r0(a.x),r0(a.y),r1(a.r),r2(a.rot),r2(a.vr),r2(a.dx),r2(a.dy)]),ro:roster()});
let sn=0;
function broadcast(){
  sn++;const all=ships();
  const S_=JSON.stringify(all.map(s=>[s.id,r1(s.x),r1(s.y),r0(s.vx),r0(s.vy),r2(s.a),s.lv,Math.max(0,r0(s.hp)),s.xp,r2(s.hf||0),r2(s.sl||0),s.nb>1?1:0,r2(s.nit===undefined?1:s.nit),pkOf(s)]));
  const M_=JSON.stringify(M.map(m=>[r0(m.x),r0(m.y),Math.max(0,r0(m.hp)),r2(m.hf||0)]));
  const H_=JSON.stringify(A.filter(a=>a.hf>time).map(a=>[a.id,r2(a.hf)]));
  const P_=sn%45===0?JSON.stringify(A.map(a=>[a.id,r0(a.x),r0(a.y),r2(a.rot)])):'null';
  const E_=JSON.stringify(evs,rep);evs=[];
  const ro=rosterDirty?JSON.stringify(roster()):null;rosterDirty=false;
  const head='{"t":"s","T":'+r2(time)+',"L":'+(leader?leader.id:0)+',"S":'+S_+',"M":'+M_+',"H":'+H_+',"P":'+P_+',"E":'+E_+(ro?',"ro":'+ro:'')+',"B":';
  for(const c of wss.clients){if(c.readyState!==1)continue;
    const p=c.player,cx=p?p.x:leader?leader.x:0,cy=p?p.y:leader?leader.y:0,bl=[];
    for(const b of B){if(Math.abs(b.x-cx)<1500&&Math.abs(b.y-cy)<1500)bl.push([r0(b.x),r0(b.y),r0(b.vx),r0(b.vy),(b.r?1:0)|(b.h?2:0)|(b.pc?4:0)|(b.sh===2?8:0)|(b.sh===3?16:0),b.dm,b.c])}
    c.send(head+JSON.stringify(bl,rep)+'}')}
}
const gz=zlib.gzipSync(fs.readFileSync(path.join(__dirname,'index.html')),{level:9});
let gz3=null,thr=null;try{gz3=zlib.gzipSync(fs.readFileSync(path.join(__dirname,'index3d.html')),{level:9});thr=fs.readFileSync(path.join(__dirname,'node_modules','three','build','three.module.min.js'))}catch(e){console.log('3D dosyaları yok:',e.message)}
const srv=http.createServer((q,r)=>{
  if(q.url==='/health'){r.writeHead(200);r.end('ok');return}
  if(q.url.startsWith('/three.js')){if(!thr){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'public, max-age=86400'});r.end(thr);return}
  if(q.url.startsWith('/3d')){if(!gz3){r.writeHead(404);r.end('3D yok');return}const h3={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'};
    if(/gzip/.test(q.headers['accept-encoding']||'')){h3['Content-Encoding']='gzip';r.writeHead(200,h3);r.end(gz3)}else{r.writeHead(200,h3);r.end(zlib.gunzipSync(gz3))}return}
  const h={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'};
  if(/gzip/.test(q.headers['accept-encoding']||'')){h['Content-Encoding']='gzip';r.writeHead(200,h);r.end(gz)}
  else{r.writeHead(200,h);r.end(zlib.gunzipSync(gz))}
});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
wss.on('connection',ws=>{
  ws.player=null;ws.send(initMsg());
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}
    if(!m||typeof m!=='object')return;
    if(m.t==='j'){
      let p=ws.player;
      if(p&&p.hp>0)return;
      if(!p&&humans.length>=12){ws.send('{"t":"full"}');return}
      const nm=String(m.n||'').replace(/[<>&"'\\]/g,'').trim().slice(0,14);
      if(!p){const used=new Set(humans.map(h=>h.col)),col=HC.find(c=>!used.has(c))||HC[0];
        p=mkShip(false,0,col,'');p.id=nextId++;p.human=true;p.ws=ws;humans.push(p);ws.player=p;p.name=nm||'Oyuncu'+p.id;adjustBots()}
      else Object.assign(p,mkShip(false,0,p.col,nm||p.name));
      p.name=nm||p.name;p.cls=0;p.nit=1;p.nb=1;p.nlock=false;p.in={x:0,y:0,a:p.a,f:0,c:0,n:0};rosterDirty=true;
      ws.send(JSON.stringify({t:'w',id:p.id}));send(p,{t:'c',k:null});
    }else if(m.t==='i'){const p=ws.player;if(!p||p.hp<=0)return;
      const f=v=>Number.isFinite(+v)?+v:0;
      p.in={x:Math.max(-1,Math.min(1,f(m.x))),y:Math.max(-1,Math.min(1,f(m.y))),a:f(m.a),f:m.f?1:0,c:m.c?1:0,n:m.n?1:0,ax:f(m.ax),ay:f(m.ay)};
      if(!p.in.c&&p.lv<9)p.a=p.in.a
    }else if(m.t==='k'){const p=ws.player;if(!p||p.hp<=0)return;applyPick(p,m.i|0)
    }else if(m.t==='p'){ws.send(JSON.stringify({t:'q',c:m.c}))}
  });
  ws.on('close',()=>{const p=ws.player;if(p){const i=humans.indexOf(p);if(i>=0)humans.splice(i,1);adjustBots()}});
  ws.on('error',()=>{});
});
init();
let last=Date.now(),tk=0;
setInterval(()=>{const now=Date.now();let dt=Math.min(.066,(now-last)/1000);last=now;
  if(wss.clients.size===0)return;
  step(dt);if(++tk%2===0)broadcast()},33);
srv.listen(process.env.PORT||3000,()=>console.log('Asteroit Evrimi sunucusu hazir: port',process.env.PORT||3000));
