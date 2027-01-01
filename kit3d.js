// index.html icinden araclar/kit.js ile cikarildi, elle degistirme
const FINISH=[null,
  {m:v=>{const q=.62*v**1.45;return[q*.96,q*.95,q*1.04]},w:v=>[v*.62,v*.4,v*.36]},
  {m:v=>{const q=Math.min(1,1.12*v**.86);return[q,q*.985,q*.95]},w:v=>{const q=.5+.62*Math.min(1,v*2.1)**.6;return[q*.98,q*.9,q*.74]}},
  {m:v=>{const q=1.3*v**.86;return[q*1.02,q*.76,q*.3]},w:v=>[v*1.15,v*.46,v*.36]}];
{const D_=new Float32Array(6),de=(a,b,c,d,e,f)=>{D_[0]=a;D_[1]=b;D_[2]=c;D_[3]=d;D_[4]=e;D_[5]=f;return D_},s=Math.sin;
FINISH.push(
  {m:v=>{const q=1.02*v**1.05;return[q*.42,q*.54,q*.86+.03]},w:v=>[v*.5,v*.36,v*.38]},
  {m:v=>{const q=1.18*v**.9;return[q*1.08,q*.62,q*.42]},w:v=>[v*.62,v*.36,v*.26]},
  {m:v=>{const q=1.05*v**.95;return[q*.93,q*.95,q*1.02]},w:v=>[v*.8,v*.42,v*.26],d:(x,y)=>{const w=x*.34+2.300*s(y*.11+1.300*s(x*.09))+1.200*s(y*.27+x*.13),l=s(w*2.100),q=.66+.46*(l>0?l**.6:-((-l)**.6)*.55+.1),n=.86+.2*s(y*.5+3*s(x*.21));return de(q,q,q*1.03,n,n,n)}},
  {m:v=>{const q=.8*v**1.250;return[q*.95,q*.8,q*.82]},w:v=>[v*1.350,v*.3,v*.28],d:(x,y)=>{const a=7,r=Math.floor(y/(a*.5)),u=((x+(r%2?a/2:0))%a+a)%a-a/2,w=y-r*a*.5,q=Math.hypot(u,w-1)/a,e=q>.44&&q<.54?1:0,k_=.62+.75*Math.max(0,.55-q)*1.500;return e?de(1.500,1.050,.5,1.500,2.600,1):de(1,1,1,k_,k_,k_)}},
  {m:v=>{const q=Math.min(1,1.250*v**.8);return[q*.97,q*.99,q*1.03]},w:v=>{const q=.55+.5*Math.min(1,v*2)**.6;return[q,q,q]},d:(x,y)=>{const a=x*.09+1.500*s(y*.05)+s(x*.05+y*.08);return de(1,1,1,.94+.075*s(a*2),.92+.06*s(a*2+2.100),.95+.07*s(a*2+4.200))}},
  {m:v=>{const q=Math.min(1,1.120*v**.86);return[q,q*.98,q*.98]},w:v=>{const q=.42+.62*Math.min(1,v*2)**.7;return[q,q,q]},d:(x,y)=>{const u=((x*.75+y)%22+22)%22;return u<9?de(1,1,1,.95,.16,.16):u<11?de(1,1,1,.28,.62,.4):de(1,1,1,1.020,.98,.94)}}
);
// Altin kakma, Kurukafa, Yilan derisi. X, Y: ayni yer butun silahin resminde, desen oynayan parcalarda kaymasin; yan = yandan resim (kabza yukarida durur)
const A=Math.abs,f=Math.floor,md=(x,a)=>((x%a)+a)%a,st=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},duz=(a,b)=>v=>{const q=a+b*Math.min(1,v*2)**.6;return[q,q,q]};
const dal=(x,y,a)=>{const X=md(x,a)-a/2,Y=md(y,a)-a/2,t=(f(x/a)+f(y/a))%2?1:-1,r=Math.hypot(X,Y),q=A(md(r/a*2.600-Math.atan2(Y,X*t)/6.283,1)-.5);return r<=a*.05?1:r<a*.5?st(.17,.07,q):st(.12,.03,A(md((x+y)/a,1)-.5))*.6};
FINISH.push(
  {m:v=>{const q=Math.min(1,.55*v**1.100);return[q,q,q*1.080]},w:duz(.45,.6),d:(x,y,X,Y)=>{const k=dal(X,Y,22),o=1-k,u=1-k*.9;return de(o+2.500*k,o+1.750*k,o+.62*k,u+.774*k,.93*u+.558*k,.8*u+.252*k)}},
  {m:v=>{const q=.62*v**1.150;return[q,q,q*1.050]},w:duz(.5,.55),d:(x,y,X,Y,yan)=>{const a=25,r=f(Y/a),u=A(md(X+(r%2?a/2:0),a)-a/2),U=md(X+(r%2?a/2:0),a)-a/2,v=(md(Y,a)-a/2)*(yan?-1:1),
    e=(Math.hypot(u/8.200,(v+2)/7.400)<1||u<4.600&&v>2&&v<9.200)&&Math.hypot((u-3.400)/2.300,(v+1)/2.500)>=1&&!(u<(v-1.600)*.55&&v<4.600&&v>1.800)&&!(v>6.300&&A(md(u+1,2.200)-1.100)<.32),t=.96+.05*s(U*1.300)*s(v*.9);return e?de(1,1,1,t,.94*t,.82*t):de(1,1,1,.13,.11,.13)}},
  {m:v=>{const q=.95*v**.95;return[q,q*.86,q*.62]},w:duz(.42,.66),d:(x,y,X,Y)=>{const a=7,g=st(.36,.48,Math.max(A(md((X+Y)/a,1)-.5),A(md((X-Y)/a,1)-.5))),m=A(md(X,30)-15)+A(md(Y,30)-15),t=1.080-.5*g,z=(1-.28*g)*(m>8&&m<12.500?.55:1);return m<8?de(z,z,z,.72*t,.56*t,.32*t):m<12.500?de(z,z,z,.22*t,.14*t,.09*t):m<15.500?de(z,z,z,.95*t,.86*t,.62*t):de(z,z,z,.56*t,.42*t,.24*t)}}
);
// Gumus yilan: kara abanoz kabzanin ustunde kabartma gumus yilan
FINISH.push({yilan:1,m:v=>{const q=1.02*v**1.080;return[q*.74,q*.78,q*.92]},w:v=>{const q=.1+.42*v;return[q*.98,q*.86,q*.84]}});
}
function yilanBoya(z,yol_,boy){
  const M=yol_.length-1;z.lineCap='round';
  const daire=(x,y,r,f)=>{z.fillStyle=f;z.beginPath();z.arc(x,y,r,0,7);z.fill()},nr=i=>{const A=yol_[Math.max(0,i-2)],B=yol_[Math.min(M,i+2)],d=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return[(B[0]-A[0])/d,(B[1]-A[1])/d]};
  for(const [x,y,r] of yol_)daire(x+r*.35,y+r*.4,r*1.250,'#00000030');
  for(const [x,y,r] of yol_)daire(x,y,r*1.160,'#17141d');
  for(const [x,y,r] of yol_)daire(x,y,r,'#5d6172');
  for(const [x,y,r] of yol_)daire(x-r*.16,y-r*.18,r*.76,'#9ca2b3');
  for(const [x,y,r] of yol_)daire(x-r*.26,y-r*.3,r*.36,'#dfe4ef');
  // scales: little crossed nicks over the back
  z.strokeStyle='#3a3b4a90';for(let i=16,d=0;i<M-10;){const [x,y,r]=yol_[i],[u,v]=nr(i);z.lineWidth=Math.max(.5,r*.13);z.beginPath();for(const m of[-1,1]){z.moveTo(x+u*r*.35,y+v*r*.35);z.lineTo(x-v*r*.8*m-u*r*.15,y+u*r*.8*m-v*r*.15)}z.stroke();i+=Math.max(2,Math.round(r*.85/(boy/M)))}
  // head: a flat arrow with two red eyes and a forked tongue
  {const [x,y,r]=yol_[0],[u,v]=nr(1),b=r*1.750;z.save();z.translate(x,y);z.transform(-u,-v,v,-u,0,0);
    z.strokeStyle='#d8323c';z.lineWidth=Math.max(.8,r*.2);z.beginPath();z.moveTo(b*1.1,0);z.lineTo(b*1.550,0);z.lineTo(b*1.850,-b*.2);z.moveTo(b*1.550,0);z.lineTo(b*1.850,b*.2);z.stroke();
    const bas_=(s,f)=>{z.fillStyle=f;z.beginPath();z.moveTo(b*1.250*s,0);z.bezierCurveTo(b*1.150*s,-b*.45*s,b*.4,-b*.72*s,-b*.1,-b*.74*s);z.bezierCurveTo(-b*.6*s,-b*.6*s,-b*.6*s,-b*.3*s,-b*.7*s,0);z.bezierCurveTo(-b*.6*s,b*.3*s,-b*.6*s,b*.6*s,-b*.1,b*.74*s);z.bezierCurveTo(b*.4,b*.72*s,b*1.150*s,b*.45*s,b*1.250*s,0);z.fill()};
    bas_(1.130,'#17141d');bas_(1,'#666a7b');bas_(.78,'#aab0c0');z.strokeStyle='#3a3b4a';z.lineWidth=Math.max(.5,b*.07);z.beginPath();z.moveTo(b*.85,-b*.1);z.lineTo(-b*.1,-b*.2);z.moveTo(b*.85,b*.1);z.lineTo(-b*.1,b*.2);z.stroke();z.fillStyle='#f4f7fd';z.beginPath();z.ellipse(b*.25,0,b*.5,b*.09,0,0,7);z.fill();
    for(const m of[-1,1]){z.fillStyle='#17141d';z.beginPath();z.ellipse(b*.42,m*b*.4,b*.2,b*.15,-m*.4,0,7);z.fill();z.fillStyle='#ff3b3b';z.beginPath();z.ellipse(b*.44,m*b*.4,b*.13,b*.09,-m*.4,0,7);z.fill()}z.restore()}
}
const $=i=>document.getElementById(i);
const cv=$('c');
let GL2=null;
let g=GL2||cv.getContext('2d');
const D=Math.PI/180;
const TAKIM={30:{ad:'Siyah Takım',c:'#23222b',kra:'#17161d',yaka:'c',mendil:'#fbf4e6',pa:'#23222b'},
 31:{ad:'Mafya Babası',c:'#26304f',kra:'#a81f2a',yaka:'s',cift:1,cizgi:1,mendil:'#a81f2a',pa:'#26304f',pc:1},
 32:{ad:'Beyaz Smokin',c:'#f1e7d3',yaka:'sal',ipek:'#1b1820',pap:'#1b1820',gul:1,pa:'#1f1c25'},
 33:{ad:'Ekose Yelekli',c:'#8a5f3c',kra:'#2f5a45',yaka:'c',kare:1,yelek:'#6d4529',zincir:1,mendil:'#d9a441',pa:'#6d4a30'},
 34:{ad:'Frak',c:'#1d1b24',yaka:'s',ipek:'#2e2b38',pap:'#fbf4e6',yelek:'#f3ead8',frak:1,mendil:'#fbf4e6',pa:'#1d1b24'},
 35:{ad:'Bordo Kadife',c:'#6e1730',kra:'#d6a63c',yaka:'sal',ipek:'#241019',gom:'#1f1a22',kadife:1,altin:1,mendil:'#d6a63c',pa:'#1f1a22'},
 36:{ad:'Gri Redingot',c:'#6b6d78',kra:'#4a2f63',yaka:'c',yelek:'#3a3a46',uzun:1,zincir:1,pa:'#3b3b47',pc:1},
 37:{ad:'Zümrüt Şov',c:'#14584a',pap:'#17161d',yaka:'s',ipek:'#0f1f1d',isle:1,altin:1,mendil:'#e6c25a',pa:'#17161d'}};
let W=0;
let H=0;
let k=10;
let st='menu';
const K3KIT=()=>({mix,clothPattern,coatArt,newSkirt,rose,beadBand,FINISH,yilanBoya,tuval(cv,hazir,ciz){const e=g;g=cv.getContext('2d');hazir(g);const inside=(d,f)=>{g.save();g.clip(pathOf(d));f();g.restore()},E=(c,x,y,p,q=p)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,p,q,0,0,7);g.fill()};try{ciz({white:false,F:inkF,S:inkS,D:inkD,E,inside,q:g},g)}finally{g=e}}});
const X=d=>W/2+d*k;
const Y=d=>H*.5-d*k;
const PATHS=new Map();
const pathOf=d=>{let q=PATHS.get(d);if(!q){if(PATHS.size>6000)PATHS.clear();PATHS.set(d,q=GL2?Object.assign(new Path2D(d),{d}):new Path2D(d))}return q};
const GOLD='#ffc65c';
function clothPattern(cut,S){
    if(cut>29)return takimDesen(S,TAKIM[cut]);
    if(cut===14){let a='',b='';for(let x=-22;x<=22;x+=5.4)a+=`M${x} 10L${x} 84`;for(let y=12;y<84;y+=5.4)b+=`M-24 ${y}L24 ${y}`;S('#1d1218aa',2,a);S('#1d1218aa',2,b);S('#ffe9c466',.45,a.replace(/M(\S+)/g,(m,x)=>'M'+(+x+2.7)).replace(/L(\S+)/g,(m,x)=>'L'+(+x+2.7)));S('#ffe9c466',.45,[...Array(14)].map((_,i)=>`M-24 ${14.7+i*5.4}L24 ${14.7+i*5.4}`).join(''))}
    if(cut===17){const z=(y,c,w,q)=>{let p='';for(let i=0,x=-22;x<=22;x+=2.2,i++)p+=`${i?'L':'M'}${x} ${y+(i%2?q:-q)}`;S(c,w,p)};
      for(const y of[73,52]){S('#b3261e',5.4,`M-24 ${y}L24 ${y}`);z(y,'#ffd98a',1,1.5);S('#f6e3c0',.6,`M-24 ${y+3}L24 ${y+3}M-24 ${y-3}L24 ${y-3}`)}z(62.5,'#f6e3c0',1.1,1.6);z(59.6,'#ffc65c',.7,1.6);z(65.4,'#ffc65c',.7,1.6)}
    if(cut===18){let a='';for(let y=44;y<80;y+=5.2)a+=`M-24 ${y}Q0 ${y-2} 24 ${y}`;S('#00000055',.8,a);S('#ffffff2e',1,a.replace(/M-24 (\S+?)Q0 (\S+) 24 (\S+?)(?=M|$)/g,(m,p,q,s)=>`M-24 ${+p-1.5}Q0 ${+q-1.5} 24 ${+s-1.5}`))}
    if(cut===19){let a='',b='';for(let y=40,n=0;y<82;y+=3,n++)for(let x=-21+(n%2?1.7:0);x<21;x+=3.4){a+=`M${x} ${y+1.6}Q${x+.2} ${y-.9} ${x+1.7} ${y-1}Q${x+3.2} ${y-.9} ${x+3.4} ${y+1.6}`;b+=`M${x+1} ${y+.5}L${x+2.2} ${y+.5}`}S('#0d160daa',.5,a);S('#b9d29a55',.6,b)}
}
function rose({F,S,E},x,y,q,c='#d0352b'){
  const d=mix(c,'#2b1420',.45),h=mix(c,'#ffe0d0',.38);
  for(const a of[.5,2.5,4.4]){const X=x+Math.cos(a)*q*1.75,Y=y+Math.sin(a)*q*1.55,n=a+1.57;F('#4f8a4c',`M${x} ${y}Q${x+Math.cos(a)*q+Math.cos(n)*q*.75} ${y+Math.sin(a)*q+Math.sin(n)*q*.75} ${X} ${Y}Q${x+Math.cos(a)*q-Math.cos(n)*q*.75} ${y+Math.sin(a)*q-Math.sin(n)*q*.75} ${x} ${y}Z`)}
  E(d,x,y,q*1.08);for(let i=0;i<5;i++){const a=i*1.2566+.3;E(c,x+Math.cos(a)*q*.5,y+Math.sin(a)*q*.5,q*.56)}
  E(d,x,y,q*.5);E(c,x-q*.05,y+q*.06,q*.4);S(h,q*.17,`M${x-q*.85} ${y+q*.3}Q${x-q*.4} ${y+q*1.02} ${x+q*.3} ${y+q*.88}M${x-q*.24} ${y+q*.08}Q${x} ${y+q*.36} ${x+q*.24} ${y+q*.06}`);
}
function newSkirt(K){const {F,S}=K;
  for(const [y,c,l] of[[8,'#b3261e',5],[13.500,'#d0352b',5]]){let d=`M-20 ${y-3}`,e='';for(let x=-20,n=0;x<20;x+=2.600,n++){d+=`Q${x+1.300} ${y-6} ${x+2.600} ${y-3}`;e+=`M${x+2.600} ${y-2}L${x+2.300} ${y+l-1}`}F(c,d+`L20 ${y+l}Q0 ${y+l-2.500} -20 ${y+l}Z`);S('#00000040',.5,e);S('#ffb8a0',.5,`M-20 ${y+l}Q0 ${y+l-2.500} 20 ${y+l}`)}
  S('#00000050',.7,'M-6 47 Q-7.600 32 -9.400 19 M-2 47 L-3 18 M2 47 L3 18 M6 47 Q7.600 32 9.400 19');S('#4f8a4c',.75,'M-11.600 21 Q-7 27 -9 32 Q-10 36 -7 40 M11.600 21 Q7 27 9 32');
  for(const [x,y,q,c] of[[-8.900,25,2.300,'#d0352b'],[-7.900,34.500,1.900,'#e8806a'],[0,23.400,2.100,'#e8806a'],[8.900,25.400,2.300,'#d0352b'],[4.200,31,1.500,'#d0352b']])rose(K,x,y,q,c)
}
function beadBand({F,S,D,inside},d,x0,x1,y,h,sl=0){inside(d,()=>{F('#f3e8d2',d);g.transform(1,sl,0,1,0,-sl*(x0+x1)/2);for(let x=x0,n=0;x<x1;x+=h*1.250,n++){F(n%2?'#d0352b':'#2f8f8a',`M${x} ${y-h}L${x+h*.625} ${y+h*.7}L${x+h*1.250} ${y-h}Z`);D(n%2?'#ffc65c':'#fff6e6',h*.19,x+h*.625,y-h*.35)}});S('#7d5228',.45,d)}
const INKK={F:(c,d)=>inkF(c,d),S:(c,w,d)=>inkS(c,w,d),E:(c,x,y,q)=>inkD(c,q,x,y)};
const arT=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const takimDesen=(S,o)=>{
  if(o.cizgi)S('#c9d2ea8c',.32,arT(19,i=>`M${-20+i*2.2} 82L${-20+i*2.2+(i-9)*.06} 18`));
  if(o.kare){S('#5b3a2266',1.5,arT(9,i=>`M${-20+i*5} 82L${-20+i*5} 18`)+arT(14,i=>`M-22 ${18+i*5}L22 ${18+i*5}`));S('#e9c58a77',.35,arT(9,i=>`M${-17.5+i*5} 82L${-17.5+i*5} 18`)+arT(14,i=>`M-22 ${20.5+i*5}L22 ${20.5+i*5}`));S('#2f5a4577',.35,arT(9,i=>`M${-18.6+i*5} 82L${-18.6+i*5} 18`))}
  if(o.kadife){S('#ff9ab022',2.6,'M-9.5 74 Q-8 60 -10 40 M8 72 Q9.6 58 8 40 M15 70 Q17 60 16 50');S('#0000002c',1.6,'M-6.4 62 Q-7 52 -5 40 M5.6 60 Q7 50 5.4 39')}
  if(o.isle){let a='',b='';for(let y=20,n=0;y<84;y+=4.6,n++)for(let x=-21+(n%2?2.3:0);x<22;x+=4.6){a+=`M${x} ${y+1.5}L${x+1.1} ${y}L${x} ${y-1.5}L${x-1.1} ${y}Z`;b+=`M${x} ${y}L${x} ${y+.05}M${x+2.3} ${y}L${x+2.3} ${y+.05}`}S('#e6c25a99',.34,a);S('#e6c25acc',.5,b)}
};
function takimBack(o,c){
  const dk=mix(c,'#0c0912',.4);takimDesen(inkS,o);inkS('#00000060',.6,'M0 76 L0 20');inkF(o.ipek||mix(c,'#0c0912',.15),'M-24 90 L24 90 L24 78 Q0 73 -24 78Z');inkS(dk,.5,'M-24 78 Q0 73 24 78 M-7 72 Q-5 60 -7 46 M7 72 Q5 60 7 46');
  if(o.uzun||o.frak){inkS(dk,.7,'M-24 48.6h48');inkD(o.altin||o.frak?GOLD:dk,1,-3.4,47,3.4,47)}
}
function newBack(n,c){if(n>29)return takimBack(TAKIM[n],c);const Y='#e0b060',dk=mix(c,'#1d1830',.35);
  if(n===20){inkS(dk,1,'M-24 65 Q0 61 24 65');inkS(Y,.5,'M-24 64 Q0 60 24 64 M-5 62 L-3.600 46 M5 62 L3.600 46');inkF(dk,'M-24 48h48v-5h-48z');inkS(Y,.5,'M-24 47.300h48')}
  if(n===21){inkS('#00000060',.7,'M0 60 L0 14 M-6 72 L-4 46 M6 72 L4 46');inkD('#ffc65c',1.100,-4,46.500,4,46.500)}
  if(n===22){inkF(mix(c,'#2b1420',.2),'M-24 86 L24 86 L24 67 Q0 60 -24 67Z');inkF('#f3e8d2','M-24 71 Q0 64 24 71 L24 66 Q0 59 -24 66Z');for(let i=-8,x;i<=8;i++){x=i*2.800;const y=61.600+x*x*.0095;inkF(i%2?'#d0352b':'#2f8f8a',`M${x-1.300} ${y+.6}L${x} ${y+4.600}L${x+1.300} ${y+.6}Z`)}let d='';for(let x=-22;x<=22;x+=1.500)d+=`M${x} ${61.500+x*x*.0095}l.2 -6.500`;for(let x=-16;x<=16;x+=1.500)d+=`M${x} 46l.2 -4`;inkS(mix(c,'#2b1420',.4),.8,d)}
  if(n===23){inkS('#4f8a4c',.9,'M0 60 Q-8 70 -11 62 Q-13 55 -8 50 M0 60 Q8 70 11 62 Q13 55 8 50 M0 60 Q-2 52 0 46');rose(INKK,0,61,4.200);for(const m of[-1,1]){rose(INKK,m*8.500,66.500,2.600,'#e8806a');rose(INKK,m*9.500,53,2.400)}inkS('#d8412f',1.200,'M-24 46.500h48')}
}
const mix=(a,b,t)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=n=>Math.round((p>>n&255)+((q>>n&255)-(p>>n&255))*t);return'#'+(f(16)<<16|f(8)<<8|f(0)).toString(16).padStart(6,'0')};
const inkS=(c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(pathOf(d))};
const inkF=(c,d)=>{g.fillStyle=c;g.fill(pathOf(d))};
const inkD=(c,q,...p)=>{g.fillStyle=c;for(let i=0;i<p.length;i+=2){g.beginPath();g.arc(p[i],p[i+1],q,0,7);g.fill()}};
function coatArt(n,c){
  if(n>19)return newBack(n,c);
  const dk=mix(c,'#1d0c15',.4),zig=(y,k,w,q)=>{let p='';for(let i=0,x=-22;x<=22;x+=2.2,i++)p+=`${i?'L':'M'}${x} ${y+(i%2?q:-q)}`;inkS(k,w,p)};
  clothPattern(n,inkS);
  if([0,4,6,10,11,15,16].includes(n))inkS(dk,.6,'M0 74 L0 18');
  if(n===1)inkS('#f6e8d2',1.2,[-20,-16,-12,-8,-4,0,4,8,12,16,20].map(x=>`M${x} 84L${x} 20`).join(''));
  if(n===2){inkF(mix(c,'#2b1420',.2),'M-24 86 L24 86 L24 68 Q12 60 0 64 Q-12 60 -24 68Z');let d='';for(let x=-22;x<=22;x+=1.5)d+=`M${x} ${66-Math.abs(Math.sin(x*.14))*4}l.2 -7`;inkS(mix(c,'#2b1420',.4),.8,d)}
  if(n===3)for(const [y,k,w] of[[66,'#f6e3c0',2.4],[58,'#2f8f8a',5],[52,'#ffc65c',1.6],[44,'#7a2024',4],[37,'#f6e3c0',1.4]]){inkS(k,w,`M-40 ${y}L40 ${y}`);if(w>3)zig(y,'#ffd98a',1,1.4)}
  if(n===4){inkS('#ffc65c',1,'M-9 74 L-7 46 M9 74 L7 46');inkS('#f4ead6',2.4,'M-14 76 L12 44');inkD('#ffc65c',1,-3,48,3,48)}
  if(n===7||n===9){inkS('#ffc65c',.9,'M0 73 Q-9 66 0 58 Q9 66 0 73 M0 58 Q-6 53 0 48 Q6 53 0 58 M-11 72 Q-14 62 -9 52 M11 72 Q14 62 9 52 M-24 46.500 L24 46.500');inkD('#ffc65c',1,0,65.500,-9,51,9,51)}
  if(n===8){zig(70,'#f6e3c0',1.2,1.6);inkS('#27365e',4,'M-24 60 L24 60');zig(60,'#ffc65c',1.1,1.5);zig(51,'#f6e3c0',1.2,1.6)}
  if(n===10)inkS(dk,1,'M-24 66 Q0 61 24 66');
  if(n===11)for(const [x,y,k] of[[-9,62,'#8c3b2a'],[4,52,'#c8902f'],[7,69,'#3f5f86']]){inkF(k,`M${x-4} ${y+4}h8v-8h-8z`);inkS('#f0dcb4',.5,`M${x-5} ${y+2}h2M${x-5} ${y-2}h2M${x+3} ${y+2}h2M${x+3} ${y-2}h2M${x-1} ${y+5}v-2M${x-1} ${y-3}v-2`)}
  if(n===12){inkS('#f6e3c0',.9,[70,65,60,55].map(y=>`M-3 ${y}L3 ${y-4}M3 ${y}L-3 ${y-4}`).join(''));inkS(dk,.7,'M-4 74 L-4 46 M4 74 L4 46')}
  if(n===15){inkS(dk,3.4,'M-7 47.500 L7 47.500');inkD('#ffc65c',1.1,-6,47.500,6,47.500)}
  if(n===16)inkF('#8d8794','M-24 88 L24 88 L24 72 Q0 66 -24 72Z');
}
export{K3KIT};
