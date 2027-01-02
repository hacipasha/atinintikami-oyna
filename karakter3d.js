import * as T from './three.js';
// Atin Intikami: uc boyutlu karakter (Karakter sayfasi). Olculer cizimdeki gibi: ayak y 0, kemer 4.7, omuz 7.6, goz 8.6, sapka tepesi 10.2.
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const INK='#1d0c15',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- malzeme: uc basamakli golge ve siyah kenar
const basamak=new T.DataTexture(Uint8Array.from({length:64},(_,i)=>{const x=i/63;return 96+58*ease(.3,.46,x)+54*ease(.56,.7,x)+47*ease(.8,1,x)}),64,1,T.RedFormat);basamak.minFilter=basamak.magFilter=T.LinearFilter;basamak.needsUpdate=true;
const MZ={},hazir=(k,f)=>MZ[k]||=Object.assign(f(),{userData:{ortak:1}});
const toon=(c,o)=>o?new T.MeshToonMaterial({color:c,gradientMap:basamak,...o}):hazir('t'+(c.isColor?c.getHexString():c),()=>new T.MeshToonMaterial({color:c,gradientMap:basamak}));
const koyul=(c,k)=>new T.Color(c).multiplyScalar(k).getStyle(),acik=(c,k)=>new T.Color(c).lerp(new T.Color('#fff'),k).getStyle();
// siyah kenar: kalinligi noktada yazili, butun parcalar tek seferde cizilir
const KENAR=Object.assign(new T.MeshBasicMaterial({color:INK,side:T.BackSide}),{userData:{ortak:1},onBeforeCompile(s){s.vertexShader='attribute float kal;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*kal;')}});
const doku=(w,h,ciz)=>{const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
// ---- dokular: gri tonlu, rengi malzeme verir; ayni resim kabartma olarak da kullanilir
let rsS=7;const rs=()=>(rsS=(rsS*16807)%2147483647)/2147483647,/* her parca hep ayni yerden baslar: yeniden dikilen kurkun tuyleri yer degistirmesin */rsBas=k=>{rsS=7;for(const c of k)rsS=(rsS*31+c.charCodeAt(0))%2147483646+1},DK={};
const leke=(q,w,n,r,k,a)=>{for(let i=0;i<n;i++){const x=rs()*w,y=rs()*w,R=r*(.4+rs());for(const X of[x-w,x,x+w])for(const Y of[y-w,y,y+w]){if(X<-R||X>w+R||Y<-R||Y>w+R)continue;const G=q.createRadialGradient(X,Y,0,X,Y,R);G.addColorStop(0,`rgba(${k},${a})`);G.addColorStop(1,`rgba(${k},0)`);q.fillStyle=G;q.fillRect(X-R,Y-R,2*R,2*R)}}};
const czg=(q,L,c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();L.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke()};
const CIZ={
  kumas(q,w){q.fillStyle='#f1f1f1';q.fillRect(0,0,w,w);leke(q,w,9,120,'90,80,90',.07);leke(q,w,9,110,'255,255,255',.25);for(let i=-w;i<w*2;i+=4)czg(q,[[i,0],[i+w,w]],i/4&1?'#0000001c':'#ffffff44',1.7);for(let i=0;i<w;i+=4)czg(q,[[0,i],[w,i]],'#00000010',1)},
  kot(q,w){q.fillStyle='#e9e9e9';q.fillRect(0,0,w,w);leke(q,w,8,120,'255,255,255',.35);leke(q,w,5,110,'40,40,70',.08);for(let i=0;i<w;i+=4)czg(q,[[i,0],[i,w]],rs()>.5?`rgba(255,255,255,${rs()*.4})`:`rgba(20,20,50,${rs()*.3})`,2);for(let i=-w;i<w*2;i+=10)czg(q,[[i,0],[i+w,w]],'#1a1a3a1c',3)},
  deri(q,w){q.fillStyle='#ececec';q.fillRect(0,0,w,w);leke(q,w,14,70,'40,20,10',.14);leke(q,w,22,40,'255,250,240',.4);for(let i=0;i<260;i++){const x=rs()*w,y=rs()*w;czg(q,[[x,y],[x+rs()*14-7,y+rs()*10-5],[x+rs()*20-10,y+rs()*16-8]],'#2a140a30',1.6)}for(let i=0;i<14;i++){const x=rs()*w,y=rs()*w;czg(q,[[x,y],[x+rs()*50-25,y+rs()*18-9]],'#fff6e650',2)}},
  kece(q,w){q.fillStyle='#f0f0f0';q.fillRect(0,0,w,w);leke(q,w,8,130,'50,30,20',.09);leke(q,w,9,120,'255,255,255',.3);for(let i=0;i<900;i++){const x=rs()*w,y=rs()*w,a=rs()*6.3;czg(q,[[x,y],[x+Math.cos(a)*7,y+Math.sin(a)*7]],rs()>.5?'#ffffff38':'#20100824',1.4)}},
  sac(q,w){q.fillStyle='#dcdcdc';q.fillRect(0,0,w,w);for(let i=0;i<150;i++){const x=rs()*w,k=rs(),u=2+rs()*6,e=6+rs()*8;for(const X of[x-w,x,x+w]){const L=[];for(let y=0;y<=w;y+=w/8)L.push([X+Math.sin(y/w*6.283+i)*e,y]);czg(q,L,k>.52?`rgba(255,240,225,${.12+rs()*.4})`:`rgba(20,4,0,${.1+rs()*.35})`,u)}}},
  ahsap(q,w){q.fillStyle='#e8e8e8';q.fillRect(0,0,w,w);for(let i=0;i<46;i++){const x=rs()*w,e=4+rs()*8,L=[];for(let y=0;y<=w;y+=w/8)L.push([x+Math.sin(y/w*6.283+i*.4)*e,y]);czg(q,L,rs()>.4?`rgba(40,14,0,${.15+rs()*.4})`:'#fff0dc55',1.5+rs()*4)}},
  celik(q,w){q.fillStyle='#ededed';q.fillRect(0,0,w,w);leke(q,w,16,60,'30,30,50',.2);for(let i=0;i<160;i++){const y=rs()*w;czg(q,[[0,y],[w,y]],rs()>.5?`rgba(255,255,255,${rs()*.4})`:`rgba(10,10,30,${rs()*.22})`,1.5)}},
  orgu(q,w){q.fillStyle='#ececec';q.fillRect(0,0,w,w);leke(q,w,7,120,'60,40,40',.05);for(let i=0;i<w;i+=8){czg(q,[[i,0],[i,w]],'#00000016',2);czg(q,[[0,i],[w,i]],'#00000016',2);czg(q,[[i+4,0],[i+4,w]],'#ffffff40',2)}},
};
const dk=ad=>{if(DK[ad])return DK[ad];const son=rsS;rsBas(ad);DK[ad]=Object.assign(doku(512,512,q=>{q.scale(2,2);q.lineCap='round';CIZ[ad](q,256)}),{userData:{ortak:1},anisotropy:8});rsS=son;return DK[ad]};
// dokulu kumas malzemesi; harita verilirse (cizgili, kareli) doku yalniz kabartma olur
const KAB={kumas:1.5,kot:2.4,deri:3,kece:1.8,sac:5,ahsap:2,orgu:2};
const mal=(c,ad,o)=>{const f=()=>toon(new T.Color(c).multiplyScalar({sac:1.4,kot:1.2,kece:1.16}[ad]||1.14),{map:dk(ad),bumpMap:dk(ad),bumpScale:KAB[ad]||2,...o});return o?f():hazir(ad+c,f)};
const metal=(c,p=60,o)=>{const f=()=>new T.MeshPhongMaterial({color:c,specular:acik(c,.55),shininess:p,map:dk('celik'),...o});return o?f():hazir('m'+p+c,f)};
const MT=5.814;
let AR=null;export const arac=a=>{AR=a};
export function Adam(OPT={}){
// teyel: ince boru, ustunde kesik iplik
const iplik=(c,z)=>hazir('i'+c+z,()=>{const t=doku(4,32,q=>{q.fillStyle=z;q.fillRect(0,0,4,32);q.fillStyle=c;q.fillRect(0,7,4,19)});t.repeat.set(1,9);return toon('#fff',{map:t})});
const teyel=(L,W,m,r=.013)=>deri(boru(L.map(p=>[p.x,p.y,p.z,r]),W,{s:5,X:V(.3,.4,1).normalize()}),m,0);
// kivrimli boru: halkalar siklastirilir, kir(y,aci) yaricapi oynatir
function boruK(N,W,o,kir,k=4){if(HAFIF&&k>3)k=3;
  const Q=[];for(let i=0;i<N.length-1;i++)for(let j=0;j<k;j++)Q.push(N[i].map((_,q)=>{const t=j/k,a=N[Math.max(0,i-1)][q],b=N[i][q],c=N[i+1][q],d=N[Math.min(N.length-1,i+2)][q];return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)}));Q.push(N.at(-1));
  const g=boru(Q,W,o),p=g.attributes.position,s=(o.s||16)+1;for(let i=0;i<Q.length;i++)for(let j=0;j<s;j++){const n=i*s+j,a=j/(s-1)*6.2832,f=1+kir(Q[i][1],a);p.setXYZ(n,Q[i][0]+(p.getX(n)-Q[i][0])*f,p.getY(n),Q[i][2]+(p.getZ(n)-Q[i][2])*f)}
  return yumusat(g)}


// ---- iskelet
const KEM={},KL=[];let KADIN=0,D0={};
function kemik(ad,ata,x,y,z){const b=new T.Bone();b.name=ad;b.userData.w=V(x,y,z);const p=ata?KEM[ata].userData.w:V(0,0,0);b.position.set(x-p.x,y-p.y,z-p.z);if(ata)KEM[ata].add(b);KEM[ad]=b;b.userData.i=KL.length;KL.push(b);return b}
if(OPT.at)atIskelet();else{
kemik('kok',null,0,0,0);kemik('kalca','kok',0,4.7,0);kemik('bel','kalca',0,5.3,0);kemik('gogus','bel',0,6.3,0);kemik('boyun','gogus',0,7.45,0);kemik('bas','boyun',0,7.85,.05);kemik('sapka','bas',0,9.1,0);
for(const [s,m] of[['R',-1],['L',1]]){ // R: kendi sagi
  kemik('omuz'+s,'gogus',m*1.16,7.2,0);kemik('dirsek'+s,'omuz'+s,m*1.45,5.95,0);kemik('bilek'+s,'dirsek'+s,m*1.62,4.58,.06);
  for(let i=0;i<4;i++){const z=.06+[.21,.07,-.07,-.2][i],y=4.58-[.6,.64,.62,.56][i],b=[.27,.3,.28,.22][i];kemik('p'+i+'a'+s,'bilek'+s,m*1.66,y,z);kemik('p'+i+'b'+s,'p'+i+'a'+s,m*1.66,y-b,z);kemik('p'+i+'c'+s,'p'+i+'b'+s,m*1.66,y-b*1.75,z)}
  kemik('bpa'+s,'bilek'+s,m*1.6,4.4,.26);kemik('bpb'+s,'bpa'+s,m*1.55,4.14,.42);kemik('bpc'+s,'bpb'+s,m*1.52,3.93,.46);
  kemik('bacak'+s,'kalca',m*.55,4.6,0);kemik('diz'+s,'bacak'+s,m*.56,2.65,.03);kemik('ayak'+s,'diz'+s,m*.57,.72,-.05);
}
kemik('silah','bilekR',-1.42,3.86,.3);}
const ISK=new T.Skeleton(KL),adam=new T.Group();adam.add(KEM.kok);adam.updateMatrixWorld(true);ISK.calculateInverses();

// ---- geometri: halkalardan boru. halka = {p:[noktalar], w:[[kemik,agirlik]...] ya da nokta->agirlik}
function gevsek(R,{kapa=true,uk=1,vk=1}={}){
  const pos=[],uv=[],si=[],sw=[],ix=[],n=R[0].p.length;
  const ekle=(p,u,v,w)=>{pos.push(p.x,p.y,p.z);uv.push(u,v);const a=(typeof w==='function'?w(p):w||[['kok',1]]).filter(x=>x[1]>.001).sort((x,y)=>y[1]-x[1]).slice(0,4),t=a.reduce((s,x)=>s+x[1],0);for(let i=0;i<4;i++){si.push(a[i]?KEM[a[i][0]].userData.i:0);sw.push(a[i]?a[i][1]/t:0)}return pos.length/3-1};
  let v=0;R.forEach((h,j)=>{if(j)v+=h.p[0].distanceTo(R[j-1].p[0]);for(let i=0;i<=n;i++)ekle(h.p[i%n],i/n*uk,v*vk,h.w)});
  for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,b,c,b,d,c)}
  if(kapa)for(const [j,s] of[[0,1],[R.length-1,0]]){const h=R[j],m=V(0,0,0);h.p.forEach(p=>m.add(p));m.divideScalar(n);const o=ekle(m,.5,.5,h.w),k=pos.length/3;for(let i=0;i<=n;i++)ekle(h.p[i%n],i/n*uk,0,h.w);for(let i=0;i<n;i++)s?ix.push(o,k+i+1,k+i):ix.push(o,k+i,k+i+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(ix);
  // yon: hacim eksi cikarsa ters cevir
  let h=0;const O=V(0,0,0);for(let i=0;i<pos.length;i+=3)O.add(V(pos[i],pos[i+1],pos[i+2]));O.multiplyScalar(3/pos.length);const P=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]).sub(O);for(let i=0;i<ix.length;i+=3)h+=P(ix[i]).dot(P(ix[i+1]).cross(P(ix[i+2])));if(h<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix)}
  return yumusat(g);
}
// ayni yerdeki noktalarin normali ortak: dikis gorunmez, kenar cizgisi yarilmaz
function yumusat(g,sert){
  g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,M=new Map(),k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join();
  for(let i=0;i<p.count;i++){const a=k(i),o=M.get(a)||V(0,0,0);o.add(V(n.getX(i),n.getY(i),n.getZ(i)));M.set(a,o)}for(const o of M.values())o.normalize();
  const g2=sert?g.clone():g,n2=g2.attributes.normal;for(let i=0;i<p.count;i++){const o=M.get(k(i));n2.setXYZ(i,o.x,o.y,o.z)}return g2;
}
let KAP=[];
// parcalar once toplanir, sonra ayni malzemeli olanlar tek ag olur: az cizim, hizli telefon
function deri(g,m,ince=.024,uv){if(typeof uv==='function')uv(g);const a={g,m,ince,userData:{k:{}},visible:true};KAP.push(a);if(ince)a.dis=g;return a}
const tek=(g,b)=>{const n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=b.userData.i;sw[i*4]=1}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g};
function sert(b,g,m,ince=.02,yer,M0){const G=new T.Object3D();if(typeof yer==='function')yer(G);G.updateMatrix();const M=M0?M0.clone().multiply(G.matrix):G.matrix,a={g:tek(g,b),m,ince,userData:{k:{}},visible:true};if(ince)a.dis=tek(yumusat(g,1),b).applyMatrix4(M);g.applyMatrix4(M);KAP.push(a);return a}
function birles(L,kal){let n=0,k=0;for(const [g] of L){n+=g.attributes.position.count;k+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),U1=new Float32Array(n*2),I=new Uint8Array(n*4),W=new Uint8Array(n*4),K=kal&&new Float32Array(n),R=!kal&&L[0][2]&&new Float32Array(n*3),X=new Uint32Array(k);let o=0,q=0;
  for(const [g,w,rn] of L){const a=g.attributes,c=a.position.count;P.set(a.position.array,o*3);N.set(a.normal.array,o*3);if(a.uv)U.set(a.uv.array,o*2);if(a.uv1||a.uv)U1.set((a.uv1||a.uv).array,o*2);I.set(a.skinIndex.array,o*4);{const q=a.skinWeight.array;for(let i=0;i<c;i++){let t=0,m=0;for(let j=0;j<4;j++){const v=Math.round(q[i*4+j]*255);W[(o+i)*4+j]=v;t+=v;if(v>W[(o+i)*4+m])m=j}W[(o+i)*4+m]+=255-t}}if(K)K.fill(w,o,o+c);if(R)for(let i=o;i<o+c;i++){R[i*3]=rn.r;R[i*3+1]=rn.g;R[i*3+2]=rn.b}
    if(g.index)for(let i=0;i<g.index.count;i++)X[q++]=g.index.array[i]+o;else for(let i=0;i<c;i++)X[q++]=i+o;o+=c}
  const g=new T.BufferGeometry(),A=(ad,d,s,n)=>g.setAttribute(ad,new T.BufferAttribute(d,s,n));A('position',P,3);A('normal',N,3);if(!kal){A('uv',U,2);if(R)A('color',R,3);else A('uv1',U1,2)}else A('kal',K,1);A('skinIndex',I,4);A('skinWeight',W,4,true);g.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(X):X,1));if(HAFIF){const bos=function(){this.array=null};for(const q in g.attributes)g.attributes[q].onUpload(bos);g.index.onUpload(bos)}return g}
// ---- hafifletme: cok yakin noktalar tek nokta olur (kurk, sacak), dikisler bozulmaz
const HAFIF=!!(OPT.oyun||OPT.at);
function sade(g,b){
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,N=p.count,ix=g.index?g.index.array:Array.from({length:N},(_,i)=>i);if(ix.length<600)return g;
  const M=new Map(),F=new Map(),AY=new Map(),yr=new Int32Array(N),nk=new Int32Array(N),ilk=[],yk=[];
  for(let e=0;e<N;e++){let i=e;{const y=Math.round(p.getX(e)*4e3)*1e10+Math.round(p.getY(e)*4e3)*1e5+Math.round(p.getZ(e)*4e3),a=AY.get(y);if(a===undefined)AY.set(y,e);else i=a} // ayni yerdeki noktalar ayri dusmesin
    const k=(Math.floor(p.getX(i)/b)+512)*1048576*8+(Math.floor(p.getY(i)/b)+512)*8192+(Math.floor(p.getZ(i)/b)+512)*8+(n.getX(i)>.01?1:0)+(n.getY(i)>.01?2:0)+(n.getZ(i)>.01?4:0);
    let a=M.get(k);if(a===undefined){a=yk.length;yk.push(i);M.set(k,a)}yr[e]=a;i=e;
    const f=a+':'+(u?Math.round(u.getX(i)*3)+','+Math.round(u.getY(i)*3):'');let c=F.get(f);if(c===undefined){c=ilk.length;ilk.push(i);F.set(f,c)}nk[i]=c}
  if(ilk.length>N*.9)return g;const X=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],c=ix[i+1],d=ix[i+2];if(yr[a]!==yr[c]&&yr[c]!==yr[d]&&yr[a]!==yr[d])X.push(nk[a],nk[c],nk[d])}
  const h=new T.BufferGeometry();for(const ad in g.attributes){const q=g.attributes[ad],s=q.itemSize,A=new q.array.constructor(ilk.length*s),kon=ad==='position';ilk.forEach((i,j)=>{const e=kon?yk[yr[i]]:i;for(let r=0;r<s;r++)A[j*s+r]=q.array[e*s+r]});h.setAttribute(ad,new T.BufferAttribute(A,s))}h.setIndex(X);return h}
// oyun sahnelerinde duz ve kumas malzemeler tek malzemedir, renk noktada yazili: 70 cizim yerine 10-15
const ORT=Adam.ORT||={}
const ortM=(t,map)=>ORT[t+(map?map.id:'')]||=Object.assign(t!=='p'?new T.MeshToonMaterial({color:'#fff',vertexColors:true,gradientMap:t==='s'?parilti:basamak,map}):new T.MeshPhongMaterial({color:'#fff',vertexColors:true,specular:'#a8a4a8',shininess:50,map}),{userData:{ortak:1,ort:t}});
// isci cekirdekten gelen paketten aglar
function paketAc(P,L=P.L){P.D||=P.d.map(dokuOku);P.M||=P.m.map(m=>m==='K'?KENAR:m.o?ortM(m.o,m.d<0?null:P.D[m.d]):malOku(m,P.D));
  return L.map(q=>{const g=new T.BufferGeometry();for(const ad in q.at)g.setAttribute(ad,new T.BufferAttribute(...q.at[ad]).onUpload(bos));g.setIndex(new T.BufferAttribute(q.ix,1).onUpload(bos));
    const a=new T.SkinnedMesh(g,P.M[q.m]);a.bind(ISK,new T.Matrix4());a.frustumCulled=false;a.boundingSphere={center:V(0,5,0),radius:20};a.castShadow=a.receiveShadow=q.golge;adam.add(a);return a})}
function ortakM(m){
  if(m.isMeshBasicMaterial||m.transparent||m.side!==0||m.vertexColors)return null;
  if(m.isMeshToonMaterial){if(m.emissive.r+m.emissive.g+m.emissive.b>0||m.map&&!m.map.userData.ortak){m.bumpMap=null;return null}return ortM(m.userData.sl?'s':'t',m.map)}
  if(m.isMeshPhongMaterial&&(!m.map||m.map.userData.ortak)){return ortM('p',m.map)}
  m.bumpMap=null;return null}
const sadeL=(L,b)=>{for(const a of L){const ay=a.dis===a.g;a.g=sade(a.g,b);if(a.dis)a.dis=ay?a.g:sade(a.dis,b)}};
function*bitirG(){ // toplanan parcalardan aglar
  let say=0;const out=[],goz=new Set(GOZ),kap=new Set(KAPAK),agz=new Set(AGIZ),yz=KAP.some(a=>goz.has(a));
  const grup=function*(L){const M=new Map(),r=[],ekle=(g,m,golge)=>{const a=new T.SkinnedMesh(g,m);a.bind(ISK,new T.Matrix4());a.frustumCulled=false;if(HAFIF)a.boundingSphere={center:V(0,5,0),radius:20};a.castShadow=golge;a.receiveShadow=golge;adam.add(a);r.push(a);out.push(a)};
    for(const a of L){const o=HAFIF&&ortakM(a.m),m=o||a.m,e=o?[a.g,0,a.m.color]:[a.g];M.has(m)?M.get(m).push(e):M.set(m,[e])}
    for(const [m,G] of M){ekle(birles(G),m,true);if(HAFIF&&m.map&&!m.map.userData.ortak){const t=m.map;t.anisotropy=2;t.onUpdate=()=>{t.image.width=t.image.height=1}}if(++say%3===0)yield}
    const K=L.filter(a=>a.dis&&a.ince).map(a=>[a.dis,a.ince]);if(K.length){ekle(birles(K,1),KENAR,false);yield}return r};
  yield*grup(KAP.filter(a=>!goz.has(a)&&!kap.has(a)&&!agz.has(a)));
  if(yz){const G=KAP.filter(a=>goz.has(a)),P=KAP.filter(a=>kap.has(a)),Z=KAP.filter(a=>agz.has(a));GOZ=yield*grup(G);KAPAK=yield*grup(P);AGIZ=yield*grup(Z);for(const a of[...KAPAK,...AGIZ])a.visible=false}return out}
function bitir(){const i=bitirG();for(;;){const q=i.next();if(q.done)return q.value}}
const at=o=>{adam.remove(o);o.geometry.dispose();const m=o.material;if(!m.userData.ortak){if(m.map&&!m.map.userData.ortak)m.map.dispose();m.dispose()}};
const halka=(c,rx,rz,o={})=>{const {n=2,s=28,X=V(1,0,0),Z=V(0,0,1),w}=o,p=[];for(let i=0;i<s;i++){const a=i/s*Math.PI*2,q=Math.sin(a),z=-Math.cos(a),e=2/n;p.push(c.clone().addScaledVector(X,rx*Math.sign(q)*Math.abs(q)**e).addScaledVector(Z,rz*Math.sign(z)*Math.abs(z)**e))}return{p,w}};
// yol boyunca boru: noktalar [x,y,z,r1,r2], kesit yola dik
function boru(N,W,o={}){const Q=N.map(a=>V(a[0],a[1],a[2]));return gevsek(N.map((a,i)=>{const t=Q[Math.min(N.length-1,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize(),X=(o.X||V(1,0,0)).clone().addScaledVector(t,-(o.X||V(1,0,0)).dot(t)).normalize(),Z=t.clone().cross(X);return halka(Q[i],a[3],a[4]??a[3],{X,Z,s:o.s||16,n:o.n||2,w:W?W(i,a):null})}),o)}

// ---- parcalar: her biri ayri kurulur, yalniz degisen yenilenir
const top=(b,r,m,x,y,z,i=.012)=>sert(KEM[b],new T.SphereGeometry(r,10,7),m,i,G=>G.position.set(x,y,z));
const cok=(P,d,o={})=>new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:false,...o});
const lat=(L,n=44)=>{const g=new T.LatheGeometry(L.map(a=>new T.Vector2(...a)),n),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*1.6);return g};
const dz=(...L)=>t=>{t=clamp(t,0,1)*(L.length-1);const i=Math.min(L.length-2,Math.floor(t));return lerp(L[i],L[i+1],t-i)};

// govdenin yuzeyi S(x,y,kabart): palto, yaka, gomlek, kravat hepsi bunun ustune serilir
const GOV=[[1.9,1.6,1.08],[2.7,1.5,1.02],[3.1,1.4,.95],[3.5,1.3,.87],[4.2,1.23,.8],[4.9,1.13,.74],[5.6,1.18,.77],[6.3,1.29,.81],[6.85,1.31,.8],[7.2,1.2,.7],[7.45,.92,.58],[7.62,.62,.5]],NS=2.5;
const gov=y=>{y=clamp(y,GOV[0][0],GOV.at(-1)[0]);let i=0;while(i<GOV.length-2&&y>GOV[i+1][0])i++;const a=GOV[i],b=GOV[i+1],t=(y-a[0])/(b[0]-a[0]),q=j=>{const A=GOV[Math.max(0,i-1)][j],D=GOV[Math.min(GOV.length-1,i+2)][j];return .5*(2*a[j]+(b[j]-A)*t+(2*A-5*a[j]+4*b[j]-D)*t*t+(3*a[j]-A-3*b[j]+D)*t**3)};if(!KADIN)return[q(1),q(2)];const bl=Math.exp(-(((y-5.5)/.62)**2)),gg=Math.exp(-(((y-6.55)/.42)**2));return[q(1)*(.92-.12*bl),q(2)*(.95-.1*bl)+.07*gg]};
const S=(x,y,o=0)=>{const [rx,rz]=gov(y),u=clamp(Math.abs(x)/rx,0,.999);return V(x,y,rz*(1-u**NS)**(1/NS)+o)};
const govW=p=>{const a=ease(5.7,4.6,p.y),c=ease(5.6,6.7,p.y),b=Math.max(0,1-a-c),L=ease(4.95,3.8,p.y)*lerp(.4,.86,ease(-.1,.4,p.z)),m=clamp(.5+p.x/1.2,0,1);return[['kalca',a*(1-L)],['bel',b],['gogus',c],['bacakL',a*L*m],['bacakR',a*L*(1-m)]]};
// iki kenar egrisi arasina serilen parca; sinirlari kumasa gomulur
function yama(sol,sag,y0,y1,o,m,{ny=14,nx=6,ince=.016,W=govW,Y=S,uk=1,vk=1}={}){
  const R=[];for(let j=-1;j<=ny+1;j++){const t=clamp(j/ny,0,1),y=lerp(y0,y1,t),a=sol(t),b=sag(t),ust=[],alt=[];for(let i=0;i<=nx;i++){const x=lerp(a,b,i/nx);ust.push(Y(x,y,j<0||j>ny?-.03:o));alt.unshift(Y(x,y,-.05))}R.push({p:[...ust,...alt],w:W})}
  return deri(gevsek(R,{uk,vk}),m,ince)}
// onu acik kumas kabugu: ara(y) yarim aciklik; d govdeden disari
function kabuk(y0,y1,d,ara,m,{N=60,ny=27,uk=7,vk=1,ince=.022,kal=.05,arka,dal=1,kab,uv}={}){
  if(HAFIF){N=Math.round(N*.7);ny=Math.round(ny*.7)}const R=[];for(let j=0;j<=ny;j++){const y=lerp(y0,y1,j/ny),[rx,rz]=gov(y),g=ara(y),dis=[],ic=[],A=Math.asin(clamp(g/(rx+d),0,.99)**(NS/2));
    for(let i=0;i<=N;i++){const a=lerp(A,Math.PI*2-A,i/N),kv=dal*(.03*Math.sin(a*9+Math.sin(y*2)*.8)*ease(4.7,3,y)+.016*Math.sin(y*17+Math.abs(Math.sin(a))*7)*Math.exp(-(((y-5.35)/.5)**2))*ease(.3,.8,Math.abs(Math.sin(a)))),s=Math.sin(a),c=Math.cos(a),e=2/NS,P=q=>V((rx+q)*Math.sign(s)*Math.abs(s)**e,arka&&j===0?y+arka(a):y,(rz+q)*Math.sign(c)*Math.abs(c)**e);dis.push(P(d+kv+(kab?kab(y):0)));ic.unshift(P(d+kv-kal))}
    R.push({p:[...dis,...ic],w:govW})}
  return deri(gevsek(R,{uk:uk*2,vk}),m,ince,uv)}
const cizgili=(c,l,n)=>doku(64*n/4,8,(q,w,h)=>{q.fillStyle=c;q.fillRect(0,0,w,h);q.fillStyle=l;const a=w/n;for(let i=0;i<n;i++)q.fillRect(i*a+a*.42,0,a*.12,h);q.fillStyle='#ffffff12';for(let i=0;i<w;i+=4)q.fillRect(i,(i/4%2)*4,2,4)});
const kareli=(c)=>{const t=doku(128,128,(q)=>{q.fillStyle=c;q.fillRect(0,0,128,128);q.fillStyle='#3a201466';q.fillRect(20,0,30,128);q.fillRect(0,20,128,30);q.fillStyle='#ffdca066';q.fillRect(88,0,7,128);q.fillRect(0,88,128,7)});return t};
const isli=(c)=>doku(128,128,q=>{q.fillStyle=c;q.fillRect(0,0,128,128);q.strokeStyle='#c9ad55';q.lineWidth=5;for(const [x,y] of[[64,64],[0,0],[128,0],[0,128],[128,128]]){q.beginPath();q.moveTo(x,y-34);q.lineTo(x+24,y);q.lineTo(x,y+34);q.lineTo(x-24,y);q.closePath();q.stroke();q.fillStyle='#e6c25a';q.beginPath();q.arc(x,y,6,0,7);q.fill()}});
const kab=(ad,k)=>({bumpMap:dk(ad),bumpScale:k||KAB[ad]});
const desen=(c,o)=>o.cizgi?toon('#fff',{map:cizgili(c,acik(c,.5),4),...kab('kumas')}):o.kare?toon('#fff',{map:kareli(c),...kab('orgu')}):o.isle?toon('#fff',{map:isli(c),...kab('kumas')}):mal(c,'kumas');
const kravat=c=>doku(64,64,q=>{q.fillStyle=c;q.fillRect(0,0,64,64);q.strokeStyle=acik(c,.4);q.lineWidth=9;for(let i=-1;i<3;i++){q.beginPath();q.moveTo(-8,i*40+30);q.lineTo(72,i*40);q.stroke()}});

function papyon(c,puan,z=.17){
  const m=puan?toon('#fff',{map:doku(64,64,q=>{q.fillStyle=c;q.fillRect(0,0,64,64);q.fillStyle='#fff6e6';for(const [x,y] of[[16,16],[48,48]]){q.beginPath();q.arc(x,y,8,0,7);q.fill()}})}):toon(c);if(m.map)m.map.repeat.set(3,3);
  const o=S(0,7.3,z);for(const s of[-1,1])sert(KEM.gogus,cok([[0,-.07],[s*.16,-.13],[s*.42,-.2],[s*.46,-.08],[s*.45,.1],[s*.41,.21],[s*.16,.13],[0,.07]],.1,{bevelEnabled:true,bevelSize:.02,bevelThickness:.025,bevelSegments:2}),m,.014,G=>{G.position.copy(o);G.position.z-=.05;G.rotation.set(-.12,s*.22,0)});
  sert(KEM.gogus,new T.SphereGeometry(.1,14,10),m,.014,G=>{G.position.copy(o);G.position.z+=.03;G.scale.set(.85,1.05,.8)})}

const govWi=L=>i=>govW(L[i]);
function dugme(b,p,m){sert(KEM[b],new T.CylinderGeometry(.075,.082,.035,16),m,.01,G=>{G.position.copy(p);G.rotation.x=Math.PI/2});sert(KEM[b],new T.TorusGeometry(.055,.012,6,16),m,0,G=>{G.position.copy(p);G.position.z+=.02});for(const q of[-1,1])sert(KEM[b],new T.SphereGeometry(.011,6,4),toon('#2b1420'),0,G=>{G.position.copy(p);G.position.x+=q*.018;G.position.z+=.02})}
function gomlekK(D,o){ // gomlek, pantolon beli, boyun, yaka
  const g=mal(o.gom,'orgu'),yk=o.takim;
  const R=[];for(let j=0;j<=16;j++){const y=lerp(4.7,7.6,j/16),[a,b]=gov(y);const dr=D.tk?1:lerp(1,.55,ease(7.12,7.5,y));R.push({...halka(V(0,y,0),(a-.09)*dr,(b-.08)*lerp(1,dr,.6),{n:NS,s:40}),w:govW})}deri(gevsek(R),g,0);
  if(yk){deri(gevsek([[7.3,.5,.46],[7.5,.47,.44],[7.72,.43,.42]].map(a=>({...halka(V(0,a[0],.02),a[1],a[2]),w:[['boyun',.5],['gogus',.5]]}))),g);
    for(const m of[-1,1])sert(KEM.gogus,cok([[0,.1],[m*.42,.2],[m*.5,-.02],[m*.3,-.34]],.045),g,.014,G=>{G.position.set(0,7.52,.5);G.rotation.set(-.42,m*.42,0)})}
  else{yama(()=>-.015,()=>.015,5.9,7.4,-.045,toon(koyul(o.gom,.7)),{ince:0,nx:1});for(const y of[6.15,6.55])top('gogus',.05,toon('#a9854f'),0,y,S(0,y).z-.03,.01)}
  deri(gevsek([[7.2,.34,.36],[7.7,.35,.36],[8,.36,.4]].map((a,i)=>({...halka(V(0,a[0],.02),a[1],a[2]),w:[['bas',i/2],['boyun',1-i/2]]}))),toon(D.ten),0);
}
function kollar(D,kum,man,dug,o={}){
  for(const [s,m] of[['R',-1],['L',1]]){
    const w=y=>{const o=ease(7.45,6.75,y),d=ease(6.35,5.6,y);return[['gogus',1-o],['omuz'+s,o*(1-d)],['dirsek'+s,o*d]]};
    deri(boruK([[.72,7.28,0,.18],[.9,7.27,0,.28],[1.09,7.13,0,.34],[1.21,6.88,0,.355],[1.31,6.5,0,.34],[1.39,6.15,.01,.32],[1.43,5.95,.01,.315],[1.47,5.7,.02,.305],[1.53,5.35,.03,.295],[1.58,4.98,.04,.29],[1.61,4.72,.05,.3]].map(a=>[a[0]*m,...a.slice(1)]),(i,a)=>w(a[1]),{s:30,uk:3.5},(y,a)=>.035*Math.sin(y*15+Math.cos(a)*2.2)*Math.exp(-(((y-5.95)/.38)**2))+.026*Math.sin(y*21+Math.sin(a)*1.6)*Math.exp(-(((y-5.15)/.24)**2))+.012*Math.sin(y*12+a*2)*Math.exp(-(((y-6.9)/.25)**2))),o.res?kolRes(o):kum,.024,o.res&&(g=>kolUV(g,m)));
    {const L=[];for(let i=0;i<=14;i++){const a=i/14*6.283;L.push(V(m*(1.6+.343*Math.sin(a)),4.92,.045+.343*Math.cos(a)))}if(!dug&&!o.teyelsiz)teyel(L,()=>[['dirsek'+s,1]],iplik(acik(D.palto[0],.42),koyul(D.palto[0],.62)))}
    const L=dug?[[1.6,4.86,.045,.26],[1.61,4.78,.05,.325],[1.635,4.5,.06,.335],[1.64,4.46,.06,.29]]:[[1.58,5.03,.04,.26],[1.585,4.98,.045,.33],[1.63,4.52,.06,.345],[1.64,4.46,.06,.29]];
    deri(boru(L.map(a=>[a[0]*m,...a.slice(1)]),()=>[['dirsek'+s,1]],{s:20}),man,.022);
    if(dug)for(let i=0;i<3;i++)top('dirsek'+s,.052,dug,m*(1.6+.18-i*.02),4.92+i*.17,-.2);
  }}
const cicek=()=>{const k=toon('#c4242e'),p=S(-.62,6.55,.12);for(let i=0;i<5;i++){const a=i/5*6.283;top('gogus',.085,k,p.x+Math.cos(a)*.08,p.y+Math.sin(a)*.08,p.z)}top('gogus',.08,toon('#8f1a26'),p.x,p.y,p.z+.06);deri(boru([[p.x,p.y-.08,p.z-.02,.022],[p.x+.1,p.y-.45,p.z,.018]],()=>[['gogus',1]],{s:8}),toon('#3f7d46'),.01)};

const altinM=()=>metal('#e0ac3c',50);
function palto(D){
  const t=D.tk,c=D.palto[0];if(!t&&D.palto[1]!=null&&D.palto[1]!==0)return ceket(D);
  if(!t){ // duz palto: dizin ustune iner, onu acik, icinde yelek ve gomlek
    gomlekK(D,{gom:'#f3e2bd'});const m=mal(c,'kumas'),y2=mal(koyul(c,.84),'kumas'),ip=iplik(acik(c,.42),koyul(c,.62)),ara=y=>y>5.1?lerp(.3,.46,ease(5.1,7.3,y)):lerp(.3,.5,ease(5.1,2.8,y));
    kabuk(4.75,7.3,-.05,y=>y>6?(y-6)*.42:0,mal('#5a3a3c','kumas'),{ince:.014,kal:.03,dal:0});for(const y of[5.25,5.55,5.85])top('bel',.055,altinM(),0,y,S(0,y).z-.02);
    kabuk(2.82,D.sarili?7.3:7.5,.03,ara,m,{});
    for(const s of[-1,1]){const a=dz(.3,.34,.38,.41,.44,.46),b=dz(.33,.52,.72,.9,.7,.62),d=s<0?[t=>-b(t),t=>-a(t)]:[a,b];{const yu=D.sarili?7.12:7.5,k=(yu-5.75)/1.75;yama(t=>d[0](t*k),t=>d[1](t*k),5.75,yu,.1,y2,{ny:20})}yama(()=>s*.8-.27,()=>s*.8+.27,5.02,5.1,.07,y2,{ny:1})}
    for(const y of[4.95,4.45,3.95]){dugme(y>4.9?'bel':'kalca',S(-.5,y,.07),altinM());yama(()=>.4,()=>.56,y-.012,y+.012,.062,toon(koyul(c,.4)),{ny:1,nx:1,ince:0})}
    for(const s of[-1,1]){const L=[],K=[];for(let i=0;i<=26;i++){const y=lerp(2.98,5.7,i/26);L.push(S(s*(ara(y)+.07),y,.075))}teyel(L,govWi(L),ip);for(let i=0;i<=20;i++){const t=i/20*(D.sarili?.72:1);K.push(S(s*(Math.max(dz(.33,.52,.72,.9,.7,.62)(t),.4)-.06),lerp(5.8,7.42,t),.112))}teyel(K,govWi(K),ip);
      const C=[];for(const [x,y] of[[.52,5],[.53,4.62],[.66,4.5],[.94,4.5],[1.06,4.6],[1.08,5]])C.push(S(s*x,y,.055));teyel(C,govWi(C),ip)}
    if(!D.sarili)yakaA(y2);dikis(koyul(c,.55),2.85);kollar(D,m,m);return}
  const m=desen(t.c,t),y2=t.ipek?new T.MeshPhongMaterial({color:t.ipek,specular:'#6a6470',shininess:22,bumpMap:dk('orgu'),bumpScale:.8}):t.cizgi?desen(acik(t.c,.04),t):t.kare||t.isle?mal(acik(t.c,.05),'kumas'):mal(acik(t.c,.05),'kumas'),gom=t.gom||'#ece4dc',dug=t.altin?altinM():toon('#23212c');
  gomlekK(D,{gom,takim:1});
  const alt=t.frak?4.55:t.uzun?2.85:3.6,dy=t.cift?4.1:t.yelek?5.35:5.35;
  const ara=t.uzun||t.yelek?y=>y>5?lerp(.32,.62,ease(5,7.3,y)):lerp(.32,.5,ease(5,alt,y)):t.cift?y=>y>5.6?(y-5.6)*.3:0:y=>y>5.45?(y-5.45)*.32:y<4.85?ease(4.85,3.55,y)*.62:0;
  kabuk(alt,7.52,.02,ara,m,{uk:7,vk:t.kare||t.isle?1.1:1,...(t.kare||t.isle?{uk:8}:{})});
  if(t.yelek){const v=mal(t.yelek,'kumas');kabuk(4.65,7.3,-.05,y=>y>5.95?(y-5.95)*.36:0,v,{ince:.014,kal:.03,dal:0});for(const y of[4.95,5.3,5.65,5.95])top('bel',.05,altinM(),0,y,S(0,y).z-.02);
    if(t.zincir)deri(boru([[0,5.3,.03,.022],[-.1,5.12,.05,.022],[-.24,5.1,.04,.022],[-.33,5.3,.02,.022]].map(a=>{const p=S(a[0],a[1],a[2]);return[p.x,p.y,p.z,a[3]]}),()=>[['bel',1]],{s:8,X:V(0,1,0)}),altinM(),.008)}
  {const ip=iplik(acik(t.c,.3),koyul(t.c,.6));for(const s of[-1,1]){const P=[];for(let i=0;i<=16;i++){const y=lerp(4.7,6.35,i/16);P.push(S(s*(.72+.05*Math.sin(i)*.1),y,.03))}teyel(P,govWi(P),toon(koyul(t.c,.55)),.01);const C=[];for(let i=0;i<=8;i++)C.push(S(s*lerp(.57,1.11,i/8),4.43,.075));if(!t.frak)teyel(C,govWi(C),ip,.011)}}
  // yakalar: sivri, centikli ya da sal
  const ic=t.yelek||t.uzun?dz(.3,.38,.46,.53,.58,.6):t.cift?dz(-.03,.1,.23,.36,.44,.48):dz(-.01,.12,.25,.37,.45,.49),ds={s:dz(.1,.42,.78,1,.72,.62),c:dz(.08,.34,.62,.84,.66,.66,.62),sal:dz(.05,.36,.58,.7,.74,.72,.62)}[t.yaka]||dz(.1,.42,.78,1,.72,.62),y0=t.yelek?5.55:t.cift?5.62:5.45;
  for(const s of[-1,1]){const d=s<0?[u=>-Math.max(ds(u),ic(u)+.05),u=>-ic(u)]:[ic,u=>Math.max(ds(u),ic(u)+.05)];yama(...d,y0,7.5,s<0?.09:.08,y2,{ny:22});
    const cx=s*.84;if(!t.frak)yama(()=>cx-.29,()=>cx+.29,4.4,4.58,.06,t.ipek?y2:m,{ny:3})}
  if(t.cift)for(const s of[-1,1])for(const y of[4.6,5.08,5.56])dugme(y>5.4?'bel':'kalca',S(s*.36,y,.04),dug);
  else if(t.yelek)for(const y of[5.1,4.7])dugme('bel',S(-.42,y,.05),dug);
  else for(const y of t.yaka==='c'?[5.32,4.92]:[5.25])dugme('bel',S(0,y,.05),dug);
  if(t.mendil){yama(()=>.5,()=>.94,6.42,6.55,.1,t.ipek?y2:m,{ny:2});sert(KEM.gogus,cok([[-.2,0],[.2,0],[.17,.26],[.08,.13],[.02,.34],[-.07,.14],[-.16,.24]],.03),toon(t.mendil),.014,G=>{G.position.copy(S(.76,6.54,.07));G.rotation.set(-.05,.35,0)})}
  if(t.gul)cicek();
  if(t.kra&&!D.pap){const k=toon('#fff',{map:kravat(t.kra),...kab('orgu')}),o=t.yelek?-.02:.06;k.map.repeat.set(1,1.4);yama(dz(-.02,-.17,-.15,-.12,-.1),dz(.02,.17,.15,.12,.1),t.yelek?5.95:5.72,7.32,o+.03,k);yama(dz(-.13,-.16,-.17),dz(.13,.16,.17),7.24,7.5,.2,toon(t.kra),{ny:5})}
  else if(t.pap&&!D.pap){papyon(t.pap)}
  if(!t.kra)for(const y of[5.95,6.35,6.75])top('gogus',.045,t.altin?altinM():toon('#23212c'),0,y,S(0,y).z-.05,.008);
  if(t.frak)kuyruk(m);yakaA(y2);dikis(koyul(t.c,.5),alt+.05);kollar(D,m,t.gom?toon(t.gom):toon('#ece4dc'),dug);
}
const yakaA=m=>deri(gevsek([[7.38,.66,.55],[7.55,.6,.52],[7.72,.54,.5]].map(a=>({...halka(V(0,a[0],-.08),a[1],a[2]),w:[['gogus',1]]}))),m);
const dikis=(c,y0)=>{const L=[];for(let i=0;i<=16;i++){const y=lerp(y0,7.3,i/16);L.push([0,y,-gov(y)[1]-.03,.014])}deri(boru(L,(i,a)=>govW(V(0,a[1],0)),{s:6}),toon(c),0)};

function fular(D){
  const [c,t]=D.fular;if(t===99&&!D.pap)return;if(t===4||D.pap)return papyon(D.pap?D.pap[0]:c,D.pap?D.pap[2]:D.puan);if(t>1)return boyunluk(D);
  const m=t===1?toon('#fff',{map:doku(64,64,q=>{q.fillStyle=c;q.fillRect(0,0,64,64);q.fillStyle='#fff6e6';for(const [x,y] of[[16,16],[48,48]]){q.beginPath();q.arc(x,y,7,0,7);q.fill()}})}):mal(c,'orgu');if(t===1){m.map.repeat.set(1.5,1);Object.assign(m,kab('orgu'))}
  const W=()=>[['gogus',.7],['boyun',.3]];
  deri(gevsek([[7.1,.66,.6],[7.2,.82,.78],[7.34,.87,.85],[7.5,.83,.82],[7.63,.7,.69],[7.7,.56,.54],[7.7,.44,.44]].map((a,j)=>{const h=halka(V(0,a[0],.03),a[1],a[2],{s:60});h.p.forEach((p,i)=>{const q=i/60*6.283,on=-Math.cos(q);p.y+=-.13*ease(.1,1,on)+.05*ease(.2,1,-on);const k=1+.035*Math.sin(q*7+j*1.3)*(j>0&&j<5?1:0);p.x*=k;p.z*=k});return{...h,w:W()}}),{uk:4}),m);
  const F=(x,y,o)=>{const u=clamp((7.4-y)/1.15,0,1),p=S(x,y,o+.1);p.z=Math.max(p.z,(.9-.62*x*x)*(1-u)+p.z*u+o)-.22*ease(7.2,7.44,y)+.13*(1-Math.abs(x)*1.1)*Math.sin(Math.PI*clamp(u*1.15,0,1))+.075*Math.sin(Math.abs(x)*15-u*8)*(1-u*.5);return p};
  yama(dz(-.02,-.2,-.38,-.55,-.7,-.78),dz(.02,.2,.38,.55,.7,.78),6.2,7.46,.05,m,{Y:F,W,nx:22,ny:20,ince:.02,uk:3});
  if(t!==1){const kt=toon(koyul(c,.78));for(const q of[-1,1])for(const L of[[[.56,7.12],[.34,6.86],[.1,6.56]],[[.34,7.14],[.2,6.96],[.05,6.8]]])deri(boru(L.map(([x,y],i)=>{const p=F(x*q,y,.055);return[p.x,p.y,p.z,i===1?.022:.008]}),W,{s:6,X:V(0,1,0)}),kt,0)}
  // omuza cikan uc
  sert(KEM.gogus,cok([[-.2,-.16],[.1,-.2],[.5,.2],[.12,.14]],.04,{bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1}),m,.016,G=>{G.position.set(.62,7.4,.3);G.rotation.set(-.35,.35,.05)});
  // arkada dugum ve iki uc
  sert(KEM.gogus,new T.SphereGeometry(.13,12,8),m,.014,G=>{G.position.set(0,7.42,-.64);G.scale.set(1.1,.9,.8)});
  for(const s of[-1,1])sert(KEM.gogus,cok([[0,.05],[s*.12,-.02],[s*.42,-.42],[s*.12,-.5]],.05,{bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1}),m,.014,G=>{G.position.set(0,7.4,-.8);G.rotation.x=.12});
}
function bacaklar(D){
  const [c,t]=D.pan;if(t>2||t===-1)return pantolon(D);const m=t===2?toon('#fff',{map:cizgili(c,acik(c,.6),4),...kab('kumas')}):mal(c,t===1?'kot':'kumas'),ip=t===1?iplik('#e0b066',koyul(c,.7)):toon(koyul(c,.6));
  deri(gevsek([[4.15,.95,.6],[4.5,1.08,.66],[4.95,1.02,.64],[5.15,1,.62]].map(a=>({...halka(V(0,a[0],0),a[1]*(KADIN?.88:1),a[2],{n:NS,s:36}),w:[['kalca',1]]})),{uk:7}),m,0);
  for(const [s,k] of[['R',-1],['L',1]]){
    const w=y=>{const q=ease(5,4.35,y),d=ease(3.05,2.25,y);return[['kalca',1-q],['bacak'+s,q*(1-d)],['diz'+s,q*d]]},N=[[.5,5,0,.5,.6],[.52,4.5,0,.55,.61],[.55,4,0,.52,.55],[.56,3.4,.02,.48,.51],[.56,2.95,.03,.45,.48],[.56,2.65,.03,.44,.47],[.565,2.3,.01,.43,.46],[.57,1.7,-.03,.41,.44],[.57,1.1,-.04,.4,.44],[.57,.8,-.03,.4,.45]].map(a=>dar(a,D)).map(a=>[a[0]*k,...a.slice(1)]);
    deri(boruK(N,(i,a)=>w(a[1]),{s:32,uk:4},(y,a)=>.026*Math.sin(y*13+Math.cos(a)*1.8)*Math.exp(-(((y-2.65)/.34)**2))+.032*Math.sin(y*19+Math.sin(a)*2)*Math.exp(-(((y-1.12)/.26)**2))+.014*Math.sin(y*9+a*2)*Math.exp(-(((y-4.1)/.4)**2))),m);
    {const L=[];for(let i=0;i<=8;i++){const t=i/8;L.push(V(k*lerp(.5,1.04,t),lerp(4.5,4.05,t**2),lerp(.6,.18,t**1.6)+.03))}teyel(L,()=>[['bacak'+s,.7],['kalca',.3]],ip,.014)}
    if(t===1){if(!D.tuck)deri(boru([[.57,1.06,-.04,.43,.47],[.57,1.02,-.035,.48,.52],[.57,.78,-.03,.48,.53],[.57,.74,-.03,.42,.46]].map(a=>[a[0]*k,...a.slice(1)]),()=>[['diz'+s,1]],{s:26}),mal('#7a9ccb','kot'));
      deri(boru(N.slice(1).map(a=>[a[0]+k*(a[3]+.004),a[1],a[2],.022]),(i,a)=>w(a[1]),{s:6}),toon('#d9a94e'),0)}
  }}
function ayaklar(D){
  const [c,t]=D.ayak;if(![0,1,13,14].includes(t))return ayakkabi(D);const m=mal(c,'deri'),tb=mal('#241519','deri'),dk=toon({0:'#e0a85a',1:'#d8412f',13:'#8d8478',14:'#d9a02e'}[t]);
  for(const [s,k] of[['R',-1],['L',1]]){const ay=KEM['ayak'+s],X=k*.6,L=[[-.5,.42,.2,.28],[-.46,.45,.3,.34],[-.2,.52,.35,.42],[.05,.5,.36,.4],[.3,.42,.37,.33],[.6,.33,.38,.25],[.85,.28,.35,.2],[1.05,.24,.26,.15],[1.16,.2,.12,.08]];
    sert(ay,gevsek(L.map(([z,y,a,b])=>{const h=halka(V(X,y,z),a,b,{Z:V(0,1,0),s:20,n:2.3});for(const p of h.p)p.y=Math.max(p.y,.12);return h})),m);
    sert(ay,gevsek([[.4,.38,.4],[.75,.37,.41],[1.02,.36,.4]].map(a=>halka(V(k*.57,a[0],-.08),a[1],a[2],{s:20}))),m);
    const O=(d,z0,z1)=>{const p=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2;p.push([Math.sin(a)*(d+.02),lerp(z0,z1,(Math.cos(a)+1)/2)])}return cok(p,.1,{curveSegments:4})};
    sert(ay,O(.37,-.1,1.2),tb,.014,G=>{G.position.set(X,.14,0);G.rotation.x=Math.PI/2});sert(ay,O(.35,-.54,.1),tb,.014,G=>{G.position.set(X,.17,0);G.rotation.x=Math.PI/2;G.scale.z=1.7});
    {const w=iplik('#e6c9a0','#3a2218'),L=[];for(let i=0;i<=30;i++){const a=i/30*6.283,q=Math.cos(a);L.push([X+Math.sin(a)*.4*(q>0?1-.15*q:1),.255,lerp(-.1,1.2,(q+1)/2)*.99,.016])}sert(ay,boru(L,null,{s:5,X:V(0,1,0)}),w,0);
      const B=[];for(let i=0;i<=12;i++){const a=lerp(-1.35,1.35,i/12);B.push([X+Math.sin(a)*.325,.27+.27*Math.cos(a),.74-.05*Math.cos(a),.015])}sert(ay,boru(B,null,{s:5,X:V(0,0,1)}),toon(koyul(c,.55)),0);for(const z of[.42,.5])sert(ay,boru([[X-.2,.62-(z-.42),z,.006],[X,.72-(z-.42),z-.02,.015],[X+.2,.62-(z-.42),z,.006]],null,{s:5,X:V(0,1,0)}),toon(koyul(c,.6)),0)}
    if(t===14)sert(ay,cok([[-.15,-.1],[.15,-.1],[.15,.1],[-.15,.1]],.03),dk,.012,G=>{G.position.set(X,.7,.42);G.rotation.x=-.95});
    else if(t===13)for(let i=0;i<4;i++)sert(ay,boru([[X-.17,.86-i*.075,.3+i*.12,.02],[X,.92-i*.075,.33+i*.12,.024],[X+.17,.86-i*.075,.3+i*.12,.02]],null,{s:6,X:V(0,1,0)}),dk,0);
    else for(const q of[-1,1])sert(ay,boru([[X+q*.24,.74,.24,.018],[X+q*.29,.6,.42,.024],[X+q*.27,.5,.62,.022],[X+q*.18,.47,.78,.014]],null,{s:8}),dk,0);
  }}
function kemer(D){
  const [c,t]=D.kemer;if(t===98||D.tk)return;if(t>2)return tokali(D);const w=()=>[['kalca',.7],['bel',.3]],z=.02;
  deri(gevsek([4.62,4.66,4.96,5].map((y,i)=>{const [a,b]=gov(y),d=i%3?-.03:-.08;return{...halka(V(0,y,0),a+d,b+d,{n:NS,s:40}),w:w()}}),{uk:7}),mal(c,'deri'),.012);
  for(const y of[4.67,4.95]){const L=[];for(let i=0;i<=20;i++)L.push(S(lerp(-.98,.98,i/20),y,.01));teyel(L,w,iplik('#d9b27a',koyul(c,.6)),.01)}
  if(t===0){const m=altinM();for(const x of[-.42,-.3,.3,.42])deri(boru([[x,4.68,S(x,4.8).z,.05],[x,4.9,S(x,4.8).z,.05],[x,4.98,S(x,4.8).z,.02]],w,{s:10}),m,.01)}
  const m=metal(t===2?'#cfccd8':'#e8b03c',70);sert(KEM.kalca,cok([[-.29,-.27],[.29,-.27],[.29,.27],[-.29,.27]],.03,{bevelEnabled:true,bevelSize:.03,bevelThickness:.02,bevelSegments:2}),m,.012,G=>G.position.set(0,4.81,S(0,4.81).z-.03));for(const [x,y] of[[-1,-1],[1,-1],[1,1],[-1,1]])top('kalca',.03,m,x*.2,4.81+y*.2,S(0,4.81).z+.075,0);sert(KEM.kalca,cok([[-.24,-.24],[.24,-.24],[.24,.24],[-.24,.24]],.06,{bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1}),m,.014,G=>G.position.set(0,4.81,S(0,4.81).z-z));
  sert(KEM.kalca,cok([[-.12,-.13],[.12,-.13],[.12,.13],[-.12,.13]],.02),toon('#7a4a22'),0,G=>G.position.set(0,4.81,S(0,4.81).z+.08));top('kalca',.045,m,0,4.81,S(0,4.81).z+.11,0);
}
function eller(D){const ten=toon(D.ten,{...kab('deri',1.1)});
  for(const [s,m] of[['R',-1],['L',1]]){
    deri(boru([[1.625,4.62,.06,.15,.19],[1.64,4.42,.06,.155,.23],[1.655,4.2,.06,.16,.29],[1.66,4.02,.06,.145,.3],[1.66,3.93,.06,.1,.26]].map(a=>[a[0]*m,...a.slice(1)]),i=>[['bilek'+s,i?1:.6],['dirsek'+s,i?0:.4]],{s:18,n:2.4}),ten,.018);
    for(const f of[0,1,2,3,'b']){
      const P=f==='b'?['bpa','bpb','bpc']:['p'+f+'a','p'+f+'b','p'+f+'c'],Q=P.map(a=>KEM[a+s].userData.w),r=f==='b'?.105:[.088,.092,.088,.076][f],uc=Q[2].clone().add(Q[2].clone().sub(Q[1]).multiplyScalar(f==='b'?1:1.05)),bas=f==='b'?Q[0]:Q[0].clone().add(V(0,.12,0)),k=a=>[[P[a]+s,1]],iki=(a,b)=>[[P[a]+s,.5],[P[b]+s,.5]];
      const n=[[bas,r*1.02,f==='b'?k(0):[['bilek'+s,.7],[P[0]+s,.3]]],[Q[0].clone().lerp(Q[1],.35),r,k(0)],[Q[1].clone().lerp(Q[0],.2),r*.98,k(0)],[Q[1],r*1.03,iki(0,1)],[Q[1].clone().lerp(Q[2],.3),r*.95,k(1)],[Q[2].clone().lerp(Q[1],.2),r*.93,k(1)],[Q[2],r*.95,iki(1,2)],[Q[2].clone().lerp(uc,.5),r*.86,k(2)],[uc.clone().lerp(Q[2],.12),r*.6,k(2)],[uc,r*.2,k(2)]];
      deri(boru(n.map(a=>[a[0].x,a[0].y,a[0].z,a[1]]),i=>n[i][2],{s:12}),ten,.016);const u=uc.clone().lerp(Q[2],.42);sert(KEM[P[2]+s],new T.SphereGeometry(r*.62,10,8),toon(acik(D.ten,.35)),0,G=>{G.position.copy(u);if(f==='b'){G.position.z+=r*.55;G.scale.set(.85,1.25,.5)}else{G.position.x+=m*r*.5;G.scale.set(.5,1.3,.85)}});if(f!=='b')deri(boru([[Q[1].x+m*r*.9,Q[1].y+.01,Q[1].z-r*.55,.006],[Q[1].x+m*r*1.02,Q[1].y,Q[1].z,.011],[Q[1].x+m*r*.9,Q[1].y+.01,Q[1].z+r*.55,.006]],()=>iki(0,1),{s:5}),toon(koyul(D.ten,.72)),0)}}}

// ---- kafa
const KF=[[7.54,.16,.16,.4],[7.62,.33,.32,.3],[7.78,.46,.48,.2],[8,.55,.6,.1],[8.3,.6,.68,.04],[8.6,.62,.7,.02],[8.9,.63,.71,0],[9.25,.6,.68,0],[9.5,.4,.45,0]];
const kaf=y=>{y=clamp(y,7.54,9.5);if(KADIN){const r=kaf0(y);r[0]*=lerp(.9,.97,ease(7.7,8.5,y));r[1]*=.96;return r}return kaf0(y)},kaf0=y=>{let i=0;while(i<KF.length-2&&y>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],t=(y-a[0])/(b[0]-a[0]);return[1,2,3].map(j=>lerp(a[j],b[j],t))};
const YZ=(x,y,o=0)=>{const [rx,rz,c]=kaf(y),u=clamp(Math.abs(x)/rx,0,.995);return V(x,y,c+rz*(1-u**2.2)**(1/2.2)+o)},basW=[['bas',1]];
const yamaB=(a,b,y0,y1,o,m,e={})=>yama(a,b,y0,y1,o,m,{W:basW,Y:YZ,ny:8,nx:8,ince:.012,...e});
const boruB=(L,m,i=.014,o={})=>deri(boru(L,()=>basW,{s:14,...o}),m,i);
// yuz boyasi: u .5 yuzun ortasi; yanak alligi, goz cukuru, tiras golgesi, cizgiler
const yuzD=D=>doku(1024,512,(q,w,h)=>{const c=D.ten,k=koyul(c,.62);q.fillStyle=c;q.fillRect(0,0,w,h);const Yv=y=>{let v=0,o=kaf(7.54);for(let a=7.54;a<y;a+=.02){const n=kaf(a+.02);v+=Math.hypot(.02,(n[1]-o[1])-(n[2]-o[2]));o=n}return h-v/2.6*h},X=x=>w/2+x*w*.235,e=(x,y,rx,ry,cc,a)=>{q.save();q.translate(X(x),Yv(y));q.scale(rx,ry);const G=q.createRadialGradient(0,0,0,0,0,1);G.addColorStop(0,cc);G.addColorStop(1,cc.replace(/[\d.]+\)$/,'0)'));q.globalAlpha=a;q.fillStyle=G;q.fillRect(-1,-1,2,2);q.restore()};
  for(const s of[-1,1]){e(s*.4,8.28,60,44,'rgba(214,70,40,1)',.3);e(s*.3,8.6,62,34,'rgba(70,20,30,1)',.3);e(s*.62,8.75,40,70,'rgba(70,20,30,1)',D.kadin?.08:.2)}
  if(!D.kadin){e(0,7.86,120,52,'rgba(60,40,60,1)',.32);for(let i=0;i<700;i++){const x=(rs()-.5)*1.5,y=7.62+rs()*.55;q.fillStyle='#2b142030';q.fillRect(X(x),Yv(y),2,3)}}
  for(let i=0;i<34;i++){q.fillStyle='#8a3a2030';q.beginPath();q.arc(X((rs()-.5)*1.2),Yv(8.2+rs()*.3),1.6,0,7);q.fill()}
  q.strokeStyle=k;q.lineCap='round';const cg=(P,g,a)=>{q.globalAlpha=a*(D.kadin?.3:1);q.lineWidth=g;q.beginPath();P.forEach(([x,y],i)=>i?q.lineTo(X(x),Yv(y)):q.moveTo(X(x),Yv(y)));q.stroke();q.globalAlpha=1};
  for(const s of[-1,1]){cg([[s*.2,8.3],[s*.27,8.18],[s*.32,8.04]],4,.55);cg([[s*.14,8.46],[s*.28,8.42],[s*.42,8.45]],3,.5);cg([[s*.56,8.62],[s*.64,8.66]],3,.5);cg([[s*.56,8.57],[s*.64,8.55]],3,.45);cg([[s*.05,8.82],[s*.04,8.94]],3,.5)}cg([[-.3,9],[0,8.98],[.3,9]],3,.4)});
let GOZ=[],KAPAK=[],AGIZ=[],puroUc=null;
// konusan agiz: yuzun ustunde ayri durur, goz kapagi gibi acilip kapatilir; purolunun disleri siki, onunki acilmaz
function acikAgiz(y0,y1,en,o,dudak){const c=(a,...L)=>dz(...L.map(v=>a*v*en));
  AGIZ.push(yamaB(c(-1,.5,.92,1,.95,.7),c(1,.5,.92,1,.95,.7),y0,y1,o,toon('#3a0d12'),{ince:0,ny:8,nx:8}),yamaB(c(-1,.85,.66),c(1,.85,.66),lerp(y0,y1,.74),y1-.004,o+.012,toon('#fff6e6'),{ince:0,ny:2,nx:6}),
    deri(boru([[-en*.95,lerp(y0,y1,.45),.008],[-en*.5,y0,.024],[en*.5,y0,.024],[en*.95,lerp(y0,y1,.45),.008]].map(([x,y,r])=>{const p=YZ(x,y,o);return[p.x,p.y,p.z,r]}),()=>basW,{s:7,X:V(0,1,0)}),toon(dudak),0))}
function yuz(D){
  if(D.kadin)return yuzK(D);
  const ten=toon(D.ten,{...kab('deri',.7)}),R=[];GOZ=[];KAPAK=[];AGIZ=[];for(let i=0;i<=22;i++){const y=lerp(7.54,9.5,i/22),[a,b,c]=kaf(y);R.push({...halka(V(0,y,c),a,b,{n:2.2,s:32}),w:basW})}deri(gevsek(R,{vk:1/2.6}),toon('#fff',{map:yuzD(D)}),.022);
  boruB([[0,8.74,.6,.06,.08],[0,8.6,.68,.08,.1],[0,8.44,.76,.1,.13],[0,8.3,.83,.13,.15],[0,8.2,.82,.14,.14],[0,8.13,.76,.1,.1],[0,8.1,.68,.05,.05]],ten,.018,{s:16});
  for(const m of[-1,1]){boruB([[m*.12,8.3,.68,.03],[m*.13,8.22,.74,.078],[m*.12,8.15,.72,.05]],ten,0);
    sert(KEM.bas,new T.SphereGeometry(.2,16,12),ten,.016,G=>{G.position.set(m*.67,8.42,-.06);G.scale.set(.42,1.12,.72);G.rotation.set(-.12,m*.25,0)});sert(KEM.bas,new T.SphereGeometry(.12,12,8),toon(koyul(D.ten,.8)),0,G=>{G.position.set(m*.72,8.42,-.03);G.scale.set(.4,1.1,.7);G.rotation.set(-.12,m*.25,0)})}
  const siyah=toon('#170a10'),goza=toon('#fffaf0',{emissive:'#5a4a40'}),M=m=>(f,h)=>m>0?[f,h]:[t=>-h(t),t=>-f(t)];
  for(const m of[-1,1]){GOZ.push(yamaB(...M(m)(dz(.2,.12,.1,.1,.18),dz(.38,.47,.51,.53,.5)),8.5,8.685,.012,goza,{ince:.02}));
    const q=[];for(let j=0;j<=16;j++)q.push(Math.sin(j/16*Math.PI)*.095);GOZ.push(yamaB(...M(m)(t=>.29-dz(...q)(t),t=>.29+dz(...q)(t)),8.5,8.662,.03,toon(koyul(D.goz||'#5a3418',.9)),{ince:.008,ny:16}));GOZ.push(yamaB(...M(m)(t=>.29-dz(...q)(t)*.58,t=>.29+dz(...q)(t)*.58),8.525,8.632,.038,siyah,{ince:0,ny:12}));GOZ.push(deri(boru([[.1,8.625,.012],[.22,8.683,.027],[.38,8.692,.029],[.53,8.665,.022],[.54,8.64,.006]].map(([x,y,a])=>{const p=YZ(m*x,y,.035);return[p.x,p.y,p.z,a]}),()=>basW,{s:6,X:V(0,1,0)}),siyah,0));sert(KEM.bas,new T.SphereGeometry(.035,8,6),toon(koyul(D.ten,.4)),0,G=>{G.position.set(m*.065,8.105,.8);G.scale.set(1,.55,1)});
    GOZ.push(yamaB(()=>m*.27-.02,()=>m*.27+.02,8.6,8.638,.045,toon('#fff',{emissive:'#fff'}),{ince:0,ny:1,nx:1}));
    const k=yamaB(...M(m)(dz(.1,.08,.1),dz(.48,.53,.55)),8.5,8.7,.03,ten);KAPAK.push(k);k.visible=k.userData.k.visible=false;
    // kas: klasik, duz kalin, catik, yara izli, birlesik
    const P=[[[.07,8.7,.04],[.14,8.735,.075],[.3,8.8,.08],[.46,8.87,.065],[.58,8.93,.02]],[[.08,8.8,.07],[.2,8.82,.1],[.4,8.84,.1],[.58,8.82,.05]],[[.05,8.67,.06],[.14,8.7,.1],[.3,8.8,.1],[.46,8.93,.08],[.58,9,.02]],null,[[0,8.72,.075],[.14,8.75,.085],[.3,8.81,.085],[.46,8.87,.07],[.58,8.92,.02]]][D.kas]||(m>0?[[.07,8.7,.04],[.14,8.735,.075],[.28,8.8,.07],[.32,8.81,.01]]:[[.07,8.7,.04],[.14,8.735,.075],[.3,8.8,.08],[.46,8.87,.065],[.58,8.93,.02]]),kb=toon(D.kasC),cz=L=>deri(boru(L.map(([x,y,r])=>{const p=YZ(m*x,y,.03);return[p.x,p.y,p.z,r,r*.8]}),()=>basW,{s:10,X:V(0,1,0)}),kb,0);cz(P);
    if(D.kas===3&&m>0){cz([[.42,8.86,.01],[.46,8.88,.06],[.58,8.93,.02]]);deri(boru([[.34,8.98,.02],[.38,8.8,.024],[.37,8.72,.01]].map(([x,y,r])=>{const p=YZ(x,y,.02);return[p.x,p.y,p.z,r]}),()=>basW,{s:8}),toon(koyul(D.ten,.72)),0)}}
  puroAgiz(D)}
function puroAgiz(D){puroUc=null;if(D.puro){ // siritan agizda puro
    const dis=toon('#fff',{emissive:'#6a5a50',map:doku(256,64,(q,w,h)=>{q.fillStyle='#fffaf0';q.fillRect(0,0,w,h);q.strokeStyle='#8a6a60';q.lineWidth=5;for(let i=1;i<9;i++){q.beginPath();q.moveTo(i*w/9,0);q.lineTo(i*w/9,h);q.stroke()}})});
    {const sk=D.sakal===2?.13:.03;yamaB(dz(-.04,-.16,-.22,-.24),D.kadin?dz(.15,.24,.31,.345):dz(.24,.42,.5,.53),D.kadin?7.73:7.7,D.kadin?7.985:7.97,sk,dis,{ince:.026,uk:2,nx:14,Y:(x,y,o)=>YZ(x,y+.26*x*x*(x>0?1:.4),o)});}
    const yon=V(-.84,-.1,.6).normalize(),b=V(-.06,7.86,.66),P=(t,r)=>{const p=b.clone().addScaledVector(yon,t);return[p.x,p.y,p.z,r]},c=(L,m,i)=>boruB(L.map(a=>P(...a)),m,i);
    c([[0,.05],[.12,.09],[.3,.12],[1.02,.128],[1.15,.122]],toon('#6b3a22'));c([[.3,.128],[.5,.132]],toon('#c4242e'),0);c([[.28,.134],[.32,.134]],toon('#ffc65c'),0);c([[.48,.136],[.52,.136]],toon('#ffc65c'),0);c([[1.14,.126],[1.19,.124]],new T.MeshBasicMaterial({color:'#ff7a2a'}),0);c([[1.19,.121],[1.3,.116],[1.34,.08]],toon('#b9b0b0'));
    puroUc=b.clone().addScaledVector(yon,1.36)}
  else if(!D.kadin){const sk=D.sakal===2;deri(boru([[-.22,7.9,.012],[-.1,7.875,.026],[.08,7.88,.026],[.24,7.925,.012]].map(([x,y,r])=>{const p=YZ(x,y,sk?.12:.012);return[p.x,p.y,p.z,r*(sk?1.5:1)]}),()=>basW,{s:8,X:V(0,1,0)}),toon(sk?'#c4695a':'#6b2a24'),0);acikAgiz(7.74,7.92,.15,sk?.165:.055,sk?'#c4695a':'#a5503f')}
}
function sakal(D){
  const t=D.sakal;if(!t)return;const m=mal(D.sacC,'sac');
  if(t===2){ // dolgun sakal: favoriden ceneye
    const R=[],n=40;for(let j=0;j<=10;j++){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,on=Math.cos(a),yu=on>.55?8.02:lerp(8.5,8.02,ease(-.1,.55,on)),y=lerp(7.36,yu,j/10),[rx,rz,c]=kaf(Math.max(7.62,y)),d=on<-.15?-.12:.09*(1-ease(.8,1,j/10)*1.3),q=j===0?.35:j===1?.85:1;p.push(V(Math.sin(a)*(rx+d)*q,y,c+on*(rz+d)*q))}R.push({p,w:basW})}deri(gevsek(R,{uk:5}),m,.018)}
  for(const s of[-1,1])boruB((t===3?[[-.02,8.05,.8,.1,.12],[.14,8.05,.82,.15,.13],[.34,7.96,.74,.15,.12],[.55,7.92,.62,.12,.1],[.74,8,.52,.09],[.84,8.18,.48,.055],[.82,8.34,.48,.012]]:[[-.02,8.05,.8,.11,.12],[.12,8.06,.8,.135,.13],[.28,8.04,.73,.12,.12],...(D.puro?[[.43,8.02,.64,.085,.09],[.56,7.97,.52,.045],[.64,7.94,.44,.012]]:[[.43,7.93,.6,.1,.1],[.56,7.81,.47,.055],[.62,7.74,.4,.012]])]).map(a=>[a[0]*s,...a.slice(1)]),m,.016,{X:V(0,1,0)});
}
// ---- sac
const kubbe=(m,cat,yan,v)=>{const C=[];for(let j=0;j<=10;j++){const a=j/10*1.5,y=8.86+Math.sin(a)*.8,q=Math.cos(a),k=halka(V(0,y,-.03),(.69-.07*(j===0))*q+.005,(.755-.07*(j===0))*q+.005,{s:36});for(const p of k.p){if(v)p.z+=.06*(1-j/12)*ease(.1,.5,p.z);p.y+=ease(.1,.6,p.z)*(1-j/10)*(v?Math.max(yan?.1:-1,.52-.62*Math.min(1,(Math.abs(p.x-(yan?-.3:0))/.6)**1.25)):.17);p.y-=Math.exp(-(((p.x+(yan?.3:0))/.05)**2))*(p.z>-.2?1:0)*.045*(cat??1)}C.push({p:k.p,w:basW})}deri(gevsek(C,{uk:5}),m,.018);};
function sac(D,zor){
  const h=D.sac,m=mal(D.sacC,'sac'),sapkali=D.sapka[1]!==99,uz=h>3;if(!zor&&[2,5,6,8,11,14,15,16,17,18].includes(h))return sacYeni(D);
  if(h===1||h===3||h===4||h===7){
    const N=44,A=.98,B=Math.PI*2-A,R=[],W=p=>{const q=ease(8.1,6.9,p.y);return[['bas',1-q],['gogus',q]]};
    for(let j=0;j<=18;j++){const t=j/18,dis=[],ic=[];for(let i=0;i<=N;i++){const a=lerp(A,B,i/N),on=Math.cos(a),y=lerp(9.02,on>0?(uz?6.05:6.72):(uz?6:6.42)+.06*Math.cos(a*9),t),f=ease(9,7.3,y),kn=(.026*Math.cos(i*Math.PI*.5)+.02*Math.sin(i*.9+t*2))*f,inc=Math.min(1,Math.min(i,N-i)/3+.15)*(1-.75*ease(.86,1,t));
      const nok=d0=>{const d=d0>0?d0*(.25+.75*ease(.02,.2,t)):d0,q=lerp(.67,.93,f)+kn+d,w=lerp(.7,.9,f)+kn+d,x=Math.sin(a)*q*(on>0?1-.12*t:1),p=V(x,y,on*w*(on>0?.9:1)-.02);if(y<7.75){const [rx,rz]=gov(y),u=clamp(Math.abs(x)/rx,0,.98),s=rz*(1-u**NS)**(1/NS)+.15+d,k=ease(7.75,7.4,y);if(on>.12)p.z=lerp(p.z,Math.max(p.z,s+.04),k);else if(on<-.12)p.z=lerp(p.z,Math.min(p.z,-s),k)}return p};
      dis.push(nok(.1*inc));ic.unshift(nok(-.02))}R.push({p:[...dis,...ic],w:W})}
    deri(gevsek(R,{uk:9,vk:.5}),m,.022);
    kubbe(m,uz||h===3?0:1,0,(uz||h===3&&KADIN)&&!sapkali);return}
  // kisa saclar: alinda, kulakta ve ensede ayri biten kepce
  const K={0:{on:9.12,ku:8.62,en:7.8,d:.075,cat:.05},9:{on:9.2,ku:8.85,en:8.3,d:.052,cat:0},10:{on:9.18,ku:8.6,en:7.68,d:.1,cat:0},12:{on:9.12,ku:8.45,en:7.8,d:.09,cat:.05},13:{on:8.98,ku:8.5,en:7.75,d:.12,cat:.03},...SACK}[h],N=72,J=16,R=[];
  for(let j=0;j<=J;j++){const t=j/J,p=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,on=Math.cos(a),ya=Math.abs(Math.sin(a));
    let al=on>.35?lerp(K.ku-.02,K.on,ease(.42,.72,on)):on>-.12?K.ku:lerp(K.ku,K.en,ease(-.12,-.42,on));if(K.v&&on>.3&&!sapkali)al+=.14-K.v*(Math.sin(a)/.8)**2;if(h===13&&on>.3)al+=.1*Math.sin(a*13);if(h!==9&&on<-.4)al+=.03*Math.sin(a*14);
    const y=lerp(al,9.18,clamp(t/.6,0,1)),u=clamp((t-.6)/.4,0,1),[rx,rz,c]=kaf(Math.min(y,9.1)),d=K.d*(t===0?-.3:t<.08?.7:1)*(sapkali?1-ease(8.85,9.05,y)*.95:1)+(h===9?0:.012*Math.sin(i*Math.PI/3)*(t>0?1:0)),q=Math.cos(u*1.52),yy=u>0?9.18+Math.sin(u*1.52)*(sapkali?.34:.36+K.d*1.3)+(h===10||h===13?.1:.03)*ease(.1,.8,on)*(1-u):y;
    const x=Math.sin(a)*(rx+d)*q;p.push(V(x,yy-Math.exp(-(((x-(K.yer??.22))/.05)**2))*(on>0?1:0)*K.cat*(u>0?1:0),c*(1-u)+on*(rz+d)*q-.01))}R.push({p,w:basW})}
  deri(gevsek(R,{uk:5}),m,sapkali?.012:.02);
}
// ---- sapka
function sapka(D){
  const [c,t]=D.sapka;if(t===99)return;if(t>5)return sapkaYeni(D);const b=KEM.sapka,m=t===4?new T.MeshPhongMaterial({color:c,specular:'#4a4458',shininess:26,bumpMap:dk('kece'),bumpScale:.8}):mal(c,t===3?'orgu':'kece'),Y=G=>{G.position.set(0,8.93,-.02);G.rotation.set(t===1?.03:-.06,0,t===1?.012:.035)},ek=(g,mm,i,f)=>sert(b,g,mm,i,G=>{Y(G);f?.(G)});
  const kiv=(g,r0,r1,yan,on)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>r0){const k=((r-r0)/(r1-r0))**1.5;p.setY(i,p.getY(i)+(yan*(x/r1)**2-on*(z/r1)**2)*k)}}return g};
  const siper=(r,yan,on,ty=0)=>kiv(lat([[.7,-.02],[.9,-.03],[r*.7,-.03+ty*.3],[r-.05,ty],[r,.03+ty],[r-.05,.065+ty],[r*.7,.045+ty*.3],[.9,.05],[.78,.05]],56),.82,r,yan,on);
  const serit=(r,r2,h,cc)=>ek(lat([[r-.03,.04],[r+.035,.05],[r2+.035,h],[r2-.03,h+.01]]),mal(cc,'orgu'),.012);
  const toka=(x,y,z)=>sert(b,cok([[-.09,-.13],[.09,-.13],[.09,.13],[-.09,.13]],.04),metal('#e8b03c',70),.012,G=>{G.position.set(x,y,z);G.rotation.y=Math.atan2(x,z)});
  if(t===0||t===5){
    ek(siper(t?1.42:1.55,t?.34:.46,.12),m,.024);{const R=t?1.42:1.55,k=(R-.1-.82)/(R-.82),L=[];for(let i=0;i<=64;i++){const a=i/64*6.2832,x=Math.sin(a)*(R-.1),z=Math.cos(a)*(R-.1);L.push([x,.07+((t?.34:.46)*(x/R)**2-.12*(z/R)**2)*k**1.5,z,.016])}ek(boru(L,null,{s:5,X:V(0,1,0)}),iplik(acik(c,.5),koyul(c,.6)),0)}
    const g=lat([[.8,.03],[.8,.3],[.79,.55],[.77,.8],[.72,1.02],[.62,1.18],[.45,1.27],[.22,1.3],[0,1.3]],56),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=ease(.5,1.2,y);p.setY(i,y-.2*Math.exp(-((x/.17)**2))*k*(1-.35*ease(.2,-.7,z))+.05*k*Math.exp(-(((Math.abs(x)-.36)/.2)**2)));p.setX(i,x*(1-.24*k*Math.exp(-(((z-.5)/.34)**2))))}
    ek(g,m,.022);serit(.8,.8,.3,t?'#2b1420':'#2b1420');toka(-.36,9.12,.78);
    if(t===5){const f=cok([[0,0],[.14,.25],[.2,.7],[.1,1.1],[0,1.3],[-.09,1],[-.12,.5],[-.07,.15]],.03);for(const [cc,k,z] of[['#d8412f',1,0],['#ffc65c',.62,.03]])sert(b,f.clone(),toon(cc),.012,G=>{G.position.set(.8,9.05,.2+z);G.rotation.set(-.15,.9,-.42);G.scale.setScalar(k)})}}
  else if(t===1){ek(siper(1.75,.1,.02),m,.024);ek(lat([[.8,.03],[.8,.3],[.77,.7],[.76,1.05],[.72,1.13],[.6,1.12],[.3,1.09],[0,1.09]]),m,.022);serit(.8,.78,.42,'#1b1119');const g=toon('#e6e2ee');for(let i=0;i<14;i++){const a=i/14*6.283;ek(new T.SphereGeometry(.06,10,8),g,.01,G=>{G.position.x+=Math.sin(a)*.84;G.position.z+=Math.cos(a)*.84;G.position.y+=.27})}}
  else if(t===2){ek(kiv(lat([[.74,-.02],[.95,-.05],[1.15,-.03],[1.22,.02],[1.2,.07],[1.1,.05],[.92,.03],[.82,.04]]),.8,1.2,.27,.1),m,.024);ek(lat([[.82,.04],[.815,.3],...Array.from({length:13},(_,i)=>{const a=i/12*Math.PI/2;return[.81*Math.cos(a)**.82,.45+.8*Math.sin(a)**.95]})]),m,.024);serit(.81,.805,.31,'#7d2733');ek(new T.SphereGeometry(.12,12,8),toon('#7d2733'),.012,G=>{G.position.x+=.86;G.position.y+=.19;G.scale.set(.5,1,1.5)})}
  else if(t===3){ek(siper(2.1,.3,.02,.3),m,.026);ek(lat([[.8,.03],[.78,.3],[.62,.8],[.48,1.25],[.38,1.45],[.22,1.54],[0,1.56]]),m,.022);serit(.8,.75,.3,'#7d2733');const k=toon('#d8412f'),z=kiv(lat([[1.94,.3],[1.97,.35],[2,.3]],64),.82,2.1,.3,.02);ek(z,k,0);ek(lat([[.63,.86],[.655,.87],[.6,.98],[.57,.99]]),toon('#2f8f86'),0);
    const L=[];for(let i=0;i<=28;i++){const a=i/28*6.283,y=i%2?.5:.66,r=.825-.2*(y-.3)/.5;L.push([Math.sin(a)*r,y,Math.cos(a)*r,.026])}ek(boru(L,null,{s:6,X:V(0,1,0)}),k,0);
    for(let i=0;i<20;i++){const a=i/20*6.283,x=Math.sin(a)*1.78,zz=Math.cos(a)*1.78,q=((1.78-.82)/1.28)**1.5;ek(new T.SphereGeometry(.05,8,6),toon('#fff6e6'),0,G=>{G.position.x+=x;G.position.z+=zz;G.position.y+=.24+(.3*(x/2.1)**2-.02*(zz/2.1)**2)*q})}}
  else if(t===4){ek(kiv(lat([[.74,-.02],[.95,-.05],[1.12,-.03],[1.18,.02],[1.16,.07],[1.06,.05],[.9,.03],[.8,.04]]),.8,1.18,.3,.1),m,.024);ek(lat([[.8,.04],[.79,.5],[.82,1.1],[.88,1.62],[.87,1.68],[.5,1.72],[0,1.73]]),m,.022);serit(.8,.795,.36,'#8f1f2e');
    sert(b,cok([[-.16,-.23],[.16,-.23],[.16,.23],[-.16,.23]],.02),toon('#fff6e6'),.012,G=>{G.position.set(.42,9.42,.74);G.rotation.set(-.05,.52,-.25)});sert(b,cok([[0,-.12],[.08,0],[0,.12],[-.08,0]],.01),toon('#d8412f'),0,G=>{G.position.set(.432,9.42,.762);G.rotation.set(-.05,.52,-.25)})}
}

// ==== araclar: kucuk parca yigini, kurk, puskul, boyali kumas
function yigin(){const P=[],X=[],si=[],sw=[],w4=(w,p)=>{const a=(typeof w==='function'?w(p):w).filter(x=>x[1]>.001).slice(0,4),t=a.reduce((s,x)=>s+x[1],0);for(let i=0;i<4;i++){si.push(a[i]?KEM[a[i][0]].userData.i:0);sw.push(a[i]?a[i][1]/t:0)}},
  nk=(p,w)=>{P.push(p.x,p.y,p.z);w4(w,p);return P.length/3-1};
  return{bos:()=>!P.length,
    // N: [V, yaricap]...
    dal(N,w,s=4,X0=V(1,0,0)){if(HAFIF&&s>4)s=Math.max(4,Math.round(s*.7));const R=N.map(([p,r],i)=>{const t=N[Math.min(N.length-1,i+1)][0].clone().sub(N[Math.max(0,i-1)][0]).normalize();let a=X0.clone().addScaledVector(t,-X0.dot(t));if(a.lengthSq()<.01)a=V(0,0,1).addScaledVector(t,-t.z);a.normalize();const b=t.clone().cross(a),h=[];const ww=typeof w==='function'?w(p):w;for(let j=0;j<s;j++){const q=j/s*6.2832;h.push(nk(p.clone().addScaledVector(a,Math.cos(q)*r).addScaledVector(b,Math.sin(q)*r),ww))}return h});
      for(let i=0;i<R.length-1;i++)for(let j=0;j<s;j++){const a=R[i][j],b=R[i][(j+1)%s],c=R[i+1][j],d=R[i+1][(j+1)%s];X.push(a,b,c,b,d,c)}for(const [i,y] of[[0,1],[R.length-1,0]])for(let j=1;j<s-1;j++)y?X.push(R[i][0],R[i][j+1],R[i][j]):X.push(R[i][0],R[i][j],R[i][j+1])},
    top(c,r,w,sx=1,sy=1,sz=1,n=8,m=6,q){if(HAFIF){n=Math.min(n,6);m=Math.min(m,5)}const ww=typeof w==='function'?w(c):w,o=[];for(let i=0;i<=m;i++)for(let j=0;j<n;j++){const a=i/m*Math.PI,b=j/n*6.2832,p=V(Math.sin(a)*Math.cos(b)*sx,Math.cos(a)*sy,Math.sin(a)*Math.sin(b)*sz).multiplyScalar(r);if(q)p.applyQuaternion(q);o.push(nk(p.add(c),ww))}for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=o[i*n+j],b=o[i*n+(j+1)%n],c=o[(i+1)*n+j],d=o[(i+1)*n+(j+1)%n];X.push(a,b,c,b,d,c)}},
    geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setAttribute('uv',new T.Float32BufferAttribute(P.filter((_,i)=>i%3<2).map(v=>v*1.3),2));g.setIndex(X);g.computeVertexNormals();return g}}}
const qv=new T.Quaternion();
const yol=(L,n)=>{const c=new T.CatmullRomCurve3(L);return c.getSpacedPoints(n)};
// kurk rulo: yumusak govde, ustunde iki renk tutam
function kurk(L,r,c,W,{k=1,hi,b=1}={}){const P=yol(L,Math.max(4,Math.round(L.length*3))),g=yigin(),h=yigin(),bz=yigin();bz.dal(P.map((p,i)=>[p,r*(i&&i<P.length-1?.9:.55)]),W,9);
  let u=0;for(let i=1;i<P.length;i++)u+=P[i].distanceTo(P[i-1]);const N=Math.round(u/r*(HAFIF?17:46)*k),kl=HAFIF?1.6:1,C=new T.CatmullRomCurve3(P);
  for(let i=0;i<N;i++){const t=(i+rs())/N,p=C.getPointAt(clamp(t,0,1)),T0=C.getTangentAt(clamp(t,0,1)),a=(Math.abs(T0.y)<.8?V(0,1,0):V(0,0,1));a.addScaledVector(T0,-a.dot(T0)).normalize();const e=T0.clone().cross(a),q=i*2.4,d=a.multiplyScalar(Math.cos(q)).addScaledVector(e,Math.sin(q)),l=r*(.55+.5*rs())*b,o=p.clone().addScaledVector(d,r*.72),z=o.clone().addScaledVector(d,l).add(V(0,-l*.55,0)).addScaledVector(T0,(rs()-.5)*l*.9);(i%3?g:h).dal(HAFIF?[[o,r*.17*kl],[z,.012]]:[[o,r*.17],[o.clone().lerp(z,.55).add(V(0,l*.1,0)),r*.11],[z,.004]],W,3)}
  deri(bz.geo(),mal(c,'sac'),.02);deri(g.geo(),mal(AR.mix(hexC(c),hexC(hi||acik(c,.35)),.35),'kece'),.004);deri(h.geo(),mal(AR.mix(hexC(c),hexC(hi||acik(c,.35)),.75),'kece'),0)}
const hexC=c=>'#'+new T.Color(c).getHexString();
// puskul: egri boyunca sarkan seritler
function puskul(L,len,c,W,n,{r=.026,ad='deri',ince=.008}={}){const C=new T.CatmullRomCurve3(L),g=yigin();for(let i=0;i<n;i++){const p=C.getPointAt((i+.5)/n),l=len*(i%2?1:.84)*(.95+.1*rs()),s=(rs()-.5)*.06;g.dal([[p.clone().add(V(0,.02,0)),r],[p.clone().add(V(s*.4,-l*.5,.012)),r*.95],[p.clone().add(V(s,-l,.0)),r*.5]],W,4)}deri(g.geo(),mal(c,ad),ince)}
// cizimin kendi firca isleri: x sola 0 ortada, y yukari, cizimdeki birimle
const KL_=HAFIF?.45:.6;
function resim(x0,y0,w,h,c,ad,ciz,pu=26){const p=pu*KL_,W=Math.min(2048,Math.round(w*p)),H=Math.min(2048,Math.round(h*p)),cv=document.createElement('canvas');cv.width=W;cv.height=H;
  AR.tuval(cv,q=>{q.fillStyle=c;q.fillRect(0,0,W,H);q.setTransform(W/w,0,0,-H/h,-x0*W/w,H+y0*H/h);q.lineCap=q.lineJoin='round'},ciz);
  if(ad){const q=cv.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='multiply';const t=dk(ad).image,u=9*p;for(let x=0;x<W;x+=u)for(let y=0;y<H;y+=u)q.drawImage(t,x,y,u,u)}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return toon('#fff',{map:t,userData:{kutu:[x0,y0,w,h]}})}
const uvYaz=(g,f)=>{const p=g.attributes.position,u=g.attributes.uv;g.setAttribute('uv1',u.clone());for(let i=0;i<p.count;i++){const a=f(p.getX(i),p.getY(i),p.getZ(i),i);if(a)u.setXY(i,a[0],a[1])}return g};
// govde cevresi: on ortadan yaya gore uzaklik, arkada sirt ortasindan
const GH=1.85,PER=GH*40,YAY={};
function yay(x,y,z){const k=Math.round(y*20)+(KADIN?1e3:0),A=YAY[k]||=(()=>{const [a,b]=gov(k%1e3/20),L=[0];let px=0,pz=b;for(let i=1;i<=48;i++){const q=i/48*Math.PI/2,X=a*Math.sin(q)**(2/NS),Z=b*Math.cos(q)**(2/NS);L.push(L[i-1]+Math.hypot(X-px,Z-pz));px=X;pz=Z}return{L,a,b}})();
  const q=Math.atan2((Math.abs(x)/A.a)**(NS/2),(Math.abs(z)/A.b)**(NS/2))/(Math.PI/2)*48,i=Math.min(47,Math.floor(q)),s0=lerp(A.L[i],A.L[i+1],q-i),Q=A.L[48],s=z>=0?s0:2*Q-s0,e=ease(.65*Q,1.35*Q,s);return Math.sign(x||1)*lerp(s,2*GH-(2*Q-s),e)*10}
const govUV=(y0,h)=>g=>{let o=0;uvYaz(g,(x,y,z,i)=>{let a=yay(x,y,z);while(a-o>PER/2)a-=PER;while(a-o<-PER/2)a+=PER;if(i===0)o=a;o=a;return[(a+PER/2)/PER,(y*10-y0)/h]})};
// on ve arka resimli govde kumasi
function govRes(c,ad,on,arka,y0=16,h=66){return resim(-PER/2,y0,PER,h,c,ad,(K,q)=>{const yari=(f,a,s)=>{q.save();q.beginPath();q.rect(a?s*PER/2-PER/4:-PER/4,0,PER/2,110);q.clip();if(a){q.translate(s*PER/2,0);q.scale(-1,1)}f(K,q);q.restore()};if(arka)for(const s of[-1,1])yari(arka,1,s);yari(on,0)},KL_<1?20:26)}
const kolRes=o=>resim(-6,42,40,38,o.c,o.ad||'kumas',o.res,22);
const KOLO=[[.72,7.28,.18],[.9,7.27,.28],[1.09,7.13,.34],[1.21,6.88,.355],[1.31,6.5,.34],[1.43,5.95,.315],[1.53,5.35,.295],[1.61,4.72,.3]];
const kolUV=(g,m,s=30)=>uvYaz(g,(x,y,z,i)=>{const n=Math.floor(i/(s+1)),j=i%(s+1);let k=0;while(k<KOLO.length-2&&y<KOLO[k+1][1])k++;const A=KOLO[k],B=KOLO[k+1],t=clamp((y-A[1])/(B[1]-A[1]),0,1);const f=Math.PI-j/s*6.2832;return[(10*lerp(A[0],B[0],t)+10*lerp(A[2],B[2],t)*f*m+6)/40,(y*10-42)/38]});
const Sa=(x,y,o=0)=>{const p=S(x,y,o);p.z*=-1;return p};
const cizgi=(P,r,m,W=govW,i=.006)=>deri(boru(P.map(p=>[p.x,p.y,p.z,r]),(j)=>W(P[j]),{s:6,X:V(.3,.4,1).normalize()}),m,i);
const yuvar=(p,r,m,b,s=[1,1,.55],i=.01)=>sert(KEM[b],new T.SphereGeometry(r,14,9),m,i,G=>{G.position.copy(p);G.scale.set(...s);G.rotation.y=Math.atan2(p.x,p.z)*.6});
const plaka=(P,d,m,i,f,b='gogus')=>sert(KEM[b],cok(P,d,{bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:2}),m,i,f);
const govB=y=>y<4.8?'kalca':y<5.9?'bel':'gogus';
const yildiz=(a,b,n=5)=>Array.from({length:2*n},(_,i)=>{const q=Math.PI/2+i*Math.PI/n,r=i%2?b:a;return[Math.cos(q)*r,Math.sin(q)*r]});
const nokta4=(r)=>[[0,r],[r*.7,0],[0,-r],[-r*.7,0]];

// ==== paltolar ve ceketler
function kuyruk(m){for(const s of[-1,1]){const a=dz(1.06,1,.86,.74),b=dz(.05,.05,.07,.14);yama(s<0?t=>-a(1-t):t=>b(1-t),s<0?t=>-b(1-t):t=>a(1-t),2.1,4.75,.07,m,{ny:16,Y:(x,y,o)=>{const p=Sa(x,Math.max(y,4),o);p.y=y;if(y<4)p.z-=.02;return p},W:p=>{const q=ease(4.6,2.6,p.y)*.55;return[['kalca',1-q],[p.x>0?'bacakL':'bacakR',q]]}})}for(const s of[-1,1])yuvar(Sa(s*.24,4.95,.1),.07,altinM(),'bel')}
const BEYAZ='#f3e2bd';
const ONRES={ // on yuzdeki boya: dugme, yaka, puskul, kurk ayrica modeldir
  1:(K)=>K.S('#f6e8d2',1.25,[-20,-16.600,-13,-9.6,-6.2,-2.600,2.600,6.2,9.6,13,16.600,20].map(x=>`M${x*.92} 80L${x} 38`).join('')),
  2:(K)=>{K.F(AR.mix(K.c,'#2b1420',.2),'M-24 78 L24 78 L24 66 L11.4 68 L4 64 L-4 64 L-11.400 68 L-24 66Z');K.S('#f0d9a8',.5,'M-10 73 L-7.4 70.6 L-5 73 M10 73 L7.4 70.6 L5 73')},
  4:K=>K.S('#ffc65c',.7,'M-20 31 Q-9.5 28 0 28.4 Q9.5 28 20 31'),
  7:K=>{K.S('#ffc65c',.7,'M-4.4 76 Q-7 66 -2.8 56 M4.4 76 Q7 66 2.8 56 M-20 44.6 Q0 42.2 20 44.6 M-20 46 Q0 43.6 20 46');for(const m of[-1,1])K.S('#ffc65c',.6,`M${m*9.6} 74Q${m*6.6} 71 ${m*8.6} 68Q${m*11} 70.4 ${m*8.8} 71.6M${m*8.6} 66Q${m*6} 62 ${m*8.4} 58Q${m*11} 61.4 ${m*8.6} 63M${m*8.4} 56Q${m*6.4} 52 ${m*8.8} 48M${m*13} 72Q${m*10.600} 62 ${m*14} 50`)},
  8:K=>{for(let y=48;y<78;y+=7.5)for(const m of[-1,1])for(const x of[6.400,13.200]){K.F('#2b1f3a',`M${m*x} ${y+3.4}L${m*(x+3.2)} ${y}L${m*x} ${y-3.4}L${m*(x-3.2)} ${y}Z`);K.F('#ffc65c',`M${m*x} ${y+1.9}L${m*(x+1.8)} ${y}L${m*x} ${y-1.9}L${m*(x-1.8)} ${y}Z`);K.D('#f6e3c0',.6,m*x,y,m*(x+3.4),y+3.7,m*(x-3.200),y+3.7)}K.S('#2f6f78',1,'M-20 51.7 L20 51.7 M-20 66.7 L20 66.7')},
  9:K=>{for(const m of[-1,1]){K.S('#ffc65c',.8,`M${m*4.8} 77L${m*3.8} 66L${m*5.2} 57.4Q${m*8} 56 ${m*20} 57.4`);K.S('#ffc65c',.6,`M${m*7.4} 75Q${m*10.6} 72 ${m*8} 69Q${m*5} 71.6 ${m*7.4} 75M${m*7.6} 67.6Q${m*10.6} 64.6 ${m*8} 61.8Q${m*5.2} 64.4 ${m*7.6} 67.6M${m*13} 74Q${m*16} 66 ${m*13} 59`);K.D('#d8412f',.8,m*7.7,72,m*7.8,64.7);K.D('#e8e2ee',.55,m*6.6,59,m*8.2,58.8,m*9.8,59)}},
  10:K=>K.S('#8a6a44',.8,'M-20 21.4 Q0 19 20 21.4 M-9.4 54 L-12 21 M9.4 54 L12 21'),
  11:K=>{K.S('#00000045',.55,'M-8.6 48 L-10.4 30 M8.6 48 L10.4 30')},
  20:K=>{const Y='#e0b060',dk=AR.mix(K.c,'#1d1830',.32),lt=AR.mix(K.c,'#ffffff',.2);K.S(dk,.8,'M-20 67.6 Q-8 66 -3.6 67 M20 67.6 Q8 66 3.6 67');K.S(Y,.35,'M-20 66.7 Q-8 65.1 -3.5 66.1 M20 66.7 Q8 65.1 3.5 66.1 M-5 66 L-5.6 46 M5 66 L5.6 46 M-10.3 66 L-9.4 46 M10.3 66 L9.4 46 M-14.500 66 L-14 46 M14.500 66 L14 46');
    for(const m of[-1,1]){K.F(dk,`M${m*5.4} 65.2L${m*10.2} 65.4L${m*10.1} 62.4L${m*7.8} 60.8L${m*5.5} 62.2Z`);K.F(lt,`M${m*5.4} 65.7L${m*10.2} 65.9L${m*10.1} 63L${m*7.8} 61.5L${m*5.5} 62.9Z`);K.S(Y,.3,`M${m*5.9} 63.2L${m*7.8} 62.1L${m*9.7} 63.4`)}K.F(dk,'M-20 45.600 L20 45.600 L20 40 L-20 40Z');K.S(Y,.35,'M-20 44.9 L20 44.9')},
  22:K=>{const Q='M-14 78 Q-7 79 -4.6 77.8 L-2.9 62 L-7 63.5 L-14 67Z',R='M14 78 Q7 79 4.6 77.8 L2.9 62 L7 63.5 L14 67Z';K.F(AR.mix(K.c,'#2b1420',.22),Q);K.F(AR.mix(K.c,'#2b1420',.22),R);AR.beadBand(K,'M-13.4 72.8 L-3.9 69.3 L-3.3 65 L-13.400 68.4Z',-14,-3,68.7,2,-.4);AR.beadBand(K,'M13.400 72.8 L3.9 69.3 L3.3 65 L13.4 68.4Z',3.2,14.5,68.7,2,.4);for(const m of[-1,1]){const x=m*7.2,y=54;K.S('#2f8f8a',.6,`M${x-.8} ${y-3}L${x-1} ${y-7}M${x+.8} ${y-3}L${x+1} ${y-7}`);K.S('#f3e8d2',.6,`M${x} ${y-3}L${x} ${y-7.5}`)}},
  23:K=>{K.S('#d8412f',.8,'M-20 43.7 Q0 41 20 43.7');for(const m of[-1,1]){K.S('#4f8a4c',.75,`M${m*8.8} 73Q${m*4.3} 66 ${m*7.6} 60Q${m*10.3} 54 ${m*6.8} 47.5`);AR.rose(K,m*8.3,71.3,2.7);AR.rose(K,m*6.3,63.8,1.9,'#e8806a');AR.rose(K,m*8.2,56.5,2.3);AR.rose(K,m*6.6,48.8,1.6,'#e8806a')}},
};
const yamaR=(K,x,y,k)=>{K.F(k,`M${x-2.4} ${y+2.8}L${x+2.300} ${y+3.200}L${x+2.600} ${y-2.800}L${x-2.200} ${y-3.100}Z`);K.S('#f0dcb4',.45,`M${x-3} ${y+1.6}h1.300M${x-3} ${y-1.6}h1.300M${x+1.800} ${y+1.6}h1.300M${x+1.800} ${y-1.6}h1.300M${x-1} ${y+3.600}v-1.300M${x+1} ${y+3.700}v-1.300M${x-1} ${y-2.200}v-1.300M${x+1} ${y-2}v-1.300`)};
// uz: etek ucu, a: aciklik turu (dar acik, kapali), y: yaka, ic: yelek rengi
const KES={1:{uz:4.05,a:'genis',y:'sal',yc:'#f6ead2'},2:{uz:4.2,a:'orta',y:0},4:{uz:2.85,a:'dar',y:'dik',yc:'#22395e',ic:'#e8dcc0',man:'#e8b03c'},5:{uz:2.85,a:'genis',y:'kurk',ic:'#4a3030',man:'kurk'},6:{uz:2.9,a:'genis',y:'pel',ic:'#7d1a24'},7:{uz:4.15,a:'genis',y:0,altin:1},8:{uz:4.25,a:'genis',y:0,kolsuz:1},9:{uz:5.55,a:'genis',y:0,altin:1},10:{uz:1.95,a:'genis',y:'sal',yc:'#8a6a44',ic:'#4a3030',man:'#8a6a44',omuz:1},11:{uz:2.95,a:'genis',y:'c',ic:'#4a3030'},
  13:{uz:4.25,a:'genis',y:'kurk',ic:'#4a3030',man:'kurk',k:['#ead9bb','#fff6e4']},14:{uz:4.05,a:'genis',y:'ufak',ic:'#4a3030'},15:{uz:2.85,a:'dar',y:'s',ic:'#4a3030'},16:{uz:2.85,a:'genis',y:'c',ic:'#4a3030',man:'ayni'},17:{uz:4.05,a:'genis',y:'sal',yc:'#1d3f46',ic:'#4a3030',man:'#1d3f46'},18:{uz:4.05,a:'dar',y:'dik',ic:'#4a3030'},19:{uz:4.05,a:'genis',y:'sal',ic:'#4a3030'},
  20:{uz:4.15,a:'genis',y:'kurk',ic:'#4a3030',k:['#dfcfae','#fff8ea']},21:{uz:2.85,a:'orta',y:'s',yc:'#1d1420',ic:'#c4943a',man:'#fff6e6'},22:{uz:4.2,a:'orta',y:0},23:{uz:4.15,a:'orta',y:0}};
function ceket(D){
  const [c,t]=D.palto,ks=KES[t],altin=altinM();gomlekK(D,{gom:BEYAZ});
  const gomK=()=>kollar({palto:[BEYAZ]},mal(BEYAZ,'orgu'),mal(BEYAZ,'orgu'));
  if(t===-1){kabuk(4.86,7.4,-.07,y=>y>6.7?(y-6.7)*.35:0,mal(BEYAZ,'orgu'),{ince:.018,dal:.7});gomK();yakaG();return}
  if(t===3)return panco(D,c);
  if(t===12)return korse(D,c);
  const ad=[2,11,13,19,22].includes(t)?'deri':t===20?'kot':'kumas',ara={genis:y=>y>5.1?lerp(.24,.46,ease(5.1,7.3,y)):lerp(.24,.44,ease(5.1,2.8,y)),orta:y=>y>5?lerp(.22,.4,ease(5,7.3,y)):lerp(.22,.46,ease(5,2.8,y)),dar:y=>y>5?.12:lerp(.12,.42,ease(5,2.8,y))}[ks.a];
  const m=govRes(c,ad,(K)=>{K.c=c;AR.clothPattern(t,K.S);ONRES[t]?.(K)},(K)=>{K.c=c;AR.coatArt(t,c)});
  const y2=mal(ks.yc||koyul(c,.8),t===21?'orgu':'kumas'),ku=ks.k||['#c9a888','#ead4bc'],ip=iplik(acik(c,.42),koyul(c,.62)),ust=t===9?7.4:D.sarili?7.3:7.5;
  if(t===21)kabuk(4.45,7.3,-.05,y=>y>5.95?(y-5.95)*.38:0,govRes('#c4943a','orgu',K=>{let a='';for(let y=43,n=0;y<70;y+=3,n++)for(let x=-12+(n%2?1.5:0);x<13;x+=3)a+=`M${x} ${y+1.1}Q${x+1} ${y} ${x} ${y-1.1}Q${x-1} ${y} ${x} ${y+1.1}Z`;K.F('#8f5f1e',a)}),{ince:.014,kal:.03,dal:0,uv:govUV(16,66)});
  else if(ks.ic)kabuk(4.75,7.3,-.05,y=>y>6?(y-6)*.42:0,mal(ks.ic,'kumas'),{ince:.014,kal:.03,dal:0});
  if(ks.ic&&t!==4)for(const y of[5.25,5.55,5.85])top('bel',.055,altin,0,y,S(0,y).z-.02);
  if([0,5,6,10,11,16,21].includes(t))zincir(altin);
  kabuk(ks.uz,ust,t===9||t===8?.0:.03,ara,m,{uv:govUV(16,66),dal:t===18?.4:1,kab:t===18?(y=>.045*Math.abs(Math.sin(y*6.05))):0});
  const kenarP=(n=24,y0=ks.uz+.1,y1=5.7,o=.075,e=.07)=>[-1,1].map(s=>Array.from({length:n+1},(_,i)=>{const y=lerp(y0,y1,i/n);return S(s*(ara(y)+e),y,o)})),etek=(y,o=.06,n=26)=>[Array.from({length:n+1},(_,i)=>cevre(ara(y)+.02,1-ara(y)*0,i/n,y,o))];
  if(![2,3,8,9,18].includes(t))for(const L of kenarP())teyel(L,govWi(L),ip);
  // yakalar
  const yk=ks.y;
  if(yk==='c'||yk==='s'||yk==='sal'||yk==='ufak'){const a=dz(.24,.3,.36,.4,.43,.46),b={c:dz(.28,.52,.72,.9,.7,.62),s:dz(.2,.55,.9,1.08,.78,.62),sal:dz(.26,.5,.7,.86,.8,.62),ufak:dz(.42,.46,.5,.62,.86,.7)}[yk],y0=yk==='ufak'?6.8:yk==='s'&&t===15?5.95:5.7,yu=D.sarili?7.12:7.5,k=(yu-y0)/(7.5-y0),ic=t===15||t===21?dz(.05,.16,.26,.36,.42,.46):a;
    for(const s of[-1,1])yama(s<0?u=>-Math.max(b(u*k),ic(u*k)+.05):u=>ic(u*k),s<0?u=>-ic(u*k):u=>Math.max(b(u*k),ic(u*k)+.05),y0,yu,s<0?.1:.095,y2,{ny:20});if(!D.sarili)yakaA(y2)}
  if(yk==='dik'){const g=mal(ks.yc||koyul(c,.8),'kumas');deri(gevsek([[7.3,.74,.6],[7.5,.64,.56],[7.78,.56,.52],[7.8,.5,.46]].map(a=>({...halka(V(0,a[0],-.03),a[1],a[2],{s:36}),w:[['gogus',.8],['boyun',.2]]}))),g);if(t===4)cizgi(Array.from({length:21},(_,i)=>{const q=lerp(-2.4,2.4,i/20);return V(Math.sin(q)*.575,7.78,-.03+Math.cos(q)*.535)}),.018,altin,()=>[['gogus',.8],['boyun',.2]])}
  if(yk==='kurk'){const r=t===20?.2:.25;for(const s of[-1,1])kurk([[.33,t===20?6.35:4.95],[.36,5.6],[.45,6.2],[.62,6.8],[.7,7.25]].filter(a=>a[1]>=(t===20?6.3:0)).map(([x,y])=>S(s*x,y,.13)).concat([V(s*.6,7.52,.12)]),r,ku[0],p=>[['gogus',ease(5.4,6.2,p.y)],['bel',1-ease(5.4,6.2,p.y)]],{hi:ku[1]});kurk([V(-.62,7.5,.1),V(-.5,7.6,-.4),V(0,7.62,-.62),V(.5,7.6,-.4),V(.62,7.5,.1)],r*1.05,ku[0],[['gogus',1]],{hi:ku[1]})}
  if(t===5||t===13)kurk(Array.from({length:19},(_,i)=>cevre(ara(ks.uz+.08)+.04,1,i/18,ks.uz+.08,.05)),.17,ku[0],govW,{hi:ku[1]});
  if(yk==='pel')pelerin(c);
  // dugmeler, puskuller, takilar
  const dg=(x,Y,mm=altin,r)=>{for(const y of Y)r?yuvar(S(x,y,.06),r,mm,govB(y)):dugme(govB(y),S(x,y,.06),mm)},gum=metal('#cfccd8',70);
  if([5,11,16].includes(t))dg(-.42,[4.95,4.45,3.95],t===16?gum:altin);if(t===6)dg(-.42,[4.95,4.45,3.95],gum);if(t===10)dg(-.42,[5.5,4.9,4.3,3.7],toon('#4a2f1c'));if(t===1)for(const s of[-1,1])dg(s*.42,[5.25,4.8],toon('#2b1420'));if(t===4)for(const s of[-1,1])dg(s*.52,[7,6.46,5.92,5.38,4.84],altin,.085);if(t===7)for(const s of[-1,1])dg(s*.4,[5.3,4.9,4.5],gum,.07);if(t===13)for(const y of[6,5.45])cizgi([S(-.6,y+.1,.12),S(-.56,y-.12,.13)],.045,toon('#4a2a16'));
  if([14,17,19,20,23].includes(t))dg(-.38,t===20?[5.75,5.25,4.7]:[5.9,5.35,4.8],t===20?metal('#c98a3a',60):t===17||t===23?gum:toon('#f0dcb4'));if(t===15)for(const s of[-1,1])dg(s*.46,[5.7,5.04,4.38],altin,.105);if(t===18)dg(.14,[6.9,6.25,5.6,4.95],altin,.07);
  if(t===14)for(const s of[-1,1]){yama(()=>s*.75-.25,()=>s*.75+.25,6.4,6.72,.08,mal(koyul(c,.72),'kumas'),{ny:2});dugme('gogus',S(s*.75,6.48,.11),toon('#f0dcb4'))}
  if(t===20)for(const s of[-1,1])yuvar(S(s*.78,6.35,.08),.06,metal('#c98a3a',60),'gogus');
  if([0,5,6,10,11,13,15,16,17,18,19,21].includes(t)&&ks.uz<4.3){for(const s of[-1,1])yama(()=>s*.84-.27,()=>s*.84+.27,ks.uz<3?4.72:4.95,ks.uz<3?4.82:5.05,.075,mal(koyul(c,.75),'kumas'),{ny:1})}
  if(t===2||t===22){const pc=koyul(c,.62),L=(P,l,n)=>puskul(P,l,pc,govW,n);for(const s of[-1,1])L([[1.2,6.85],[.95,6.72],[.7,6.6],[.42,6.4]].map(([x,y])=>S(s*x,y,.07)),.62,13);L([1.12,.7,.2,0,-.2,-.7,-1.12].map((x,i)=>Sa(x,6.7-.3*(1-Math.abs(x)/1.2),.07)),.62,24);const E=Array.from({length:25},(_,i)=>cevre(ara(ks.uz)+.03,1,i/24,ks.uz+.05,.04));L(E,.55,56);for(const [s,m] of[['R',-1],['L',1]])puskul([[1.5,6.75],[1.64,6.3],[1.72,5.9],[1.8,5.4],[1.86,5]].map(([x,y])=>V(m*x,y,-.05)),.42,pc,p=>{const d=ease(6.35,5.6,p.y+.2);return[['omuz'+s,1-d],['dirsek'+s,d]]},17);
    cizgi([S(-.26,5.9,.05),S(.26,5.55,.06)],.026,toon('#5e3418'));cizgi([S(.26,5.9,.05),S(-.26,5.55,.06)],.026,toon('#5e3418'));if(t===2)for(const s of[-1,1])yuvar(S(s*.74,7.24,.07),.075,toon('#2f8f8a'),'gogus');
    if(t===22)for(const s of[-1,1])['#2b1420','#f3e8d2','#2f8f8a','#ffc65c','#d0352b'].forEach((k,i)=>sert(KEM.bel,new T.CylinderGeometry([.31,.28,.205,.13,.075][i],[.31,.28,.205,.13,.075][i],.03,24),toon(k),i?0:.008,G=>{G.position.copy(S(s*.7,5.4,.05+i*.016));G.rotation.x=Math.PI/2;G.rotation.z=-s*.12}))}
  if(t===4||t===16)for(const [s,m] of[['R',-1],['L',1]]){const a=t===4?altin:gum;plaka([[-.36,-.12],[.3,-.16],[.36,0],[.3,.16],[-.36,.12]],.05,a,.014,G=>{G.position.set(m*1.02,7.5,0);G.rotation.set(-Math.PI/2,m*.22,0);if(m<0)G.rotation.z=Math.PI});if(t===4)puskul(Array.from({length:9},(_,i)=>{const q=lerp(-1.4,1.4,i/8);return V(m*(1.2+.24*Math.cos(q)),7.42-.05*Math.cos(q),.3*Math.sin(q))}),.42,'#e0a13a',[['gogus',.5],['omuz'+s,.5]],16,{r:.03,ad:'orgu'})}
  if(t===16){const p=S(.74,6.54,.12);plaka(yildiz(.33,.14),.04,gum,.012,G=>{G.position.copy(p);G.rotation.set(-.05,.3,0)});for(let i=0;i<5;i++){const q=Math.PI/2+i*1.2566;top('gogus',.045,gum,p.x+Math.cos(q)*.34,p.y+Math.sin(q)*.34,p.z+.02)}top('gogus',.08,metal('#8d8794',60),p.x,p.y,p.z+.06);cizgi([S(-.34,5.5,.1),S(-.5,5.2,.12),S(-.7,5.12,.1),S(-.88,5.34,.09)],.02,gum)}
  if(t===21){const q=p=>G=>{G.position.copy(S(.87,6.58,.12+p));G.rotation.set(-.05,.35,-.2)};plaka([[-.14,-.16],[.14,-.16],[.14,.27],[-.14,.27]],.02,toon('#fff6e6'),.012,q(0));sert(KEM.gogus,cok(nokta4(.14),.012),toon('#d0352b'),0,G=>{q(.05)(G);G.position.y+=.05});yama(()=>.66,()=>1.08,6.3,6.42,.11,y2,{ny:1})}
  if(t===11){for(const [x,y,k] of[[-.86,4.25,'#8c3b2a'],[.98,3.6,'#3f7f86'],[.8,6.4,'#c8902f']])yamaP(S(x,y,.06),k,govB(y),Math.atan2(x,1.2));puskul(Array.from({length:25},(_,i)=>cevre(ara(ks.uz)+.03,1,i/24,ks.uz+.05,.03)),.24,c,govW,60,{r:.035,ad:'kumas'})}
  if(t===10){const p=mal(c,'kumas');deri(gevsek([[7.62,.62,.46],[7.5,.95,.6],[7.2,1.5,.8],[6.7,1.78,.97],[6.15,1.9,1.1],[6.12,1.86,1.06],[6.7,1.72,.92],[7.45,.9,.55]].map(a=>({...halka(V(0,a[0],0),a[1],a[2],{s:48,n:2.2}),w:q=>[['gogus',.72],[q.x>0?'omuzL':'omuzR',.28*ease(.5,1.2,Math.abs(q.x))]]})),{kapa:false}),p);const L=Array.from({length:41},(_,i)=>{const a=i/40*6.283;return halkaP(6.24,1.905,1.145,a,2.2)});teyel(L,()=>[['gogus',.72],['omuzL',.14],['omuzR',.14]],iplik('#f0dcb4',koyul(c,.7)))}
  if(![9,18].includes(t))dikis(koyul(c,.55),ks.uz+.04);
  // kollar
  if(ks.kolsuz)return gomK();
  const man=ks.man==='kurk'?mal(c,ad):ks.man==='ayni'||!ks.man?mal(koyul(c,t===20?.72:.92),ad):ks.man[0]==='#'?mal(ks.man,'kumas'):0;
  kollar({palto:[c]},mal(c,ad),t===21?mal('#fff6e6','orgu'):t===15?mal(c,ad):man,t===21||t===15?altin:0,{c,ad,teyelsiz:[7,9,4].includes(t),res:(K)=>{K.c=c;AR.clothPattern(t,K.S);if(t===1)K.S('#f6e8d2',1.1,[2,5.200,8.4,11.4,14.600,17.8,21,24].map(x=>`M${x-1.200} 78 L${x+1.800} 42`).join(''));
    if(t===7||t===9)K.S('#ffc65c',.6,'M0 50 L34 53 M0 52 L34 55 M15 72 Q17.6 67 15.8 61 Q12.8 66 15 72 M15.6 59 Q17.4 57 16 54.6');if(t===11)yamaR(K,15,61,'#c8902f');if(t===23){K.S('#4f8a4c',.7,'M12.5 70 Q17 65 15.2 57');AR.rose(K,15.4,59,1.7,'#e8806a')}if(t===22)AR.beadBand(K,'M-6 56 L34 59.4 L34 54 L-6 50.600Z',-6,34,55,2.4,-.085);if(t===20)K.S('#e0b060',.4,'M-6 50 L34 53.500 M-6 72 L34 75')}});
  if(ks.man==='kurk')for(const [s,m] of[['R',-1],['L',1]])kurk(Array.from({length:9},(_,i)=>{const a=i/8*6.283;return V(m*(1.625+.3*Math.sin(a)),4.78,.05+.3*Math.cos(a))}),.13,ku[0],[['dirsek'+s,1]],{hi:ku[1]});
  if(!D.sarili&&!yk)yakaA(mal(koyul(c,.85),ad));
}
const halkaP=(y,rx,rz,a,n)=>{const s=Math.sin(a),c=Math.cos(a),e=2/n;return V(rx*Math.sign(s)*Math.abs(s)**e,y,rz*Math.sign(c)*Math.abs(c)**e)};
// etek ucu boyunca nokta: on aciklikta baslar, arkadan dolanir
function cevre(g,_,t,y,o){const [rx,rz]=gov(y),A=Math.asin(clamp(g/(rx+o),0,.99)**(NS/2)),a=lerp(A,Math.PI*2-A,t);return halkaP(y,rx+o,rz+o,a,NS)}
const yakaG=()=>{};
const zincir=m=>cizgi([S(.02,5.42,.03),S(.12,5.2,.05),S(.24,5.12,.05),S(.36,5.32,.02)],.02,m);
function yamaP(p,k,b,ry){plaka([[-.24,-.3],[.26,-.27],[.23,.31],[-.26,.27]],.02,mal(k,'kumas'),.01,G=>{G.position.copy(p);G.rotation.set(0,ry,.06)},b);const ip=toon('#f0dcb4');for(const [x,y,h] of[[-.25,.14,1],[-.24,-.14,1],[.25,.14,1],[.25,-.12,1],[-.12,.29,0],[.1,.3,0],[-.1,-.29,0],[.12,-.28,0]])sert(KEM[b],new T.BoxGeometry(h?.13:.03,h?.03:.13,.025),ip,0,G=>{G.position.copy(p);G.position.x+=x*Math.cos(ry);G.position.y+=y;G.position.z+=.035-x*Math.sin(ry)})}
function pelerin(c){const m=mal(c,'kumas'),ic=mal('#7d1a24','kumas'),W=p=>{const k=ease(6.6,4,p.y);return[['gogus',1-k],['kalca',k]]};
  for(const [d,mm,i] of[[0,m,.024],[-.05,ic,0]]){const R=[];for(let j=0;j<=20;j++){const t=j/20,y=lerp(1.45,7.55,t)-.0,q=1-t,dis=[],ic_=[];for(let i=0;i<=50;i++){const a=lerp(1.28,Math.PI*2-1.28,i/50),[bx,bz]=gov(Math.max(y,3)),rx=Math.max(bx+.12,lerp(1.95,.74,ease(.15,1,t)))+d,rz=Math.max(bz+.14,lerp(1.42,.6,ease(.15,1,t)))+d,k=1+.045*Math.sin(a*13)*q;const p=halkaP(y+.12*Math.cos(a*2)*q*.5,rx*k,rz*k,a,2.1);dis.push(p);ic_.unshift(halkaP(y,(rx-.03)*k,(rz-.03)*k,a,2.1))}R.push({p:[...dis,...ic_],w:W})}deri(gevsek(R,{uk:9}),mm,i)}
  const yk=(d,mm,i)=>{const R=[];for(let j=0;j<=6;j++){const t=j/6,P=[],Q=[];for(let k=0;k<=30;k++){const a=lerp(1.0,Math.PI*2-1.0,k/30),h=t*(.6+.45*ease(-.2,.75,Math.cos(a))),r=.62+.34*t+d;P.push(V(Math.sin(a)*r,7.42+h,Math.cos(a)*r*.92-.06));Q.unshift(V(Math.sin(a)*(r-.03),7.42+h-.01,Math.cos(a)*(r-.03)*.92-.06))}R.push({p:[...P,...Q],w:[['gogus',1]]})}deri(gevsek(R,{uk:4}),mm,i)};yk(0,mal(c,'kumas'),.02);yk(-.045,ic,0);
  const g=metal('#cfccd8',70);for(const s of[-1,1])yuvar(S(s*.52,6.62,.14),.11,g,'gogus');cizgi([S(-.5,6.6,.16),S(-.25,6.42,.18),S(0,6.36,.18),S(.25,6.42,.18),S(.5,6.6,.16)],.028,g)}
function panco(D,c){gomKol(D);
  const Yp=(a,t)=>{const s=Math.abs(Math.sin(a)),y1=lerp(3.55,5.15,s**1.1);return lerp(y1,7.62,t)},N=64,J=22,W=p=>{const k=ease(1,1.5,Math.abs(p.x))*ease(7.4,6.4,p.y);return[['gogus',1-k*.8-.2*ease(6,4,p.y)],['bel',.2*ease(6,4,p.y)],[p.x>0?'omuzL':'omuzR',k*.5],[p.x>0?'dirsekL':'dirsekR',k*.3]]};
  const m=resim(-32,34,64,44,c,'orgu',K=>{const z=(y,k,w,q)=>{let d='';for(let i=-32,n=0;i<=32;i+=2.6667,n++){const p=Math.abs(i)>16?32-Math.abs(i):Math.abs(i);d+=`${n?'L':'M'}${i} ${y+p*.94+(q?(n%2?q:-q):0)}`}K.S(k,w,d)};z(39,'#2b1f3a',2.6,0);z(43,'#ffd98a',1.4,1.2);z(47.4,'#2f8f8a',2.4,0);z(51.6,'#f6e3c0',1.1,1.2);z(60,'#2b1f3a',1.6,0);z(64.4,'#ffd98a',1.1,1.2)},24);
  const R=[];for(let j=0;j<=J;j++){const t=j/J,P=[];for(let i=0;i<N;i++){const a=i/N*6.2832,y=Yp(a,t),[bx,bz]=gov(Math.max(y,3.6)),u=(7.62-y)/4,rx=lerp(.6,2.15,ease(-.1,.62,u)),rz=Math.max(lerp(.54,1.05,ease(-.05,.4,u)),bz+.14);P.push(halkaP(y,Math.max(rx,.6),rz*(1+.03*Math.sin(a*11)*u),a,2.1))}R.push({p:P,w:W})}
  const g=gevsek(R,{kapa:false});uvYaz(g,(x,y,z,i)=>{const a=(i%(N+1))/N*6.2832;return[a/6.2832+.5,(y*10-34)/44]});deri(g,m,.024);
  puskul(Array.from({length:49},(_,i)=>{const a=i/48*6.2832;return R[0].p[Math.round(a/6.2832*N)%N].clone()}),.36,'#f6e3c0',W,110,{ad:'orgu'});cizgi(Array.from({length:21},(_,i)=>halkaP(7.62,.6,.54,i/20*6.2832,2.1)),.035,toon('#2b1f3a'),()=>[['gogus',1]])}
const gomKol=D=>kollar({palto:[D.palto[0]]},mal(D.palto[0],'kumas'),mal(D.palto[0],'kumas'));
function korse(D,c){const g=mal(BEYAZ,'orgu'),al=altinM(),m=mal(c,'orgu');kabuk(4.6,7.4,.0,y=>y>6.7?(y-6.7)*.35:0,g,{ince:.018,dal:1.2});kollar({palto:[BEYAZ]},g,mal(c,'orgu'));
  for(const [s,k] of[['R',-1],['L',1]]){const h=yigin();deri(boruK([[.74,7.3,0,.2],[.95,7.32,0,.4],[1.2,7.1,0,.5],[1.36,6.75,0,.47],[1.42,6.45,.01,.36],[1.4,6.34,.01,.3]].map(a=>[a[0]*k,...a.slice(1)]),(i,a)=>{const o=ease(7.45,6.75,a[1]);return[['gogus',1-o],['omuz'+s,o]]},{s:30,uk:3},(y,a)=>.05*Math.sin(a*9)),g)}
  const ust=y=>y,R=[];kabuk(4.35,6.7,.05,y=>.1,m,{uk:6,dal:.3,arka:a=>Math.cos(a)>0?-.32*Math.exp(-((Math.sin(a)/.35)**2)):0});
  yama(()=>-.13,()=>.13,4.2,6.6,.03,g,{ny:14,nx:3,ince:.008});for(let i=0;i<7;i++){const y=4.6+i*.29;for(const s of[-1,1])cizgi([S(-s*.17,y,.075),S(0,y+.13,.09),S(s*.17,y+.26,.075)],.02,al,govW,.004)}
  for(const s of[-1,1]){cizgi(Array.from({length:12},(_,i)=>S(s*lerp(.1,1.12,i/11),6.68+.08*Math.sin(i/11*3.1),.07)),.022,al);cizgi(Array.from({length:14},(_,i)=>{const p=S(s*lerp(.02,1.2,i/13),lerp(4.06,4.42,(i/13)**.7),.07);return p}),.024,al);cizgi(Array.from({length:14},(_,i)=>S(s*lerp(.6,.56,i/13),lerp(4.4,6.6,i/13),.062)),.012,toon(koyul(c,.55)));deri(boru([[.76,6.62],[.78,7],[.68,7.4]].map(([x,y])=>{const p=S(s*x,y,.06);return[p.x,p.y,p.z,.1,.03]}),()=>[['gogus',1]],{s:10}),m,.012);
    const p=S(0,6.72,.12);cizgi([p.clone(),p.clone().add(V(s*.22,.12,0)),p.clone().add(V(s*.2,-.02,.02)),p.clone()],.022,al)}
}

// ==== boyun: atkilar, kurk yaka, maske, kolyeler
const BW=[['gogus',.7],['boyun',.3]],GW=[['gogus',1]];
function ilmek(m,{r=1,y=0,uv}={}){const g=gevsek([[7.12,.6,.55],[7.16,.76,.74],[7.3,.87,.86],[7.5,.88,.86],[7.68,.77,.76],[7.76,.62,.6],[7.72,.48,.47]].map((a,j)=>{const h=halka(V(0,a[0]+y,.04),a[1]*r,a[2]*r,{s:60});h.p.forEach((p,i)=>{const q=i/60*6.283,on=-Math.cos(q);p.y+=-.16*ease(0,1,on)+.03*ease(.2,1,-on);const k=1+.03*Math.sin(q*3+j*1.7)*(j>0&&j<5?1:0);p.x*=k;p.z*=k});return{...h,w:BW}}),{uk:4});deri(g,m,.022,uv)}
const uc=(x0,x1,y0,y1,o,m,e)=>yama(t=>lerp(x0,x1,1-t)-e.g/2,t=>lerp(x0,x1,1-t)+e.g/2,y0,y1,o,m,{W:p=>[['gogus',ease(5.2,6,p.y)],['bel',1-ease(5.2,6,p.y)]],ny:20,nx:6,ince:.02,Y:(x,y,q)=>{const p=S(x,y,q);p.z+=.12*ease(6.6,7.25,y)-.42*ease(7.28,7.52,y)+.018*Math.sin(x*16);return p}});
const govA=(x0,y0,w,h)=>g=>uvYaz(g,(x,y)=>[(x*10-x0)/w,(y*10-y0)/h]);
function boyunluk(D){
  const [c,t]=D.fular,kr='#f6e3c0';
  if(t===2||t===3||t===9){
    const ad='orgu',N=AR.mix(c,'#1d1218',.6),cz=K=>{ // ilmek de uclar da ayni kumastan
      if(t===2)K.S(kr,1.8,[90,84.600,79.2,73.8,68.4,63,57.6,52.2].map(y=>`M-60 ${y}L60 ${y}`).join(''));
      else if(t===3)K.S(AR.mix(c,'#5a2f10',.6),.6,Array.from({length:14},(_,i)=>50+i*3).map(y=>{let d='';for(let x=-40,n=0;x<=40;x+=1.300,n++)d+=`${n?'L':'M'}${x} ${y+(n%2?.55:-.55)}`;return d}).join(''));
      else{let a='',b='';for(let x=-39;x<40;x+=4)a+=`M${x} 40L${x} 95`;for(let y=42;y<94;y+=4.4)b+=`M-40 ${y}L40 ${y}`;K.S(N+'bb',1.7,a);K.S(N+'bb',1.7,b);const h=q=>q.replace(/M(\S+)/g,(m,x)=>'M'+(+x+2)).replace(/L(\S+)/g,(m,x)=>'L'+(+x+2));K.S('#ffd98aa0',.45,h(a));K.S('#ffd98aa0',.45,Array.from({length:12},(_,i)=>`M-40 ${44.2+i*4.4}L40 ${44.2+i*4.4}`).join(''))}},m=resim(-40,46,80,46,c,ad,cz,20);
    const y1=t===9?4.95:5.25,y2=t===9?5.6:5.95,pc=t===2?kr:t===9?N:c;
    uc(.42,.36,y2,7.52,.13,m,{g:.5}).g;KAP.at(-1).g&&govA(-40,46,80,46)(KAP.at(-1).g);uc(-.46,-.36,y1,7.52,.15,m,{g:.56});govA(-40,46,80,46)(KAP.at(-1).g);
    puskul([[.18,y2],[.42,y2],[.66,y2]].map(([x,y])=>S(x,y+.02,.13)),.3,pc,govW,8,{ad:'orgu',r:.03});puskul([[-.73,y1],[-.46,y1],[-.2,y1]].map(([x,y])=>S(x,y+.02,.15)),.32,pc,govW,9,{ad:'orgu',r:.03});
    const m2=t===2?resim(0,0,64,16,c,ad,K=>{for(let x=2;x<64;x+=8)K.F(kr,`M${x} -1h3v18h-3z`)},16):t===3?resim(0,0,64,16,c,ad,K=>K.S(AR.mix(c,'#5a2f10',.6),.6,[2,5,8,11,14].map(y=>{let d='';for(let x=0,n=0;x<=64;x+=1.333,n++)d+=`${n?'L':'M'}${x} ${y+(n%2?.6:-.6)}`;return d}).join('')),20):resim(0,0,64,16,c,ad,K=>{for(let x=2;x<64;x+=4)K.F(N+'bb',`M${x-.8} -1h1.700v18h-1.700z`);for(const y of[3,7.4,11.8])K.F(N+'bb',`M-1 ${y}h66v1.700h-66z`);for(let x=0;x<64;x+=4)K.F('#ffd98aa0',`M${x} -1h.450v18h-.450z`)},20);
    return ilmek(m2,{uv:g=>uvYaz(g,(x,y,z,i)=>[(i%61)/60,clamp((y-7)/.8,0,1)])})}
  if(t===5){kurk([V(.62,7.5,.3),V(.72,7.62,-.05),V(.5,7.66,-.5),V(0,7.66,-.68),V(-.5,7.66,-.5),V(-.72,7.62,-.05),V(-.62,7.5,.3)],.28,c,GW,{hi:'#c4a488'});for(const s of[-1,1])kurk([V(s*.7,7.55,.15),V(s*.58,7.36,.5),V(s*.3,7.2,.76),V(0,7.12,.86)],.27,c,GW,{hi:acik(c,.35)});return yuvar(V(0,7.1,1.14),.11,altinM(),'gogus')}
  if(t===6){ // yuzu orten maske: kafayla doner
    const m=resim(-34,60,68,26,c,'orgu',K=>{K.S('#e8dcc0',.6,'M-34 82.6 L34 82.6');for(let y=80;y>62;y-=4.200)for(let x=-34+((y*5|0)%2)*3;x<34;x+=6)K.D('#e8dcc0',.62,x,y)},24);
    const R=[];for(let j=0;j<=14;j++){const y=lerp(7.5,8.36,j/14),[a,b,cz]=kaf(Math.max(y,7.66)),P=[];for(let i=0;i<48;i++){const q=i/48*6.2832,on=-Math.cos(q),dl=.045+.1*(1-ease(7.6,8,y)),x=Math.sin(q)*(a+dl+.02),bur=Math.exp(-((x/.21)**2))*.32*ease(7.85,8.2,y)*(on>0?1:0);P.push(V(x,y+(on<0?.0:.02*Math.cos(x*9)),cz+on*(b+dl)+bur))}R.push({p:P,w:basW})}
    const g=gevsek(R,{kapa:false});deri(g,m,.018,g=>uvYaz(g,(x,y,z,i)=>[(i%49)/48,(y*10-60)/26]));
    yama(dz(-.03,-.3,-.62),dz(.03,.3,.62),6.55,7.62,.16,resim(-34,60,68,26,c,'orgu',K=>{K.S('#e8dcc0',.6,'M-7 76.6 L0 67 L7 76.6');for(let y=78;y>66;y-=4.200)for(let x=-6;x<8;x+=4)K.D('#e8dcc0',.55,x+((y*5|0)%2)*2,y)},24),{W:BW,ny:14,ince:.02,Y:(x,y,o)=>{const p=S(x,y,o);p.z=Math.max(p.z,.78-.5*x*x);return p}});govA(-34,60,68,26)(KAP.at(-1).g);
    return sert(KEM.bas,new T.SphereGeometry(.12,10,8),mal(c,'orgu'),.014,G=>G.position.set(0,8.05,-.75))}
  if(t===7||t===10){const po=t===7,m=resim(-34,56,68,26,c,'orgu',K=>{if(po){let d='';for(let i=-60;i<60;i+=2.1)d+=`M${i} 56L${i+26} 82M${i+26} 56L${i} 82`;K.S('#a5342a',.6,d);K.S('#2b1420',.9,'M-9 77.6 L0 63.4 L9 77.6')}else{K.S('#f6ead8',.55,'M-8 76 L0 64.6 L8 76');K.D('#f6ead8',.75,0,72.6,0,69.6,-1.5,71.1,1.5,71.1);K.D(c,.6,0,71.1);for(let x=-33;x<34;x+=1.8)K.D('#f6ead8',.42,x,75.4+Math.abs(x)*.07);K.D('#f6ead8',.45,-4.4,73.200,4.4,73.2,-3.2,71,3.2,71,-1.9,68.6,1.9,68.6,0,67)}},26);
    ilmek(m,{r:.97,uv:g=>uvYaz(g,(x,y,z,i)=>[(i%61)/60,po?clamp((y-7)/2.6+.4,0,1):.88])});const al=po?5.95:6.2,F=(x,y,o)=>{const u=clamp((7.4-y)/1.3,0,1),p=S(x,y,o+.1);p.z=Math.max(p.z,(.92-.62*x*x)*(1-u)+p.z*u+o)-.2*ease(7.22,7.46,y)+.06*Math.sin(Math.abs(x)*13-u*7)*(1-u*.6);return p},e=[0,.18,.36,.52,.66,.78];
    yama(dz(...e.map(v=>-v-.02)),dz(...e.map(v=>v+.02)),al,7.46,.05,m,{Y:F,W:BW,nx:18,ny:18,ince:.02});govA(-34,56,68,26)(KAP.at(-1).g);
    if(po)for(const s of[-1,1])puskul([[.76,7.3],[.52,6.85],[.27,6.4],[.02,5.98]].map(([x,y])=>F(s*x,y,.05)),.26,c,BW,11,{ad:'orgu',r:.032});
    else{const k=mal(c,'orgu');for(const L of[[[0,-.06],[.5,.3],[.46,-.1]],[[0,.06],[.52,-.18],[.26,-.4]]])plaka(L,.04,k,.016,G=>{G.position.set(.72,7.56,.48);G.rotation.set(0,.55,0)});yuvar(V(.7,7.54,.52),.14,k,'gogus',[1,1,.9])}return}
  if(t===8){const g=toon(c),q=metal('#d8d2e0',70);yama(dz(.02,-.02),dz(.5,.52),7.12,7.5,.12,mal('#fff4e0','orgu'),{ny:4});yama(dz(-.5,-.52),dz(-.02,.02),7.12,7.5,.12,mal('#fff4e0','orgu'),{ny:4});
    for(const s of[-1,1]){cizgi([S(s*.42,7.5,.2),S(s*.2,7.28,.2),S(0,7.08,.16),S(s*.09,6.5,.09),S(s*.17,5.95,.08)],.036,g);cizgi([S(s*.165,6.02,.08),S(s*.19,5.78,.08)],.05,q)}
    yuvar(S(0,7.08,.2),.27,q,'gogus',[.92,1.12,.3],.014);return yuvar(S(0,7.08,.25),.2,metal('#2f9f98',90),'gogus',[.88,1.12,.36],0)}
  if(t===11){const a=altinM(),P=[[-.56,7.62,.1],[-.5,7.2,.12],[-.3,6.7,.12],[0,6.36,.13],[.3,6.7,.12],[.5,7.2,.12],[.56,7.62,.1]].map(([x,y,o])=>S(x,y,o)),C=new T.CatmullRomCurve3(P);for(let i=0;i<=46;i++){const p=C.getPointAt(i/46),q=C.getTangentAt(i/46);sert(KEM.gogus,new T.TorusGeometry(.052,.018,5,10),a,0,G=>{G.position.copy(p);G.rotation.set(i%2*1.2,0,Math.atan2(q.y,q.x));G.scale.x=1.25})}
    const p=S(0,6.03,.14);sert(KEM.gogus,new T.CylinderGeometry(.34,.34,.06,32),a,.014,G=>{G.position.copy(p);G.rotation.x=Math.PI/2});sert(KEM.gogus,new T.TorusGeometry(.3,.028,8,32),a,0,G=>{G.position.copy(p);G.position.z+=.035});return sert(KEM.gogus,new T.TorusGeometry(.14,.026,6,20,4),metal('#b07c22',40),0,G=>{G.position.copy(p);G.position.z+=.03;G.rotation.z=-1.2;G.scale.x=.7})}
  if(t===12){cizgi([[-.55,7.6],[-.44,7.1],[-.22,6.72],[0,6.6],[.22,6.72],[.44,7.1],[.55,7.6]].map(([x,y])=>S(x,y,.11)),.03,toon(c));const dm=mal('#fbf1dc','ahsap');for(const [x,y,l,q] of[[-.4,6.98,.34,-.4],[-.2,6.72,.4,-.2],[0,6.6,.54,0],[.2,6.72,.4,.2],[.4,6.98,.34,.4]]){const p=S(x,y,.12);sert(KEM.gogus,new T.ConeGeometry(.085,l,10),dm,.012,G=>{G.position.copy(p).add(V(q*l*.45,-l*.45,.02));G.rotation.set(Math.PI,0,-q*.8);G.scale.z=.7})}
    for(const [x,y,k] of[[-.3,6.84,'#b3261e'],[.3,6.84,'#b3261e'],[-.1,6.64,'#2f8f8a'],[.1,6.64,'#2f8f8a'],[-.49,7.24,'#2f8f8a'],[.49,7.24,'#2f8f8a']])yuvar(S(x,y,.13),.075,toon(k),'gogus',[1,1,1]);return}
  if(t===13){const m=mal(c,'orgu');ilmek(m,{r:.8,y:.06});yama(dz(-.34,-.5,-.46,-.24),dz(.34,.5,.46,.24),5.78,7.3,.2,m,{ny:20,nx:22,W:BW,Y:(x,y,o)=>{const p=S(x,y,o);p.z+=.07*Math.sin(x*22)*(1-Math.abs(x))+.12*Math.sin(clamp((y-5.78)/1.5,0,1)*3.1);return p}});yuvar(S(0,7.02,.36),.12,altinM(),'gogus');return yuvar(S(0,7.02,.42),.075,toon('#d8412f'),'gogus',[1,1,.7],0)}
  if(t===14){const m=mal(c,'orgu'),N=AR.mix(c,'#ffffff',.55);ilmek(m,{r:1.04,y:.03});const Wp=[['gogus',.8],['omuzL',.2]];
    const L=[[.42,7.36,.86],[.86,7.3,.68],[1.06,6.9,.74],[1.1,6.3,.8],[1.08,5.75,.82]];deri(boru(L.map(([x,y,z],i)=>[x,y,z,[.24,.28,.29,.3,.3][i],.07]),()=>Wp,{s:18,X:V(1,0,-.35).normalize()}),resim(0,0,10,20,c,'orgu',K=>{for(const y of[1.5,4.500,7.5])K.F(N,`M-1 ${y}h12v1.300h-12z`)},20),.02,g=>uvYaz(g,(x,y,z)=>[x*.5,clamp((y-5.75)/1.8,0,1)]));puskul([V(.8,5.77,.93),V(1.08,5.77,.83),V(1.36,5.77,.72)],.32,N,Wp,9,{ad:'orgu',r:.03})}
}
// ==== kemerler
function tokali(D){
  const [c,t]=D.kemer,w=()=>[['kalca',.7],['bel',.3]],zz=(x,y=4.81)=>S(x,y).z,al=altinM(),gm=metal('#d8d2e0',70),K_='#2b1420',dk=AR.mix(c,'#1d0c15',.45),lt=AR.mix(c,'#ffe9c4',.3);
  if(t===4){const m=mal(c,'orgu');deri(gevsek([4.42,4.5,4.66,4.8,4.96,5.1,5.16].map((y,i)=>{const [a,b]=gov(y),d=[-.05,.03,.045,.03,.05,.03,-.05][i];return{...halka(V(0,y,0),a+d,b+d,{n:NS,s:44}),w:w()}}),{uk:6}),m,.02);for(const y of[4.62,4.88])cizgi(Array.from({length:23},(_,i)=>S(lerp(-1.02,1.02,i/22),y+.05*Math.sin(i*.4),.045)),.012,toon(dk),w,0);
    const p=S(.13,4.78,.1);sert(KEM.kalca,new T.SphereGeometry(.22,14,10),m,.016,G=>{G.position.copy(p);G.scale.set(1.1,1,.6)});yama(dz(.12,.0),dz(.46,.32),3.5,4.7,.1,m,{ny:10,W:q=>[['kalca',ease(3.2,4.6,q.y)],['bacakL',1-ease(3.2,4.6,q.y)]]});yama(()=>.1,()=>.46,3.78,3.85,.115,al,{ny:1});return puskul([S(.12,3.52,.1),S(.29,3.5,.1),S(.46,3.52,.1)],.3,'#ffc65c',[['kalca',.5],['bacakL',.5]],8,{ad:'orgu',r:.032})}
  const serit=t===3||t===5||t===11?resim(-35,42.5,70,6,c,'deri',K=>{
    if(t===3){for(let x=-35;x<35;x+=2){K.S(dk,.7,`M${x} 42L${x+2} 49M${x+2} 42L${x} 49`);K.S(lt,.4,`M${x+.4} 42L${x+2.4} 49`)}}
    if(t===5)for(let x=-34;x<35;x+=3.4){K.F('#f6e3c0',`M${x-1.5} 45.4L${x} 47.7L${x+1.5} 45.4L${x} 43.1Z`);K.F('#d8412f',`M${x-.8} 45.4L${x} 46.7L${x+.8} 45.4L${x} 44.1Z`)}
    if(t===11)for(let x=-34;x<35;x+=2){K.F('#4a5230',`M${x-1} 45.4L${x} 47.8L${x+1} 45.4L${x} 43Z`);K.S('#e6e0b0',.6,`M${x} 46.3L${x} 44.5`)}},24):mal(c,'deri');
  deri(gevsek([4.58,4.62,4.99,5.03].map((y,i)=>{const [a,b]=gov(y),d=i%3?-.03:-.08;return{...halka(V(0,y,0),a+d,b+d,{n:NS,s:40}),w:w()}}),{uk:7}),serit,.012,serit.map?.userData.ortak?0:g=>uvYaz(g,(x,y,z,i)=>[(i%41)/40,clamp((y-4.6)/.42,0,1)]));
  for(const y of[4.65,4.96])cizgi(Array.from({length:21},(_,i)=>S(lerp(-.98,.98,i/20),y,.0)),.01,toon(lt),w,0);
  const fis=(X,y,e=0)=>{for(const x of X){const Y=y+e*x,z=zz(x,Y);deri(boru([[x,Y-.13,z,.05],[x,Y+.09,z,.05],[x,Y+.17,z,.02]],w,{s:10}),al,.01)}};
  const oval=(rx,ry,d,m,z,i=.012)=>sert(KEM.kalca,new T.CylinderGeometry(1,1,d,36),m,i,G=>{G.position.set(0,4.81,zz(0)+z);G.rotation.x=Math.PI/2;G.scale.set(rx,1,ry)}),kutu=(a,b,m,z,d=.06,i=.012)=>plaka([[-a,-b],[a,-b],[a,b],[-a,b]],d,m,i,G=>G.position.set(0,4.81,zz(0)+z),'kalca'),lev=(P,d,m,z,i=.01,y=4.81)=>plaka(P,d,m,i,G=>G.position.set(0,y,zz(0)+z),'kalca'),nk=(L,r,m,z)=>{for(const [x,y] of L)sert(KEM.kalca,new T.SphereGeometry(r,10,7),m,0,G=>{G.position.set(x,y,zz(x)+z);G.scale.z=.6})};
  if(t===3){kutu(.3,.32,metal('#c98a4e',50),-.02);kutu(.16,.17,toon('#8a5a2c'),.045,.01,0);kutu(.24,.035,metal('#ffe9c4',50),.06,.02,0)}
  if(t===5){oval(.32,.35,.06,gm,.0);oval(.25,.28,.02,metal('#e8e2ee',60),.04,0);nk([[-.17,4.81],[.17,4.81],[0,4.99],[0,4.63]],.045,toon('#2f8f8a'),.06);nk([[0,4.81]],.11,toon('#d8412f'),.06)}
  if(t===6){const P=[];for(let i=0;i<=20;i++){const a=lerp(-.65,Math.PI+.65,i/20);P.push([Math.cos(a)*.3,4.88+Math.sin(a)*.36,zz(0)+.05,.085,.05])}sert(KEM.kalca,boru(P,null,{s:10,X:V(0,0,1)}),gm,.014);nk([[-.31,4.8],[.31,4.8],[-.28,5.02],[.28,5.02],[-.13,5.2],[.13,5.2]],.028,toon(K_),.13)}
  if(t===7){oval(.44,.4,.06,al,0);oval(.36,.32,.02,toon('#8a4a2c'),.045,0);lev([[-.17,.13],[-.34,.13],[-.35,.31],[-.26,.23],[-.15,.26],[.15,.26],[.26,.23],[.35,.31],[.34,.13],[.17,.13],[.1,-.23],[0,-.3],[-.1,-.23]],.03,toon('#fff0d2'),.06,0);nk([[-.08,4.88],[.08,4.88]],.035,toon(K_),.1);nk([[-.035,4.62],[.035,4.62]],.02,toon(K_),.1)}
  if(t===8){lev(yildiz(.44,.19),.05,al,.0,.016);nk([0,1,2,3,4].map(i=>[Math.cos(Math.PI/2+i*1.2566)*.44,4.81+Math.sin(Math.PI/2+i*1.2566)*.44]),.055,al,.03);nk([[0,4.81]],.14,metal('#a86a2c',40),.05);nk([[-.01,4.82]],.08,metal('#fff0b8',60),.1)}
  if(t===9){deri(gevsek([[-.2],[-.17],[.13],[.16]].map(([e],i)=>{const h=halka(V(0,4.81,0),1,1,{n:NS,s:44});for(const p of h.p){const y=4.78-p.x*.36+e,[a,b]=gov(y),d=(i%3?.02:-.05)-(paltoAlt(D)<9&&!(p.z>0&&Math.abs(p.x)<.86)?.1:0);p.x*=a+d;p.z*=b+d;p.y=y}return{...h,w:w()}}),{uk:7}),mal(c,'deri'),.012);fis([-.84,-.68,-.52,-.36,.36,.52,.68,.84],4.8,-.36);fis([-.86,-.7,.7,.86],4.82);kutu(.33,.33,al,.02);kutu(.19,.19,toon('#6b4422'),.09,.01,0);kutu(.27,.035,metal('#fff0b8',60),.1,.02,0)}
  else if(t===10){for(const x of[-.64,.64]){sert(KEM.kalca,new T.CylinderGeometry(.11,.11,.04,18),gm,.01,G=>{G.position.set(x,4.81,zz(x));G.rotation.set(Math.PI/2,0,-x*.5)});nk([[x,4.81]],.07,metal('#2f9f98',80),.02)}oval(.44,.38,.06,gm,0);sert(KEM.kalca,new T.SphereGeometry(1,22,12),metal('#3fc0b4',100),0,G=>{G.position.set(0,4.81,zz(0)+.03);G.scale.set(.31,.25,.1)})}
  if(t===11){kutu(.32,.34,al,0);sert(KEM.kalca,boru([[-.17,4.62],[.02,4.6],[.15,4.68],[.08,4.79],[-.08,4.84],[-.13,4.94],[0,5.03],[.15,5.0]].map(([x,y])=>[x,y,zz(0)+.09,.042]),null,{s:8,X:V(0,0,1)}),toon('#3f6a3a'),.008);nk([[.13,5.01]],.03,toon('#d8412f'),.12)}
  if(t===12){nk([[-.77,4.81],[-.56,4.81],[.56,4.81],[.77,4.81]],.05,gm,.02);const kf=mal('#e8e2ee','kece'),o=toon(K_);sert(KEM.kalca,new T.SphereGeometry(.36,20,14),kf,.016,G=>{G.position.set(0,4.93,zz(0)+.02);G.scale.set(1,.9,.42)});plaka([[-.2,-.13],[.2,-.13],[.22,.1],[-.22,.1]],.08,kf,.014,G=>G.position.set(0,4.62,zz(0)+.0),'kalca');for(const s of[-1,1])sert(KEM.kalca,new T.SphereGeometry(.1,12,8),o,0,G=>{G.position.set(s*.14,4.92,zz(0)+.145);G.scale.z=.35});lev([[0,.05],[-.05,-.07],[.05,-.07]],.02,o,.15,0,4.77);for(const x of[-.1,0,.1])lev([[x-.013,-.1],[x+.013,-.1],[x+.013,.07],[x-.013,.07]],.02,o,.1,0,4.6)}
  if(t===13){for(const s of[-1,1])sert(KEM.kalca,new T.CylinderGeometry(1,1,.05,24),al,.012,G=>{G.position.set(s*.66,4.81,zz(.66)+.0);G.rotation.set(Math.PI/2,0,-s*.4);G.scale.set(.19,1,.25)});oval(.5,.43,.07,al,.02,.016);const y0=4.81;sert(KEM.kalca,new T.TorusGeometry(1,.05,8,36),metal('#a86a2c',40),0,G=>{G.position.set(0,y0,zz(0)+.06);G.scale.set(.4,.34,.5)});sert(KEM.kalca,new T.SphereGeometry(.16,14,10),metal('#b3203a',110),.01,G=>{G.position.set(0,y0,zz(0)+.06);G.scale.z=.6});nk([[-.27,4.98],[.27,4.98],[-.27,4.64],[.27,4.64]],.04,metal('#fff6d8',90),.08)}
}
// ==== pantolonlar
const bacW=s=>y=>{const q=ease(5,4.35,y),d=ease(3.05,2.25,y);return[['kalca',1-q],['bacak'+s,q*(1-d)],['diz'+s,q*d]]};
const BACN=[[.5,5,0,.5,.6],[.52,4.5,0,.55,.61],[.55,4,0,.52,.55],[.56,3.4,.02,.48,.51],[.56,2.95,.03,.45,.48],[.56,2.65,.03,.44,.47],[.565,2.3,.01,.43,.46],[.57,1.7,-.03,.41,.44],[.57,1.1,-.04,.4,.44],[.57,.8,-.03,.4,.45]];
const kivB=(y,a)=>.026*Math.sin(y*13+Math.cos(a)*1.8)*Math.exp(-(((y-2.65)/.34)**2))+.032*Math.sin(y*19+Math.sin(a)*2)*Math.exp(-(((y-1.12)/.26)**2))+.014*Math.sin(y*9+a*2)*Math.exp(-(((y-4.1)/.4)**2));
const cizY=y=>y>=2.65?27+(y-2.65)*17/1.95:9+(y-.72)*18/1.93; // cizimdeki yukseklik
const bacUV=(k,s=32,R=.46)=>g=>uvYaz(g,(x,y,z,i)=>{const f=(Math.PI-(i%(s+1))/s*6.2832)*k;return[(-6.3-10*R*f+23)/34,(cizY(y)-2)/48]});
const bacRes=(c,ad,f)=>resim(-23,2,34,48,c,ad,f,22);
const kalcaP=(m,uv)=>deri(gevsek([[4.15,.95,.6],[4.5,1.08,.66],[4.95,1.02,.64],[5.15,1,.62]].map(a=>({...halka(V(0,a[0],0),a[1]*(KADIN?.88:1),a[2],{n:NS,s:36}),w:[['kalca',1]]})),{uk:7}),m,0,uv);
// kadinda bel dar, cizme disina cikan konc altinda paca ince
function dar(a,D){const y=a[1],e=(KADIN?lerp(1,.86,ease(3.9,4.8,y)):1),c=D?.tuck?lerp(1,.8,ease(2.5,2.15,y)):1;return[a[0]*e,y,a[2],a[3]*e*c,a[4]*c]}
function bacak(k,N,m,{ince=.024,kir=kivB,uv,s=32,x=1}={}){N=N.map(a=>dar(a,D0));const Sg=k<0?'R':'L',w=bacW(Sg);deri(boruK(N.map(a=>[a[0]*k,...a.slice(1)]),(i,a)=>w(a[1]),{s,uk:4},kir),m,ince,uv)}
// uzun paltonun etegi nereye iner (9: ust kisa, alti ortmez); bol pantolon etegin altinda daralir, paltonun icinden cikmaz
function paltoAlt(D){const t=D.palto[1];return D.tk?(D.tk.frak?9:D.tk.uzun?2.85:3.6):t==null||t===0?2.82:[-1,3,12].includes(t)||!KES[t]||KES[t].uz>4.3?9:KES[t].uz}
function eteklik(N,D){const h=paltoAlt(D);if(h>8)return N;const R=[],q=y=>{let i=0;while(i<N.length-2&&y<N[i+1][1])i++;const a=N[i],b=N[i+1],u=clamp((a[1]-y)/(a[1]-b[1]),0,1);return a.map((v,j)=>lerp(v,b[j],u))},L=[...N.map(a=>a[1]),h+.02,h-.18,h-.45].filter(y=>y<=N[0][1]&&y>=N.at(-1)[1]).sort((a,b)=>b-a);
  for(const y of L){if(R.length&&R.at(-1)[1]-y<.05)continue;const a=q(y),[gx,gz]=gov(y),k=ease(h-.45,h-.02,y);a[1]=y;a[3]=lerp(a[3],Math.min(a[3],gx-.17-a[0]),k);a[4]=lerp(a[4],Math.min(a[4],gz-.24),k);R.push(a)}return R}
function pantolon(D){
  const [c,t]=D.pan,kum=t===3?'kot':'kumas';
  if([10,11,15].includes(t))return etek(D);
  const tb={3:'#3a4f70',4:'#4a3a34',8:'#efe2c8',13:AR.mix(c,'#2b1420',.3)}[t]||c;
  const boya={'-1':0,3:0,5:0,7:K=>{K.S('#2b142066',1.7,Array.from({length:7},(_,i)=>`M-24 ${8+i*7}L12 ${8+i*7}`).join('')+Array.from({length:7},(_,i)=>`M${-22+i*5.4} 0L${-22+i*5.4} 52`).join(''));K.S('#e8b06a',.5,Array.from({length:7},(_,i)=>`M-24 ${11.5+i*7}L12 ${11.5+i*7}`).join('')+Array.from({length:7},(_,i)=>`M${-19.3+i*5.4} 0L${-19.3+i*5.4} 52`).join(''))},
    4:K=>{K.F('#f0e4d0','M-24 0h36v52h-36z');for(const [x,y,p,q] of[[-9,38,2.6,3],[-4,33,2,2.8],[-10.5,26,2.2,3],[-5.4,21,2.8,2.4],[-10.4,13,3,2.6],[-3.6,10,1.8,2.6],[-17,34,3,2.400],[-18,20,2.400,3],[-20.500,9,2.600,2.400],[3,38,2.800,2.400],[4,25,2.400,3],[6,14,3,2.400],[-15.500,44,2.400,2]])K.E('#6b4030',x,y,p,q)},
    6:K=>K.S('#ffc65c',.55,'M-7.6 47 Q-9 34 -8.6 26 Q-9.4 16 -11 2 M-6.4 10 Q-4 13 -6 16 Q-8 13 -6.4 10'),
    14:K=>{K.S('#4f8a4c',.75,'M-6.2 3 Q-3.4 12 -7 17 Q-10 22 -6.4 27 Q-3.8 31 -6.6 38');for(const [x,y,q,k] of[[-6.4,33.6,1.9,'#d0352b'],[-6.9,23.4,2.1,'#d0352b'],[-5.7,13.4,1.9,'#e8806a']])AR.rose(K,x,y,q,k)},
    8:K=>{K.S('#b3261e',.9,[20,15.4,10.8,6.200].map(y=>{let d='';for(let x=-24,n=0;x<=12;x+=2,n++)d+=`${n?'L':'M'}${x} ${y+(n%2?1.6:0)}`;return d}).join(''));for(const y of[18.4,13.8,9.2])for(let x=-23;x<12;x+=3)K.D('#27365e',.55,x,y)},
    12:K=>{for(let y=13,n=0;y<48;y+=4.8,n++)for(let x=-22+(n%2?3.200:0);x<11;x+=6.400){const i=(x*3+y*7|0)%3,q=['#ffc65c','#f6e3c0','#e8806a'][Math.abs(i)];K.D(q,1.05,x-1,y,x+1,y,x,y+1,x,y-1);K.D(i?'#b3261e':'#fff6e6',.65,x,y);K.S('#6f9a5b',.5,`M${x+1.6} ${y-1.4}L${x+2.8} ${y-2.4}`)}}}[t];
  const pm=mal(tb,t===-1?'orgu':kum);kalcaP(t===3||t===4||t===13?mal('#5e3418','deri'):t===8||t===7?mal(c,'kumas'):pm);
  const R=boya?bacRes(tb,t===4?'kece':'kumas',boya):0;
  for(const [s,k] of[['R',-1],['L',1]]){const w=bacW(s);let N=BACN;
    if(t===6)N=[...BACN.slice(0,6),[.57,2.2,0,.44,.48],[.58,1.6,-.02,.49,.55],[.6,1,-.02,.6,.68],[.61,.42,0,.7,.8]];
    if(t===4)N=[[.52,4.5,0,.57,.63],[.56,4,0,.58,.6],[.58,3.4,.02,.56,.58],[.59,2.65,.03,.56,.58],[.6,1.8,0,.58,.61],[.61,1,0,.62,.68],[.61,.45,0,.64,.74]];
    if(t===12)N=[[.5,4.85,0,.46,.56],[.54,4.4,0,.6,.66],[.62,3.7,0,.8,.82],[.65,3,0,.84,.86],[.64,2.2,0,.8,.82],[.61,1.5,-.02,.62,.66],[.58,1.02,-.04,.42,.48],[.57,.95,-.04,.4,.45]];
    if(t===12)N=eteklik(N,D);
    if(t===8){bacak(k,BACN.slice(4),R,{uv:bacUV(k),kir:()=>0});N=[[.5,4.85,0,.46,.56],[.54,4.4,0,.58,.66],[.61,3.7,0,.74,.78],[.62,3.1,0,.76,.8],[.6,2.6,.02,.68,.72],[.58,2.36,.02,.5,.54],[.57,2.28,.02,.46,.5]];N=eteklik(N,D);const zk=mal(c,'kumas');bacak(k,N,zk);cizgi(Array.from({length:19},(_,i)=>{const a=i/18*6.283;return V(k*.58+Math.sin(a)*.5,2.33,.02+Math.cos(a)*.54)}),.03,altinM(),()=>w(2.33));cizgi(Array.from({length:19},(_,i)=>{const a=i/18*6.283;return V(k*.57+Math.sin(a)*.48,2.23,.02+Math.cos(a)*.52)}),.045,mal('#b3261e','orgu'),()=>w(2.2));puskul([V(k*1.04,2.22,.12),V(k*1.07,2.22,-.05),V(k*1.04,2.22,-.2)],.34,'#b3261e',()=>w(2.2),5,{ad:'orgu',r:.03});if(paltoAlt(D)>8)for(const q of[-1,1])cizgi(Array.from({length:13},(_,i)=>{const u=i/12;return V(k*(1.24+.03*Math.sin(u*3.1)),lerp(4.35,2.75,u),q*.17*Math.sin(u*Math.PI*2))}),.02,altinM(),p=>w(p.y),0);continue}
    if(t===9){bacak(k,BACN,mal(c,'kumas'));const yp=(x,y,f,kk)=>yamaP(V(k*(.56+Math.sin(f)*.48),y,.03+Math.cos(f)*.5),kk,(y>2.65?'bacak':'diz')+s,f);if(k<0){yp(0,2.95,.15,'#8c3b2a');yp(0,1.5,-.1,'#3f5f86')}else yp(0,2.1,.1,'#c8902f');puskul(Array.from({length:13},(_,i)=>{const a=i/12*6.283;return V(k*.57+Math.sin(a)*.4,.86,-.03+Math.cos(a)*.45)}),.18,c,()=>[['diz'+s,1]],24,{ad:'kumas',r:.05});continue}
    if(t===13){ // koyun postu gibi uzun tuylu tozluk
      const g=[yigin(),yigin(),yigin()];bacak(k,BACN.map(a=>[a[0],a[1],a[2],a[3]+.04,a[4]+.04]),mal(AR.mix(c,'#2b1420',.25),'sac'));for(let y=4.45;y>.55;y-=.115)for(let i=0;i<22;i++){const a=(i+rs())/22*6.283,n=N.findIndex(q=>q[1]<=y),B=N[Math.max(0,n<0?N.length-1:n)],r=1+.0*y,p=V(k*(B[0]+.03+Math.sin(a)*(B[3]+.03)),y,B[2]+Math.cos(a)*(B[4]+.03)),d=V(Math.sin(a)*k,0,Math.cos(a)).multiplyScalar(y>paltoAlt(D)?.25:1),l=.3+.16*rs(),ww=w(y);g[rs()*3|0].dal([[p,.075],[p.clone().addScaledVector(d,.12).add(V((rs()-.5)*.08,-l*.55,0)),.055],[p.clone().addScaledVector(d,.09).add(V((rs()-.5)*.14,-l,0)),.004]],ww,4)}
      deri(g[0].geo(),mal(c,'sac'),.01);deri(g[1].geo(),mal(AR.mix(c,'#2b1420',.25),'sac'),.01);deri(g[2].geo(),mal(AR.mix(c,'#fff0d8',.25),'sac'),.008);continue}
    bacak(k,N,R||pm,{uv:R&&bacUV(k,32,t===12?.8:t===6?.5:.46),kir:t===12?(y,a)=>.03*Math.sin(a*7+y*2)*ease(1.1,2,y)+kivB(y,a)*.6:t===4?(y,a)=>.025*Math.sin(a*8+y*9):kivB});
    if(t===-1){deri(boru([[.57,1.12,-.04,.4,.44],[.57,1.08,-.04,.44,.48],[.57,.74,-.03,.43,.48],[.57,.7,-.03,.38,.42]].map(a=>[a[0]*k,...a.slice(1)]),()=>[['diz'+s,1]],{s:24}),mal(koyul(c,.84),'orgu'));if(k>0)for(const y of[4.75,4.42])yuvar(V(0,y,.7),.045,toon('#f6e3c0'),'kalca')}
    if(t===5){for(const q of[1]){const P=N.map(a=>V(k*(a[0]+a[3]+.0),a[1],a[2]));deri(boru(P.map(p=>[p.x,p.y,p.z,.03,.1]),(i)=>w(P[i].y),{s:10}),mal('#ffc65c','orgu'),.008)}}
    if(t===14)deri(boru(N.map(a=>[k*(a[0]+a[3]+.002),a[1],a[2],.025,.055]),(i,a)=>w(a[1]),{s:8}),toon('#d8412f'),.006);
    if(t===6){const g=metal('#e8e2ee',70);for(let y=4.4;y>.6;y-=.44){const i=N.findIndex(a=>a[1]<=y),a=N[Math.max(1,i)],b=N[Math.max(1,i)-1],u=clamp((b[1]-y)/(b[1]-a[1]),0,1);sert(KEM[(y>2.65?'bacak':'diz')+s],new T.SphereGeometry(.075,10,7),g,.01,G=>{G.position.set(k*(lerp(b[0]+b[3],a[0]+a[3],u)),y,.06);G.scale.x=.6})}}
    if(t===12){cizgi(Array.from({length:19},(_,i)=>{const a=i/18*6.283;return V(k*.575+Math.sin(a)*.45,1,-.04+Math.cos(a)*.51)}),.05,altinM(),()=>[['diz'+s,1]])}
    if(t===4)puskul(Array.from({length:12},(_,i)=>V(k*(1.12+.02*Math.sin(i*2)),lerp(4.3,.6,i/11),.02)),.2,'#f0e4d0',p=>w(p.y),26,{ad:'kece',r:.06});
    if(t===3){const m=mal(c,'deri'),g=metal('#e8e2ee',70),TN=[[.52,4.55,0,.58,.65],[.56,4,0,.57,.6],[.58,3.4,.02,.55,.58],[.59,2.65,.03,.54,.56],[.6,1.8,0,.55,.58],[.61,1,0,.6,.66],[.61,.45,0,.62,.72]],Rr=[];
      for(const a of TN){const dis=[],ic=[];for(let i=0;i<=28;i++){const f=lerp(-.55,4.2,i/28);for(const [L,d] of[[dis,0],[ic,-.04]]){const p=V(k*(a[0]+Math.sin(f)*(a[3]+d)),a[1],a[2]+Math.cos(f)*(a[4]+d));L===dis?L.push(p):L.unshift(p)}}Rr.push({p:[...dis,...ic],w:p=>w(p.y)})}deri(gevsek(Rr,{uk:6}),m,.02);
      puskul(TN.map(a=>V(k*(a[0]+a[3]),a[1],a[2]-.1)),.32,koyul(c,.68),p=>w(p.y),24,{r:.03});cizgi(TN.map(a=>V(k*(a[0]-.0+Math.sin(-.42)*(a[3]+.012)),a[1],a[2]+Math.cos(-.42)*(a[4]+.012))),.014,iplik('#e0b98a',koyul(c,.6)),p=>w(p.y),0);
      for(const y of[3.6,2.4,1.3])for(const [r,mm,o] of[[.1,g,0],[.045,metal('#8a8090',50),.02]])sert(KEM[(y>2.65?'bacak':'diz')+s],new T.CylinderGeometry(r,r,.03,16),mm,o?0:.01,G=>{G.position.set(k*(1.1+o),y,.22);G.rotation.set(0,-k*.35,Math.PI/2)})}
  }
  if(t===12)deri(gevsek([[2.7,.3,.4],[3.1,.5,.56],[3.7,.66,.66],[4.3,.9,.72]].map(a=>({...halka(V(0,a[0],0),a[1],paltoAlt(D)>8?a[2]:Math.min(a[2],.62)),w:[['kalca',.4],['bacakL',.3],['bacakR',.3]]}))),mal(c,'kumas'),.02);
}
function etek(D){const [c,t]=D.pan,W=p=>{const q=ease(4.6,3,p.y)*(p.z>0?.8:.55),m=clamp(.5+p.x/2.4,0,1),d=0;return[['kalca',1-q],['bacakL',q*m*(1-d)],['bacakR',q*(1-m)*(1-d)],[m>.5?'dizL':'dizR',q*d]]},pl=t===10?16:t===11?22:18,R=[],N=120;
  const res=resim(-36,4,72,46,c,'kumas',K=>{const yari=f=>{for(const x of[0,-36,36]){K.q.save();K.q.translate(x,0);K.q.beginPath();K.q.rect(-18,0,36,60);K.q.clip();f();K.q.restore()}};
    if(t===10)yari(()=>{K.S('#2f8f8a',1.7,'M-18 13 L18 13');K.S('#ffc65c',.6,'M-18 15.200 L18 15.200 M-18 10.800 L18 10.800')});
    if(t===11){for(const [y,k] of[[37,'#a5282a'],[27,'#8c1f24'],[17,'#b5332f']]){let d=`M-36 ${y-9.6}`,e='';for(let x=-36;x<36;x+=3)d+=`Q${x+1.5} ${y-12.6} ${x+3} ${y-9.6}`;K.F(k,d+`L36 ${y}L-36 ${y}Z`);K.S('#f6e3c0',.7,d);K.S('#2b1420',.9,`M-36 ${y}L36 ${y}`)}}
    if(t===15)yari(()=>{const G=K.F;AR.newSkirt(K)})},26);
  const rr=t=>[lerp(1.78,1.0,ease(0,1,t)**.85),lerp(1.42,.66,ease(0,1,t)**.8)];
  for(let j=0;j<=26;j++){const u=j/26,y=lerp(.72,4.98,u),[a,b]=rr(u),P=[],kat=t===11?.05*Math.max(...[2.72,1.72,.72].map(q=>Math.exp(-(((y-q)/.16)**2)))):0;for(let i=0;i<N;i++){const q=i/N*6.2832,f=1+(.055*Math.sin(q*pl)+.02*Math.sin(q*3+1))*(1-u)**.7+kat;P.push(V(Math.sin(q)*a*f,y,-Math.cos(q)*b*f))}R.push({p:P,w:W})}
  deri(gevsek(R,{kapa:false}),res,.024,g=>uvYaz(g,(x,y,z,i)=>[(i%(N+1))/N,(cizY(y)-4)/46]));{const Q=R.map(r=>({w:r.w,p:r.p.map(p=>V(p.x*.97,p.y+.02,p.z*.97)).reverse()}));const g=gevsek(Q,{kapa:false});{const I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a}}deri(g,mal(koyul(c,.55),'kumas'),0)}
  kalcaP(mal(c,'kumas'));for(const k of[-1,1])bacak(k,BACN.slice(4),D.kadin?toon(D.ten):mal('#2f2030','kumas'),{kir:()=>0})}
// ==== ayakkabilar
const AYK=[[-.5,.42,.2,.28],[-.46,.45,.3,.34],[-.2,.52,.35,.42],[.05,.5,.36,.4],[.3,.42,.37,.33],[.6,.33,.38,.25],[.85,.28,.35,.2],[1.05,.24,.26,.15],[1.16,.2,.12,.08]];
function ayakkabi(D){
  const [c,t]=D.ayak,pt=D.pan[1],ustte=[3,4,6,12,13].includes(pt),boy=[5,7,8,10,11,12,15].includes(t)?2.62:[2,3,6].includes(t)?1.82:1.04,al=altinM(),ad=t===-1?'orgu':'deri';
  const govRk=t===2?'#efe2c8':c,ip=iplik('#e6c9a0','#3a2218'),gl=(K)=>{};
  // yandan: x burun yonu, y yukari
  const yan=t===12?K=>{for(const [k,q,x] of[['#b3261e',1,0],['#ee7a2a',.78,.5],['#ffc65c',.56,1]]){let d='M-6 -1';for(let i=0;i<=11;i++){const X=-6+i*1.9,h=(i%2?9.500:4.500)*q*(1-.35*Math.max(0,X)/14);d+=`L${X} ${h}`}K.F(k,d+'L16 -1Z')}}:t===9?K=>{let d='';for(let i=-34;i<20;i+=1.7)d+=`M${i} -1L${i+30} 29M${i+30} -1L${i} 29`;K.S('#4f5a34',.45,d);for(let y=1.6,n=0;y<28;y+=1.700,n++)for(let x=-8+(n%2?1.700:0);x<17;x+=3.4)if((x*7+y*3|0)%3)K.F('#d9d3a0',`M${x-.8} ${y}L${x} ${y+.8}L${x+.8} ${y}L${x} ${y-.8}Z`)}:0;
  const m=yan?resim(-8,-1,26,30,c,'deri',yan,22):mal(t===2?c:c,ad),yanUV=yan&&(g=>uvYaz(g,(x,y,z)=>[(z*10+8)/26,t===9?(y*10-Math.abs(x-Math.sign(x)*.6)*9+6)/34:(y*10+1)/30]));
  // kaval: onden resim
  const kon=t===7?K=>{K.S('#ffc65c',.75,'M-6.6 24 Q-10.8 20 -6.6 15 Q-2.4 20 -6.6 24 M-6.6 21.6 Q-8.6 19.6 -6.6 17.4 Q-4.6 19.6 -6.6 21.6 M-6.6 14 Q-10 11.6 -9.2 8 M-6.6 14 Q-3.2 11.6 -4 8');K.D('#fff0d8',.7,-6.6,19.5,-9.6,14,-3.6,14)}:t===10?K=>K.S('#8f5f16',.65,'M-10.6 22 Q-6.6 16 -10 11 M-2.6 22 Q-6.6 16 -3.2 11 M-6.6 23 L-6.6 9 M-9.6 18.6 Q-6.6 21 -3.6 18.6 M-9.6 13.6 Q-6.6 16 -3.6 13.6'):t===11?K=>{K.S('#4f8a4c',.75,'M-9.8 7 Q-4 11 -7.4 15.4 Q-9.6 18.6 -6.4 22.5');AR.rose(K,-7,19.4,2.1);AR.rose(K,-6.2,11.8,1.75,'#e8806a')}:t===12?K=>{for(const [k,q] of[['#b3261e',1],['#ee7a2a',.76],['#ffc65c',.52]]){let d='M-24 0';for(let i=0;i<=24;i++)d+=`L${-24+i*1.450} ${(i%2?[20,15,18.500,13.500][(i>>1)%4]:8.500)*q}`;K.F(k,d+'L12 0Z')}}:t===15?K=>K.S('#6b6370',.45,'M-6.6 23 Q-9.8 19.6 -6.6 15.4 Q-3.4 19.6 -6.6 23 M-10.4 24 L-10.2 10 M-2.800 24 L-3 10'):0;
  const mk=kon?resim(-23,2,34,30,c,'deri',kon,24):t===9?m:mal(govRk,t===2?'kumas':ad);
  for(const [s,k] of[['R',-1],['L',1]]){const ay=KEM['ayak'+s],X=k*.6,kes=t===2?.36:1,w=p=>{const q=ease(1.15,.75,p.y);return[['ayak'+s,q],['diz'+s,1-q]]};
    sert(ay,gevsek(AYK.map(([z,y,a,b])=>{const e=t===-1?.94:1,h=halka(V(X,y,z*e),a*e,b*e*(t===6?1.08:1),{Z:V(0,1,0),s:20,n:2.3});for(const p of h.p)p.y=Math.max(p.y,t===-1?.02:.12);return h})),m,.02);if(yanUV)yanUV(KAP.at(-1).g);
    if(t!==-1){const O=(d,z0,z1)=>{const p=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2;p.push([Math.sin(a)*(d+.02),lerp(z0,z1,(Math.cos(a)+1)/2)])}return cok(p,.1)},tb=mal('#241519','deri');sert(ay,O(.37,-.1,1.2),tb,.014,G=>{G.position.set(X,.14,0);G.rotation.x=Math.PI/2});sert(ay,O(.35,-.54,.1),tb,.014,G=>{G.position.set(X,.17,0);G.rotation.x=Math.PI/2;G.scale.z=1.7})}
    // konc
    const ust=ustte?Math.min(boy,1.04):boy,r=ust>2?.05:.02,H=ust>2?[[.4,.4,.44],[.72,.43,.49],[1.12,.46,.52],[1.7,.49,.54],[2.2,.51,.555],[ust,.54,.59]]:ust>1.5?[[.4,.4,.44],[.72,.43,.49],[1.12,.46,.52],[ust,.49,.54]]:[[.4,.38,.4],[.75,.37,.41],[1.02,.36,.4]];
    const R=H.map(([y,a,b],j)=>{const h=halka(V(k*.57,y,-.07+.055*clamp((y-.6)/1.9,0,1)),a,b,{s:32});if(ust>2&&j===H.length-1)h.p.forEach((p,i)=>{p.y+=.14*Math.cos(i/32*6.283*2)});return{...h,w}});deri(gevsek(R,{uk:3,kapa:false}),mk,.02,kon?g=>uvYaz(g,(x,y,z,i)=>{const f=(Math.PI-(i%33)/32*6.2832)*k;return[(-6.6-4.8*f+23)/34,(y*10-2)/30]}):yanUV||0);
    if(ust>2){const kc={8:'#b3261e',10:'#8f1f2e',11:'#d8412f',15:'#a9a3b2'}[t]||'#ffc65c';deri(boru([...Array(33)].map((_,i)=>{const p=R.at(-1).p[i%32];return[p.x,p.y-.02,p.z,.035]}),()=>[['diz'+s,1]],{s:8,X:V(0,1,0)}),t===5||t===7||t===12?al:t===15?metal(kc,60):mal(kc,'deri'),.008)}
    const on=(y,o=0)=>{let i=0;while(i<H.length-2&&y>H[i+1][0])i++;const A=H[i],B=H[i+1],u=(y-A[0])/(B[0]-A[0]);return lerp(A[2],B[2],u)-.06+o},K1=(L,r,mm)=>deri(boru(L.map(([x,y,z])=>[k*(.57+x),y,z,r]),(i)=>w({y:L[i][1]}),{s:6,X:V(.3,1,.2).normalize()}),mm,.005),tok=mal(koyul(c,.6),'deri');
    if(t===2){const u=toon('#6e4526');for(let i=0;i<3;i++)for(const q of[-1,1])K1(Array.from({length:7},(_,j)=>{const a=lerp(-1.3,1.3,j/6)*q,y=.85+i*.32+j*.045;return[Math.sin(a)*.45,Math.min(y,ust-.02),Math.cos(a)*(on(y)+.09)-.02]}),.024,u);sert(ay,new T.ConeGeometry(.16,.42,12),mal(c,'deri'),.014,G=>{G.position.set(X,.42,1.14);G.rotation.x=.45});for(let i=0;i<5;i++)sert(ay,boru([[X-.2+i*.1,.5,.78,.006],[X-.17+i*.085,.44,.98,.014],[X-.13+i*.065,.33,1.1,.006]],null,{s:5}),toon('#4e3018'),0)}
    if(t===3||t===6){const n=t===6?3:Math.max(2,Math.floor((ust-.72)/.17)),bg=toon(t===6?'#e0b98a':'#f0dcb4');if(t===3)yama(()=>k*.57-.13,()=>k*.57+.13,.62,Math.min(ust,1.8),0,mal('#5a2a1e','deri'),{W:w,Y:(x,y,o)=>V(x,y,on(y,.012+o)-(x-k*.57)**2),ny:8,ince:.006});for(let i=0;i<n;i++){const y=.78+i*(t===6?.24:.17);if(y>ust-.1)break;for(const q of[-1,1])K1([[-.12*q,y,on(y,.03)],[0,y+.05,on(y+.05,.055)],[.12*q,y+.1,on(y+.1,.03)]],.018,bg)}if(t===3&&ust>1.5)for(const q of[-1,1])K1([[0,1.72,on(1.7,.06)],[q*.14,1.84,on(1.7,.1)],[q*.2,1.72,on(1.7,.08)],[0,1.7,on(1.7,.06)]],.017,bg)}
    if(t===6&&ust>1.5)kurk(Array.from({length:9},(_,i)=>{const a=i/8*6.283;return V(k*.57+Math.sin(a)*.47,1.8,-.05+Math.cos(a)*.5)}),.15,'#c9a888',()=>[['diz'+s,1]],{hi:'#ead4bc'});
    if(t===8)for(let i=0;i<4;i++){const y=.95+i*.24;if(y>ust)break;deri(boru(Array.from({length:21},(_,j)=>{const a=j/20*6.283;return[k*.57+Math.sin(a)*(.42+i*.012),y,-.05+Math.cos(a)*(.46+i*.012),.075]}),()=>[['diz'+s,1]],{s:8,X:V(0,1,0)}),mal('#4a2c24','deri'),.012)}if(t===8&&ust>2)K1([[0,2.55,on(2.5,.05)],[0,2.2,on(2.2,.05)],[0,2.0,on(2,.05)]],.045,mal('#b3261e','orgu'));
    if(t===4){const g=metal('#e8e2ee',80);sert(ay,boru([[X-.38,.62,.0,.03,.06],[X-.27,.72,.36,.03,.06],[X,.76,.46,.03,.06],[X+.27,.72,.36,.03,.06],[X+.38,.62,0,.03,.06]],null,{s:8}),mal('#2b1a14','deri'),.008);sert(ay,boru([[X+.4,.46,.1,.028],[X+.36,.44,-.4,.028],[X,.44,-.6,.028],[X-.36,.44,-.4,.028],[X-.4,.46,.1,.028]],null,{s:8,X:V(0,1,0)}),g,.008);sert(ay,boru([[X,.44,-.58,.03],[X,.46,-.8,.025]],null,{s:8}),g,.006);sert(ay,cok(yildiz(.17,.07,8),.03),g,.008,G=>{G.position.set(X-.015,.46,-.88);G.rotation.y=Math.PI/2});sert(ay,new T.CylinderGeometry(.09,.09,.03,16),g,.01,G=>{G.position.set(X+k*.28,.7,.36);G.rotation.set(Math.PI/2,0,-k*.7)})}
    if(t===5)for(const y of[.86,1.04])K1(Array.from({length:13},(_,i)=>{const a=lerp(-2,2,i/12);return[Math.sin(a)*.4,y,Math.cos(a)*.44-.05]}),.018,tok);
    if(t===10&&ust>2)yuvar(V(k*.57,1.72,on(1.72,.04)),.1,metal('#b3203a',100),'diz'+s);if((t===5||t===12)&&ust>2)yuvar(V(k*.57,2.32,on(2.3,.04)),.08,al,'diz'+s);
    if(t===-1){sert(ay,gevsek([[.7,.33,.355,.22],[.88,.29,.335,.17],[1,.24,.24,.12],[1.1,.2,.1,.07]].map(([z,y,a,b])=>{const h=halka(V(X,y,z),a,b+.02,{Z:V(0,1,0),s:20,n:2.3});for(const p of h.p)p.y=Math.max(p.y,.01);return h})),mal('#b3261e','orgu'),.012);sert(ay,gevsek([[-.52,.3,.18,.18],[-.44,.3,.3,.24],[-.3,.26,.35,.22]].map(([z,y,a,b])=>halka(V(X,y,z),a,b,{Z:V(0,1,0),s:16}))),mal(koyul(c,.84),'orgu'),0);deri(boru(Array.from({length:21},(_,i)=>{const a=i/20*6.283;return[k*.57+Math.sin(a)*.39,1,-.06+Math.cos(a)*.43,.045]}),()=>[['diz'+s,1]],{s:8,X:V(0,1,0)}),mal('#b3261e','orgu'),.008)}
    if(t!==-1&&t!==12&&t!==9){const L=[];for(let i=0;i<=30;i++){const a=i/30*6.283,q=Math.cos(a);L.push([X+Math.sin(a)*.4*(q>0?1-.15*q:1),.255,lerp(-.1,1.2,(q+1)/2)*.99,.014])}sert(ay,boru(L,null,{s:5,X:V(0,1,0)}),t===15||t===16?toon('#6b6370'):ip,0)}
    if(t===16)for(let i=0;i<4;i++)sert(ay,boru([[X-.17,.86-i*.075,.3+i*.12,.02],[X,.92-i*.075,.33+i*.12,.024],[X+.17,.86-i*.075,.3+i*.12,.02]],null,{s:6,X:V(0,1,0)}),toon('#c9c3d2'),0);
    if(t===15||t===16)kafatasi(ay,X,.36,1.2,.25)}
}
// gumus kurukafa: one bakar
function kafatasi(b,x,y,z,r,M=new T.MeshPhongMaterial({color:'#e2dfe8',specular:'#fff',shininess:60,emissive:'#3a3642'})){const o=toon('#140c12'),P=(f)=>G=>{G.position.set(x,y,z);G.rotation.x=-.12;f?.(G)};
  sert(b,new T.SphereGeometry(r,18,14),M,.012,P(G=>{G.position.y+=r*.25;G.scale.set(.86,.84,.95)}));sert(b,new T.SphereGeometry(r*.62,14,10),M,.01,P(G=>{G.position.y-=r*.48;G.position.z+=r*.3;G.scale.set(.88,.72,.8)}));
  for(const s of[-1,1]){sert(b,new T.SphereGeometry(r*.25,10,8),o,0,P(G=>{G.position.add(V(s*r*.36,r*.12,r*.78));G.scale.z=.55}));sert(b,new T.SphereGeometry(r*.2,8,6),M,0,P(G=>{G.position.add(V(s*r*.55,-r*.24,r*.62));G.scale.set(1,.6,.8)}))}
  sert(b,new T.ConeGeometry(r*.1,r*.24,3),o,0,P(G=>{G.position.add(V(0,-r*.2,r*.86))}));for(let i=-2;i<=2;i++)sert(b,new T.BoxGeometry(r*.03,r*.26,r*.06),o,0,P(G=>{G.position.add(V(i*r*.15,-r*.62,r*.76-Math.abs(i)*r*.05))}));sert(b,new T.BoxGeometry(r*.7,r*.03,r*.06),o,0,P(G=>G.position.add(V(0,-r*.6,r*.74))))}

// ==== sapkalar 6-21
function sapkaYeni(D){
  const [c,t]=D.sapka,b=KEM.sapka,al=altinM(),gm=metal('#d8d2e0',70),K_=toon('#1d1420'),eg=t===14?-.04:[9,15,18,19,20,21].includes(t)?-.03:-.06,Y=G=>{G.position.set(0,8.93,-.02);G.rotation.set(eg,0,[9,12,15,13].includes(t)?0:.02)},Gy=new T.Object3D();Y(Gy);Gy.updateMatrix();const MY=Gy.matrix,ek=(g,mm,i,f)=>sert(b,g,mm,i,f,MY),W=[['sapka',1]],Yp=p=>p.clone().applyMatrix4(MY),yol_=(L,m,i=.008)=>deri(boru(L.map(([x,y,z,r])=>{const p=Yp(V(x,y,z));return[p.x,p.y,p.z,r]}),()=>W,{s:7,X:V(.3,.8,.4).normalize()}),m,i);
  const kiv=(g,r0,r1,yan,on)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>r0){const k=((r-r0)/(r1-r0))**1.5;p.setY(i,p.getY(i)+(yan*(x/r1)**2-on*(z/r1)**2)*k)}}return g},siper=(r,yan,on,ty=0)=>kiv(lat([[.7,-.02],[.9,-.03],[r*.7,-.03+ty*.3],[r-.05,ty],[r,.03+ty],[r-.05,.065+ty],[r*.7,.045+ty*.3],[.9,.05],[.78,.05]],56),.82,r,yan,on),serit=(r,r2,h,cc,y0=.04)=>ek(lat([[r-.03,y0],[r+.035,y0+.01],[r2+.035,h],[r2-.03,h+.01]]),mal(cc,'orgu'),.012),daire=(f,n=33)=>Array.from({length:n},(_,i)=>f(i/(n-1)*6.2832)),kub=(r,h,y0=0,n=13,us=.82)=>Array.from({length:n},(_,i)=>{const a=i/(n-1)*Math.PI/2;return[r*Math.cos(a)**us,y0+h*Math.sin(a)**.95]});
  const tuyB=(y,r,q,c1,c2)=>kurk(daire(a=>Yp(V(Math.sin(a)*r,y+.02*Math.cos(a),Math.cos(a)*r*1.06)),17),q,c1,W,{hi:c2}),pon=(p,r)=>{const P=Yp(p),g=yigin(),h=yigin();ek(new T.SphereGeometry(r*.85,14,10),mal('#e4dcea','kece'),.02,G=>G.position.copy(p));for(let i=0;i<150;i++){const z=1-2*(i+.5)/150,a=i*2.4,k=Math.sqrt(1-z*z),d=V(k*Math.cos(a),z,k*Math.sin(a));(i%3?g:h).dal([[P.clone().addScaledVector(d,r*.7),r*.16],[P.clone().addScaledVector(d,r*1.02),r*.13],[P.clone().addScaledVector(d,r*1.2).add(V((rs()-.5)*.05,(rs()-.5)*.05,0)),.004]],W,4)}deri(g.geo(),mal('#ffffff','kece'),.01);deri(h.geo(),mal('#e2daea','kece'),.006)};
  const tepe=(c_,ad='kece')=>{const g=lat([[.8,.03],[.8,.3],[.79,.55],[.77,.8],[.72,1.02],[.62,1.18],[.45,1.27],[.22,1.3],[0,1.3]],56),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=ease(.5,1.2,y);p.setY(i,y-.2*Math.exp(-((x/.17)**2))*k*(1-.35*ease(.2,-.7,z))+.05*k*Math.exp(-(((Math.abs(x)-.36)/.2)**2)));p.setX(i,x*(1-.24*k*Math.exp(-(((z-.5)/.34)**2))))}ek(g,mal(c_,ad),.022)},mm=mal(c,'kece');
  if(t===6){ek(lat([[.8,-.02],[.86,.2],[.84,.7],...kub(.8,.45,.75,9)]),mal(c,'sac'),.02);kurk(daire(a=>Yp(V(Math.sin(a)*.78,.24,Math.cos(a)*.84)),17),.24,'#8a6448',W,{hi:'#b8906c'});kurk(daire(a=>Yp(V(Math.sin(a)*.68,.82,Math.cos(a)*.74)),17),.23,'#8a6448',W,{hi:'#b8906c'});
    for(const s of[-1,1])kurk([V(s*.78,9.1,.05),V(s*.9,8.7,.08),V(s*.88,8.3,.1),V(s*.82,8.02,.12)],.15,'#6b4a35',[['bas',1]],{hi:'#8a6448'});
    for(let i=0;i<5;i++)kurk([V(.98+i*.09,8.95-i*.42,-.32+i*.05),V(1.03+i*.09,8.72-i*.42,-.3+i*.05),V(1.07+i*.09,8.52-i*.42,-.28+i*.05)],.23-i*.018,i%2?'#2f2018':'#a87c56',[['bas',Math.max(.35,1-i*.2)],['gogus',Math.min(.65,i*.2)]],{hi:i%2?'#4a352a':'#c79c74'});
    ek(new T.CylinderGeometry(.16,.16,.06,20),gm,.012,G=>{G.position.set(0,.3,1.12);G.rotation.x=Math.PI/2});return ek(new T.CylinderGeometry(.075,.075,.03,16),toon('#8a8090'),0,G=>{G.position.set(0,.3,1.16);G.rotation.x=Math.PI/2})}
  if(t===7){ek(siper(1.55,.46,.12),mm,.024);tepe(c);for(const y of[.12,.3])ek(lat([[.8,y-.045],[.85,y],[.8,y+.045]]),mal('#ffc65c','orgu'),.008);yol_(daire(a=>{const x=Math.sin(a)*1.52,z=Math.cos(a)*1.52;return[x,.06+.46*(x/1.55)**2*.97-.12*(z/1.55)**2,z,.035]},49),mal('#ffc65c','orgu'));for(const s of[-1,1])yol_([[s*-.3,.94,.64,.034],[0,.74,.76,.036],[s*.3,.55,.76,.034]],al);for(const x of[-.14,.12])ek(new T.SphereGeometry(.1,12,8),al,.01,G=>{G.position.set(x,.12,.9);G.scale.z=.6});return}
  if(t===8){const m=mal(c,'orgu'),C='#a87a34',r=lat([[.8,.03],[.79,.4],[.74,.8],[.62,1.05],[.42,1.18],[.2,1.22],[0,1.22]],48);const h=doku(256,128,(q,w,hh)=>{q.fillStyle=c;q.fillRect(0,0,w,hh);q.strokeStyle=C;q.lineWidth=5;for(let i=-4;i<9;i++)for(const s of[-1,1]){q.beginPath();q.moveTo(i*w/4+(s<0?w/2:0),0);q.lineTo(i*w/4+(s<0?w/2:0)+s*w/2,hh);q.stroke()}});h.repeat.set(3,1);ek(r,toon('#fff',{map:h,bumpMap:dk('orgu'),bumpScale:2}),.022);serit(.8,.79,.34,'#2f6f78');
    const s=siper(1.72,.16,.1,.02),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>1.1){const a=Math.atan2(x,z),k=(r-1.1)/.62,j=1+k*(.05*Math.sin(a*7+1)+.045*Math.sin(a*13)+.03*Math.sin(a*23));p.setX(i,x*j);p.setZ(i,z*j);p.setY(i,p.getY(i)+k*.07*Math.sin(a*5+.6))}}ek(s,m,.022);
    const cp=mal(C,'orgu');for(const R of[1.1,1.4])yol_(daire(a=>[Math.sin(a)*R,.075+.16*(Math.sin(a)*R/1.72)**2*.6-.06*Math.cos(a)**2*(R-1)+(R-1.1)*.23*.07*Math.sin(a*5+.6)*4,Math.cos(a)*R,.014],49),cp,0);const g=yigin();for(let i=0;i<26;i++){const a=i*2.4,r=1.68+.05*rs(),x=Math.sin(a)*r,z=Math.cos(a)*r,q=V(x,.08+.14*Math.sin(a)**2-.08*Math.cos(a)**2,z),u=V(Math.sin(a+.6*(rs()-.5)),.25*(rs()-.5),Math.cos(a));g.dal([[Yp(q),.018],[Yp(q.clone().addScaledVector(u,.12+.16*rs())),.006]],W,4)}return deri(g.geo(),mal('#e3bd6e','orgu'),.006)}
  if(t===9){ // kurt postu: bas ustte, iki yandan omuza iner
    const sc=mal(c,'sac'),ac=mal('#b9b4c0','sac'),Ws=p=>{const q=ease(8.2,7.5,p.y);return[['sapka',1-q],['gogus',q]]},R=[];
    for(let j=0;j<=20;j++){const u=j/20,y=lerp(8.75,8.95,u),P=[];}
    const kab_=(A,m,d,i)=>{const R=[];for(let j=0;j<=26;j++){const u=j/26,dis=[],ic=[];for(let k=0;k<=40;k++){const a=lerp(A,Math.PI*2-A,k/40),on=Math.cos(a),yb=u<.62?lerp(7.15+(on>0?0:.25)+.05*Math.sin(a*17),8.9,u/.62):0;let y,rx,rz;if(u<.62){y=yb;const s=ease(8.6,7.3,y);rx=lerp(.96,1.12,s);rz=lerp(.98,.95,s)}else{const v=(u-.62)/.38*1.5;y=8.9+Math.sin(v)*1.32;rx=.97*Math.cos(v)**.8;rz=1.02*Math.cos(v)**.8}const q=1+.022*Math.sin(a*19+u*8);const f=dd=>V(Math.sin(a)*(rx+d+dd)*q,y,on*(rz+d+dd)*q-.05);dis.push(f(0));ic.unshift(f(-.1))}R.push({p:[...dis,...ic],w:Ws})}deri(gevsek(R,{uk:9,vk:.5}),m,i)};
    kab_(.86,sc,0,.024);
    {const L=[];for(let j=0;j<=12;j++){const v=j/12*1.5,P=[];for(let k=0;k<32;k++){const a=k/32*6.2832,on=Math.cos(a);P.push(V(Math.sin(a)*.98*Math.cos(v)**.8,8.94+Math.sin(v)*1.3-(on>.3?.06*(on-.3):0),on*1.05*Math.cos(v)**.8-.04))}L.push({p:P,w:W})}deri(gevsek(L,{uk:7}),sc,.022)}
    sert(b,new T.SphereGeometry(1,22,16),ac,.02,G=>{G.position.set(0,9.42,.86);G.scale.set(.42,.44,.62);G.rotation.x=.42});sert(b,new T.SphereGeometry(.18,14,10),K_,.012,G=>{G.position.set(0,9.12,1.42);G.scale.set(1.05,.72,.7)});
    for(const s of[-1,1]){const kl=[[0,0],[.36,.02],[.3,.5],[.13,1.0],[-.02,.55]].map(([x,y])=>[x*s,y]);sert(b,cok(s>0?kl:kl.reverse(),.14,{bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3}),sc,.022,G=>{G.position.set(s*.42,9.95,-.05);G.rotation.set(-.05,s*.15,-s*.16)});sert(b,cok([[.08,.08],[.27,.1],[.22,.45],[.13,.72],[.05,.45]].map(([x,y])=>[x*s,y]),.02),toon('#c79a94'),0,G=>{G.position.set(s*.42,9.97,.17);G.rotation.set(-.05,s*.15,-s*.16)});
      sert(b,new T.SphereGeometry(.12,12,8),toon('#ffc65c'),.02,G=>{G.position.set(s*.46,9.6,.95);G.scale.set(1.25,.55,.5);G.rotation.set(0,s*.5,-s*.28)});sert(b,new T.SphereGeometry(.05,8,6),K_,0,G=>G.position.set(s*.45,9.59,1.02));sert(b,new T.ConeGeometry(.06,.24,8),toon('#fff6e6'),.01,G=>{G.position.set(s*.42,8.83,1.02);G.rotation.x=Math.PI});
      puskul([V(s*.98,8.5,.45),V(s*1.08,8,.42),V(s*1.13,7.6,.4)],.45,'#77737f',Ws,8,{r:.04,ad:'sac'})}
    const g=yigin();for(let i=0;i<240;i++){const a=.95+rs()*(Math.PI*2-1.9),y=7.3+rs()*1.7,s=ease(8.6,7.3,y),p=V(Math.sin(a)*(lerp(.97,1.13,s)),y,Math.cos(a)*lerp(1,.96,s)-.05),d=V(Math.sin(a),0,Math.cos(a));g.dal([[p,.05],[p.clone().addScaledVector(d,.05).add(V(0,-.16,0)),.035],[p.clone().addScaledVector(d,.03).add(V(0,-.32,0)),.004]],Ws,4)}return deri(g.geo(),mal('#7d7986','sac'),.006)}
  if(t===10){ek(lat([[.8,-.06],[.8,.0],[.64,1.18],[.6,1.22],[0,1.2]],48),mal(c,'kece'),.022);yol_([[0,1.24,0,.05],[.3,1.28,.1,.035],[.66,1.18,.2,.035],[.84,.8,.3,.035],[.92,.3,.36,.035],[.94,.12,.38,.03]],K_);ek(new T.SphereGeometry(.08,12,8),al,.01,G=>G.position.set(.94,.16,.38));return puskul([Yp(V(.86,.1,.42)),Yp(V(.94,.1,.38)),Yp(V(1.0,.1,.32))],.5,'#1d1420',W,9,{ad:'orgu',r:.03})}
  if(t===11){const m=toon('#fff',{map:doku(256,256,(q,w)=>{q.fillStyle=c;q.fillRect(0,0,w,w);for(const [k,g,o] of[['#4a3a2e88',13,0],['#e0b06088',9,32]]){q.strokeStyle=k;q.lineWidth=g;for(let i=o+16;i<w;i+=64){q.beginPath();q.moveTo(i,0);q.lineTo(i,w);q.moveTo(0,i);q.lineTo(w,i);q.stroke()}}}),bumpMap:dk('kumas'),bumpScale:1.5}),L=[];
    for(let j=0;j<=16;j++){const u=j/16,P=[];for(let i=0;i<48;i++){const a=i/48*6.2832,v=u<.4?u/.4:1,q=u<.4?0:(u-.4)/.6*1.52;const r=u<.4?lerp(.8,1.06,ease(0,1,v)):1.06*Math.cos(q)**.8,y=u<.4?lerp(-.02,.42,v):.42+Math.sin(q)*.62,k=1+.03*Math.cos(a*8)*Math.sin(u*3);P.push(V(Math.sin(a)*r*k+.02,y-.12*Math.cos(a)*(u>.4?1:v)+.05*Math.sin(a),Math.cos(a)*r*1.04*k+.05).applyMatrix4(MY))}L.push({p:P,w:W})}deri(gevsek(L,{uk:4,vk:1.4}),m,.022);
    for(let i=0;i<8;i++){const a=i/8*6.2832+.39;yol_(Array.from({length:7},(_,j)=>{const q=j/6*1.45,r=1.075*Math.cos(q)**.8;return[Math.sin(a)*r+.02,.43+Math.sin(q)*.625-.12*Math.cos(a),Math.cos(a)*r*1.04+.05,.012]}),toon('#4a3a2e'),0)}
    ek(new T.SphereGeometry(.12,12,8),m,.012,G=>{G.position.set(.02,1.06,.05);G.scale.y=.6});const S0=[];for(let j=0;j<=8;j++){const u=j/8,P=[],Q=[];for(let i=0;i<=20;i++){const a=lerp(-1.25,1.25,i/20),r=.8+.5*u*Math.cos(a*.95)**.8;P.push(V(Math.sin(a)*r,.02-.2*u-.05*Math.cos(a)*u,Math.cos(a)*r+.05).applyMatrix4(MY));Q.unshift(P[i].clone().add(V(0,.06,0)))}S0.push({p:[...P,...Q].reverse(),w:W})}return deri(gevsek(S0),mal('#5a4a3a','deri'),.02)}
  if(t===12){ek(lat([[.68,.3],[.62,1.28],[.58,1.32],[0,1.3]],44),mal('#a3221b','kece'),.02);const R=[];for(let j=0;j<=16;j++){const u=j/16*Math.PI,P=[];for(let i=0;i<56;i++){const a=i/56*6.2832,r=.78+.26*Math.sin(u)**.7+.025*Math.sin(a*2+u*5),y=.42-.46*Math.cos(u)+.07*Math.sin(a+1)*(1);P.push(V(Math.sin(a)*r,y,Math.cos(a)*r*1.02).applyMatrix4(MY))}R.push({p:P,w:W})}const m=resim(0,0,64,10,c,'kumas',K=>{for(let x=0,n=0;x<64;x+=4,n++){K.D('#b3261e',.75,x+1,n%2?7:3.2);K.D('#1f5f58',.48,x+3,n%2?4.4:6.8)}for(const y of[2,5.4,8.4])K.S('#00000040',.4,`M0 ${y}Q16 ${y+2.4} 32 ${y}T64 ${y}`)},24);deri(gevsek(R,{kapa:false}),m,.022,g=>uvYaz(g,(x,y,z,i)=>[(i%57)/56,Math.floor(i/57)/16]));
    const cc=['#d8412f','#fff0d8','#4f8fd0'].map(k=>toon(k)),fl=(p,n,i)=>{const g=yigin(),q=qv.clone().setFromUnitVectors(V(0,0,1),n),e=V(1,0,0).applyQuaternion(q),f=V(0,1,0).applyQuaternion(q);for(let k=0;k<5;k++){const a=k/5*6.2832+.3;g.top(p.clone().addScaledVector(e,Math.cos(a)*.085).addScaledVector(f,Math.sin(a)*.085),.075,W,1,1,.45,7,5,q)}deri(g.geo(),cc[i%3],.008);const h=yigin();h.top(p.clone().addScaledVector(n,.03),.05,W,1,1,1,7,5);deri(h.geo(),toon('#ffc65c'),0)};for(let i=0;i<14;i++){const a=i/14*6.2832;fl(Yp(V(Math.sin(a)*.95,.84+.05*Math.sin(a+1),Math.cos(a)*.97)),V(Math.sin(a)*.8,.5,Math.cos(a)*.8).normalize(),i)}
    for(let i=0;i<4;i++)fl(V(.98+(i%2)*.06,8.98-i*.35,.36+i*.05),V(.85,0,.5).normalize(),i+1);return}
  if(t===13){const L=lat([[.83,-.02],[.84,.2],[.83,.45],...kub(.83,.85,.5,12)],52),p=L.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=ease(.2,.5,y)*ease(1.35,.9,y),f=1+.035*k*Math.max(0,Math.cos(a*6))**4;p.setX(i,x*f);p.setZ(i,z*f)}ek(L,metal(c,45),.022);ek(kiv(lat([[.78,-.02],[1.1,-.02],[1.2,.02],[1.1,.05],[.82,.06]],48),.82,1.2,.2,.02),metal(c,45),.022);serit(.84,.84,.18,'#5e4a2c');for(const a of[-1.1,1.1,2.4,-2.4])ek(new T.SphereGeometry(.05,8,6),gm,.006,G=>G.position.set(Math.sin(a)*.89,.12,Math.cos(a)*.89));
    ek(cok([[-.2,-.2],[.2,-.2],[.16,.22],[-.16,.22]],.12),toon('#4a3a34'),.012,G=>{G.position.set(0,.95,.62);G.rotation.x=-.45});for(const [r,k,z,h] of[[.37,'#8a6a34',.88,.2],[.3,'#4a3a34',.99,.04]])ek(new T.CylinderGeometry(r,r,h,30),metal(k,50),z<.9?.016:0,G=>{G.position.set(0,.68,z);G.rotation.x=Math.PI/2});const isik=new T.MeshBasicMaterial({color:'#ffc65c'}),is2=new T.MeshBasicMaterial({color:'#fff6d8'});ek(new T.SphereGeometry(.26,20,12),isik,0,G=>{G.position.set(0,.68,1);G.scale.z=.3});return ek(new T.SphereGeometry(.15,16,10),is2,0,G=>{G.position.set(0,.68,1.04);G.scale.z=.35})}
  if(t===14){ek(siper(1.92,-.06,.06,.1),mal(c,'orgu'),.022);ek(lat([[.8,.03],[.79,.4],[.74,.75],[.62,.98],[.4,1.08],[0,1.1]],48),mal(c,'orgu'),.022);serit(.8,.795,.36,'#7a2438');yol_(daire(a=>[Math.sin(a)*1.9,.13-.06*(Math.sin(a))**2-.06*Math.cos(a)**2,Math.cos(a)*1.9,.04],49),mal('#b8975a','orgu'));const gl=(x,y,z,r,k,ry)=>{const p=V(x,y,z);for(const [q,f] of[[1,1],[.74,1.12],[.46,1.24]]){const L=[];for(let i=0;i<=22;i++){const a=i/22*Math.PI*3.2,u=1-i/22*.7;L.push([p.x+Math.cos(a)*r*q*u*.75*Math.cos(ry),p.y+Math.sin(a)*r*q*u*.75,p.z+(f-1)*r*2+Math.cos(a)*r*q*u*.75*-Math.sin(ry)*.6,r*.3*q+.02])}if(q===1)ek(new T.SphereGeometry(r,16,12),mal(k,'kece'),.02,G=>{G.position.copy(p);G.scale.z=.75;G.rotation.y=ry});yol_(L.map(([a,b_,c_,w])=>[a,b_,c_+r*.45,w*.55]),toon(q===1?koyul(k,.8):q===.74?k:acik(k,.25)),.006)}};
    for(const [x,y,z] of[[-1.0,.5,.52],[-.72,.62,.62],[.2,.56,.86]])ek(new T.SphereGeometry(.2,10,8),toon('#5b7a45'),.012,G=>{G.position.set(x,y,z);G.scale.set(1.3,.7,.35);G.rotation.set(0,Math.atan2(x,z),-.5+x*-.4)});gl(-.76,.34,.66,.25,'#c4302a',-.75);gl(-.36,.46,.86,.29,'#e8806a',-.35);return gl(.04,.32,.93,.21,'#c4302a',.05)}
  if(t===15){ // yemeni: basi sarar, solda dugumlenir
    const R=[],N=44,A=.62,m=resim(0,0,64,34,c,'orgu',K=>{for(let y=2.4,n=0;y<33;y+=5.6,n++)for(let x=(n%2?4:0);x<64;x+=8){K.D('#b3261e',.95,x-1.1,y,x+1.1,y,x,y+1.1,x,y-1.1);K.D('#ffc65c',.6,x,y);K.S('#5b7a45',.6,`M${x+1.7} ${y-1.4}L${x+3.1} ${y-2.5}`)}},22);
    for(let j=0;j<=26;j++){const u=j/26,dis=[],ic=[];for(let k=0;k<=N;k++){const a0=lerp(A,Math.PI*2-A,k/N);let y,rx,rz,a=a0;if(u<.6){y=lerp(7.78,8.98,u/.6);const [x_,z_]=kaf(y);rx=lerp(.62,x_+.17,ease(7.7,8.3,y));rz=lerp(.66,z_+.17,ease(7.7,8.4,y));const ac=lerp(1.05,.62,ease(8.3,7.7,y))*1;const al=lerp(ac,.02,ease(8.8,9.08,y)*0+ (y>8.96?1:0)*0);a=lerp(al,Math.PI*2-al,k/N)}else{const v=(u-.6)/.4*1.5;const y0=9+.08*(1-v);y=9.0+Math.sin(v)*.98;rx=.86*Math.cos(v)**.85;rz=.92*Math.cos(v)**.85;const al=lerp(1.0,0,ease(0,.17,v/1.5));a=lerp(al,Math.PI*2-al,k/N)}const f=d=>V(Math.sin(a)*(rx+d),y,Math.cos(a)*(rz+d)-.02);dis.push(f(.02));ic.unshift(f(-.05))}R.push({p:[...dis,...ic],w:p=>[['sapka',1]]})}
    deri(gevsek(R),m,.022,g=>uvYaz(g,(x,y,z,i)=>[(i%(2*N+3))/N*.98,Math.floor(i/(2*N+3))/26]));
    const O=['#d8412f','#2f8f8a','#ffc65c'].map(k=>toon(k)),kn=[];for(let j=0;j<=13;j++)kn.push(R[Math.round(j/26*26)].p[0]);const kn2=[];for(let j=0;j<=13;j++)kn2.push(R[j].p[N]);[...kn,...kn2].forEach((p,i)=>i%2||sert(b,new T.SphereGeometry(.065,8,6),O[(i>>1)%3],.008,G=>G.position.copy(p)));for(const s of[-1,1])for(let i=0;i<4;i++)sert(b,new T.SphereGeometry(.065,8,6),O[i%3],.008,G=>G.position.set(s*(.08+i*.17),9.17-i*.045-.0,.9-i*.055));
    sert(b,new T.SphereGeometry(.17,12,10),mal(c,'orgu'),.016,G=>G.position.set(.6,7.8,.5));return deri(boru([[.62,7.82,.52,.09,.06],[.82,7.5,.72,.2,.045],[1.0,7.1,.88,.26,.04],[1.1,6.66,.95,.3,.03]],(i)=>[[['sapka',1]],[['bas',.5],['gogus',.5]],[['gogus',1]],[['gogus',1]]][i],{s:12,X:V(1,0,-.4).normalize()}),mal('#dcc8a4','orgu'),.018)}
  if(t===16){ek(siper(1.72,.1,.05,.02),mm,.022);ek(lat([[.8,.03],[.78,.5],[.74,.9],[.7,.94],[.55,.92],[0,.9]],48),mm,.022);serit(.8,.785,.42,'#8f1f2e');for(const y of[.09,.41])ek(lat([[.8,y-.02],[.835,y],[.8,y+.02]]),al,.004);yol_(daire(a=>[Math.sin(a)*1.68,.06+.1*(Math.sin(a)*.97)**2-.05*Math.cos(a)**2,Math.cos(a)*1.68,.028],49),al);for(const [r,k,x,z,s] of[[.42,'#2b1420',.64,.62,0],[.08,'#d0352b',.44,.76,.03]]){const f=G=>{G.position.set(x,.72,z+s);G.rotation.set(0,.6,-r)};ek(cok([[-.18,-.3],[.18,-.3],[.18,.33],[-.18,.33]],.02),toon('#fff6e6'),.014,f);ek(cok(nokta4(.13),.012),toon(k),0,G=>{f(G);G.translateZ(.022)})}return}
  if(t===17){ek(siper(1.55,.46,.12),mm,.024);tepe(c);serit(.8,.8,.34,'#2b1420');ek(cok([[-.1,-.14],[.1,-.14],[.1,.14],[-.1,.14]],.04),al,.012,G=>{G.position.set(-.38,.2,.74);G.rotation.y=-.45});const bn=doku(64,256,(q,w,h)=>{const G=q.createLinearGradient(0,0,0,h);G.addColorStop(0,'#5a3a28');G.addColorStop(.3,'#6b4a35');G.addColorStop(.42,'#e2d2b0');G.addColorStop(1,'#efe2c4');q.fillStyle=G;q.fillRect(0,0,w,h);q.fillStyle='#a8906a55';for(let y=120;y<256;y+=17)q.fillRect(0,y,w,5)});for(const s of[-1,1]){const g=boruK([[s*.7,.42,0,.24],[s*1.15,.42,.02,.23],[s*1.55,.62,.05,.2],[s*1.74,1.02,.08,.16],[s*1.72,1.42,.1,.11],[s*1.5,1.86,.12,.012]].map(a=>{const p=Yp(V(a[0],a[1],a[2]));return[p.x,p.y,p.z,a[3]]}),()=>W,{s:16,X:V(0,0,1)},(y,a)=>.02*Math.sin(y*30));deri(g,toon('#fff',{map:bn}),.022,g=>{const n=17,k=g.attributes.position.count/n;uvYaz(g,(x,y,z,i)=>[(i%n)/16,Math.min(.99,Math.floor(i/n)/21)])})}return}
  if(t===18){const R=[],P0=[[0,0,0,.84],[0,.35,0,.84],[.05,.75,-.03,.76],[.18,1.15,-.06,.62],[.5,1.48,-.05,.46],[.95,1.46,.02,.34],[1.28,1.16,.1,.24],[1.46,.8,.18,.15],[1.52,.5,.22,.07]];deri(boruK(P0.map(a=>{const p=Yp(V(a[0],a[1],a[2]));return[p.x,p.y,p.z,a[3],a[3]*1.04]}),()=>W,{s:28,X:V(1,0,0),uk:4},(y,a)=>.018*Math.sin(a*4+y*9)),mal(c,'kece'),.022);tuyB(.1,.86,.2,'#efe8f4','#ffffff');return pon(V(1.53,.42,.22),.24)}
  if(t===19||t===20){const m=resim(0,0,64,16,c,'orgu',K=>{const k2=AR.mix(c,'#ffffff',.8);if(t===19){K.F(k2,'M0 8h64v2.6h-64Z');K.F('#d8412f','M0 11.4h64v1.4h-64Z')}for(let x=0;x<64;x+=2)K.S('#00000040',.55,`M${x} 0V16`)},20);const L=lat([[.84,.02],[.86,.3],...kub(.86,1.02,.32,14,.75)],56);ek(L,m,.022,0);uvYaz(KAP.at(-1).g,(x,y,z,i)=>[i%1+Math.atan2(x,z)/6.2832+.5,clamp((y-8.9)/1.42,0,1)]);
    if(t===19){const rb=lat([[.8,-.1],[.92,-.08],[.95,.12],[.92,.32],[.84,.34]],96),p=rb.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>.86){const f=1+.03*Math.sign(Math.cos(Math.atan2(x,z)*24));p.setX(i,x*f);p.setZ(i,z*f)}}ek(rb,mal(AR.mix(c,'#2b1420',.25),'orgu'),.02);return pon(V(0,1.5,0),.29)}
    tuyB(.08,.86,.17,'#efe8f4','#ffffff');const bm=mal('#b98a5a','ahsap');for(const s of[-1,1])for(const [L,r] of[[[[.45,.85,0],[.78,1.32,.02],[1.18,1.46,.04],[1.56,1.66,.06],[1.65,2.2,.06]],.11],[[[.95,1.39,.02],[.92,1.75,.05],[1.05,2.15,.08]],.075],[[[1.38,1.55,.05],[1.8,1.6,.05],[2.02,1.92,.05]],.07]])yol_(L.map(([x,y,z],i)=>[s*x,y,z,r*(1-i/L.length*.62)]),bm,.02);return ek(new T.SphereGeometry(.18,16,12),metal('#d8412f',90),.014,G=>G.position.set(0,.8,.86))}
  if(t===21){const L=lat([[.85,-.05],[.88,.3],...kub(.88,.95,.35,14,.75)],52);ek(L,mal(c,'orgu'),.022);for(const a of[0,1.571])yol_(Array.from({length:15},(_,i)=>{const q=lerp(.05,3.09,i/14),r=.885*Math.abs(Math.cos(q))**.75*Math.sign(Math.cos(q));return[Math.sin(a+.785)*r,.36+.955*Math.sin(q),Math.cos(a+.785)*r,.014]}),toon('#2a2032'),0);tuyB(.34,.84,.27,'#ddd2e6','#ffffff');for(const s of[-1,1]){deri(gevsek([[8.95,.13,.3],[8.6,.13,.36],[8.2,.12,.34],[7.8,.1,.24],[7.7,.06,.14]].map(([y,a,q])=>({...halka(V(s*(.84-.06*(9-y)),y,.02),a,q),w:[['sapka',1]]}))),mal('#2f2438','orgu'),.02);kurk([V(s*1.02,9.0,.2),V(s*1.02,8.5,.24),V(s*.98,8,.24),V(s*.9,7.72,.22)],.17,'#ddd2e6',[['sapka',1]],{hi:'#ffffff'})}ek(new T.CylinderGeometry(.17,.17,.06,20),al,.012,G=>{G.position.set(0,.38,1.16);G.rotation.x=Math.PI/2});return ek(new T.SphereGeometry(.1,12,8),metal('#d8412f',90),0,G=>{G.position.set(0,.38,1.19);G.scale.z=.6})}
}
// ==== saclar
const SACK={2:{on:9.1,ku:8.42,en:7.75,d:.08,cat:.09,yer:0,v:.6},5:{on:9.1,ku:8.42,en:7.75,d:.08,cat:.03,yer:0,v:.6},6:{on:9.12,ku:8.3,en:7.75,d:.08,cat:.06},8:{on:9.14,ku:8.5,en:7.7,d:.14,cat:0},11:{on:9.14,ku:8.5,en:8,d:.06,cat:0,v:.3},15:{on:9.14,ku:8.25,en:8,d:.06,cat:0,v:.3},16:{on:9.14,ku:8.25,en:8,d:.06,cat:0,v:.3}};
const sarkW=p=>{const q=ease(8.05,7.2,p.y);return[['bas',1-q],['gogus',q]]};
function sacYeni(D){
  const h=D.sac,cc=D.sacC,m=mal(cc,'sac'),kr=mal(AR.mix(cc,'#ffe0b0',.2),'sac'),sap=D.sapka[1]!==99,kz=mal('#d8412f','orgu');
  if(SACK[h])sac(D,1);
  // orgu: iki yana egik lokma dizisi
  const orgu=(L,r0,r1,n,W=sarkW)=>{const C=new T.CatmullRomCurve3(L),a=yigin(),b=yigin();for(let i=0;i<n;i++){const t=(i+.5)/n,p=C.getPointAt(t),T0=C.getTangentAt(t),r=lerp(r0,r1,t),e=V(0,0,1).cross(T0).normalize(),s=i%2?1:-1,q=new T.Quaternion().setFromUnitVectors(V(0,1,0),T0.clone().addScaledVector(e,s*.75).normalize());(i%2?a:b).top(p.clone().addScaledVector(e,s*r*.3),r,W,.86,1.25,.95,10,8,q)}deri(a.geo(),m,.02);deri(b.geo(),mal(koyul(cc,.86),'sac'),.02)};
  const uc=(p,r,l)=>{deri(boru([[p.x,p.y+.12,p.z,r*.95],[p.x,p.y-.02,p.z,r*.95]],()=>sarkW(p),{s:12}),kz,.014);deri(boru([[p.x,p.y-.02,p.z,r*.8],[p.x,p.y-l*.4,p.z,r],[p.x,p.y-l,p.z,.01]],()=>sarkW(p),{s:12}),m,.018)};
  // lule: donerek inen parlak bukle
  const lule=(x,y0,z,n,r,W=sarkW)=>{const g=yigin(),k=yigin();for(let i=0;i<n;i++){const a=i*1.9,p=V(x+Math.sin(a)*r*.22,y0-i*r*1.25,z+Math.cos(a)*r*.22);(i%2?g:k).top(p,r*(1-i/n*.18),W,1,.74,1,10,7,new T.Quaternion().setFromAxisAngle(V(0,0,1),.35))}deri(g.geo(),m,.02);deri(k.geo(),kr,.02)};
  if(h===2){orgu([V(.62,8.05,-.1),V(.86,7.75,.42),V(.92,7.3,.92),V(.95,6.7,1.02),V(1,6.15,1.0)],.25,.19,9);uc(V(1,6.02,1.0),.15,.42)}
  if(h===5)for(const s of[-1,1]){orgu([V(s*.6,8.1,-.1),V(s*.82,7.78,.4),V(s*.84,7.3,.92),V(s*.86,6.7,1.04),V(s*.88,6.05,1.02)],.24,.18,10);uc(V(s*.88,5.92,1.02),.14,.42)}
  if(h===6)sert(KEM.bas,new T.SphereGeometry(.3,16,12),m,.02,G=>{G.position.set(0,8.25,-.86);G.scale.set(1,.92,.8)});
  if(h===8){const g=yigin(),k=yigin(),W=p=>{const q=ease(7.9,7.3,p.y);return[['bas',1-q],['gogus',q]]};for(let i=0;i<150;i++){const u=1-2*(i+.5)/150,a=i*2.39996,r=Math.sqrt(1-u*u),d=V(r*Math.sin(a),u,r*Math.cos(a)),y=8.62+d.y*1.28;if(sap&&y>8.62)continue;if(d.z>.38&&y<9.2)continue;if(y<7.5)continue;const w=y<8.4?1.12:.98,p=V(d.x*w,y,d.z*.92-.1);if(d.z>.1&&Math.abs(p.x)<.62&&y<9.15)continue;(i%2?g:k).top(p,.2+.06*rs(),W,1,1,1,9,7)}for(const s of[-1,1])for(let i=0;i<9;i++){const y=8.75-i*.17,b=.72+.42*ease(8.8,7.7,y);(i%2?g:k).top(V(s*(b+.05*Math.sin(i*2)),y,.25-.05*Math.cos(i*2)),.23,W,1,1,1,9,7);(i%2?k:g).top(V(s*(b+.22),y-.08,-.1),.24,W,1,1,1,9,7)}deri(g.geo(),m,.022);deri(k.geo(),mal(AR.mix(cc,'#ffffff',.09),'sac'),.022)}
  // at kuyrugu: arkada yuksekten bagli, onden gorunmez
  const kuy=(y0,z0,L,r)=>{deri(boruK([[0,y0,z0,r*.5],[0,y0+.06,z0-.24,r*.85],...L],(i,a)=>[['bas',ease(6.6,8.3,a[1])],['gogus',1-ease(6.6,8.3,a[1])]],{s:18,X:V(1,0,0)},(y,a)=>.05*Math.sin(a*5+y*3)),m,.02);deri(boru([[0,y0-.01,z0+.05,r*.62],[0,y0+.03,z0-.13,r*.62]],()=>[['bas',1]],{s:14,X:V(1,0,0)}),kz,.014)};
  if(h===11)kuy(8.72,-.74,[[0,8.6,-1.2,.27],[0,8.1,-1.3,.27],[0,7.5,-1.2,.23],[0,7,-1.12,.15],[0,6.66,-1.08,.02]],.27);
  if(h===15){const y=sap?8.74:9.32,z=sap?-.76:-.56;kuy(y,z,[[0,y-.05,z-.52,.33],[0,8.4,-1.32,.36],[0,7.6,-1.28,.31],[0,6.8,-1.18,.2],[0,6.3,-1.14,.02]],.33);if(!sap){sert(KEM.bas,new T.SphereGeometry(.28,14,10),m,.02,G=>{G.position.set(.16,9.62,-.22);G.scale.set(1.05,.68,.9)});deri(boru([[-.1,9.52,-.18,.07],[.16,9.5,.0,.08],[.4,9.52,-.18,.07]],()=>basW,{s:8,X:V(0,1,0)}),kz,.01)}}
  if(h===16){const P=[];for(let i=0;i<=22;i++){const a=lerp(-1.75,1.75,i/22);P.push(V(Math.sin(a)*.78,8.98+Math.cos(a)*(sap?-.1:.62),-.02-.1*Math.cos(a)+(sap?-.2:0)))}if(!sap){const L=daire2(P);orgu(P,.17,.17,19,()=>basW);for(let i=2;i<=20;i+=4){const p=P[i];sert(KEM.bas,new T.SphereGeometry(.05,8,6),toon('#fff6e6'),.008,G=>G.position.set(p.x*1.04,p.y+.1,p.z+.17))}}orgu([V(-.62,8.7,-.4),V(-.4,8.45,-.76),V(0,8.38,-.86),V(.4,8.45,-.76),V(.62,8.7,-.4)],.17,.17,9,()=>basW)}
  // boydan perde sac: a0 onde acildigi aci, alt uc, on uclari kivrim
  const perde=(A,alt,o={})=>{const N=44,R=[];for(let j=0;j<=18;j++){const t=j/18,dis=[],ic=[];for(let i=0;i<=N;i++){const a=lerp(A[0],Math.PI*2-A[1],i/N),on=Math.cos(a),y=lerp(9.05,alt(a),t),f=ease(9,7.3,y),kn=(.022*Math.cos(i*Math.PI*.5)+.015*Math.sin(i*.9+t*2))*f*(o.duz?.35:1),inc=Math.min(1,Math.min(i,N-i)/3+.15)*(1-(o.kut?.4:.75)*ease(.86,1,t)),nok=d0=>{const d=d0>0?d0*(.25+.75*ease(.02,.2,t)):d0,q=lerp(.67,o.g||.9,f)+kn+d,w=lerp(.7,.88,f)+kn+d,p=V(Math.sin(a)*q,y,on*w-.02);if(y<7.75){const [rx,rz]=gov(y),u=clamp(Math.abs(p.x)/rx,0,.98),s=rz*(1-u**NS)**(1/NS)+.15+d,k=ease(7.75,7.4,y);if(on>.12)p.z=lerp(p.z,Math.max(p.z,s+.04),k);else if(on<-.12)p.z=lerp(p.z,Math.min(p.z,-s),k)}return p};dis.push(nok(.1*inc));ic.unshift(nok(-.02))}R.push({p:[...dis,...ic],w:sarkW})}deri(gevsek(R,{uk:9,vk:.5}),m,.022)};
  if(h===14){perde([.88,.88],a=>7.5+.02*Math.cos(a*8),{duz:1,kut:1,g:.86});kubbe(m,0);const R=[];for(let j=0;j<=8;j++){const u=j/8,P=[],Q=[];for(let i=0;i<=24;i++){const x=lerp(-.62,.62,i/24)*(1-.42*u*u),y=lerp(8.87+.02*Math.cos(x*40),9.4,u),p=YZ(x,Math.min(y,9.25),.09-.03*u);p.y=y;p.z-=ease(9.2,9.4,y)*.1;P.push(p);Q.unshift(V(p.x,p.y+.01,p.z-.08))}R.push({p:[...P,...Q],w:basW})}deri(gevsek(R,{uk:3}),m,.018)}
  if(h===17){perde([.98,.98],a=>Math.cos(a)>0?8.2:7.6);kubbe(m,.25,0,!sap);for(const s of[-1,1]){lule(s*.98,8.55,.18,9,.23);lule(s*.78,8.5,.56,10,.2);lule(s*1.02,8.45,-.25,9,.23);lule(s*.72,8.4,-.62,10,.23);lule(s*.26,8.4,-.82,10,.23)}}
  if(h===18){perde([.98,1.6],a=>a<Math.PI?lerp(5.75,6.3,ease(1.1,3,a)):lerp(6.3,7.6,ease(3.4,4.6,a)),{g:1.0});kubbe(m,.25,1,!sap);return;const R=[];for(let j=0;j<=14;j++){const u=j/14,x=lerp(-.5,.74,u),y=lerp(9.42,8.75,u**1.6),z=lerp(.52,.36,u)+.18*Math.sin(u*3);R.push([x,y,z,.16+.04*Math.sin(u*3),.1])}deri(boru(R,()=>basW,{s:12,X:V(-.4,.8,.3).normalize()}),m,.018)}
}
const daire2=x=>x,daire=(f,n=33)=>Array.from({length:n},(_,i)=>f(i/(n-1)*6.2832));
// ==== kadin yuzu
function yuzK(D){
  const ten=toon(D.ten,{...kab('deri',.5)}),R=[];GOZ=[];KAPAK=[];AGIZ=[];for(let i=0;i<=22;i++){const y=lerp(7.54,9.5,i/22),[a,b,c]=kaf(y),k=lerp(.9,1,ease(7.7,8.3,y));R.push({...halka(V(0,y,c),a*k,b,{n:2.2,s:32}),w:basW})}deri(gevsek(R,{vk:1/2.6}),toon('#fff',{map:yuzD(D)}),.022);
  boruB([[0,8.6,.67,.04,.05],[0,8.46,.71,.05,.07],[0,8.35,.755,.065,.085],[0,8.29,.755,.075,.075],[0,8.24,.72,.055,.055],[0,8.21,.67,.02,.02]],ten,.012,{s:14});const al=altinM();
  for(const m of[-1,1]){sert(KEM.bas,new T.SphereGeometry(.17,16,12),ten,.016,G=>{G.position.set(m*.66,8.42,-.06);G.scale.set(.42,1.12,.72);G.rotation.set(-.12,m*.25,0)});sert(KEM.bas,new T.SphereGeometry(.075,10,8),al,.01,G=>G.position.set(m*.72,8.2,-.02));sert(KEM.bas,new T.SphereGeometry(.055,10,8),al,.01,G=>{G.position.set(m*.72,8.05,-.02);G.scale.y=1.9})}
  const siyah=toon('#170a10'),goza=toon('#fffaf0',{emissive:'#5a4a40'}),M=m=>(f,h)=>m>0?[f,h]:[t=>-h(t),t=>-f(t)],cz_=(m,L,mm,o=.035,ii=0)=>deri(boru(L.map(([x,y,a])=>{const p=YZ(m*x,y,o);return[p.x,p.y,p.z,a]}),()=>basW,{s:7,X:V(0,1,0)}),mm,ii);
  for(const m of[-1,1]){GOZ.push(yamaB(...M(m)(dz(.22,.13,.11,.14,.24),dz(.4,.5,.54,.54,.45)),8.47,8.705,.012,goza,{ince:.014}));const q=[];for(let j=0;j<=16;j++)q.push(Math.sin(j/16*Math.PI)*.112);GOZ.push(yamaB(...M(m)(t=>.31-dz(...q)(t),t=>.31+dz(...q)(t)),8.475,8.67,.03,toon('#5a3418'),{ince:.008,ny:16}));GOZ.push(yamaB(...M(m)(t=>.31-dz(...q)(t)*.6,t=>.31+dz(...q)(t)*.6),8.505,8.64,.038,siyah,{ince:0,ny:12}));
    GOZ.push(cz_(m,[[.1,8.58,.012],[.17,8.67,.036],[.3,8.725,.046],[.44,8.7,.044],[.52,8.66,.03],[.6,8.7,.006]],siyah,.045));GOZ.push(cz_(m,[[.48,8.69,.026],[.54,8.74,.018],[.58,8.79,.004]],siyah,.045));GOZ.push(yamaB(()=>m*.29-.026,()=>m*.29+.026,8.6,8.645,.046,toon('#fff',{emissive:'#fff'}),{ince:0,ny:1,nx:1}));
    const k=yamaB(...M(m)(dz(.1,.08,.1),dz(.5,.55,.55)),8.47,8.73,.03,ten),k2=cz_(m,[[.1,8.52,.02],[.3,8.46,.036],[.52,8.52,.03],[.6,8.51,.005]],siyah,.045);KAPAK.push(k,k2);
    const P=[[[.14,8.8,.028],[.28,8.89,.04],[.4,8.91,.034],[.56,8.86,.01]],[[.1,8.84,.045],[.3,8.88,.055],[.56,8.86,.025]],[[.1,8.75,.04],[.3,8.86,.055],[.56,8.95,.012]],[[.14,8.8,.028],[.28,8.89,.04],[.4,8.91,.034],[.56,8.86,.01]],[[.01,8.78,.05],[.2,8.85,.055],[.56,8.88,.015]]][D.kas]||[[.14,8.8,.028],[.28,8.89,.04],[.56,8.86,.01]];cz_(m,P,toon(D.kasC),.03);if(D.kas===3&&m>0)cz_(1,[[.38,9.0,.02],[.41,8.8,.024],[.4,8.74,.01]],toon(koyul(D.ten,.72)),.04)}
  const du=toon('#a8383c'),ag=y=>YZ(0,y,0);
  if(!D.puro){deri(boru([[-.2,8.02,.01,.01],[-.1,8.065,.04,.045],[0,8.045,.036,.05],[.1,8.065,.04,.045],[.2,8.02,.01,.01]].map(([x,y,a,b])=>{const p=YZ(x,y,.02);return[p.x,p.y,p.z,a,b]}),()=>basW,{s:10,X:V(0,1,0)}),du,.01);deri(boru([[-.2,8.01,.01,.01],[-.09,7.955,.05,.06],[.09,7.955,.05,.06],[.2,8.01,.01,.01]].map(([x,y,a,b])=>{const p=YZ(x,y,.02);return[p.x,p.y,p.z,a,b]}),()=>basW,{s:10,X:V(0,1,0)}),toon('#bb4648'),.01);cz_(1,[[-.2,8.018,.006],[0,8.0,.012],[.2,8.018,.006]],toon('#5e1f28'),.075);acikAgiz(7.915,8.05,.1,.085,'#bb4648')}
  else{for(const [L,r] of[[[[-.3,7.98],[-.12,8.04],[.12,8.05],[.4,8.02]],.038],[[[-.3,7.96],[-.12,7.72],[.14,7.68],[.4,7.98]],.044]])cz_(1,L.map(([x,y],i)=>[x,y+(r>.04?.03:0),i%3?r:.014]),du,.05,.008)}
  puroAgiz(D);
}
// ==== silahlar: X namluya, Y yukari. Kaplamanin rengi ve deseni dukkandaki resimle AYNI yerden gelir (AR.FINISH); burada ikinci bir renk listesi tutulmaz
const SM=new T.Matrix4().makeBasis(V(0,-1,0),V(0,0,1),V(-1,0,0)).setPosition(-1.42,3.86,.3);
// S: silahin 1 birimi dukkan resminde kac nokta (desenin boyu); x0..y1: dokunun silahta kapladigi yer; w: dokunun eni
const KAPT=Adam.KAPT||=new Map(),KAPO=[{S:95,x0:-.47,x1:2.27,y0:-.8,y1:.7,w:320},{S:60,x0:-2.26,x1:3.84,y0:-.86,y1:.68,w:512}];
// kaplamasiz celik (0 govde, 1 namlu) ve ceviz (2): renkler dukkan resminden olculdu
const HAM=[v=>[v*1.045,v*.985,v*.955],v=>[v*.92,v*.99,v*1.19],v=>[v*1.365,v*.895,v*.655]],PARLAK=[.57,.37,.46],
  ILIK=[[.93,1,1.14],[.97,1,1.09]]; // sahnenin isigi sicak: celik kahverengiye, sedef pembeye kacmasin diye renk o kadar serin tutulur
function kapDoku(wp,n,ah){
  const ad='kap'+wp+'.'+n+(ah?'a':'c');let t=KAPT.get(ad);if(t)return t;
  const {S,x0,x1,y0,y1,w}=KAPO[wp],k=w/(x1-x0),h=Math.round((y1-y0)*k),F=AR.FINISH[n],cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d'),I=c.createImageData(w,h),q=I.data,B=dk(ah?'ahsap':'celik').image.getContext('2d').getImageData(0,0,512,512).data,f=F?ah?F.w:F.m:HAM[ah?2:0],L=new Float32Array(768);
  for(let i=0;i<256;i++){const r=f(i/255);for(let j=0;j<3;j++)L[i*3+j]=r[j]*ILIK[+ah][j]}
  let ort=0;for(let i=0;i<B.length;i+=1024)ort+=B[i];ort/=B.length/1024;
  for(let y=0;y<h;y++){const gy=y1-(y+.5)/k;for(let x=0;x<w;x++){
    const gx=x0+(x+.5)/k,X=(gy+3)*(ah?520:300)&511,Y=(gx+3)*150&511,b=B[(ah?Y*512+X:X*512+Y)*4]/ort, // damar ve cizikler namlu boyunca
      v=clamp(PARLAK[ah?2:0]*(1+(b-1)*(ah?.62:.8))*255|0,0,255)*3,D=F?.d?.((gy-y0)*S,wp?(3.78-gx)*S+4:(gx+.4)*S+12,(gy-y0)*S,wp?(3.78-gx)*S+4:(gx+.4)*S+12,true),i=(y*w+x)*4;
    for(let j=0;j<3;j++)q[i+j]=255*clamp(L[v+j]*(D?D[ah?3+j:j]:1),0,1);q[i+3]=255}}
  c.putImageData(I,0,0);c.lineCap=c.lineJoin='round';const X=v=>(v-x0)*k,Y=v=>(y1-v)*k,yol=(P,r,s)=>{c.strokeStyle=r;c.lineWidth=s;c.beginPath();P.forEach(([a,b],i)=>i?c.lineTo(X(a),Y(b)):c.moveTo(X(a),Y(b)));c.stroke()};
  if(wp&&ah){yol([[-1.84,.4],[-1.84,-.8]],'#1a0a0866',1.6);yol([[-1.825,.4],[-1.825,-.8]],'#fff4e044',1.2)} // dipcigin ucundaki ek yeri
  if(wp&&!ah){const P=[],R=[];for(let i=0;i<=40;i++){const a=i/40*6.2832,s=Math.sin(a),o=Math.cos(a);P.push([.12+.29*Math.sign(o)*Math.abs(o)**.8,.165+(.15-.045*(1-o)/2)*Math.sign(s)*Math.abs(s)**.8])}yol(P,'#0008',3);yol(P,'#e8b445',1.7); // yan levhadaki altin cizgi ve gul: her kaplamada altin kalir
    for(let i=0;i<8;i++){const a=i*Math.PI/4;R.push([[.13+Math.cos(a)*.02,.165+Math.sin(a)*.02],[.13+Math.cos(a+.6)*.085,.165+Math.sin(a+.6)*.085]])}for(const r of R)yol(r,'#e8b445',1.5)}
  if(F?.yilan&&ah){ // gumus yilan: basi silaha yakin, govdesi ahsap boyunca kivrilir
    const [a,b,e]=wp?[[-.52,.02],[-1.98,-.23],u=>lerp(.16,.36,u)]:[[-.085,-.04],[-.262,-.7],()=>.125],ux=b[0]-a[0],uy=b[1]-a[1],l=Math.hypot(ux,uy),P=[],M=170,E=wp?.25:.125,N=wp?2.1:1.7;
    for(let i=0;i<=M;i++){const t=i/M,u=.05+.9*t,z=Math.sin(t*N*6.283+.5)*e(u)*.5*Math.min(1,t*5+.25)*(1-.35*t);P.push([X(a[0]+ux*u-uy/l*z),Y(a[1]+uy*u+ux/l*z),k*E*.37*(t<.12?.78+t*1.8:1)*(1-Math.max(0,t-.45)/.55*.86)])}
    AR.yilanBoya(c,P,l*.9*k)}
  t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1002;t.anisotropy=OPT.oyun?2:8;t.userData={ortak:1,kap:ad};KAPT.set(ad,t);return t}
// k: 0 parlak celik (govde, horoz), 1 namlu celigi (ayni doku, koyusu), 2 ahsap. sl: silah celigi (bkz. parilti)
const kapMal=(wp,n,k)=>hazir('kap'+wp+'.'+n+k,()=>{if(k===2)return toon('#fff',{map:kapDoku(wp,n,true)});const F=AR.FINISH[n],a=(F?F.m:HAM[0])(PARLAK[0]),b=(F?F.m:HAM[1])(PARLAK[1]);
  return toon((k?new T.Color().setRGB(...b.map((v,i)=>clamp(v/a[i],0,1)),T.SRGBColorSpace):new T.Color('#fff')).multiplyScalar(1.22),{map:kapDoku(wp,n,false),gradientMap:parilti})});
let NAMLU=V(2.2,.3,0);
function silahK(D){
  const wp=D.wep===1?1:0,n=AR.FINISH[D.gun]?D.gun:0,[go,na,ah]=[0,1,2].map(k=>{const m=kapMal(wp,n,k);if(k<2)m.userData.sl=1;return m}),o=KAPO[wp],b=KEM.silah,kr=toon('#0d0a12'),pr=metal('#e0ac3c',70);
  // parca once silahin kendi ekseninde yerine konur, dokudaki yeri oradan okunur: u namlu boyunca, v yukari; desen yan yuzden sirta kesilmeden doner. kab: kabza, orada x boyunca doner
  const ek=(g,m,i,f,{cy=.2,zc=0,kab}={})=>{const G=new T.Object3D();f?.(G);G.updateMatrix();g.applyMatrix4(G.matrix);const p=g.attributes.position,u=g.attributes.uv;let zm=0;for(let j=0;j<p.count;j++)zm=Math.max(zm,Math.abs(p.getZ(j)-zc));
    for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j);const e=zm-Math.abs(p.getZ(j)-zc);if(kab)x+=Math.sign(x+.06-.3*y)*e;else y+=Math.sign(y-cy)*e;u.setXY(j,(x-o.x0)/(o.x1-o.x0),(y-o.y0)/(o.y1-o.y0))}return sert(b,g,m,i,null,SM)};
  const sil=(r,l,x,y,m,i,s=20,z=0)=>ek(new T.CylinderGeometry(r,r,l,s),m,i,G=>{G.rotation.z=Math.PI/2;G.position.set(x+l/2,y,z)},{cy:y,zc:z}),
    ex=(P,d,m,i,k=.02,z=0,q)=>ek(new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:d-2*k,bevelEnabled:true,bevelSize:k,bevelThickness:k,bevelSegments:2}),m,i,G=>G.position.z=z-d/2+k,q),
    vd=(x,y,r,z)=>{for(const s of[-1,1])ek(new T.CylinderGeometry(r,r,.02,12),go,.006,G=>{G.rotation.x=Math.PI/2;G.position.set(x,y,s*z)})},
    // yuvarlak hatli govde: [x, y, yari boy, yari en]
    yuv=(N,m,i,q={})=>ek(boru(N.map(([x,y,a,c])=>[x,y,0,a,c]),()=>[['silah',1]],{s:20,n:3,X:V(0,1,0),...q}),m,i,null,q),top=(x,y,z,r,m,i,s=[1,1,1])=>ek(new T.SphereGeometry(r,14,10),m,i,G=>{G.position.set(x,y,z);G.scale.set(...s)},{cy:y,zc:z});
  if(wp){ // cifte: iki namlu yan yana, iki horoz
    NAMLU=V(3.78,.3,0);for(const s of[-1,1]){sil(.115,3.2,.52,.3,na,.016,20,s*.115);sil(.07,.02,3.715,.3,kr,0,16,s*.115);sil(.122,.05,3.6,.3,na,0,20,s*.115);top(.55,.3,s*.115,.128,go,.012,[.8,1,1]);
      ex([[-.1,.2],[-.11,.42],[-.15,.52],[-.25,.58],[-.24,.64],[-.05,.6],[.03,.42],[.05,.2]],.07,go,.012,.014,s*.125);top(-.22,.62,s*.125,.05,go,.01,[1.1,.5,1.3])}
    ex([[.52,.36],[3.7,.36],[3.7,.392],[.52,.392]],.06,na,0,.008);top(3.66,.43,0,.035,pr,0);
    yuv([[.64,.1,.09,.17],[.67,.1,.138,.215],[.95,.098,.145,.222],[1.5,.105,.14,.215],[1.95,.115,.125,.2],[2.13,.125,.1,.17],[2.2,.135,.05,.09]],ah,.016,{n:2.6,cy:.1}); // el kundagi
    yuv([[-.31,.15,.09,.075],[-.27,.15,.13,.1],[-.12,.155,.17,.135],[.08,.16,.215,.165],[.3,.165,.25,.19],[.52,.17,.262,.2],[.57,.17,.255,.19]],go,.016,{n:4,cy:.165}); // mekanizma
    ex([[.58,-.09],[.58,.1],[.7,.1],[.7,-.04],[.67,-.09]],.13,go,.01,.012);
    ex([[-.26,.27],[.2,.4],[.44,.43],[.44,.47],[.16,.46],[-.1,.38],[-.27,.33]],.075,na,.008,.014);
    ek(new T.TorusGeometry(.2,.026,8,20,Math.PI),na,.01,G=>{G.position.set(.02,-.03,0);G.rotation.z=Math.PI});for(const x of[-.05,.08])ex([[x,0],[x+.055,0],[x+.035,-.13],[x-.02,-.15]],.05,go,0,.01);
    yuv([[-.12,.15,.13,.1],[-.3,.1,.155,.105],[-.55,.02,.168,.108],[-.9,-.06,.2,.114],[-1.3,-.135,.255,.122],[-1.7,-.195,.325,.132],[-2.02,-.237,.388,.14],[-2.13,-.247,.392,.137],[-2.165,-.248,.375,.12]],ah,.018,{n:2.8,cy:-.12,s:22}); // dipcik
    vd(.44,.24,.03,.198);vd(-.17,.12,.026,.125);return}
  NAMLU=V(2.2,.3,0);
  sil(.085,1.5,.62,.3,na,.014);sil(.05,.9,.62,.14,na,.014);sil(.05,.02,2.115,.3,na,0);ex([[-.16,.02],[-.1,.3],[-.04,.42],[.1,.44],[.12,.42],[.62,.42],[.66,.34],[.66,.06],[.6,.02],[.12,-.02],[0,-.08]],.2,go,.014,.034);
  {const P=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2,f=Math.cos(a*6),r=.215-(f>.55?(f-.55)*.1:0);P.push([Math.cos(a)*r,Math.sin(a)*r])}ek(new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:.4,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1}),na,.014,G=>{G.rotation.y=Math.PI/2;G.position.set(.17,.24,0)},{cy:.24})}
  top(.1,.24,0,.2,go,.012,[.42,1,1]);
  ex([[-.12,.3],[-.2,.5],[-.34,.58],[-.32,.63],[-.12,.58],[-.02,.38]],.09,go,.014);ex([[2,.37],[2.1,.37],[2.1,.46],[2.05,.47]],.035,go,.01,.008);ek(new T.TorusGeometry(.17,.028,8,20,Math.PI*1.15),na,.01,G=>{G.position.set(.25,-.02,0);G.rotation.z=Math.PI*.95});ex([[.2,0],[.27,0],[.25,-.12],[.19,-.15]],.05,go,0,.01);
  yuv([[-.045,.06,.1,.082],[-.085,-.05,.142,.1],[-.13,-.2,.148,.106],[-.2,-.4,.134,.106],[-.258,-.58,.13,.114],[-.27,-.7,.134,.118],[-.272,-.735,.118,.1]],ah,.014,{n:2.8,X:V(1,0,0),kab:1});
  for(const [x,y,r] of[[.02,.12,.035],[.56,.08,.03],[.12,.36,.03]])vd(x,y,r,.108);for(const x of[.655,1.955])sil(.094,.05,x,.3,na,0);top(1.54,.14,0,.058,go,0);sil(.045,.03,2.097,.3,kr,0,16);
  for(let i=0;i<6;i++){const a=i/6*6.283+.52;ek(new T.CylinderGeometry(.05,.05,.012,12),pr,0,G=>{G.rotation.z=Math.PI/2;G.position.set(.165,.24+Math.sin(a)*.14,Math.cos(a)*.14)})}
}
// ==== at: ayni kemik ve ag kurallariyla. Olcu: 1 metre = MT birim; one +z, ayak y 0
function atIskelet(){
  const k=(ad,ata,x,y,z)=>kemik(ad,ata,x*MT,y*MT,z*MT);
  k('kok',null,0,0,0);k('govde','kok',0,1.2,0);k('sagri','govde',0,1.3,-.3);k('boyun1','govde',0,1.36,.5);k('boyun2','boyun1',0,1.66,.8);k('yele','boyun2',0,1.85,.86);k('bas','boyun2',0,1.96,1.06);k('cene','bas',0,1.8,1.16);
  for(const[s,m]of[['R',-1],['L',1]]){k('kulak'+s,'bas',m*.05,2.04,1.03);
    for(const[ad,a]of Object.entries(AT_EK))a.forEach((q,i)=>k(ad+['','D','A','T','N'][ad==='on'&&i?i+1:i]+s,i?ad+['','D','A','T','N'][ad==='on'&&i>1?i:i-1]+s:ad==='on'?'govde':'sagri',m*q[0],q[1],q[2]));k('uz'+s,'govde',m*.37,.98,.06)}
  k('ku0','sagri',0,1.43,-.88);k('ku1','ku0',0,1.44,-1.02);k('ku2','ku1',0,1.34,-1.2);k('ku3','ku2',0,1.16,-1.38);k('dz','govde',0,1.76,.36);
}
function*atKur(o){
  const c=o.c,ye=o.yele,sW=z=>{const s=ease(.14,.5,-z);return s>.001?[['govde',1-s],['sagri',s]]:[['govde',1]]},G=(i,q)=>sW(q[2]/MT),v=(x,y,z)=>V(x*MT,y*MT,z*MT),B=(N,W,q={},kir)=>{const g=boruK(N.map(a=>a.map(x=>x*MT)),W,q,kir||(()=>0),q.k||4),u=g.attributes.uv;let m=0;for(let i=0;i<u.count;i++)m=Math.max(m,u.getY(i));for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)/m*.998);return g},e3=(a,b,x)=>ease(a,b,x);
  // govde kesitleri: z, orta y, yari en, yari boy
  const TR=[[-.94,1.365,.05,.06],[-.905,1.36,.135,.13],[-.79,1.34,.212,.195],[-.6,1.302,.258,.253],[-.4,1.256,.256,.248],[-.16,1.18,.282,.288],[.08,1.152,.288,.314],[.3,1.172,.264,.338],[.46,1.222,.24,.322],[.6,1.258,.215,.272],[.71,1.258,.172,.208],[.78,1.252,.097,.118],[.8,1.25,.03,.04]];
  const kes=z=>{let i=0;while(i<TR.length-2&&z>TR[i+1][0])i++;const a=TR[i],b=TR[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1),k=t*t*(3-2*t);return[lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k)]};
  // tuy dokusu: x cevre (.5 sirt), y boy; adale golgeleri ve benekler resimde
  const tuy=(ciz,b=320)=>{const t=doku(b,b,q=>{q.scale(b/1024,b/1024);q.fillStyle=new T.Color(c).multiplyScalar(1.1).getStyle();q.fillRect(0,0,1024,1024);ciz?.(q);for(let i=0;i<b*4;i++){const x=rs()*1024,y=rs()*1024,l=10+rs()*18;czg(q,[[x,y],[x+(rs()-.5)*6,y+l]],rs()>.5?`rgba(255,240,220,${.03+rs()*.07})`:`rgba(30,10,10,${.04+rs()*.12})`,1.2+rs()*1.4)}});return t},IS_=(h=>h.r*.3+h.g*.6+h.b*.1)(new T.Color(c));
  const yum=(q,x,y,rx,ry,k,a)=>{q.save();q.translate(x,y);q.scale(1,ry/rx);const G=q.createRadialGradient(0,0,0,0,0,rx);G.addColorStop(0,`rgba(${k},${a})`);G.addColorStop(1,`rgba(${k},0)`);q.fillStyle=G;q.fillRect(-rx,-rx,2*rx,2*rx);q.restore()};
  const KO='36,14,16',AK='255,246,232',zv=z=>1024*(1-(z+.9)/1.7); // tuvalde y: burun ustte
  const govT=tuy(q=>{const g=q.createLinearGradient(0,0,1024,0);for(const[a,k]of[[0,.34],[.13,.2],[.25,.02],[.42,.0],[.5,.2],[.58,0],[.75,.02],[.87,.2],[1,.34]])g.addColorStop(a,`rgba(${KO},${k})`);q.fillStyle=g;q.fillRect(0,0,1024,1024);
    for(const s of[0,1]){const X=u=>s?1024*(1-u):1024*u;yum(q,X(.27),zv(.3),70,120,KO,.3);yum(q,X(.27),zv(.44),120,95,AK,.2);yum(q,X(.24),zv(-.38),120,70,KO,.3);yum(q,X(.3),zv(-.62),150,110,AK,.1);yum(q,X(.26),zv(-.05),110,170,AK,.2);yum(q,X(.16),zv(.62),120,70,KO,.22);for(let i=0;i<6;i++)czg(q,[[X(.2),zv(.18-i*.075)],[X(.27),zv(.2-i*.075)],[X(.34),zv(.17-i*.075)]],`rgba(${KO},.07)`,9)}
    if(!o.benek)for(let i=0;i<130;i++){const x=(rs()>.5?.13+rs()*.25:.62+rs()*.25)*1024,y=zv(-.8+rs()*.75),r=18+rs()*16;yum(q,x,y,r,r*1.1,AK,(.35+Math.min(1,IS_*4))*(.05+rs()*.06))}
    for(let i=0;i<14;i++)for(const s of[0,1]){const z=-.75+i*.1+rs()*.05;czg(q,[[(s?.76-rs()*.06:.24+rs()*.06)*1024,zv(z)],[(s?.7:.3)*1024+rs()*60-30,zv(z+.06)],[(s?.72:.28)*1024+rs()*80-40,zv(z+.13)]],`rgba(${KO},.09)`,5)}
    if(o.benek)for(let i=0;i<240;i++){const x=rs()*1024,y=rs()*1024,r=16+rs()*20;yum(q,x,y,r,r*1.15,AK,.3+rs()*.25);q.strokeStyle=`rgba(${KO},.07)`;q.lineWidth=5;q.beginPath();q.arc(x,y,r*.95,0,7);q.stroke()}
    if(o.alaca)for(const[x,y,r]of o.alaca)for(let i=0;i<9;i++){q.fillStyle='#fff';q.globalAlpha=1;q.beginPath();q.ellipse(x*1024+Math.cos(i*.7)*r*600,y*1024+Math.sin(i*.7)*r*600,r*620,r*520,i,0,7);q.fill()}},768);
  const Mt=(map,k=1)=>new T.MeshToonMaterial({color:new T.Color(k,k,k),map,gradientMap:basamak,bumpMap:dk('kece'),bumpScale:1.4}),mG=Mt(govT);
  const oran=(L)=>{let t=0;const P=L.map(a=>v(a[0],a[1],a[2]));for(let i=1;i<P.length;i++)t+=P[i].distanceTo(P[i-1]);return 1/t};
  const TN=TR.map(a=>[0,a[1],a[0],a[2],a[3]]);
  const bogum=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const P=V(p.getX(i),p.getY(i),p.getZ(i)).multiplyScalar(1/MT);f(P);p.setXYZ(i,P.x*MT,P.y*MT,P.z*MT)}return yumusat(g)};
  // adaleler: kurek, sagri, gogus arasi, kaburga alti
  deri(bogum(B(TN,G,{s:44,vk:oran(TN)}),P=>{const s=Math.sign(P.x),ax=Math.abs(P.x),k=(y,z,a,b)=>Math.exp(-(((P.y-y)/a)**2)-(((P.z-z)/b)**2));P.x+=s*ease(.05,.2,ax)*(.036*k(1.26,.5,.16,.09)+.026*k(1.08,.42,.1,.1)-.026*k(1.24,.31,.22,.045)-.014*k(1.16,.545,.05,.1)+.014*k(1.34,-.6,.12,.16)-.032*k(1.17,-.4,.13,.075)+.014*k(1.05,.0,.15,.25)-.012*k(1.37,-.38,.05,.1));for(let i=0;i<5;i++)P.x+=s*ease(.18,.27,ax)*.0045*k(1.14,.16-i*.085,.17,.022);P.y+=.018*Math.exp(-((ax/.06)**2)-(((P.z-.36)/.14)**2))*ease(1.3,1.45,P.y);if(P.y>1.35)P.y-=.012*Math.exp(-((ax/.02)**2)-(((P.z+.66)/.18)**2));P.z-=ease(.62,.76,P.z)*.03*Math.exp(-((P.x/.03)**2))*ease(1.4,1.2,P.y)}),mG,.03);
  yield;
  // boyun
  const BN=[[0,1.24,.4,.15,.22],[0,1.34,.5,.152,.262],[0,1.475,.625,.13,.246],[0,1.625,.765,.112,.208],[0,1.775,.895,.096,.168],[0,1.895,.995,.086,.136],[0,1.965,1.07,.072,.1]];
  const boyW=p=>{const t=(p.y/MT-1.3)*.55+(p.z/MT-.45)*.75,a=e3(.0,.22,t),b=e3(.22,.48,t),d=e3(.52,.7,t);return[['govde',1-a],['boyun1',a*(1-b)],['boyun2',b*(1-d)],['bas',d]]};
  const boyT=tuy(q=>{const g=q.createLinearGradient(0,0,1024,0);for(const[a,k]of[[0,.36],[.12,.16],[.3,0],[.5,.26],[.7,0],[.88,.16],[1,.36]])g.addColorStop(a,`rgba(${KO},${k})`);q.fillStyle=g;q.fillRect(0,0,1024,1024);for(const x of[.27,.73]){yum(q,x*1024,560,90,330,AK,.18);yum(q,(x<.5?.15:.85)*1024,520,60,360,KO,.22)}});
  deri(B(BN,(i,a)=>boyW(V(0,a[1],a[2])),{s:32,vk:oran(BN)}),Mt(boyT),.028);
  yield;
  // bas: uzunca burun, belirgin yanak ve elmacik
  const H=(s,n,x)=>[x,1.985-.6*s+.8*n,1.05+.8*s+.6*n],hv=(s,n,x)=>v(...H(s,n,x)),BW=[['bas',1]],HN=[[-.04,-.01,.047,.058],[.02,-.022,.083,.108],[.1,-.036,.1,.146],[.19,-.04,.097,.152],[.28,-.018,.079,.117],[.38,-.002,.062,.088],[.48,.002,.056,.073],[.56,-.003,.062,.076],[.62,-.01,.06,.068],[.655,-.016,.043,.045],[.665,-.018,.012,.014]];
  const HL=HN.map(([s,n,a,b])=>[...H(s,n,0),a,b]),basR=s=>{let i=0;while(i<HN.length-2&&s>HN[i+1][0])i++;const a=HN[i],b=HN[i+1],t=clamp((s-a[0])/(b[0]-a[0]),0,1);return[1,2,3].map(j=>lerp(a[j],b[j],t))};
  const basT=tuy(q=>{const g=q.createLinearGradient(0,0,1024,0);for(const[a,k]of[[0,.3],[.15,.12],[.3,0],[.5,.1],[.7,0],[.85,.12],[1,.3]])g.addColorStop(a,`rgba(${KO},${k})`);q.fillStyle=g;q.fillRect(0,0,1024,1024);const m=q.createLinearGradient(0,60,0,300);m.addColorStop(0,`rgba(40,22,28,${o.pembe?.25:.86})`);m.addColorStop(1,'rgba(40,22,28,0)');q.fillStyle=m;q.fillRect(0,0,1024,320);
    for(const x of[.3,.7]){yum(q,x*1024,700,90,130,AK,.18);czg(q,[[x*1024,520],[(x<.5?.33:.67)*1024,300],[(x<.5?.33:.67)*1024,170]],`rgba(${KO},.2)`,16)}
    if(o.akit){q.fillStyle='#fffaf0';q.strokeStyle='#fffaf0';q.lineWidth=26;q.lineJoin='round';q.beginPath();for(const[i,[x,y]]of[[512,820],[590,760],[570,640],[545,470],[552,300],[575,210],[512,150],[450,210],[472,300],[480,470],[455,640],[432,760]].entries())i?q.lineTo(x,y):q.moveTo(x,y);q.closePath();q.fill();q.stroke()}else if(o.yildiz){q.fillStyle='#fffaf0';q.beginPath();q.moveTo(512,850);q.quadraticCurveTo(560,760,512,650);q.quadraticCurveTo(464,760,512,850);q.fill()}});
  deri(bogum(B(HL,()=>BW,{s:32,vk:oran(HL)}),P=>{const s=(P.y-1.985)*-.6+(P.z-1.05)*.8,n=(P.y-1.985)*.8+(P.z-1.05)*.6,ax=Math.abs(P.x),sg=Math.sign(P.x),k=(S,N,a,b)=>Math.exp(-(((s-S)/a)**2)-(((n-N)/b)**2))*ease(.02,.05,ax);
    P.x+=sg*(.016*k(.14,-.07,.09,.06)+.016*k(.13,.055,.05,.03)-.012*k(.33,-.01,.1,.04)+.012*k(.585,.02,.03,.03)-.008*k(.52,-.035,.05,.02))}),Mt(basT),.022);
  const kr=toon('#1a0d12'),cz=(L,r,m,W=BW,i=0,s=6)=>deri(boru(L.map(([x,y,z,R])=>[...v(x,y,z).toArray(),(R??r)*MT]),()=>W,{s,X:V(.31,.4,.86).normalize()}),m,i),hc=(L,r,m,i)=>cz(L.map(([s,n,x,R])=>[...H(s,n,x),R]),r,m,BW,i);
  for(const s of[-1,1]){
    top('bas',.13,kr,...hv(.135,.045,s*.086),.0);top('bas',.105,toon('#4a2412'),...hv(.137,.043,s*.0905),0);top('bas',.06,toon('#120709'),...hv(.138,.043,s*.0975),0);top('bas',.03,toon('#fff',{emissive:'#fff'}),...hv(.116,.064,s*.1062),0);
    hc([[.085,.052,s*.094,.004],[.11,.07,s*.095,.008],[.145,.072,s*.094,.0085],[.18,.052,s*.088,.004]],.008,Mt(basT,.8),.006);hc([[.095,.034,s*.1,.003],[.135,.024,s*.1035,.005],[.172,.034,s*.093,.003]],.005,Mt(basT,.75),0);
    sert(KEM.bas,new T.SphereGeometry(.11,10,8),kr,0,g=>{g.position.copy(hv(.6,.022,s*.05));g.scale.set(.42,.8,1.15);g.rotation.x=-.4});hc([[.565,.03,s*.058,.004],[.585,.048,s*.054,.007],[.62,.04,s*.045,.006],[.632,.02,s*.044,.003]],.006,Mt(basT,.7),.005);
    hc([[.655,-.036,s*.012,.003],[.62,-.047,s*.045,.005],[.56,-.043,s*.0595,.005],[.505,-.036,s*.0575,.002]],.005,kr,0);
  yield;
    // kulak
    const kw=[['kulak'+(s<0?'R':'L'),1]],ku=(k,m,z,i)=>deri(boru([[.05,2.0,1.03,.03,.022],[.062,2.06,1.028,.036,.022],[.074,2.12,1.03,.028,.017],[.08,2.165,1.036,.013,.009],[.081,2.185,1.04,.002,.002]].map(([x,y,zz,a,b])=>[s*x*MT,y*MT,(zz+z)*MT,a*k*MT,b*k*MT]),()=>kw,{s:12,X:V(.86,0,s*-.5)}),m,i);ku(1,mG,0,.02);ku(.66,toon(koyul(c,.42)),.0125,0)}
  // bacaklar: omuz-kol-diz-incik-topuk-bilek-toynak; arkada but, baldir, incik eklemi
  for(const[sd,m]of[['R',-1],['L',1]])for(const on of[1,0]){
    const a=on?'on':'ar',z0=on?.5:-.6,X=y=>m*lerp(.147,on?.13:.122,e3(.62,1.15,y)),L=on?[[1.32,.045,.09,-.025],[1.22,.078,.142,-.01],[1.12,.09,.15,-.004],[1.02,.086,.128,0],[.92,.074,.1,.003],[.82,.06,.078,.005],[.74,.049,.062,.004],[.69,.05,.057,.006],[.645,.054,.061,.01],[.6,.05,.055,.006],[.555,.039,.047,0],[.47,.031,.042,-.004],[.36,.03,.0415,-.005],[.26,.033,.045,-.006],[.205,.038,.05,-.006],[.17,.037,.047,-.002],[.135,.032,.04,.012],[.1,.036,.043,.026]]
      :[[1.47,.03,.1,.0],[1.4,.066,.19,.0],[1.28,.113,.262,.004],[1.14,.134,.268,.018],[1.02,.12,.226,.038],[.93,.097,.17,.04],[.84,.074,.122,.006],[.76,.056,.087,-.045],[.7,.048,.073,-.092],[.655,.047,.071,-.122],[.61,.047,.067,-.133],[.56,.043,.057,-.13],[.5,.035,.047,-.124],[.4,.032,.0425,-.12],[.3,.034,.046,-.119],[.235,.039,.051,-.119],[.195,.038,.048,-.112],[.155,.033,.042,-.096],[.12,.036,.044,-.08]];
    const W=(i,q)=>{const y=q[1]/MT,w=e3(on?.215:.24,on?.15:.17,y),n=e3(.115,.085,y);if(on){const g=e3(1.02,1.26,y)*.8,u=e3(.7,.585,y);return[['govde',g],['on'+sd,(1-u)*(1-g)],['onA'+sd,u*(1-w)],['onT'+sd,w]]}
      const g=e3(1.06,1.38,y)*.85,d=e3(1.04,.84,y-(q[2]/MT+.52)*.25),u=e3(.68,.55,y);return y>.8?[['sagri',g],['ar'+sd,(1-d)*(1-g)],['arD'+sd,d*(1-g)]]:[['arD'+sd,1-u],['arA'+sd,u*(1-w)],['arT'+sd,w]]};
    const kisa=o.corap?o.corap:0,bt=tuy(q=>{const Y=y=>1024*(1-(L[0][0]-y)/(L[0][0]-L.at(-1)[0])),leke=(y,x,rx,ry,k,a)=>{yum(q,x*1024,Y(y),rx*1024,ry*900,k,a);yum(q,(1-x)*1024,Y(y),rx*1024,ry*900,k,a)};
      // x: .25 dis, .75 ic yan, 0/1 arka, .5 on
      const c0=q.createLinearGradient(0,0,1024,0);for(const[x,k]of[[0,.34],[.14,.12],[.3,0],[.5,.05],[.7,0],[.86,.12],[1,.34]])c0.addColorStop(x,`rgba(${KO},${k})`);q.fillStyle=c0;q.fillRect(0,0,1024,1024);
      const g=q.createLinearGradient(0,Y(on?.78:.8),0,Y(.3));g.addColorStop(0,'rgba(24,12,14,0)');if(o.karaBacak){g.addColorStop(.45,'rgba(24,12,14,.8)');g.addColorStop(1,'rgba(24,12,14,.94)')}else g.addColorStop(1,`rgba(${KO},.36)`);q.fillStyle=g;q.fillRect(0,0,1024,Y(on?.78:.8));
      if(on){leke(1.06,.3,.12,.12,AK,.24);leke(.86,.24,.07,.13,AK,.16);leke(.92,.4,.05,.2,KO,.24);leke(.95,.13,.06,.2,KO,.26);leke(.645,.4,.1,.03,AK,.2);leke(.6,.3,.14,.02,KO,.3);leke(.7,.3,.14,.018,KO,.22);leke(.4,.2,.03,.22,KO,.34);leke(.4,.33,.045,.2,AK,.13)}
      else{leke(1.16,.28,.17,.14,AK,.24);leke(1.0,.42,.08,.1,KO,.26);leke(1.12,.1,.07,.2,KO,.28);leke(.84,.3,.08,.12,AK,.2);leke(.8,.12,.05,.13,KO,.34);leke(.62,.22,.12,.03,AK,.18);leke(.57,.32,.14,.02,KO,.3);leke(.66,.38,.08,.05,KO,.26);leke(.4,.2,.03,.2,KO,.34);leke(.4,.33,.045,.18,AK,.13)}
      // damarlar ve kirisler
      for(const x of[.22,.78]){czg(q,on?[[x*1024,Y(1.0)],[(x+.03)*1024,Y(.9)],[(x-.02)*1024,Y(.8)],[(x+.02)*1024,Y(.7)]]:[[x*1024,Y(1.05)],[(x+.05)*1024,Y(.93)],[(x+.01)*1024,Y(.82)],[(x+.04)*1024,Y(.7)]],`rgba(${KO},.13)`,9);czg(q,[[(x-.05)*1024,Y(.54)],[(x-.05)*1024,Y(.24)]],`rgba(${KO},.22)`,8)}
      if(kisa){const y0=Y(kisa+(on?0:.05));q.fillStyle='#fffaf0';q.beginPath();q.moveTo(0,-5);for(let x=0;x<=1024;x+=32)q.lineTo(x,y0+(x/32%2?20:-12)+Math.sin(x/163)*14);q.lineTo(1024,-5);q.fill();for(let i=0;i<150;i++){const x=rs()*1024,y=rs()*y0;czg(q,[[x,y],[x+(rs()-.5)*8,y-20]],'rgba(120,96,88,.16)',3)}leke(.4,.2,.03,.18,'120,96,100',.32);leke(.2,.06,.1,.05,'120,96,100',.3)}},448);
    const N=L.map(([y,rx,rz,dz_])=>[X(y),y,z0+dz_,rx,rz]),dz=on?.504:-.735;
    deri(bogum(B(N,W,{s:22,k:3,vk:oran(N)}),P=>{const ax=(P.x-X(P.y))*m,k=(y,z,a,b)=>Math.exp(-(((P.y-y)/a)**2)-(((P.z-z)/b)**2)),dis=ease(.005,.04,ax),yan=ease(.01,.035,Math.abs(ax));
      if(on){P.x+=m*dis*(.014*k(1.0,.52,.1,.06)+.01*k(.9,.44,.09,.035)-.008*k(.93,.49,.12,.018));P.x-=Math.sign(ax*m)*yan*.009*k(.4,.485,.2,.012);P.z+=.008*k(.655,.57,.03,.03)}
      else{P.x+=m*dis*(.02*k(1.12,-.54,.11,.1)+.012*k(.86,-.6,.07,.045)-.014*k(1.05,-.74,.16,.03));P.x-=Math.sign(ax*m)*yan*.01*k(.4,-.735,.17,.012);P.z-=.024*k(.655,-.79,.035,.035);P.x-=Math.sign(ax*m)*yan*.012*k(.7,-.735,.05,.02)}}),Mt(bt),.024);
  yield;
    // toynak, tirnak halkasi, nal ve bilek tuyu
    const ty=on?.18:.2,hy=on?.095:.115,hz=on?.53:-.68,NW=()=>[[a+'N'+sd,1]],R=(y,rx,rz,d)=>[m*.147*MT,y*MT,(hz+d)*MT,rx*MT,rz*MT],kc=kisa?'#c2a184':'#3b2a30';
    deri(boru([R(hy+.018,.03,.038,-.006),R(hy+.008,.043,.052,-.002),R(hy-.012,.047,.057,.004),R(hy-.045,.053,.064,.014),R(.018,.058,.071,.023),R(.012,.054,.066,.023)],NW,{s:20}),mal(kc,'ahsap'),.02);
    deri(boru([R(hy+.022,.034,.042,-.006),R(hy+.012,.046,.055,-.003),R(hy-.002,.047,.056,.0),R(hy-.006,.04,.05,.0)],NW,{s:18}),toon(kisa?'#efe2d0':koyul(kc,.7)),.006);
    deri(boru([R(.014,.056,.069,.023),R(.012,.06,.073,.024),R(.002,.06,.073,.024),R(0,.05,.062,.024)],NW,{s:20}),metal('#8d8f9c',50),.008);
    const pu=yigin(),pz=on?.494:-.718;for(let i=0;i<11;i++){const w=(i-5)*.27,sx=Math.sin(w),sc=Math.cos(w);pu.dal([[v(m*.147+sx*.034,ty+.02,pz-.012-sc*.034),.05],[v(m*.147+sx*.045,ty-.03,pz-.02-sc*.044),.05],[v(m*.147+sx*.046,ty-.068,pz-.022-sc*.04),.007]],[[a+'T'+sd,1]],4)}deri(pu.geo(),mal(kisa?'#efe4d2':o.karaBacak?'#2a181c':koyul(c,.72),'sac'),.007)}
  yield;
  const sik=(P,k=2)=>{const O=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],f=(q,t)=>.5*(2*q[1]+(q[2]-q[0])*t+(2*q[0]-5*q[1]+4*q[2]-q[3])*t*t+(3*q[1]-q[0]-3*q[2]+q[3])*t**3);for(let j=0;j<k;j++){const t=j/k;O.push([V(...['x','y','z'].map(e=>f([a[0][e],b[0][e],c[0][e],d[0][e]],t))),Math.max(.01,f([a[1],b[1],c[1],d[1]],t))])}}O.push(P.at(-1));return O};
  // yele: sirttan bir yana dusen, geriye savrulan tutamlar
  {const g=yigin(),h=yigin(),tp=[[1.065,2.03],[1.0,2.022],[.895,1.97],[.767,1.868],[.61,1.748],[.45,1.628],[.33,1.53]],C=new T.CatmullRomCurve3(tp.map(a=>v(0,a[1],a[0])));
    for(let i=0;i<56;i++){const t=(i+rs()*.6)/56,p=C.getPointAt(Math.min(1,t)),W=boyW(p),l=(.17+.13*Math.sin(Math.PI*Math.min(1,t*1.1+.1)))*MT*(.8+rs()*.4),yn=(i%6===3?-1:1)*(1+.25*(i%3)),q=(d,y,z)=>p.clone().add(V(yn*d*MT,y*l,-z*l));const son=[...W.map(a=>[a[0],a[1]*.45]),['yele',.55]].sort((a,b)=>b[1]-a[1]),P=[[p.clone().add(V((rs()-.5)*.1,-.12,0)),.16],[q(.02,.16,.18),.19],[q(.085,-.15,.42),.18],[q(.125,-.65,.7),.13],[q(.135+rs()*.03,-1.15,.85+rs()*.35),.012]];
      (i%4===1?h:g).dal(P,x=>x.distanceTo(p)>l*.55?son:W,5)}
    // ense boyunca geriye yatan kisa tuyler: ustten bakinca aciklik kalmaz
    for(let i=0;i<40;i++){const t=(i+rs()*.7)/40,p=C.getPointAt(Math.min(1,t)),q=C.getPointAt(Math.min(1,t+.12)),b=q.clone().sub(p).setLength(.2*MT*(.85+rs()*.3)),x=((i%3)-1)*.03*MT+(rs()-.5)*.1,W=boyW(p),e=p.clone().add(b);(i%4===1?h:g).dal([[p.clone().add(V(x*.6,-.14,0)),.17],[p.clone().addScaledVector(b,.35).add(V(x,.14,0)),.2],[p.clone().addScaledVector(b,.75).add(V(x*1.3,.05,0)),.15],[e.add(V(x*1.6,-.12,0)),.02]],W,4)}
    // alin perceme
    for(let i=0;i<9;i++){const x=(i-4)*.011;(i%3===1?h:g).dal([[v(x*.6,2.03,1.05),.13],[v(x*1.1,2.035,1.11),.14],[v(x*1.25,1.975,1.175),.11],[v(x*1.1+.006,1.895-.014*(i%3),1.24),.012]],BW,4)}
    deri(g.geo(),mal(ye,'sac'),.018);deri(h.geo(),mal(AR?AR.mix(ye,c,.3):acik(ye,.13),'sac'),.012)}
  yield;
  // kuyruk
  {const g=yigin(),h=yigin(),W=p=>{const z=-p.z/MT,a=e3(.9,1.05,z),b=e3(1.05,1.25,z),d=e3(1.25,1.45,z);return[['ku0',1-a],['ku1',a*(1-b)],['ku2',b*(1-d)],['ku3',d]]};
    for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt((i+.5)/46),x=Math.cos(a)*r,y=Math.sin(a)*r,u=.8+rs()*.3;(i%4===1?h:g).dal(sik([[v(x*.022,1.42+y*.022,-.84),.12],[v(x*.045,1.45+y*.04,-.97),.17],[v(x*.075,1.4+y*.07,-1.12*(.96+.04*u)),.2],[v(x*.1,1.26+y*.09,-1.27*(.94+.06*u)),.18],[v(x*.125,1.06+y*.09,-1.38*(.9+.1*u)),.15],[v(x*.14,.88+y*.1,-1.45*(.89+.11*u)),.11],[v(x*.12,.7+y*.1-.1*rs(),-1.47*(.88+.12*u)),.012]]),W,5)}
    deri(g.geo(),mal(ye,'sac'),.018);deri(h.geo(),mal(AR?AR.mix(ye,c,.3):acik(ye,.13),'sac'),.012)}
  yield;
  // ---- kosum: ortu, eyer, kolan, gogusluk, baslik
  const GW=[['govde',1]],SG=z=>()=>sW(z),kos=mal('#5e2f1c','deri'),koK=mal('#3d1c12','deri'),pr=metal('#e0a83c',70),ce=metal('#c4c8d4',90),ipk=iplik('#e8c48a','#5e2f1c');
  // sirta oturan levha: z araligi, aci (0 sirt), kalinlik, ustune binme
  const levha=(z0,z1,w,ofs,kal,m,ince,{nz=14,ma=26,kose=.16}={})=>{const R=[];for(let j=0;j<=nz;j++){const t=j/nz,z=lerp(z0,z1,t),[yc,rx,ry]=kes(z),kz=Math.min(1,Math.min(t,1-t)*nz/1.4),A=w-kose*(1-Math.sqrt(1-(1-kz)**2)),ust=[],alt=[];for(let i=0;i<ma;i++){const a=lerp(-A,A,i/(ma-1)),uc=Math.min(1,Math.min(i,ma-1-i)+.0),of=(ofs+(uc?kal:kal*.3))*(kz>.05?1:.8),f=(q)=>v(Math.sin(a)*(rx+q),yc+Math.cos(a)*(ry+q),z);ust.push(f(of));alt.push(f(ofs-.004))}R.push({p:[...ust,...alt.reverse()],w:sW(z)})}
    const g=gevsek(R),u=g.attributes.uv,n=ma*2+1;for(let j=0;j<=nz;j++)for(let i=0;i<n;i++){const k=i%(ma*2),q=k<ma?k:ma*2-1-k;u.setXY(j*n+i,q/(ma-1),j/nz)}return deri(g,m,ince)};
  const [o1,o2,o3]=o.ortu;const ortT=doku(640,320,q=>{q.scale(.625,.625);q.fillStyle=o1;q.fillRect(0,0,1024,512);const bant=(y,h,k)=>{q.fillStyle=k;q.fillRect(0,y,1024,h);q.fillRect(0,512-y-h,1024,h)};bant(0,20,o2);bant(34,10,o3);bant(60,46,o2);for(const y of[83,429])for(let x=0;x<1024;x+=48){q.fillStyle=o1;q.beginPath();q.moveTo(x,y);q.lineTo(x+24,y-17);q.lineTo(x+48,y);q.lineTo(x+24,y+17);q.fill()}bant(120,8,o3);
    for(const X of[0,1]){const mx=x=>X?1024-x:x;for(let i=0;i<3;i++){q.strokeStyle=[o3,o2,o3][i];q.lineWidth=11;q.beginPath();for(let y=140;y<=372;y+=29){const z=((y-140)/29)%2?26:0;y===140?q.moveTo(mx(54+i*26+z),y):q.lineTo(mx(54+i*26+z),y)}q.stroke()}q.fillStyle=o2;q.beginPath();q.moveTo(mx(190),256);q.lineTo(mx(240),196);q.lineTo(mx(290),256);q.lineTo(mx(240),316);q.fill();q.fillStyle=o1;q.beginPath();q.moveTo(mx(215),256);q.lineTo(mx(240),226);q.lineTo(mx(265),256);q.lineTo(mx(240),286);q.fill()}
    for(let i=0;i<1024;i+=4)czg(q,[[i,0],[i,512]],i/4&1?'#00000018':'#ffffff14',1.6);for(let i=0;i<512;i+=5)czg(q,[[0,i],[1024,i]],'#0000001c',1.4)});
  levha(-.42,.3,1.62,.008,.016,toon('#fff',{map:ortT,bumpMap:dk('orgu'),bumpScale:2}),.022);
  for(const s of[-1,1]){const L=[];for(let j=0;j<=6;j++){const z=lerp(-.4,.28,j/6),[yc,rx,ry]=kes(z);L.push(v(s*(Math.sin(1.6)*(rx+.018)),yc+Math.cos(1.6)*(ry+.018),z))}puskul(L,.24,o2,p=>sW(p.z/MT),34,{r:.03,ad:'kumas'})}
  levha(-.34,.24,1.12,.026,.016,kos,.02,{kose:.3});for(const s of[-1,1]){const L=[];for(let j=0;j<=10;j++){const z=lerp(-.3,.2,j/10),[yc,rx,ry]=kes(z),a=1.05-.16*Math.max(0,Math.abs(j-5)-3);L.push(v(s*Math.sin(a)*(rx+.044),yc+Math.cos(a)*(ry+.044),z))}teyel(L,()=>GW,ipk,.022)}
  yield;
  // oturak: on kas, topuz, arka kas
  deri(B([[0,1.56,-.375,.06,.03],[0,1.6,-.36,.15,.05],[0,1.6,-.32,.175,.075],[0,1.55,-.25,.17,.07],[0,1.52,-.12,.15,.055],[0,1.525,.02,.125,.055],[0,1.56,.12,.105,.075],[0,1.59,.18,.085,.085],[0,1.59,.215,.05,.055],[0,1.58,.225,.015,.02]],()=>GW,{s:26}),mal('#7a4024','deri'),.022);
  {const L=[];for(let i=0;i<=16;i++){const a=lerp(-1.5,1.5,i/16);L.push(v(Math.sin(a)*.172,1.6+Math.cos(a)*.074-.0,-.335))}deri(boru(L.map(p=>[...p.toArray(),.055]),()=>GW,{s:7,X:V(0,0,1)}),koK,.01)}
  sert(KEM.govde,new T.CylinderGeometry(.12,.17,.42,14),koK,.016,g=>{g.position.copy(v(0,1.69,.175));g.rotation.x=.2});sert(KEM.govde,new T.SphereGeometry(.24,16,10),koK,.018,g=>{g.position.copy(v(0,1.735,.185));g.scale.y=.5;g.rotation.x=.2});sert(KEM.govde,new T.CylinderGeometry(.16,.16,.03,16),pr,0,g=>{g.position.copy(v(0,1.755,.189));g.rotation.x=.2});
  yield;
  // arkada durulu battaniye
  sert(KEM.sagri,new T.CylinderGeometry(.4,.4,3.1,20),mal(o.rulo,'orgu'),.024,g=>{g.position.copy(v(0,1.6,-.47));g.rotation.z=Math.PI/2});for(const s of[-1,1]){sert(KEM.sagri,new T.TorusGeometry(.42,.045,6,22),koK,.01,g=>{g.position.copy(v(s*.14,1.6,-.47));g.rotation.y=Math.PI/2});for(const r of[.28,.15])sert(KEM.sagri,new T.TorusGeometry(r,.03,5,18),toon(koyul(o.rulo,.55)),0,g=>{g.position.copy(v(s*.267,1.6,-.47));g.rotation.y=Math.PI/2});
    // heybe
    sert(KEM.sagri,cokY(.95,1.15,.3),kos,.022,g=>{g.position.copy(v(s*.255,1.36,-.5));g.rotation.set(0,s*Math.PI/2,0);g.rotateX(-.12)});sert(KEM.sagri,cokY(1.0,.5,.1),koK,.016,g=>{g.position.copy(v(s*.302,1.42,-.5));g.rotation.set(0,s*Math.PI/2,0);g.rotateX(-.1)});sert(KEM.sagri,new T.CylinderGeometry(.075,.075,.05,14),pr,.008,g=>{g.position.copy(v(s*.315,1.385,-.5));g.rotation.z=Math.PI/2})}
  // halka kayislar: yol boyunca yassi
  const kay=(L,W,en,kal,m,i=.012,X=V(0,0,1))=>deri(boru(L.map(p=>[...p.toArray(),en*MT,kal*MT]),typeof W==='function'?W:()=>W,{s:8,n:4,X}),m,i);
  {const L=[],[yc,rx,ry]=kes(.12);for(let i=0;i<=26;i++){const a=lerp(1.0,5.28,i/26);L.push(v(Math.sin(a)*(rx+.012),yc+Math.cos(a)*(ry+.012),.12))}kay(L,GW,.034,.007,mal('#c9a878','orgu'))}
  {const L=[],yz=y=>{let z=.8;for(let q=.5;q<=.8;q+=.01){const[yc,,ry]=kes(q);if(Math.abs(y-yc)<ry*.8)z=q}return z};for(let i=0;i<=30;i++){const u=lerp(-1,1,i/30),a=Math.abs(u),y=lerp(1.23,1.36,a);let z=lerp(.79,.2,Math.max(0,(a-.28)/.72)**1.1),[yc,rx,ry]=kes(z),x=rx*Math.sqrt(Math.max(0,1-((y-yc)/ry)**2))+.03;if(a<.28){x=lerp(0,kes(.79)[1]+.03,a/.28);z=.815}L.push(v(Math.sign(u)*x,y,z))}kay(yol(L,40),GW,.02,.007,kos,.012,V(0,1,0));sert(KEM.govde,new T.SphereGeometry(.13,12,8),pr,.014,g=>{g.position.copy(v(0,1.23,.826));g.scale.z=.4})}
  yield;
  // baslik
  const cev=(s,k=1,r=.0075,en=.012,m=koK)=>{const[n,a,b]=basR(s),L=[];for(let i=0;i<=24;i++){const q=i/24*6.2832;L.push(hv(s+(k-1)*Math.cos(q)*.1,n+Math.cos(q)*(b+.006),Math.sin(q)*(a+.006)))}kay(L,BW,en,r,m,.008,V(0,-.6,.8))};
  cev(.4);{const L=[];for(let i=0;i<=20;i++){const a=lerp(-1.75,1.75,i/20),[n,x,b]=basR(.075);L.push(hv(.075-.02*Math.cos(a),n+Math.cos(a)*(b+.007),Math.sin(a)*(x+.008)))}kay(L,BW,.012,.007,koK,.008,V(0,-.6,.8))}
  for(const s of[-1,1]){kay([hv(.555,-.03,s*.066),hv(.4,-.012,s*.071),hv(.27,-.012,s*.086),hv(.15,-.014,s*.108),hv(.05,.0,s*.098),hv(-.01,.045,s*.07),hv(-.02,.085,s*.02)],BW,.0065,.0065,koK,.008);sert(KEM.bas,new T.TorusGeometry(.17,.032,7,18),ce,.01,g=>{g.position.copy(hv(.555,-.036,s*.069));g.rotation.y=Math.PI/2});for(const[q,n]of[[.4,-.012],[.075,-.02]]){const[,x]=basR(q);sert(KEM.bas,new T.SphereGeometry(.085,10,6),pr,.008,g=>{g.position.copy(hv(q,n,s*(x+.014)));g.scale.x=.5})}
    // dizgin: gemden ele
    const a=v(...H(.565,-.045,s*.072)),b=v(0,1.76,.36),R=[];for(let i=0;i<=14;i++){const t=i/14,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*.07*MT;p.x+=s*Math.sin(t*Math.PI)*.095*MT*(1-t*.4);R.push([p,t])}deri(boru(R.map(([p])=>[...p.toArray(),.05,.03]),i=>[['bas',1-R[i][1]],['dz',R[i][1]]],{s:6}),koK,.008);
    // uzengi kayisi ve uzengi
    const ad='uz'+(s<0?'R':'L'),K=[v(s*.2,1.5,.02),v(s*.3,1.33,.04),v(s*.335,1.16,.05),v(s*.37,1.03,.06)];deri(boru(K.map((p,i)=>[...p.toArray(),[.3,.4,.32,.1][i],.045]),i=>[['govde',[1,.55,.2,0][i]],[ad,[0,.45,.8,1][i]]],{s:10,n:3.4,X:V(0,0,1)}),kos,.016);
    sert(KEM[ad],new T.TorusGeometry(.42,.06,8,22,Math.PI),mal('#b98a54','ahsap'),.018,g=>{g.position.copy(v(s*.37,.965,.06))});sert(KEM[ad],new T.CylinderGeometry(.075,.075,.92,10),mal('#b98a54','ahsap'),.018,g=>{g.position.copy(v(s*.37,.95,.06));g.rotation.z=Math.PI/2;g.scale.z=2.4})}
  {const g=yigin();for(const s of[-1,1])g.dal([[v(s*.004,1.76,.36),.045],[v(s*.02,1.7,.33),.045],[v(s*.03,1.6,.31),.04],[v(s*.035,1.5,.32),.03]],[['dz',.8],['govde',.2]],5);deri(g.geo(),koK,.008)}
}
const cokY=(w,h,d)=>{const r=.16,s=new T.Shape();s.moveTo(-w/2,h/2);s.lineTo(w/2,h/2);s.lineTo(w/2,-h/2+r);s.quadraticCurveTo(w/2,-h/2,w/2-r,-h/2);s.lineTo(-w/2+r,-h/2);s.quadraticCurveTo(-w/2,-h/2,-w/2,-h/2+r);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-d/2);return g};
if(OPT.at){KAP=[];const isi=atKur(OPT.at);let L=null,son_=null,sd_=0;return{adam,KEM,KL,at:1,paket:()=>paketYaz(L,{}),giyPaket(p){L=paketAc(p)},adim(){if(L)return true;if(!isi.next().done)return false;if(!son_){if(KAP.length>sd_){const n=performance.now();while(sd_<KAP.length&&performance.now()-n<5)sadeL([KAP[sd_++]],.12);return false}son_=bitirG();return false}const q=son_.next();if(!q.done)return false;L=q.value;return true}}}
// ==== hangi parca neye bagli: yalniz degisen yeniden kurulur
const J=JSON.stringify,PAR={palto:[palto,D=>J([D.palto,D.tk,D.pap,D.sarili=!D.tk&&(D.fular[1]==null||D.fular[1]<4||[5,6,7,9,10,13].includes(D.fular[1])),D.kadin])],fular:[fular,D=>J([D.fular,D.puan,D.pap,D.kadin])],bacak:[bacaklar,D=>J([D.pan,D.kadin,D.tuck,[10,11,15].includes(D.pan[1])&&D.ten,[8,12,13].includes(D.pan[1])&&paltoAlt(D)])],ayak:[ayaklar,D=>J([D.ayak,[3,4,6,12,13].includes(D.pan[1])])],kemer:[kemer,D=>J([D.kemer,!!D.tk,D.kadin,D.kemer[1]===9&&paltoAlt(D)])],el:[eller,D=>D.ten],yuz:[yuz,D=>J([D.ten,D.kas,D.kasC,D.puro,D.sakal===2,D.kadin])],sakal:[D=>D.kadin||sakal(D),D=>J([D.sakal,D.sacC,D.puro,D.kadin])],sac:[sac,D=>J([D.sac,D.sacC,D.sapka[1]===99,D.kadin])],sactam:[D=>OPT.oyun&&D.sapka[1]!==99&&sac({...D,sapka:['',99]}),D=>J([D.sac,D.sacC,D.sapka[1]===99,D.kadin])],sapka:[sapka,D=>J(D.sapka)],silah:[silahK,D=>J([D.gun,D.wep])]},ESKI={};
let isler=[];
// dn: her cagrida en cok bir parca kurar (oyun sirasinda takilmasin); bitince true
function giydir(D,parca){D0=D;
  D.tuck=![3,4,6,12,13].includes(D.pan[1])&&[2,3,5,6,7,8,10,11,12,15].includes(D.ayak[1]);
  if(KADIN!==(D.kadin?1:0)){KADIN=D.kadin?1:0;adam.scale.x=KADIN?.92:1;KEM.bas.scale.x=KADIN?1/.92:1}
  if(OPT.oyun){is_||=oyunKur(D);do{if(is_.next().done){is_=null;return true}}while(!parca);return false}
  let bekle=0;for(const k in PAR){const [f,an]=PAR[k],q=an(D),e=ESKI[k];if(e?.q===q)continue;
    if(parca&&isciVar()){const p=parcaIste(k,q,D);if(p===1){bekle=1;continue}if(p){const L=paketAc(p);ekleri(p,L,k);e?.L.forEach(at);ESKI[k]={q,L};return false}}
    KAP=[];rsBas(k);f(D);const L=bitir();e?.L.forEach(at);ESKI[k]={q,L};if(parca)return false}
  return !bekle}
// paketle gelen parcanin yanindaki bilgiler
function ekleri(p,L,k){if(!k||k==='yuz'){GOZ=p.goz.map(i=>L[i]);KAPAK=p.kapak.map(i=>L[i]);AGIZ=(p.agiz||[]).map(i=>L[i]);for(const a of[...KAPAK,...AGIZ])a.visible=false;puroUc=p.puro&&V(...p.puro)}if(!k||k==='silah')NAMLU=V(...p.namlu)}
const ekleriYaz=L=>({goz:GOZ.map(a=>L.indexOf(a)).filter(i=>i>=0),kapak:KAPAK.map(a=>L.indexOf(a)).filter(i=>i>=0),agiz:AGIZ.map(a=>L.indexOf(a)).filter(i=>i>=0),puro:puroUc&&puroUc.toArray(),namlu:NAMLU.toArray()});
function boyu(D){D0=D;if(KADIN!==(D.kadin?1:0)){KADIN=D.kadin?1:0;adam.scale.x=KADIN?.92:1;KEM.bas.scale.x=KADIN?1/.92:1}}
// isci tarafi: bir kisi ya da bir parca
const paket=()=>{const h=ESKI.hep.L,s=ESKI.sac.L,t=ESKI.sactam.L,L=[...h,...s,...t];return paketYaz(L,{...ekleriYaz(L),say:[h.length,s.length]})};
function parcaPaket(k,D){boyu(D);D.tuck=![3,4,6,12,13].includes(D.pan[1])&&[2,3,5,6,7,8,10,11,12,15].includes(D.ayak[1]);for(const n in PAR)PAR[n][1](D);KAP=[];rsBas(k);PAR[k][0](D);const L=bitir(),p=paketYaz(L,ekleriYaz(L));for(const a of L)adam.remove(a);return p}
// oyun tarafi: hazir gelen kisi giyilir
function giyPaket(p,D){boyu(D);const L=paketAc(p),[h,s]=p.say;ekleri(p,L);ESKI.hep={L:L.slice(0,h)};ESKI.sac={L:L.slice(h,h+s)};ESKI.sactam={L:L.slice(h+s)}}
let is_=null;
// oyundaki kisi: parcalar adim adim hazirlanir, sonunda hepsi birkac agda birlesir; yalniz sac ayri durur (sapka ucunca degisir)
function*oyunKur(D){const HEP=[],SAC={sac:[],sactam:[]};
  for(const k in PAR){const [f,an]=PAR[k];an(D);KAP=[];rsBas(k);f(D);const L=KAP;if(SAC[k])sadeL(L,.05);(SAC[k]||HEP).push(...L);yield}
  KAP=HEP;const L=yield*bitirG();for(const k in SAC){KAP=SAC[k];const g=[GOZ,KAPAK,AGIZ];const S=yield*bitirG();[GOZ,KAPAK,AGIZ]=g;ESKI[k]={L:S}}ESKI.hep={L};KAP=[]}
const yok=()=>{for(const k in ESKI){ESKI[k].L.forEach(at);delete ESKI[k]}};
return{paket,parcaPaket,giyPaket,adam,get etek(){return[10,11,15].includes(D0.pan?.[1])},KEM,KL,giydir,yok,ESKI,get goz(){return GOZ},get kapak(){return KAPAK},get agiz(){return AGIZ},get puro(){return puroUc},get namlu(){return NAMLU},SM,get kadin(){return KADIN}};

}
// ---- hangi kiyafetlerin uc boyutlusu var
export const olur=D=>!!AR;
// ==== Karakter sayfasi: arkasi saydam, oyunun kendi manzarasi gorunur
let cz,cv,G_=1,H_=1,az=.35,yk=.07,hiz=0,oda=0,odaH=0,kal=0,selam=-9,simdi=0,tut=null,son=0,kirp=2,sig=0,purolu=0,islem=0,A=null,tufek=0,omz=0;
const isiklar=(sah,k=1)=>{sah.add(new T.HemisphereLight('#fff4e4','#cf9a86',1.5));const gun=new T.DirectionalLight('#fff0d8',2.1),dolgu=new T.DirectionalLight('#fff0e0',.75);sah.add(gun,gun.target,dolgu);return[gun,dolgu]};
const sah=new T.Scene(),kam=new T.PerspectiveCamera(24,1,6,60),el=new Map(),[gun,dolgu]=isiklar(sah);
gun.castShadow=true;gun.shadow.mapSize.set(1024,1024);Object.assign(gun.shadow.camera,{left:-3.4,right:3.4,top:4,bottom:-7,near:4,far:30});gun.shadow.camera.updateProjectionMatrix();gun.shadow.bias=-.002;gun.shadow.normalBias=.035;gun.target.position.set(0,7,0);
{const g=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({map:doku(128,128,q=>{const G=q.createRadialGradient(64,64,10,64,64,63);G.addColorStop(0,'#2b1420aa');G.addColorStop(.6,'#2b142077');G.addColorStop(1,'#2b142000');q.fillStyle=G;q.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}));g.rotation.x=-Math.PI/2;g.position.y=.01;g.scale.set(2.3,1.9,1);sah.add(g)}
const puf=doku(128,128,q=>{const G=q.createRadialGradient(64,64,4,64,64,62);G.addColorStop(0,'#fffaf2ee');G.addColorStop(.5,'#f0e4dc88');G.addColorStop(1,'#f0e4dc00');q.fillStyle=G;q.fillRect(0,0,128,128)}),DUM=[];
for(let i=0;i<18;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puf,transparent:true,depthWrite:false,opacity:0}));s.visible=false;sah.add(s);DUM.push({s,t:9})}let dn=0;

const parmakla=hed=>(s,m,k,bp,ind=k)=>{for(let i=0;i<4;i++){const q=i?k:ind;hed('p'+i+'a'+s,0,0,-m*q[0]);hed('p'+i+'b'+s,0,0,-m*q[1]);hed('p'+i+'c'+s,0,0,-m*q[2])}hed('bpa'+s,bp[0],0,-m*bp[1]);hed('bpb'+s,0,0,-m*bp[2]);hed('bpc'+s,0,0,-m*bp[2])};
const H={},hed=(b,x=0,y=0,z=0)=>H[b]=[x,y,z],parmak=parmakla(hed),M1=new T.Matrix4(),M2=new T.Matrix4();
// silahi dunyada bir yere koy: kemik el'e bagli kalir
const KB=new T.Matrix4().makeTranslation(-1.42,3.86,.3);
function silahKoy(A,W){const b=A.KEM.silah;b.parent.updateWorldMatrix(true,false);M1.copy(b.parent.matrixWorld).invert().multiply(M2.copy(A.adam.matrixWorld).multiply(W)).multiply(M2.copy(A.SM).invert()).multiply(KB);M1.decompose(b.position,b.quaternion,b.scale)}
// dipcigi yerde duran tufek: desenli yan yuzu bize bakar, namlusu cok az disari yatik; namlu el'den (x,y,z) gecer
const YATIK=.12,YANQ=new T.Matrix4().makeRotationY(.26).multiply(new T.Matrix4().makeBasis(V(-Math.sin(YATIK),Math.cos(YATIK),0),V(Math.cos(YATIK),Math.sin(YATIK),0),V(0,0,-1)));
function yerTufek(x,y,z,kalk=0){const u=V(1,0,0).transformDirection(YANQ),v=V(0,1,0).transformDirection(YANQ),py=2.17*u.y+.6*v.y+kalk,t=(y-.3*v.y-py)/u.y;return YANQ.clone().setPosition(x-u.x*t-v.x*.3,py,z-u.z*t-v.z*.3)}
// tufegin omuza yaslandigi yer: kabza EL_'de, namlu OM_'dan gecer
const EL_=V(-.85,5.4,1.35),OM_=V(1.4,7.72,1);
// gogusteki giysi one ne kadar cikiyorsa tufek o kadar onde durur, icinden gecmez. Fular ve palto turune gore, modelden olculdu
const ONF={1:1.42,5:1.63,7:1.22,10:1.22,11:1.18,12:1.18,13:1.56,2:1.15,3:1.15,9:1.15},ONP={3:1.21,5:1.62,6:1.17,10:1.52,11:1.1,12:1.1,13:1.62,16:1.16,20:1.52};
const tufekYeri=D=>{EL_.z=ONP[D.palto[1]]>1.5?1.62:1.35;OM_.z=Math.max(1,ONF[D.fular[1]??1]||0,ONP[D.palto[1]]||0)};
function omuzda(n){const x=OM_.clone().sub(EL_).normalize(),z=V(0,0,1).addScaledVector(x,-x.z).normalize(),y=z.clone().cross(x);return new T.Matrix4().makeBasis(x,y,z).setPosition(EL_.x,EL_.y+n,EL_.z)}
function silahYerine(A){const b=A.KEM.silah,p=A.KEM.bilekR.userData.w;b.position.set(-1.42-p.x,3.86-p.y,.3-p.z);b.quaternion.identity();b.scale.set(1,1,1)}
function goz(A,k){for(const g of A.goz)g.visible=!k;for(const g of A.kapak)g.visible=k}
// ---- Kendi kendine yaptiklari. Bir hareketin iki yuzu var: h govde ve basi H'ye yazar (yumusar), k elleri yerine uzatir (w: ne kadar).
// sag: tabancali el de oynar, tufek tutan yapmaz
let jest=null,jestT=0,jestS=0,torba=[],sonJ='',tozS=0;const KOLK=['omuzL','dirsekL','bilekL','omuzR','dirsekR','bilekR'],KOLQ=KOLK.map(()=>new T.Quaternion());let kolV=0;
const zarf=(t,s,a=.4,b=.4)=>ease(0,a,t)*(1-ease(s-b,s,t)),kare_=(t,...N)=>{let i=0;while(i<N.length-2&&t>N[i+1][0])i++;const a=N[i],b=N[i+1],q=ease(a[0],b[0],t);return a.slice(1).map((v,j)=>lerp(v,b[j+1],q))};
// sol el: bilek nerede, elin sirti ve parmaklar nereye bakiyor, dirsek hangi yana
function solEl(p,sirt,parmak_,kut,w){const X=V(...sirt).normalize(),Y=V(...parmak_).negate();Y.addScaledVector(X,-Y.dot(X)).normalize();uzan(A,['omuzL','dirsekL','bilekL'],V(...p),V(...kut),ZN,qB.setFromRotationMatrix(SOLEL(X,Y,X.clone().cross(Y))).clone(),w)}
const silahB=(x,y,p)=>{const X=V(...x).normalize(),Y=V(...y);Y.addScaledVector(X,-Y.dot(X)).normalize();return new T.Matrix4().makeBasis(X,Y,X.clone().cross(Y)).setPosition(...p)};
function sagSilah(W,kut,w){uzan(A,['omuzR','dirsekR','bilekR'],BILEK.clone().applyMatrix4(W),V(...kut),ZN,silahEl(W),w)}
function toz(x,y,z,vx=0,vy=.3){const d=DUM[dn++%DUM.length];d.t=.35;d.v=V(vx+(Math.random()-.5)*.5,vy,.3);d.s.position.set(x,y,z);d.s.visible=true}
const tozla=(t,L,f)=>{for(const z of L)if(tozS<z&&t>=z)f(z);tozS=t};
const resimS=(ciz,b)=>{const s=new T.Sprite(new T.SpriteMaterial({map:doku(64,64,ciz),transparent:true,depthWrite:false,depthTest:true}));s.visible=false;s.scale.setScalar(b);sah.add(s);return s};
const sinekC=ac=>doku(96,96,q=>{q.translate(48,52);q.shadowColor='#fff3dc';q.shadowBlur=7;q.lineWidth=3;q.strokeStyle='#1d0c15';q.lineCap='round';
  for(const m of[-1,1]){for(const[y,e]of[[-6,-9],[2,2],[9,13]]){q.beginPath();q.moveTo(m*8,y);q.lineTo(m*17,y+e*.3);q.lineTo(m*21,y+e+4);q.stroke()}}
  for(const m of[-1,1]){q.save();q.translate(m*5,-4);q.rotate(m*ac);q.fillStyle='#eef6ffd0';q.beginPath();q.ellipse(0,-20,9,21,0,0,7);q.fill();q.stroke();q.lineWidth=1.2;q.beginPath();q.moveTo(0,-4);q.lineTo(0,-34);q.stroke();q.lineWidth=3;q.restore()}
  q.fillStyle='#2c3048';q.beginPath();q.ellipse(0,9,11,16,0,0,7);q.fill();q.stroke();q.strokeStyle='#5f6a92';q.lineWidth=2.5;for(const y of[6,13]){q.beginPath();q.arc(0,y-8,12,.7,2.4);q.stroke()}q.strokeStyle='#1d0c15';q.lineWidth=3;
  q.fillStyle='#3a3f5c';q.beginPath();q.arc(0,-11,9.5,0,7);q.fill();q.stroke();for(const m of[-1,1]){q.fillStyle='#e0402c';q.beginPath();q.ellipse(m*7,-14,6,7,m*.3,0,7);q.fill();q.stroke();q.fillStyle='#ffd9c8';q.beginPath();q.arc(m*7-2,-17,2,0,7);q.fill()}});
const SINEK=resimS(()=>{},.8),SKANAT=[sinekC(1.15),sinekC(1.75),sinekC(2.7)],IZN=[...Array(14)].map(()=>resimS(q=>{q.fillStyle='#fff6e2';q.beginPath();q.arc(32,32,26,0,7);q.fill()},.1));let izT=0,izN=0,sinekO=null;SINEK.material.map=SKANAT[0];
// basla birlikte giden bir yer (burun ucu)
const basYer=(x,y,z)=>{const b=A.KEM.bas;return V(x,y,z).sub(b.userData.w).applyMatrix4(b.matrixWorld).applyMatrix4(M1.copy(A.adam.matrixWorld).invert())};
const PIRIL=resimS(q=>{q.fillStyle='#fffbe6';q.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?5:31;q[i?'lineTo':'moveTo'](32+Math.sin(a)*r,32-Math.cos(a)*r)}q.fill()},1);
// sapkalarin sol on kenari: basin ortasindan ne kadar uzakta, ne yukseklikte (modelden olculdu; 99 sapkasiz, sakak)
const KENAR_={0:[1.53,9.23],1:[1.75,8.98],2:[1.21,9.15],3:[2.06,9.54],4:[1.17,9.16],5:[1.41,9.16],6:[1.19,9.09],7:[1.54,9.23],8:[1.87,9.18],9:[1.2,8.95],10:[.8,8.92],11:[1.21,8.84],12:[1.1,8.9],13:[1.19,9.09],14:[1.94,9.07],15:[.9,9.06],16:[1.71,9.1],17:[1.54,9.22],18:[1.21,9.08],19:[.97,9.08],20:[1.17,9.07],21:[1.29,9.17],99:[.73,8.79]},kenarR=()=>KENAR_[SONG?.[0].sapka[1]]||[1.75,9];
// kenarin o anki yeri: sapka egilince, bas donunce onunla gider. der: onden sola aci
function kenarYer(der){const [r,y]=kenarR(),c=der*Math.PI/180,b=A.KEM.sapka;A.adam.updateMatrixWorld(true);return V(Math.sin(c)*r,y,Math.cos(c)*r-.02).sub(b.userData.w).applyMatrix4(b.matrixWorld).applyMatrix4(M1.copy(A.adam.matrixWorld).invert())}
// selam: parmak uclari kenara disaridan deger, bas parmak altinda kalir; el sapkanin icine girmez
function selamEl(td){const w=ease(0,.5,td)*(1-ease(1.65,2.2,td));if(w<=0)return;const k=kenarYer(50),dis=V(.77,0,.64),y=V(-.77*.8,.6,-.64*.8).normalize(),uz=1.16+.5*(1-ease(.15,.5,td)*(1-ease(1.6,1.85,td))),b=k.clone().addScaledVector(y,-uz);b.y+=.02;solEl(b.toArray(),[dis.x*.6,.8,dis.z*.6],y.toArray(),[1,-.6,.1],w)}
// sol yumruk: bas parmak kapali parmaklarin ustune yatar
const yumrukL=()=>{parmak('L',1,YUM,[0,0,0]);hed('bpaL',.03,-.22,-.33);hed('bpbL',.44,-.3,-.5);hed('bpcL',.58,-.1,-.06)};
const YUM=[1.4,1.6,1.1],DUZ=[.04,.08,.05];
const JEST={
  // tabancayi parmaginda cevirir, son turda elinden kacar, havada yakalar
  cevir:{s:4.4,sag:1,
    h(t){const a=zarf(t,3.9),k=ease(2.3,2.45,t)*(1-ease(3.15,3.3,t)),o=ease(3.35,3.6,t)*(1-ease(4,4.4,t));H.bas=[-.02*a-.42*k+.14*o,-.42*a*(1-o)+.1*o,.05*a];H.gogus=[-.05*k,-.08*a,0];if(k>.3)parmak('L',1,[-.05,.05,.05],[-.1,-.3,0]);const acik=t>.6&&t<3.1;parmak('R',-1,acik?[.35,.45,.3]:[.95,1.25,.75],[.15,.4,.4],[.5,1.1,.5])},
    k(t){const w=zarf(t,4.4,.5,.6),k=ease(2.3,2.45,t)*(1-ease(3.15,3.35,t)),y=t>2.35&&t<3.15?Math.sin(Math.PI*(t-2.35)/.8):0,W=silahB([-.75,.35,.55],[.3,1,0],[-2,6.35+.25*y*0-.18*Math.sin(Math.PI*ease(3.1,3.4,t)),1.5]);sagSilah(W,[-.7,-1,-.2],w);
      if(k>0)solEl([1.9,6.9,1.5],[.6,0,-.6],[0,1,.2],[1,-1,0],k);
      A.adam.updateMatrixWorld(true);const d=ease(.6,2.35,t)*4+ease(2.35,3.15,t)*2;if(t>.6&&t<3.16){const m=W.clone().multiply(M3.makeTranslation(.25,-.1,0)).multiply(M4.makeRotationZ(d*Math.PI*2)).multiply(M5.makeTranslation(-.25,.1,0));m.elements[13]+=1.9*y;silahKoy(A,m)}else silahYerine(A)}},
  // silahini parlatir, hohlar, bir daha siler; silah parlar
  parlat:{s:5,sag:1,
    h(t){const a=zarf(t,5),h=ease(1.75,2,t)*(1-ease(2.35,2.6,t)),o=ease(3.6,3.9,t)*(1-ease(4.5,4.9,t));H.bas=[.36*a+.12*h-.32*o,.16*a,.06*a+.1*o];H.gogus=[.06*a+.08*h-.08*o,0,0];parmak('L',1,[.5,.55,.4],[.1,.2,.2]);parmak('R',-1,[.95,1.25,.75],[.15,.55,.5],[.45,1.05,.5])},
    k(t){const w=zarf(t,5,.5,.5),o=ease(3.5,3.85,t),h=ease(1.75,2,t)*(1-ease(2.35,2.6,t)),W=silahB([1,-.06+.08*o,.42],[0,1,.1],[-.8,5.75+.3*o+.12*h,1.7]);sagSilah(W,[-1,-.6,-.1],w);
      const s=t<1.7?Math.sin((t-.5)*13):t>2.6&&t<3.5?Math.sin((t-2.6)*17):0,p=V(1.25+.38*s,.3,0).applyMatrix4(W),c=w*(1-h*.55)*(1-o);solEl([p.x+.75,p.y+.12-h*.6,p.z+.32],[.15,.25,1],[-1,-.12,-.12],[1,-.8,.1],c);
      tozla(t,[2.05,2.15,2.25],()=>toz(.3,7.4,1.5,.3,-1.1));
      const q=clamp((t-3.85)/.7,0,1);if(q>0&&q<1){const n=V(1.95,.36,.15).applyMatrix4(W);PIRIL.position.copy(n);PIRIL.visible=true;PIRIL.scale.setScalar(1.25*Math.sin(Math.PI*q));PIRIL.material.rotation=q*1.6}else PIRIL.visible=false}},
  // sinek: basinda doner, burnuna konar, iki tokati atlatir, sapkasina konar. Sapkasinin ustunde yakalar, avucunu acar: sinek ona bakar, yine kacar
  sinek:{s:10.2,
    uc(t){const a=t*4.7+.9*Math.sin(t*2.3),r=1+.2*Math.sin(t*3.1);return V(1.95*r*Math.cos(a),8.9+.5*Math.sin(t*6.1)+.25*Math.sin(t*11),1.35+1.1*r*Math.sin(a))},
    avuc:()=>V(.42,6.93,2.2),
    yer(t){const p=this.uc(t),g=1-ease(0,.8,t);p.add(V(3.2*g,1.7*g,0));const kon=(q,a,b_)=>{const w=ease(a-.4,a,t)*(1-ease(b_,b_+.3,t));if(w>0)p.lerp(q,w)};
      kon(basYer(0,8.4,1.2),1.9,2.75);const[r_]=kenarR(),s=kenarYer(72);kon(V(s.x*(r_>1.3?.86:1),s.y+.2,s.z+.12),4.55,5.62);
      if(t>5.62&&t<7.65)p.copy(this.avuc()).add(V(0,.24,.1));else if(t>=7.65){const q=ease(7.65,7.95,t);p.lerp(this.avuc(),1-q);const c=ease(8.3,9.1,t);p.add(V(3.4*c,2.9*c*c,0))}return p},
    konuk:t=>t>1.88&&t<2.76||t>4.53&&t<5.63||t>6.85&&t<7.66,
    h(t){const p=sinekO||V(0,9,1),iz=ease(.35,.75,t)*(1-ease(1.6,1.85,t))+ease(2.95,3.1,t)*(1-ease(4.4,4.65,t))+ease(7.7,7.9,t)*(1-ease(9.3,9.7,t)),b=ease(1.8,1.95,t)*(1-ease(2.35,2.45,t)),sil=ease(2.35,2.45,t)*(1-ease(2.8,2.95,t)),ust=ease(4.65,4.95,t)*(1-ease(5.5,5.56,t)),v=ease(5.55,5.62,t)*(1-ease(5.8,6.05,t)),av=ease(6,6.35,t)*(1-ease(7.6,7.68,t)),ir=ease(7.62,7.72,t)*(1-ease(7.95,8.3,t));
      H.bas=[-(p.y-8.6)*.2*iz-.13*b-.2*ust+.32*v+.13*av-.3*ir,clamp(p.x*.34,-.65,.65)*iz+.62*Math.sin(t*24)*sil+.22*ust+.12*av,-.05*b-.09*ust-.16*v+.06*av];
      H.gogus=[-.05*b+.07*v+.06*av-.13*ir,.06*iz*Math.sign(p.x)+.12*Math.sin(t*24-.6)*sil,-.05*v];
      const yum=t>5.62&&t<6.7||t>8.45&&t<9.9;yum?yumrukL():t>6.6&&t<7.7?parmak('L',1,[.2,.25,.2],[-.1,-.2,.1]):t>2.8&&t<6?parmak('L',1,DUZ,[-.05,-.15,0]):0;
      if(t>7.65&&t<8.1)parmak('L',1,[-.06,.05,.02],[-.1,-.35,0])},
    k(t){
      // iki tokat: once iceri, sonra elinin tersiyle disari
      {const w=ease(2.8,3.05,t)*(1-ease(3.95,4.3,t)),p=ease(3.05,3.22,t)*(1-ease(3.6,3.78,t));if(w>0)solEl([lerp(2.55,.95,p),lerp(7.85,7.45,p)+.25*Math.sin(Math.PI*p),2.05],[.7,.2,-.3],[lerp(.1,-.6,p),1,.1],[1,-.8,0],w)}
      // sapkaya: el yavasca yaklasir, sak
      {const w=ease(4.7,5.15,t)*(1-ease(5.85,6.2,t)),p=ease(5.53,5.6,t),q=kenarYer(80),y=.07*Math.sin(t*26)*ease(5.05,5.2,t)*(1-p);if(w>0)solEl([q.x+lerp(1.55,1.02,p),q.y+lerp(.85,.12,p)+y,q.z+.1],[.45,1,0],[-1,lerp(.35,.02,p),-.05],[1,-.4,-.1],w)}
      // avucuna bakar
      {const w=ease(5.9,6.35,t)*(1-ease(7.7,8.05,t)),c=this.avuc(),z=ease(7.62,7.72,t);if(w>0)solEl([c.x+.62+.5*z,c.y-.12-.1*z,c.z-.28],[0,-1,.12],[-.92,.06,.42],[1,-.9,-.2],w)}
      // arkasindan yumruk sallar
      {const w=ease(8.35,8.75,t)*(1-ease(9.7,10.15,t)),s=Math.sin(t*17);if(w>0)solEl([2.75+.1*s,8.05+.24*s,1.35],[.9,.1,-.4],[.12,1,.18+.2*s],[1,-1,-.1],w)}
      tozla(t,[5.6],()=>{const q=kenarYer(75);for(let i=0;i<6;i++)toz(q.x-.35+Math.cos(i*1.05)*.5,q.y+.25,q.z+.2,Math.cos(i*1.05),.5)});
      {const q=(t-5.58)/.22;PIRIL.visible=q>0&&q<1;if(PIRIL.visible){const e=kenarYer(75);PIRIL.position.set(e.x-.1,e.y+.3,e.z+.4);PIRIL.scale.setScalar(1.7*Math.sin(Math.PI*q));PIRIL.material.rotation=.4}}
      // sinegin kendisi: ucarken kanat cirpar ve arkasinda iz birakir, konunca kanadini toplar, ayaklarini ovusturur
      const kn=this.konuk(t),p=this.yer(t),e=sinekO||p.clone(),hx=p.x-e.x;sinekO=p;SINEK.visible=t>.04&&t<9.2&&!(t>5.62&&t<6.72);SINEK.position.copy(p);SINEK.scale.setScalar(kn?.74:.84);SINEK.material.map=SKANAT[kn?2:Math.floor(t*30)%2];SINEK.material.rotation=kn?.16*Math.sin(t*22)*(Math.sin(t*5)>0?1:0):clamp(-hx*6,-.8,.8)+.12*Math.sin(t*37);
      if(SINEK.visible&&!kn&&t-izT>.045){izT=t;const s=IZN[izN++%IZN.length];s.position.copy(p);s.position.z-=.05;s.userData.t=t;s.visible=true}
      for(const s of IZN){const q=(t-s.userData.t)/.55;if(!(q>=0&&q<1)){s.visible=false;continue}s.material.opacity=.75*(1-q);s.scale.setScalar(.13*(1-.6*q))}},
    sapka:t=>1.25*ease(5.55,5.62,t)*(1-.8*ease(6.1,6.5,t))*(1-ease(7.64,7.8,t))}
};
const M3=new T.Matrix4(),M4=new T.Matrix4(),M5=new T.Matrix4();
function jestBit(t){jest=null;tozS=0;SINEK.visible=PIRIL.visible=false;sinekO=null;izT=0;for(const s of IZN)s.visible=false;jestS=t+5+Math.random()*5}
function jestBas(t,ad){jest=JEST[ad];jestT=t;tozS=izT=0;sonJ=ad}
function jestSec(t){ // hepsi bir kez yapilmadan hicbiri tekrarlanmaz
  const uy=k=>k==='selam'||!(JEST[k].sag&&tufek);if(!torba.some(uy)){torba=[...Object.keys(JEST),'selam'].sort(()=>Math.random()-.5);if(torba[0]===sonJ)torba.push(torba.shift())}
  const i=torba.findIndex(uy);if(i<0)return;const [ad]=torba.splice(i,1);if(ad==='selam'){selam=t;sonJ=ad;jestS=t+7+Math.random()*4}else jestBas(t,ad)}
function hareket(dt,t){
  const {KEM,KL}=A;if(kolV){kolV=0;KOLK.forEach((n,i)=>KEM[n].quaternion.copy(KOLQ[i]))}
  if(!jestS)jestS=t+3.5;if(jest&&(kal||t-jestT>jest.s||t<jestT||jest.sag&&tufek))jestBit(t);if(!jest&&!calm&&!kal&&dene.sabit!==2&&t>jestS&&t-selam>3&&!el.size&&!oda)jestSec(t);const J=jest,jt=J?t-jestT:0;for(const b of KL)H[b.name]=[0,0,0];const n=calm?0:Math.sin(t*1.7),td=t-selam;let st=0;
  hed('gogus',-.02+.018*n);hed('omuzR',-.09,0,-.02-.012*n);hed('omuzL',-.02,0,-.005+.012*n);hed('dirsekR',-.12,.35);hed('dirsekL',-.16,-.2);hed('bilekR',0,.8,-.05);hed('bilekL',0,-.35);hed('bacakL',0,0,.045);hed('bacakR',0,0,-.045);hed('ayakL',0,.72,-.045);hed('ayakR',0,-.72,.045);hed('bas',.02-.012*n,calm?0:.13*Math.sin(t*.55),calm?0:.02*Math.sin(t*.4));
  parmak('R',-1,[.95,1.25,.75],[.15,.55,.5],[.45,1.05,.5]);parmak('L',1,[.18,.3,.22],[0,.1,.15]);
  if(tufek)omz=calm?+!!kal:clamp(omz+(kal?dt:-dt)*2.6,0,1);else omz=0;
  if(kal&&!tufek){hed('omuzR',-.55,0,-.12);hed('dirsekR',-2.05,0,.1);hed('bilekR',.1,.5)}
  if(td<2.2){const k=ease(0,.45,td)*(1-ease(1.7,2.2,td)),e=ease(.55,.9,td)*(1-ease(1.25,1.6,td));H.bas=[.3*e,.05,0];H.gogus=[.16*e,0,0];st=e;if(k>.3)parmak('L',1,[.12,.3,.35],[.25,.35,.3])}
  if(J)J.h(jt);
  const h=1-Math.exp(-dt*(td<2.2||J?22:9));for(const b of KL){const q=H[b.name];if(b.name==='kok'||b.name==='sapka'||b.name==='silah')continue;b.rotation.x+=(q[0]-b.rotation.x)*h;b.rotation.y+=(q[1]-b.rotation.y)*h;b.rotation.z+=(q[2]-b.rotation.z)*h}
  {const e=J?.sapka?J.sapka(jt):0;KEM.sapka.rotation.set(.1*st+.16*e,0,-.12*st-.24*e)}
  const k=!calm&&t>kirp&&t<kirp+.13;if(t>kirp+.13)kirp=t+2+Math.random()*3;goz(A,k||!!J?.goz?.(jt));
  A.adam.updateMatrixWorld(true);if(J||td<2.2){KOLK.forEach((n,i)=>KOLQ[i].copy(KEM[n].quaternion));kolV=1}
  if(tufek){ // dururken dipcigi yerde; gosterirken sag elde, gogsun onunden capraz gecer, namlusu sol omza yaslanir
    let W=yerTufek(-1.72,4.3,.86);uzan(A,['omuzR','dirsekR','bilekR'],V(-1.74,4.6+.01*n,.32),V(-.8,-.6,-.6),ZN,qA.setFromEuler(EU.set(-1.45,-.5,0,'YXZ')).clone());parmakKoy(A,'R',-1,[1,1.3,.8],[.3,.6,.5]);A.adam.updateMatrixWorld(true);
    if(omz>0){const w=ease(0,1,omz),U=omuzda(.02*n);if(w<1){const p1=V(0,0,0),q1=Qt(),p2=V(0,0,0),q2=Qt(),b=V(1,1,1);W.decompose(p1,q1,b);U.decompose(p2,q2,b);W.compose(p1.lerp(p2,w),q1.slerp(q2,w),V(1,1,1))}else W=U;
      const x=V(1,0,0).transformDirection(W),y=V(0,1,0).transformDirection(W),z=V(0,0,1).transformDirection(W); // elin sirti one bakar, parmaklar kabzayi sarar
      uzan(A,['omuzR','dirsekR','bilekR'],V(-.42,.5,.33).applyMatrix4(W),V(-1,-.5,-.2),ZN,qB.setFromRotationMatrix(SOLEL(z.negate(),y,x)).clone(),w);parmakKoy(A,'R',-1,[.95,1.3,.8],[.1,.5,.4]);A.adam.updateMatrixWorld(true)}
    silahKoy(A,W);A.adam.updateMatrixWorld(true)}else if(KEM.silah.position.y!==3.86-4.58)silahYerine(A);
  if(td<2.2)selamEl(td);if(J){J.k(jt);A.adam.updateMatrixWorld(true)}
  if(purolu&&A.puro&&!calm&&(sig-=dt)<0){sig=.16;const d=DUM[dn++%DUM.length];d.t=0;d.v=V((Math.random()-.5)*.12,.75,(Math.random()-.5)*.12);d.s.position.copy(A.puro).sub(KEM.bas.userData.w).applyMatrix4(KEM.bas.matrixWorld);d.s.visible=true}
  for(const d of DUM){if(!d.s.visible)continue;d.t+=dt;const q=d.t/2.4;if(q>=1){d.s.visible=false;continue}d.s.position.addScaledVector(d.v,dt);d.s.scale.setScalar(.24*(1+q*4.5));d.s.material.opacity=.5*(1-q)**1.3}
  if(!el.size){az+=hiz*dt*60;hiz*=.93**(dt*60)}oda+=(odaH-oda)*(1-Math.exp(-dt*6));
  const h2=lerp(5.65,8.75,oda),D=lerp(29.6,12.5,oda);kam.position.set(Math.sin(az)*Math.cos(yk)*D,h2+Math.sin(yk)*D,Math.cos(az)*Math.cos(yk)*D);kam.lookAt(0,h2,0);
  gun.position.set(Math.sin(az-.75)*10,14.5,Math.cos(az-.75)*10);dolgu.position.set(kam.position.x,8,kam.position.z);
}
const boy=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return 0;const d=Math.min(Math.max(devicePixelRatio||1,2),KAT[surT?kat:Math.max(0,kat-1)]);if(w*d!==G_||h*d!==H_){G_=w*d;H_=h*d;cz.setDrawingBufferSize(w,h,d);kam.aspect=w/h;kam.updateProjectionMatrix()}return 1};
// tam ekran cozunurlugu; telefon yetisemezse bir kademe duser
const KAT=[3,2.5,2];let dur_=0,sayi=0,kat=0,agir=0,katT=0,surT=0;
let gor=()=>true;
function kare(ms){islem=requestAnimationFrame(kare);const t=ms/1000;if(document.hidden||!gor()||!cv.clientWidth){if(!document.hidden){cancelAnimationFrame(islem);islem=0}return}const sur=el.size>0||Math.abs(hiz)>.0015;if(dene.sabit===2||!sur&&t-son<(jest?kat?.03:.015:kat?.06:.03))return;const ge=t-son,dt=Math.min(.05,ge);son=simdi=t;if(sur&&ge<.4){if(!surT){surT=t;agir=.016}else if(t-surT>.15)agir=agir*.93+ge*.07;if(!dene.sabit&&agir>.022&&kat<2&&t-katT>.8){kat++;katT=t;agir=.016;}}else if(!sur&&surT&&t-dur_>.5)surT=0;if(sur)dur_=t;/* dururken bir kademe daha net ve golgeli; donerken golge iki karede bir */const L=gun.shadow;gun.castShadow=!surT||kat<2;L.autoUpdate=!surT;if(surT&&(sayi++&1)===0)L.needsUpdate=true;boy();hareket(dt,t);cz.render(sah,kam)}
const uyan=()=>{if(!islem)islem=requestAnimationFrame(kare)};
// tuval, gorunurluk sorusu ve cizim duserse cagrilacak islev
let kayS=0,kayY=0,SONG=null;
export function kur(c,g,dus){
  A||=Adam();sah.add(A.adam);
  cv=c;gor=g;cz=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});cz.setClearColor(0,0);cz.debug.checkShaderErrors=false;cz.shadowMap.enabled=true;cz.shadowMap.type=T.PCFShadowMap;c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(cv!==c)return;const n=performance.now();if(n-kayY>6e4)kayS=0;kayY=n;if(++kayS>6)return dus();const yap=()=>{if(cv!==c)return;if(document.hidden)return setTimeout(yap,300);const y=c.cloneNode();c.replaceWith(y);G_=0;A.yok();drl=0;kur(y,g,dus);/* parcalarin sayilari karta gidince silinmisti: yeniden dikilir */const giy=()=>{if(cv===y&&SONG&&!giydir(...SONG))setTimeout(giy,30)};giy()};setTimeout(yap,250)});
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);el.set(e.pointerId,e.clientX);tut=[e.clientX,e.clientY,performance.now()];hiz=0};
  c.onpointermove=e=>{if(!el.has(e.pointerId)||el.size>1)return;const f=-(e.clientX-el.get(e.pointerId))*.011;hiz=hiz*.5+f*.5;az+=f;el.set(e.pointerId,e.clientX)};
  c.onpointerup=c.onpointercancel=e=>{el.delete(e.pointerId);if(e.type==='pointerup'&&tut&&Math.hypot(e.clientX-tut[0],e.clientY-tut[1])<8&&performance.now()-tut[2]<350&&simdi-selam>2.3&&!kal&&!jest)calm?selam=simdi:jestSec(simdi)};
}
// D: oyunun verdigi gorunum; yakin: basa yaklas; kaldir: silahi goster
// her cagrida bir parca kurar; hepsi hazirsa true
export function giydir(D,{yakin=0,kaldir=0}={}){SONG=[D,{yakin,kaldir}];if(!A.giydir(D,true))return false;if(!drl){drl=1;(cz.compileAsync?Promise.race([cz.compileAsync(sah,kam),new Promise(r=>setTimeout(r,3000))]):Promise.resolve()).catch(()=>{}).then(()=>{drl=2})}if(drl<2)return false;purolu=D.puro;tufek=D.wep===1;tufekYeri(D);odaH=yakin;kal=kaldir;uyan();return true}
let drl=0;
export const cevriliyor=()=>el.size>0||Math.abs(hiz)>.0015;
export const cevir=a=>{az=a;hiz=0};
// deneme resmi: aci, bakilan yukseklik, uzaklik
function cek(D,a,h2,uz,w,h,kald){A.giydir(D);tufek=D.wep===1;tufekYeri(D);kal=kald||0;simdi=0;for(let i=0;i<60;i++)hareket(.05,0);az=a;cz.setPixelRatio(1);cz.setSize(w,h,false);G_=0;kam.aspect=w/h;kam.updateProjectionMatrix();kam.position.set(Math.sin(az)*uz,h2+.6,Math.cos(az)*uz);kam.lookAt(0,h2,0);gun.position.set(Math.sin(az-.75)*10,14.5,Math.cos(az-.75)*10);dolgu.position.set(kam.position.x,8,kam.position.z);cz.render(sah,kam);return cz.domElement}
export const dene={cek,sabit:0,jest:(ad,t)=>jestBas(t,ad),selam:t=>{selam=t},sg:D=>{SONG=[D,{}]},JEST,hareket,ciz:()=>{boy();cz.render(sah,kam)},cz:()=>cz,A:()=>A};

// ==== isci cekirdek: kisiler, atlar ve esya resimleri ayri bir cekirdekte (is3d.js) hazirlanir, buraya paket olarak gelir; oyun hic beklemez
// silah celigi: isik basamak basamak degil, bant bant doner (parlak, koyu, parlak). Beyaza kesen parlama yok, kaplamanin rengi hep gorunur
const parilti=new T.DataTexture(Uint8Array.from({length:64},(_,i)=>{const x=i/31.5-1;return 255*clamp(.03+.35*ease(-.1,.18,x)+.2*ease(.2,.36,x)+.4*ease(.42,.49,x)-.52*ease(.55,.62,x)+.54*ease(.79,.86,x),0,1)}),64,1,T.RedFormat);parilti.minFilter=parilti.magFilter=T.LinearFilter;parilti.needsUpdate=true;
const DOKU_=['wrapS','wrapT','anisotropy','flipY','colorSpace','minFilter','magFilter','generateMipmaps','rotation','channel'],ORNEK={};
function paketYaz(L,ek){
  const d=[],m=[],dn=new Map(),mn=new Map(),tr=new Set();
  const doku_=t=>{let i=dn.get(t);if(i!==undefined)return i;i=d.length;dn.set(t,i);const ad=t===basamak?'':t===parilti?'~':Object.keys(DK).find(k=>DK[k]===t);if(ad!==undefined){d.push(ad);return i}
    const c=t.image,w=c.width,h=c.height,px=c.getContext('2d').getImageData(0,0,w,h).data,o={px,w,h,rp:t.repeat.toArray(),of:t.offset.toArray(),p:{},kap:t.userData.kap};for(const k of DOKU_)o.p[k]=t[k];tr.add(px.buffer);d.push(o);return i};
  const mal_=x=>{let i=mn.get(x);if(i!==undefined)return i;let o;if(x===KENAR)o='K';else if(x.userData.ort)o={o:x.userData.ort,d:x.map?doku_(x.map):-1};
    else{const n=ORNEK[x.type]||=new T[x.type]();o={tip:x.type,p:{},r:{},d:{},v:{}};for(const k in x){const a=x[k],b=n[k];if(['uuid','id','name','version','userData','_listeners','type'].includes(k)||typeof a==='function')continue;if(a?.isTexture)o.d[k]=doku_(a);else if(a?.isColor){if(!b||!a.equals(b))o.r[k]=a.toArray()}else if(a?.isVector2){if(!a.equals(b))o.v[k]=a.toArray()}else if((typeof a!=='object'||a===null)&&a!==b)o.p[k]=a}}
    i=m.length;mn.set(x,i);m.push(o);return i};
  const P={...ek,d,m,L:L.map(a=>{const g=a.geometry,at={};for(const k in g.attributes){const q=g.attributes[k];at[k]=[q.array,q.itemSize,q.normalized];tr.add(q.array.buffer)}tr.add(g.index.array.buffer);return{at,ix:g.index.array,m:mal_(a.material),golge:a.castShadow}})};
  return{P,tr:[...tr]}}
function bos(){this.array=null} // en ustte durur: icerideyken paketin tamamini bellekte tutuyordu
const bosDoku=t=>{t.onUpdate=()=>{t.image.data=null;t.onUpdate=null}};
const dokuOku=o=>{if(o==='')return basamak;if(o==='~')return parilti;if(typeof o==='string')return dk(o);const KT=Adam.KAPT||=new Map();if(o.kap&&KT.has(o.kap))return KT.get(o.kap);const t=new T.DataTexture(o.px instanceof Uint8Array?o.px:new Uint8Array(o.px.buffer),o.w,o.h);Object.assign(t,o.p);t.repeat.fromArray(o.rp);t.offset.fromArray(o.of);if(o.kap){t.userData={ortak:1,kap:o.kap};KT.set(o.kap,t)}else bosDoku(t);t.needsUpdate=true;return t};
const malOku=(o,D)=>{const m=new T[o.tip]();Object.assign(m,o.p);for(const k in o.r)(m[k]||(m[k]=new T.Color())).fromArray(o.r[k]);for(const k in o.v)m[k].fromArray(o.v[k]);for(const k in o.d)m[k]=D[o.d[k]];return m};
let dene_bel;let IS=null,isNo=0,isGL=0;const ISTE=new Map(),BEK=new Map(),GELEN=new Map();
const isciVar=()=>!!IS;
function birak(){if(!IS)return;const w=IS;IS=null;isGL=0;try{w.terminate()}catch{}for(const b of BEK.values())b.no();BEK.clear();ISTE.clear();GELEN.clear()}
// w: is3d.js; gl: esya resimleri de orada cizilsin
export function isci(w,gl){w.onerror=w.onmessageerror=birak;w.onmessage=e=>{const q=e.data;if(q.hazir){IS=w;isGL=gl&&q.gl?1:0;return}const b=BEK.get(q.i);if(!b)return;BEK.delete(q.i);clearTimeout(b.z);q.y===undefined?b.no():b.ok(q.y)};w.postMessage({t:'basla',gl})}
const sor=o=>new Promise((ok,no)=>{const i=++isNo;BEK.set(i,{ok,no,z:0});BEK.get(i).z=setTimeout(function bak(son){/* arka plandan donen telefona bir sans daha */if(document.hidden||son!==1)return void(BEK.has(i)&&(BEK.get(i).z=setTimeout(bak,8e3,1)));birak()},15e3);IS.postMessage({...o,i})});
let isAc=0;const OLMAZ=new Set(); // iscinin yapamadigi burada yapilir
function iste(n,o){if(isAc>1)return;isAc++;ISTE.set(n,1);sor(o).then(p=>{isAc--;if(ODA.has(n)||n.startsWith('at')&&AHIR.has(n.slice(2)))ISTE.delete(n);else{ISTE.set(n,p);if(ISTE.size>9)for(const[k,v]of ISTE)if(v!==1){ISTE.delete(k);break}}},()=>{isAc--;ISTE.delete(n);if(IS)OLMAZ.add(n)})}
// gardirop: 1 bekleniyor, 0 burada yapilsin
function parcaIste(k,q,D){const n=k+q,p=GELEN.get(n);if(p){if(p!==1)GELEN.delete(n);return p==='yok'?0:p}GELEN.set(n,1);sor({t:'parca',k,D}).then(p=>{GELEN.set(n,p);if(GELEN.size>12)for(const[a,v]of GELEN)if(v!==1){GELEN.delete(a);break}},()=>{if(IS)GELEN.set(n,'yok')});return 1}
export const vitrinVar=()=>!!isGL;
// kasabadaki kisiler: butun resim iscide cizilir
export const resimIste=(k,D,p)=>sor({t:'resim',k,D,p});
export const isVar=()=>!!IS;
dene_bel=()=>{const say=(o,g=new Set)=>{let n=0;const y=v=>{if(!v||typeof v!=="object"||g.has(v))return;g.add(v);if(ArrayBuffer.isView(v)){if(!g.has(v.buffer)){g.add(v.buffer);n+=v.buffer.byteLength}return}for(const k in v)y(v[k])};y(o);return +(n/1e6).toFixed(1)};let geo=0,dok=0;for(const v of[...[...ODA.values()].map(v=>v.a),...AHIR.values()])for(const m of v.adam.children){if(!m.geometry)continue;for(const k in m.geometry.attributes)geo+=m.geometry.attributes[k].array?.byteLength||0;geo+=m.geometry.index?.array?.byteLength||0;const t=m.material.map;if(t?.image?.data)dok+=t.image.data.byteLength}return{iste:[ISTE.size,say([...ISTE.values()])],gelen:[GELEN.size,say([...GELEN.values()])],geo:geo/1e6,dok:dok/1e6}};
export const isDurum=()=>({var:!!IS,gl:isGL,bek:BEK.size,iste:[...ISTE.keys()]});
// iscinin kendi tarafi
let PA=null,paT=0;
export function isYap(o){
  if(o.t==='kisi'){const a=Adam({oyun:1});a.giydir(o.D);return a.paket()}
  if(o.t==='at'){const a=Adam({at:{c:o.c,...(ATLAR[o.c]||ATLAR['#7a4630'])}});while(!a.adim());return a.paket()}
  if(PA&&performance.now()-paT>3e4)PA=null;
  if(o.t==='parca'){paT=performance.now();PA||=Adam();return PA.parcaPaket(o.k,o.D)}
  if(o.t==='resim'){ISCOK.n=8;const r=resim(o.k,o.D,{...o.p,hep:1});if(!r)return null;const c=new OffscreenCanvas(r.w,r.h);c.getContext('2d').drawImage(r.c,0,r.sy,r.w,r.h,0,0,r.w,r.h);const P=c.transferToImageBitmap();return{P,tr:[P]}}
}

// ==== oyun sahneleri: eski resmin olculeriyle (birim = figur/10) dik izdusum; donus tuvali oyunun kendi tuvaline basilir
let oz=null,os,ok,OG,OD,kup=null,bozuk=0;const ODA=new Map(),ISCOK={n:11},Qt=()=>new T.Quaternion(),qA=Qt(),qB=Qt(),qC=Qt(),mA=new T.Matrix4(),mB=new T.Matrix4(),mC=new T.Matrix4(),vB=V(0,0,0),EU=new T.Euler();
const taban=(o,a,r)=>{const x=a.clone().normalize(),z=r.clone().addScaledVector(x,-r.dot(x)).normalize();return o.makeBasis(x,z.clone().cross(x),z)};
// bir kemigi baglandigi yonden (a0, r0) yeni yone (a, r) ceviren donus
const cevirQ=(a0,r0,a,r)=>qC.setFromRotationMatrix(taban(mA,a,r).multiply(taban(mB,a0,r0).transpose())).clone();
const yonB=(A,a,b)=>A.KEM[b].userData.w.clone().sub(A.KEM[a].userData.w);
const ZP=V(0,0,1),ZN=V(0,0,-1);
// iki kemikli uzuv: son hedefe degsin, dirsek ya da diz 'kut' yonune baksin; qs: ucun durusu. w: ne kadar
function uzan(A,L,hedef,kut,r0,qs,w=1){
  const {KEM,adam}=A,[u,o,s]=L.map(n=>KEM[n]);adam.updateMatrixWorld(true);const ters=mC.copy(adam.matrixWorld).invert(),P=new T.Matrix4().multiplyMatrices(ters,u.parent.matrixWorld),Qp=Qt(),S=V(0,0,0);P.decompose(vB,Qp,V(1,1,1));S.copy(u.position).applyMatrix4(P);
  const b1=yonB(A,L[0],L[1]),b2=yonB(A,L[1],L[2]),l1=b1.length(),l2=b2.length(),n=hedef.clone().sub(S),d=clamp(n.length(),Math.abs(l1-l2)+.03,l1+l2-.004);n.normalize();
  const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),p=kut.clone().addScaledVector(n,-kut.dot(n)).normalize(),du=n.clone().multiplyScalar(c*l1).addScaledVector(p,Math.sqrt(1-c*c)*l1),dl=n.clone().multiplyScalar(d).sub(du);
  const Q1=cevirQ(b1,r0,du,p),Q2=cevirQ(b2,r0,dl,p),y1=Qp.clone().invert().multiply(Q1),y2=Q1.clone().invert().multiply(Q2);
  if(w>=1){u.quaternion.copy(y1);o.quaternion.copy(y2)}else{u.quaternion.slerp(y1,w);o.quaternion.slerp(y2,w)}
  if(qs){const y3=Q2.clone().invert().multiply(qs);w>=1?s.quaternion.copy(y3):s.quaternion.slerp(y3,w)}
}
const PDUR=[[.18,.3,.22],[0,.1,.15]],PYUM=[[1.35,1.55,1],[.3,.6,.6]],PAC=[[-.08,.03,.02],[-.1,-.35,0]];
function elAc(A,s,m,[o,,kat=0]){const q=o<0?PYUM:PAC,t=Math.abs(clamp(o,-1,1)),k=PDUR[0].map((v,i)=>lerp(v,q[0][i],t)+[.4,.6,.4][i]*kat),b=PDUR[1].map((v,i)=>lerp(v,q[1][i],t));parmakKoy(A,s,m,k,b);if(o>0)for(let i=0;i<4;i++)A.KEM['p'+i+'a'+s].rotation.x=-(1.5-i)*.12*o}
function parmakKoy(A,s,m,k,bp,ind=k){for(let i=0;i<4;i++){const q=i?k:ind;A.KEM['p'+i+'a'+s].rotation.set(0,0,-m*q[0]);A.KEM['p'+i+'b'+s].rotation.set(0,0,-m*q[1]);A.KEM['p'+i+'c'+s].rotation.set(0,0,-m*q[2])}A.KEM['bpa'+s].rotation.set(bp[0],0,-m*bp[1]);A.KEM['bpb'+s].rotation.set(0,0,-m*bp[2]);A.KEM['bpc'+s].rotation.set(0,0,-m*bp[2])}
const SMd=new T.Matrix4().makeBasis(V(0,-1,0),V(0,0,1),V(-1,0,0)).setPosition(-1.42,3.86,.3),SMt=SMd.clone().invert(),BILEK=V(-1.62,4.58,.06).applyMatrix4(SMt);
const silahW=(x,y,z,egim=0,yana=0)=>new T.Matrix4().makeRotationFromEuler(EU.set(egim,yana,0,'YXZ')).multiply(mA.makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0))).setPosition(x,y,z);
const silahEl=W=>qC.setFromRotationMatrix(mA.multiplyMatrices(W,SMt)).clone();
const SOLEL=(x,y,z)=>new T.Matrix4().makeBasis(x,y,z); // baglanma eksenlerinin gidecegi yonler
const DIK=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,Math.PI/2,Math.PI/2,'YXZ'));

function dur(A,p){
  const {KEM,KL}=A,K=p.K,yan=p.yan,wp=p.wp===1,a=p.a||0,fl=p.flash||0,m2=(s)=>s==='L'?1:-1;
  for(const b of KL)if(b.name!=='silah'){b.rotation.set(0,0,0);b.scale.set(1,1,1)}
  for(const n of['kok','kalca','bas','sapka']){const b=KEM[n],q=b.userData.w,u=b.parent.isBone?b.parent.userData.w:V(0,0,0);b.position.set(q.x-u.x,q.y-u.y,q.z-u.z)}
  if(A.kadin)KEM.bas.scale.x=1/.92;const ucuk=!!K.sapka&&!p.sapkaKal;for(const q of A.ESKI.sac.L)q.visible=!ucuk||!A.ESKI.sactam.L.length;for(const q of A.ESKI.sactam.L)q.visible=ucuk;
  silahYerine(A);KEM.silah.visible=true;
  const br=p.breath||0;KEM.bel.scale.set(1+br*.35,1+br,1+br*.35);
  const kal=KEM.kalca,sirt=yan?-K.sk-.03*fl:0;kal.position.set(yan?0:K.kx/10,4.7+(K.ky-(yan?43.7:44))/10,yan?K.kx/10:0);
  KEM.bel.rotation.set(sirt,0,yan?0:K.sk+.03*fl);if(yan&&K.ky<30)kal.rotation.x=-K.sk*.75,KEM.bel.rotation.x=-K.sk*.25;
  KEM.bas.rotation.set(yan?-K.bs:(K.bd||0)*.11,yan?0:K.by||0,yan?0:K.bs);KEM.bas.position.y-=(K.bd||0)/14;
  // bacaklar
  for(const s of['R','L']){const m=m2(s),yakin=yan?(p.dir>0)===(s==='R'):s==='R',B=yakin?K.N:K.F,ay='ayak'+s;let h,q,kut;
    if(yan){h=V(m*(A.etek?.45:.57),.72+(B[1]-8)/10,B[0]/10-.02);q=qA.setFromEuler(EU.set(-B[2],m*.22,0,'YXZ')).clone();kut=V(m*.12,.02+Math.max(0,.6-K.ky/40),1)}
    else{let[zx,zy,ax,ay_,ro,go]=B;if(A.etek&&go>.9&&!K.dus){zy=27+(zy-27)*.5;ay_=9+(ay_-9)*.45}const X=m*(.57+(-ax-6.8)/10),Y=.72+(ay_-9)/10-(1-go)*.12,hx=m*.55+K.kx/10,hy=kal.position.y-.1,kx=m*(.56+(-zx-6.2)/10),ky=2.65+(zy-27)/10,zd=Math.sqrt(Math.max(0,3.8-(hx-kx)**2-(hy-ky)**2)),za=zd-Math.sqrt(Math.max(0,3.73-(kx-X)**2-(ky-Y)**2)),kld=clamp((9-ay_)/-9,0,1);
      h=V(X,Y,lerp(za,Math.max(-.6,Math.min(za,.35)),go*.9)-.03);q=qA.setFromEuler(EU.set((1-go)*1.75+kld*.35,m*.72*go,ro*-m*(m>0?1:1),'YXZ')).clone();kut=V(m*.22,.05,1)}
    uzan(A,['bacak'+s,'diz'+s,ay],h,kut,ZP,q)}
  // kollar
  const nisan=ease(.04,.6,a),two=wp&&(yan?a>.4||p.run:nisan>.02)&&!K.dus;
  for(const s of['R','L']){const m=m2(s),sag=s==='R';let k=yan?((p.dir>0)===sag?K.kn:K.kf):sag?K.kn:K.kf;const o=KEM['omuz'+s],d=KEM['dirsek'+s],b=KEM['bilek'+s];
    if(yan){o.rotation.set(-k[0],0,m*-.03);d.rotation.set(-k[1]-.04,0,0);b.rotation.set(0,sag?.5:-.25,0)}
    else{if(sag&&wp&&!K.dus)k=[0,0,1,1];const u0=yonB(A,'omuz'+s,'dirsek'+s),f0=yonB(A,'dirsek'+s,'bilek'+s),ac=(v,an,l,on)=>{const e=v.clone().normalize(),x=e.x*Math.cos(m*an)-e.y*Math.sin(m*an),y=e.x*Math.sin(m*an)+e.y*Math.cos(m*an);l=Math.min(1,l);return V(x*l,y*l,Math.sqrt(1-l*l)+on)};
      const du=ac(u0,k[0],k[2],.09),df=ac(f0,k[0]+k[1],k[3],.2),q1=cevirQ(u0,ZN,du,ZN),q2=cevirQ(f0,ZN,df,ZN);o.quaternion.copy(q1);d.quaternion.copy(q1.invert().multiply(q2));
      const av=(sag?K.en:K.el)?.[1]||0;b.rotation.set(0,sag?.8*(K.dus&&K.t>1.14?0:1)*(1-Math.min(1,Math.abs(k[0]))):lerp(-.35,1.45,av),sag?-.05:0)}
    const E=sag?K.en:K.el;if(sag&&!wp&&!(K.dus&&K.t>1.14))parmakKoy(A,'R',-1,[.95,1.25,.75],[.15,.55,.5],[.45,1.05,.5]);else elAc(A,s,m,p.el&&!sag&&!E?.some(v=>v)?p.el:E||[0,0,0])}
  // silah
  let W=null;const geri2=2.2*fl/10;
  if(!wp){
    if(nisan>0&&!K.dus){
      if(yan){const oy=7.2+(K.ky-43.7)/10+.1*fl*2,q=silahEl(silahW(0,0,0,-.1*fl));uzan(A,['omuzR','dirsekR','bilekR'],V(-1.12,oy,K.kx/10+Math.sin(-K.sk)*2.4+2.55),V(-.4,-1,0),ZN,q,nisan)}
      else{W=silahW(-.8,6.35+geri2,1.35,-.12*fl);uzan(A,['omuzR','dirsekR','bilekR'],BILEK.clone().applyMatrix4(W),V(-.75,-1,-.1),ZN,silahEl(W),nisan);const bu=1+.22*nisan;KEM.bilekR.scale.set(bu,bu,bu)}}
    else if(K.dus&&K.t>1.14&&!yan){const q=clamp((K.t-1.14)/.55,0,1),e=1-(1-q)**2;W=new T.Matrix4().makeRotationFromEuler(EU.set(.55*e,0,-.1-2.2*(1-e)*q,'XYZ')).setPosition(-7-5.2*e,.62,.7)}
    else if(K.dus&&yan&&K.t>.8){const q=clamp((K.t-.8)/.5,0,1),e=1-(1-q)**2;W=new T.Matrix4().makeRotationFromEuler(EU.set(0,-Math.PI/2,2.4*(1-e),'YXZ')).setPosition(-1.4,.5+1.6*(1-q)*q+(1-q)*1.2,-2.6-1.8*e)}
    if(K.dus&&W){silahKoy(A,W)}
  }else if(!K.dus){
    if(yan){const eA=ease(0,1,a),w=V(-.75,5.3+2.0*eA+(K.ky-43.7)/10,1.0+.75*eA+K.kx/10);W=silahW(0,0,0,-(1-eA)*.95-.06*fl);const bq=BILEK.clone().applyMatrix4(W);W.setPosition(w.clone().sub(bq));uzan(A,['omuzR','dirsekR','bilekR'],w,V(-.8,-1,-.3),ZN,silahEl(W));parmakKoy(A,'R',-1,[.95,1.25,.75],[.15,.55,.5],[.45,1.05,.5])}
    else{const R=yerTufek(-1.72+K.kx/20,4.3,.86,(K.w||0)*.35*.6),H=silahW(-.75,6.55+geri2,.95,-.05*fl),p1=V(0,0,0),q1=Qt(),p2=V(0,0,0),q2=Qt(),s1=V(1,1,1);R.decompose(p1,q1,s1);H.decompose(p2,q2,s1);W=new T.Matrix4().compose(p1.lerp(p2,nisan),q1.slerp(q2,nisan),V(1,1,1));
      const tut0=V(-1.72+K.kx/20,4.62,.62),bi=BILEK.clone().applyMatrix4(W),el=nisan>0?tut0.lerp(bi,ease(.2,.9,nisan)):tut0,qd=qB.setFromRotationMatrix(SOLEL(V(0,0,1),V(-.55,-.0,-.83).normalize().negate(),V(0,1,0))).clone(),qt=silahEl(W).slerp(qA.setFromEuler(EU.set(-1.45,-.5,0,'YXZ')),1-ease(.2,.9,nisan));
      uzan(A,['omuzR','dirsekR','bilekR'],nisan>0?el:tut0.add(V(-.02,-.02,-.3)),V(-.8,-.6,-.6),ZN,qt);parmakKoy(A,'R',-1,[1.0,1.3,.8],[.3,.6,.5])}
    if(two){const g=V(1.45,.0,0).applyMatrix4(W),x=V(1,0,0).transformDirection(W),y=V(0,1,0).transformDirection(W),yn=x.clone().cross(y).multiplyScalar(-1),q=qB.setFromRotationMatrix(SOLEL(y.clone().negate(),yn.clone(),y.clone().negate().cross(yn))).clone(),wr=g.clone().addScaledVector(yn,.52).addScaledVector(y,-.34);uzan(A,['omuzL','dirsekL','bilekL'],wr,V(.6,-1,-.2),ZN,q,yan?1:nisan);parmakKoy(A,'L',1,[.75,1.0,.6],[-.2,.1,.2])}
    A.adam.updateMatrixWorld(true);silahKoyS(A,W);
  }else{const q=clamp(K.t/.62,0,1);W=yan?mA.makeRotationX(-1.52*q*q).clone().multiply(DIK).clone():new T.Matrix4().makeRotationZ(-(1.52+YATIK)*q*q).multiply(YANQ);if(yan)W.setPosition(-1.7,2.2*Math.cos(1.52*q*q)+.15,.5-2.2*Math.sin(1.52*q*q));else W.setPosition(-1.5+2.2*Math.sin(1.5*q*q),2.2*Math.cos(1.5*q*q)+.15,-.75)}
  if(K.tabut)tabutDur(A,wp);
  // butun govde devrilir
  if(!yan&&K.yat){const c=Math.cos(K.yat),n=Math.sin(K.yat),x=K.px/10;KEM.kok.rotation.z=K.yat;KEM.kok.position.set(x-x*c,-x*n+.32*n,0)}
  A.adam.updateMatrixWorld(true);if(K.dus&&W)silahKoyS(A,W);
  if(K.sapka&&!p.sapkaKal){const[x,y,r]=K.sapka,b=KEM.sapka;mA.makeTranslation(yan?0:x/10,y/10,yan?x/10:0).multiply(yan?mB.makeRotationX(-r):mB.makeRotationZ(r)).multiply(mC.makeTranslation(0,-.4,0));mB.copy(A.adam.matrixWorld).multiply(mA);mC.copy(b.parent.matrixWorld).invert().multiply(mB).decompose(b.position,b.quaternion,b.scale)}
  if(yan&&!wp)KEM.silah.scale.multiplyScalar(.86);
  goz(A,(p.lid||0)>.5||!!(K.dus&&K.t>1.35));for(const g of A.agiz)g.visible=!yan&&(K.ag||0)>.5;A.adam.updateMatrixWorld(true);
}
// ---- karsilasma ekrani (tabutcu dukkani): sirtustu, kollari gogsunde. Altipatlar gogse yatik, sol el kemerde; cifte iki elle capraz tutulur
function tabutDur(A,wp){
  const el=(s,h,kut,q)=>uzan(A,['omuz'+s,'dirsek'+s,'bilek'+s],h,kut,ZN,q);
  if(!wp){const W=silahW(-.35,5.95,1.5,-.92,1.5);el('R',BILEK.clone().applyMatrix4(W),V(-.9,-1,.1),silahEl(W));A.KEM.bilekR.scale.set(1.16,1.16,1.16);parmakKoy(A,'R',-1,[.95,1.25,.75],[.15,.55,.5],[.45,1.05,.5]);
    el('L',V(1.05,5,1.2),V(.9,-.3,-.5),Qt().setFromEuler(new T.Euler(-.35,-.95,-.45,'YXZ')));parmakKoy(A,'L',1,[.75,.9,.5],[.1,.4,.4]);return}
  const W=silahW(-1.02,4.72,1.28,-1.02,1.42);el('R',BILEK.clone().applyMatrix4(W),V(-.9,-.8,-.2),silahEl(W));parmakKoy(A,'R',-1,[1,1.3,.8],[.3,.6,.5]);
  const g=V(1.45,0,0).applyMatrix4(W),x=V(1,0,0).transformDirection(W),y=V(0,1,0).transformDirection(W),yn=x.clone().cross(y).multiplyScalar(-1),q=Qt().setFromRotationMatrix(SOLEL(y.clone().negate(),yn.clone(),y.clone().negate().cross(yn)));
  el('L',g.addScaledVector(yn,.52).addScaledVector(y,-.34),V(.9,-1,-.1),q);parmakKoy(A,'L',1,[.75,1,.6],[-.2,.1,.2]);A.adam.updateMatrixWorld(true);silahKoyS(A,W)
}
// dukkanin isigi: tepede fener (p.los: hangi yaninda), asagida mumlar, sag ustten ay. Kenar cizgisi yok, golge basamaksiz: resim sahneyle ayni kumastan olsun. Cizim bitince her sey eski haline doner
const YUK=V(0,1,0),LOSR=Uint8Array.from({length:64},(_,i)=>{const n=i/63*2-1;return 255*Math.pow(clamp((n+.28)/1.28,0,1),1.15)});
function losAc(y,az){
  const H=os.children.find(o=>o.isHemisphereLight),c=OG.shadow.camera,B=basamak.image.data,b0=B.slice(),e=[OG,OD].map(l=>[l.color.clone(),l.intensity]),h=[H.color.clone(),H.groundColor.clone(),H.intensity],kv=KENAR.visible;
  B.set(LOSR);basamak.needsUpdate=true;KENAR.visible=false;
  OG.color.set('#ffc48c');OG.intensity=3.6;OG.position.set(y*5.5,15,12).applyAxisAngle(YUK,az);OG.target.position.set(0,6,0);
  OD.color.set('#86a8ff');OD.intensity=2.2;OD.position.set(-11*y,10,7).applyAxisAngle(YUK,az);
  H.color.set('#8288b0');H.groundColor.set('#c8743a');H.intensity=1.2;
  Object.assign(c,{left:-4.6,right:4.6,top:6.4,bottom:-6.4});c.updateProjectionMatrix();
  return()=>{B.set(b0);basamak.needsUpdate=true;KENAR.visible=kv;[OG,OD].forEach((l,i)=>{l.color.copy(e[i][0]);l.intensity=e[i][1]});H.color.copy(h[0]);H.groundColor.copy(h[1]);H.intensity=h[2];Object.assign(c,{left:-7,right:7,top:7,bottom:-7});c.updateProjectionMatrix()};
}
const silahKoyS=(A,W)=>{A.SM=SMd;silahKoy(A,W);A.adam.updateMatrixWorld(true)};
// telefon arka planda ekran kartini geri alabilir: cizici ve modeller yeniden kurulur. Ust uste cok olursa birakilir
// ortak baglam: oyunun ana tuvali ekran kartindaysa kisiler ayni baglamda dokuya cizilir, hicbir kopya islemciden gecmez
// Cok ornekli tampon buyuk yer tutar (pikseli 32 bayt): hepsinin tek bir ortak tezgahi var (MS), biten resim kisinin kendi sade dokusuna (HED, pikseli 4 bayt) indirilir
let ORT=null;const HED=[],MS=[];let MRT=null;export function ortak(G){if(oz)return;ORT=G;const c=G.canvas;c.addEventListener('webglcontextrestored',()=>{for(const e of HED)if(e.t)e.t.ol=1;HED.length=MS.length=0;G.sifirla();bozuk=bozuk===2?2:0})}
dene.havuz=()=>({doku:HED.map(e=>[e.TW,e.TH]),tezgah:MS.map(e=>[e.W,e.H])});
export const ortakMi=()=>!!ORT;
const yu_=(v,a)=>Math.ceil(v/a)*a,MSB=1.9e6;
function tezgah(w,h){const gl=ORT.gl,n=ORT.no,W=yu_(w,128),H=yu_(h,128),at=i=>{const e=MS[i];gl.deleteFramebuffer(e.f);gl.deleteRenderbuffer(e.c);gl.deleteRenderbuffer(e.d);MS.splice(i,1)};
  for(let i=MS.length;i--;)if(MS[i].k<n-600)at(i);
  const uy=MS.filter(e=>e.W>=w&&e.H>=h).sort((a,b)=>a.W*a.H-b.W*b.H)[0],top=MS.reduce((a,e)=>a+e.W*e.H,0);
  if(uy&&(uy.W*uy.H<=W*H*1.8||top+W*H>MSB)){uy.k=n;return uy}
  let TW=W,TH=H;while(MS.length&&MS.reduce((a,e)=>a+e.W*e.H,0)+TW*TH>MSB){let i=0;MS.forEach((e,j)=>{if(e.k<MS[i].k)i=j});TW=Math.max(TW,MS[i].W);TH=Math.max(TH,MS[i].H);at(i)} // yerine gectiginin de boyunu alir: iki buyuk resim birbirini kovalamaz
  const e={W:TW,H:TH,k:n,f:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,e.f);
  for(const[b,t,a]of[[e.c,gl.RGBA8,gl.COLOR_ATTACHMENT0],[e.d,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,t,TW,TH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,b)}
  MS.push(e);return e}
function hedef(w,h){const gl=ORT.gl,n=ORT.no,bos=e=>e.t.tut?e.t.k<n-90:e.t.k<n,TW=yu_(w+3,128),TH=yu_(h+3,128);let r=null;
  for(const e of HED)if(e.TW>=w+3&&e.TH>=h+3&&e.TW*e.TH<=TW*TH*1.6&&bos(e)&&(!r||e.TW*e.TH<r.TW*r.TH))r=e;
  if(!r){let say=0;for(let i=HED.length;i--;){const e=HED[i];if(!bos(e))continue;if(e.t.k<n-(e.t.tut?240:40)||(say+=e.TW*e.TH)>3e6){e.t.ol=1;gl.deleteFramebuffer(e.f);gl.deleteTexture(e.d);HED.splice(i,1)}}
    const d=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,d);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,TW,TH);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,d,0);r={d,f,TW,TH,t:null};HED.push(r)}
  if(r.t)r.t.ol=1;const d=r.d;return r.t={f:r.f,TW:r.TW,TH:r.TH,width:w,height:h,k:n,tut:0,ol:0,doku3:()=>d}}
const mrt=(m,w,h)=>{if(!MRT){MRT=new T.WebGLRenderTarget(4,4,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false,colorSpace:T.SRGBColorSpace});MRT.texture.internalFormat='RGBA8';MRT.isXRRenderTarget=true;MRT.scissorTest=true}oz.setRenderTargetFramebuffer(MRT,m.f);MRT.viewport.set(0,0,w,h);MRT.scissor.set(0,0,w,h);return MRT};
// w x h piksel cizer; sonuc: ya kendi tuvali (sy: alttan) ya da ortak baglamda bir doku
function cizdir(kam,w,h){if(!ORT){oz.setViewport(0,0,w,h);oz.setScissor(0,0,w+3,h+3);oz.render(os,kam);return{c:oz.domElement,sy:oz.domElement.height-h,w,h}}
  const gl=ORT.gl;ORT.ver();const t=hedef(w,h),X=Math.min(w+3,t.TW),Y=Math.min(h+3,t.TH),m=tezgah(X,Y);oz.resetState();oz.setClearColor(0,0);const rt=mrt(m,X,Y);rt.viewport.set(0,0,w,h);oz.setRenderTarget(rt);oz.render(os,kam);
  gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,m.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,t.f);gl.blitFramebuffer(0,0,X,Y,0,0,X,Y,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);oz.resetState();oz.setRenderTarget(null);return{c:t,sy:0,w,h}}
// dokudan duz tuvale: yalniz sayfalardaki tek resimler icin
export function oku(r,cv){const{w,h}=r,b=new Uint8Array(w*h*4),c=cv||document.createElement('canvas');const gl=ORT.gl;ORT.ver();oz.resetState();gl.bindFramebuffer(gl.FRAMEBUFFER,r.c.f);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);oz.resetState();c.width=w;c.height=h;const q=c.getContext('2d'),I=q.createImageData(w,h),d=I.data;for(let y=0;y<h;y++){let i=(h-1-y)*w*4,j=y*w*4;for(let x=0;x<w;x++,i+=4,j+=4){const a=b[i+3];if(!a)continue;const k=a===255?1:255/a;d[j]=b[i]*k;d[j+1]=b[i+1]*k;d[j+2]=b[i+2]*k;d[j+3]=a}}q.putImageData(I,0,0);return c}
const cizici=()=>{if(ORT){const c=ORT.canvas;ORT.ver();const oz=new T.WebGLRenderer({canvas:c,context:ORT.gl,alpha:true,antialias:true,powerPreference:'high-performance'});oz.setClearColor(0,0);oz.debug.checkShaderErrors=false;oz.shadowMap.enabled=true;oz.shadowMap.type=T.PCFShadowMap;c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(benim(oz))yeniden()});return oz}
  const oz=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});oz.setClearColor(0,0);oz.debug.checkShaderErrors=false;oz.shadowMap.enabled=true;oz.shadowMap.type=T.PCFShadowMap;oz.setPixelRatio(1);oz.setSize(256,256,false);oz.setScissorTest(true);oz.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(benim(oz))yeniden()});return oz};
const benim=c=>c===oz;
let kayip=0,kayT=0;
function yeniden(){const n=performance.now();if(n-kayT>6e4)kayip=0;kayT=n;if(!ORT)oz=null;if(++kayip>6){bozuk=2;return}bozuk=1;for(const v of ODA.values())v.a.adam.removeFromParent();ODA.clear();for(const v of AHIR.values())v.adam.removeFromParent();AHIR.clear();/* aglarin verisi yuklenince birakilmisti: yeniden kurulurlar */if(!ORT)setTimeout(()=>{if(bozuk===1)bozuk=0},250)}
export const bitti=()=>bozuk===2;
function kurO(){
  if(os){oz=cizici();return}
  oz=cizici();
  os=new T.Scene();ok=new T.OrthographicCamera(-1,1,1,-1,1,80);[OG,OD]=isiklar(os);OG.castShadow=true;OG.shadow.mapSize.set(768,768);Object.assign(OG.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:4,far:40});OG.shadow.camera.updateProjectionMatrix();OG.shadow.bias=-.002;OG.shadow.normalBias=.04;
  kup=new T.Group();const kh=new T.MeshToonMaterial({color:'#c98a2e'}),kc=new T.MeshToonMaterial({color:'#2b1420',side:T.BackSide}),kk=new T.MeshToonMaterial({color:'#fff6e6'}),ek=(g,m,f)=>{const q=new T.Mesh(g,m);f?.(q);kup.add(q)};
  for(const[m,e]of[[kh,0],[kc,.025]]){ek(new T.CylinderGeometry(.34+e,.31+e,.9+e*2,24),m,q=>q.position.y=.45);ek(new T.TorusGeometry(.24,.06+e,8,18),m,q=>{q.position.set(.42,.45,0);q.scale.y=1.15})}
  for(let i=0;i<7;i++)ek(new T.SphereGeometry(.17,10,8),kk,q=>{const a=i/6*6.283;q.position.set(i<6?Math.cos(a)*.2:0,i<6?.92:1.0,i<6?Math.sin(a)*.2:0)});os.add(kup);
}
const BEYAZ=new T.MeshBasicMaterial({color:'#fff0d8'});
// hazir degilse her cagrida bir parca kurar; hepsi bitince true
export function hazirla(k,D,hep){
  if(bozuk||!AR)return false;let e=ODA.get(k);
  if(!e&&!hep&&IS&&!OLMAZ.has(k)){const q=ISTE.get(k);if(!q){iste(k,{t:'kisi',D});return false}if(q===1)return false}
  if(!e){while(ODA.size>=ISCOK.n+TUT.size){let en=null;for(const[q,v]of ODA)if(!TUT.has(q)&&(!en||v.t<en[1].t))en=[q,v];if(!en)break;if(performance.now()-en[1].t<1500){if(!hep)return false;if(ODA.size<18)break}en[1].a.adam.removeFromParent();en[1].a.yok?.();ODA.delete(en[0])}e={a:Adam({oyun:1}),ok:0,t:0};ODA.set(k,e)}
  e.t=performance.now();if(e.ok)return true;if(e.kur&&!hep)return false;if(e.kur){e.ok=1;return true}
  {const p=ISTE.get(k);if(p&&p!==1&&!e.bas){ISTE.delete(k);e.a.giyPaket(p,D);e.kur=1}}
  e.bas=1;while(!e.kur){if(e.a.giydir(D,true))e.kur=1;if(!hep)break}if(!e.kur)return false;if(hep){e.ok=1;return true}
  derle(e.a.adam).then(()=>{e.ok=1});return false;
}
// ekran karti programlari oyun beklemeden, arka planda hazirlanir; ilk cizim takilmaz
let sira=Promise.resolve();
function derle(o){return sira=sira.then(async()=>{try{if(bozuk||![...ODA.values()].some(v=>v.a.adam===o)&&![...AHIR.values()].some(v=>v.adam===o))return;if(!oz)kurO();if(!oz.compileAsync)return;os.add(o);for(const g of[true,false]){OG.castShadow=g;if(ORT){ORT.ver();oz.resetState();{const m=tezgah(8,8);oz.resetState();oz.setRenderTarget(mrt(m,8,8))}}const s=oz.compileAsync(o,ok,os);if(ORT)oz.setRenderTarget(null);await Promise.race([s,new Promise(r=>setTimeout(r,3000))])}
  if(o.parent===os&&!bozuk){for(const v of ODA.values())v.a.adam.visible=v.a.adam===o;for(const v of AHIR.values())v.adam.visible=v.adam===o;OG.castShadow=true;cizdir(ok,8,8)}}catch{}})}
// tuval en son lazim olan kadar buyuk: buyuk kalirsa her kopya pahaliya gelir
let tx=2,ty=2,tT=0;
// sahne baslamadan yer acilir: tuval animasyonun ortasinda buyumez
export function tuvalHazir(w,h){if(ORT||bozuk||!AR)return;if(!oz)kurO();const n=performance.now();if(!tT||n-tT>0)tT=n;tx=Math.max(tx,w);ty=Math.max(ty,h);tuvalBoy(w,h)}
function tuvalBoy(w,h){if(ORT)return;const c=oz.domElement,n=performance.now(),yuv=v=>Math.ceil(v/128)*128;tx=Math.max(tx,w);ty=Math.max(ty,h);let W=c.width,H=c.height;if(n-tT>4000){if(tT&&yuv(tx)*yuv(ty)<W*H*.6){W=yuv(tx);H=yuv(ty)}tT=n;tx=w;ty=h}W=Math.max(W,yuv(w));H=Math.max(H,yuv(h));if(W!==c.width||H!==c.height){dene.boylar?.push([n|0,w,h,W,H]);oz.setSize(W,H,false)}}
const olc_=(o,a,b)=>Math.min(o*[1,1,1,.8][Math.min(kad,3)],1400/Math.max(a,b));
let kad=0;export const hafif=n=>{kad=n};
export const hazirmi=k=>!!ODA.get(k)?.ok;
// birazdan binecek olanlar bellekten atilmaz ve bir kez kucucuk cizilir: ekran karti hepsini onceden tanir, ilk karede takilma olmaz
dene.oda=()=>ODA;dene.isBitir=birak;dene.bel=dene_bel;let TUT=new Set();export const beklet=L=>{TUT=new Set(L)};export function bosalt(ms){const n=performance.now();for(const[k,e]of[...ODA])if(e.ok&&!TUT.has(k)&&n-e.t>ms){e.a.adam.removeFromParent();e.a.yok?.();ODA.delete(k);return}}
export const sicak=k=>{const e=ODA.get(k);return !!e?.ok&&!!e.isi};
export function isit(k,p){const e=ODA.get(k);if(!e?.ok||bozuk)return;e.t=performance.now();e.isi=1;cekO(e.a,p)}
export const atSicak=c=>!!AHIR.get(c)?.isi;
export function isitAt(c){const A=AHIR.get(c);if(!A||bozuk)return;if(!oz)kurO();A.isi=1;if(A.adam.parent!==os)os.add(A.adam);for(const v of ODA.values())v.a.adam.visible=false;for(const v of AHIR.values())v.adam.visible=v===A;kup.visible=false;OG.castShadow=false;os.overrideMaterial=null;cizdir(ok,16,16);A.adam.visible=false}
// p: K durus, yan, dir, geri, a silah kalkisi, flash, wp, breath, lid, el, px bir birimin pikseli, kutu [x0,y0,x1,y1] birim
export function resim(k,D,p){
  if(!hazirla(k,D,p.hep))return null;if(!oz)kurO();if(bozuk)return null;return cekO(ODA.get(k).a,p);
}
function cekO(A,p){
  const [x0,y0,x1,y1]=p.kutu,s=olc_(p.px,x1-x0,y1-y0),w=Math.max(2,Math.ceil((x1-x0)*s)),h=Math.max(2,Math.ceil((y1-y0)*s));
  const c=oz.domElement;tuvalBoy(w,h);for(const v of AHIR.values())v.adam.visible=false;
  if(A.adam.parent!==os)os.add(A.adam);for(const v of ODA.values())v.a.adam.visible=v.a===A;dur(A,p);
  kup.visible=p.K.kadeh>.3;if(kup.visible){const q=V(1.5,4.1,.12).sub(A.KEM.bilekL.userData.w).applyMatrix4(A.KEM.bilekL.matrixWorld);kup.position.copy(q).add(V(-.05,-.35,.1));kup.rotation.set(0,0,Math.max(0,p.K.kadeh-1)*1.1)}
  const az=p.don||(p.geri?Math.PI:p.yan?-(p.dir||1)*Math.PI/2:0),cx=Math.sin(az),cz_=Math.cos(az);ok.left=x0/10;ok.right=x1/10;ok.top=y1/10-6;ok.bottom=y0/10-6;ok.updateProjectionMatrix();ok.position.set(cx*30,6,cz_*30);ok.up.set(0,1,0);ok.lookAt(0,6,0);
  OG.position.set(Math.sin(az-.75)*15,15.5,Math.cos(az-.75)*15);OG.target.position.set(p.K.dus?-cz_*2:0,5,0);OD.position.set(cx*20,8,cz_*20);OG.castShadow=kad<3&&!!p.golge;
  if(p.gozsuz)for(const q of[...A.goz,...A.kapak,...A.agiz])q.visible=false;os.overrideMaterial=p.beyaz?BEYAZ:null;const los=p.los?losAc(p.los,az):0;let son;try{son=cizdir(ok,w,h)}finally{if(los)los()}
  const nokta=v=>{v.project(ok);return[x0+(v.x+1)/2*(x1-x0),y0+(v.y+1)/2*(y1-y0)]};
  return{...son,namlu:nokta(A.namlu.clone().applyMatrix4(mA.copy(A.KEM.silah.matrixWorld).multiply(mB.makeTranslation(1.42,-3.86,-.3)).multiply(SMd))),puro:A.puro?nokta(A.puro.clone().sub(A.KEM.bas.userData.w).applyMatrix4(A.KEM.bas.matrixWorld)):null};
}
Object.assign(dene,{odalar:()=>ODA,oz:()=>oz});
dene.olc=(k,K)=>{const A=ODA.get(k).a;let t=performance.now();for(let i=0;i<50;i++)dur(A,{K,yan:0,a:.5});const d=(performance.now()-t)/50;return{dur:+d.toFixed(2),...oz.info.render,...oz.info.memory,prog:oz.info.programs.length}};
dene.bilgi=()=>({...oz.info.render,...oz.info.memory});

// ==== at sahnesi: oyunun kendi gozunden, gercek perspektif. Oyun dunyasi z'de aynalidir: (x,y,z) -> (x,y,-z)
const ATLAR={'#7a4630':{yele:'#2a1719',karaBacak:1,yildiz:1,ortu:['#a3302a','#ffc65c','#2f6f78'],rulo:'#6d7a52'},'#8a8090':{yele:'#4a4350',benek:1,pembe:0,ortu:['#27538c','#f0dcb4','#c23a34'],rulo:'#a5643a'},'#5b3324':{yele:'#1d1013',yildiz:0,corap:.36,akit:1,ortu:['#3f6b4a','#f0dcb4','#d88a32'],rulo:'#8c3b2a'},'#a8703c':{yele:'#e6c58a',akit:1,pembe:1,corap:.4,ortu:['#5b3a6e','#ffc65c','#d8573f'],rulo:'#54708c'},
  '#33262e':{yele:'#17101a',yildiz:1,ortu:['#c8902f','#f6e3c0','#7a2024'],rulo:'#6d7a52'},'#d9c2a0':{yele:'#f0e2c8',pembe:1,yildiz:0,ortu:['#27538c','#ffc65c','#c23a34'],rulo:'#a5643a'}};
const AHIR=new Map(),atK=new T.Matrix4(),PK=new T.Camera(),BY=new Map();
// her cagrida bir parca kurar; bitince true
export function atHazir(c,hep){let a=AHIR.get(c),pk=0;if(!a){if(IS){const n='at'+c;pk=ISTE.get(n);if(!hep&&!OLMAZ.has(n)){if(!pk){iste(n,{t:'at',c});return false}if(pk===1)return false}if(pk)ISTE.delete(n);if(pk===1)pk=0}a=Adam({at:{c,...(ATLAR[c]||ATLAR['#7a4630'])}});AHIR.set(c,a);if(pk)a.giyPaket(pk)}if(a.ok)return true;if(a.kur){if(hep)a.ok=1;return !!a.ok}do{if(a.adim())a.kur=1}while(hep&&!a.kur);if(a.kur){if(hep)a.ok=1;else derle(a.adam).then(()=>{a.ok=1})}return !!a.ok}
export const atVar=c=>!!AHIR.get(c)?.ok;
// bacak eklemleri (x,y,z): on = omuz-diz-topuk-toynak, arka = kalca-diz-incik eklemi-topuk-toynak
const AT_EK={on:[[.13,1.12,.5],[.145,.64,.504],[.147,.18,.496],[.147,.085,.53]],ar:[[.12,1.2,-.6],[.15,.94,-.47],[.142,.61,-.735],[.142,.2,-.718],[.142,.09,-.68]]};
// Dortnalda bir tur ADIM_M metre yol alir: basan ayak yerde kaymaz (2*uz/d = ADIM_M, on ve arka ayri).
// ---- yuruyus. Bir tur (0..1): her ayak once yere basar ve geriye kayar, sonra kalkip one uzanir
const BSM={ // u: basis anlari, d: yerde kalma payi
  dort:{RL:0,RR:.11,FL:.38,FR:.51,d:.186,do:.15},tiris:{RL:0,FR:.02,RR:.5,FL:.52,d:.4}};
// [havadaki an, one-arkaya (0 arka uc, 1 on uc), yukseklik, toynagin donusu, incigin acisi (arka)]
const HAV={on:[[0,0,0,.35],[.12,-.09,.16,1.0],[.34,.24,.5,1.75],[.56,.7,.52,1.3],[.76,1.06,.3,.35],[.9,1.1,.1,-.12],[1,1,0,0]],
  ar:[[0,0,0,.5,-.8],[.13,-.07,.17,1.15,-1.2],[.36,.26,.4,1.35,-1.38],[.6,.74,.38,.75,-.75],[.8,1.05,.2,.1,.05],[.92,1.07,.07,-.1,.42],[1,1,0,0,.5]]};
const havada=(L,t,j)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)],h=c[0]-b[0],x=(t-b[0])/h,m0=i?(c[j]-a[j])/(c[0]-a[0])*h:c[j]-b[j],m1=i<L.length-2?(d[j]-b[j])/(d[0]-b[0])*h:c[j]-b[j];return b[j]*(1+2*x)*(1-x)**2+m0*x*(1-x)**2+c[j]*x*x*(3-2*x)+m1*x*x*(x-1)};
const atA=(b,a)=>Math.atan2(b[1]-a[1],a[0]-b[0]),atU=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]); // [y,z]; aci: asagidan one
const ATU={};for(const k in AT_EK){const P=AT_EK[k].map(q=>[q[1],q[2]]);ATU[k]={P,U:P.slice(1).map((q,i)=>atU(P[i],q)),A:P.slice(1).map((q,i)=>atA(q,P[i]))}}
// ph: adim, sakin: yerinde durur
function atDur(A,ph,bob,sakin,el,guc=1){
  const {KEM}=A,ek=(ad,x,y=0,z=0)=>KEM[ad].rotation.set(x,y,z),W=n=>KEM[n].userData.w,TP=6.28318,u=((ph/TP)%1+1)%1,dal=(m,n=1)=>Math.cos(TP*(n*u-m)),tr=guc<.7,G_=tr?BSM.tiris:BSM.dort;
  // govde: arka ayaklar basarken on kalkar, on ayaklar basarken one yatar; belden toplanip acilir
  const gp=sakin?0:tr?.012*dal(.1,2):-.085*dal(.17),by=sakin?0:tr?.028*dal(.95,2)-.02:.05*dal(.9)-.035,sa=sakin?0:tr?.02*dal(.2,2):-.03-.15*dal(.96),bz=0;
  KEM.govde.position.y=(1.2+by)*MT;ek('govde',gp,0,sakin||tr?0:.018*dal(.3));ek('sagri',sa);
  if(sakin){const y=Math.sin(ph*.31),s=y>.6?(y-.6)*1.6:0;ek('boyun1',-.03+s*.5);ek('boyun2',-.02+s*.25);ek('bas',.12+.02*Math.sin(ph*.4)-s*.2,.06*Math.sin(ph*.23));ek('yele',.3)}
  else if(tr){ek('boyun1',.05-.03*dal(.3,2));ek('boyun2',-.02);ek('bas',.06+.04*dal(.45,2));ek('yele',-.05+.08*dal(.2,2),0,.05*dal(.4))}
  else{ek('boyun1',.24-.10*dal(.12));ek('boyun2',.02-.07*dal(.16));ek('bas',-.22+.1*dal(.2));ek('yele',-.16+.13*dal(.7),0,.07*dal(.45))}
  for(const s of['R','L'])ek('kulak'+s,sakin?0:tr?-.1:-.5,0,sakin?.1*Math.sin(ph*.7+(s==='R'?0:2)):0);
  // y,z duzleminde: x donusu
  const don=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)],g0=[1.2+by,bz],g1=don([1.3-1.2,-.3],gp),sp=[g0[0]+g1[0],g0[1]+g1[1]];
  for(const s of['R','L'])for(const a of['on','ar']){const h=a==='ar',{P,U,A:R}=ATU[a],Y=a+s;if(sakin){const din=h&&s==='R'?ease(.2,.7,Math.sin(ph*.17)):0;ek(Y,-.1*din);if(h){ek(a+'D'+s,.3*din);ek(a+'A'+s,-.3*din)}else ek(a+'A'+s,0);ek(a+'T'+s,.35*din);ek(a+'N'+s,.3*din);KEM[Y].position.set((s==='R'?-1:1)*AT_EK[a][0][0]*MT,(P[0][0]-(h?1.3:1.2))*MT,(P[0][1]+(h?.3:0))*MT);continue}
    const t=((u-G_[(h?'R':'F')+s])%1+1)%1,d=h?G_.d:G_.do??G_.d,yer=t<d,q=yer?t/d:(t-d)/(1-d),K=HAV[a],uz=(h?tr?.36:.52:tr?.34:.42)*(tr?.5+.5*guc/.55:guc),orta=P[0][1]+(h?.0:.05)-(h&&!tr?.02:0),zf=orta+uz,zb=orta-uz,yk_=tr?.42:1,yuk=yer?Math.sin(q*Math.PI):0;
    // omuz kuregi ayakla birlikte ileri geri oynar
    const ile=(yer?1-q*2:havada(K,q,1)*2-1),kur=h?0:ile*(tr?.03:.075),l0=[P[0][0]-(h?1.3:1.2)-(h?0:Math.abs(ile)*.02),P[0][1]+(h?.3:0)+kur],b_=don(l0,h?gp+sa:gp),o0=h?sp:g0,S=[o0[0]+b_[0],o0[1]+b_[1]],ust=h?gp+sa:gp;
    KEM[Y].position.set((s==='R'?-1:1)*AT_EK[a][0][0]*MT,l0[0]*MT,l0[1]*MT);
    const F=[P.at(-2)[0]+(yer?-.028*yuk*(tr?.6:1):havada(K,q,2)*yk_),yer?lerp(zf,zb,q):lerp(zb,zf,havada(K,q,1))];
    // toynak ucunda kalkar
    if(yer&&q>.72)F[0]+=.05*((q-.72)/.28)**2;else if(!yer&&q<.3)F[0]+=.05*(1-q/.3)*(1-yk_*.4);
    const tN=yer?(q>.72?((q-.72)/.28)**2*(h?.5:.35):0):havada(K,q,3)*(tr?.75:1);let hd=F,ac=0;
    if(h){ac=yer?lerp(tr?.22:.5,tr?-.5:-.8,q**.9):havada(K,q,4)*(tr?.72:1);if(tr&&!yer)ac=lerp(ac,.22,ease(.8,1,q));hd=[F[0]+U[2]*Math.cos(ac),F[1]-U[2]*Math.sin(ac)]}
    let D=atU(S,hd);const L1=U[0],L2=U[1],mx=(L1+L2)*.998,al=atA(hd,S);D=clamp(D,Math.abs(L1-L2)+.02,mx);const a1=al+Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),a2=al-Math.acos(clamp((L2*L2+D*D-L1*L1)/(2*L2*D),-1,1));
    // aci -> dunya donusu -> eklemdeki donus
    const w1=R[0]-a1,w2=R[1]-a2,wc=h?R[2]-ac:w2,wT=yer&&q<.72?-.38*yuk*(tr?.5:1):tN*.72,wN=tN;ek(Y,w1-ust);
    if(h){ek(a+'D'+s,w2-w1);ek(a+'A'+s,wc-w2)}else ek(a+'A'+s,w2-w1);ek(a+'T'+s,(yer||q<.02||q>.98?wT:Math.max(wT,wc*.6+wT*.4))-wc);const eT=KEM[a+'T'+s].rotation.x+wc;ek(a+'N'+s,wN-eT)}
  if(sakin){ek('ku0',-.4);ek('ku1',-.36,.1*Math.sin(ph*.6-.4));ek('ku2',-.1,.12*Math.sin(ph*.6-.9));ek('ku3',.02,.14*Math.sin(ph*.6-1.4))}
  else if(tr){ek('ku0',-.22+.05*dal(.2,2),.05*dal(.1));ek('ku1',-.16+.06*dal(.35,2),.08*dal(.2));ek('ku2',-.05+.06*dal(.45,2),.1*dal(.3));ek('ku3',.1,.1*dal(.4))}
  else{ek('ku0',.02+.1*dal(.5)-sa*.6,.05*dal(.2));ek('ku1',.1+.12*dal(.62),.07*dal(.3));ek('ku2',.14+.15*dal(.75),.1*dal(.42));ek('ku3',.12+.18*dal(.9),.13*dal(.55))}
  const G=W('govde'),koy=(ad,x,y,z)=>KEM[ad].position.set(x-G.x,y-G.y,z-G.z);for(const s of['R','L']){const q=W('uz'+s);koy('uz'+s,q.x,q.y,q.z)}
  const d=W('dz');if(el)koy('dz',...el);else koy('dz',0,1.62*MT,.42*MT);
  // eyerin yeri: binici onunla gider
  const e=don([.35,-.1],gp);return{y:by+e[0]-.35,z:e[1]+.1,e:gp};
}
// binici: govdesi bize ya da hedefe doner, bacaklar atin iki yaninda; fi: atin yonu, adama gore
function binDur(A,AT,p,fi,eg=0){
  dur(A,p);const {KEM,adam}=A,b=clamp(fi,-2.1,2.1);
  KEM.kalca.rotation.set(eg*.7*Math.cos(b),b,0);KEM.bel.rotation.y=-b*.5;KEM.bel.rotation.x+=-eg*.5+.04;KEM.gogus.rotation.y=-b*.5;adam.updateMatrixWorld(true);AT.adam.updateMatrixWorld(true);
  const ters=adam.matrixWorld.clone().invert(),yer=(x,y,z)=>V(x*MT,y*MT,z*MT).applyMatrix4(AT.KEM.govde.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(...AT.KEM.govde.userData.w.clone().negate().toArray()))).applyMatrix4(ters),yon=(x,y,z)=>yer(x,y,z).sub(yer(0,0,0)).normalize();
  for(const s of['R','L']){const m=s==='L'?1:-1,uz=AT.KEM['uz'+s].userData.w,h=yer(m*.375,1.02+.72/MT-.005,.075),q=Qt().setFromEuler(new T.Euler(.1,fi+m*.28,0,'YXZ'));uzan(A,['bacak'+s,'diz'+s,'ayak'+s],h,yon(m*.75,.25,1),ZP,q)}
  // dizgin sol elde: uzun silah iki el ister
  let el=null;const iki=p.wp===1&&(p.a||0)>.05;if(!iki){const h=yer(.02,1.8,.36),q=Qt().setFromEuler(new T.Euler(-1.25,fi*.75,.1,'YXZ'));uzan(A,['omuzL','dirsekL','bilekL'],h,V(.8,-1,-.2),ZN,q);parmakKoy(A,'L',1,[.95,1.25,.75],[.15,.55,.5])}
  adam.updateMatrixWorld(true);if(!iki){el=V(0,-.62,.1).applyMatrix4(KEM.bilekL.matrixWorld);const g=AT.KEM.govde;el.applyMatrix4(mA.copy(g.matrixWorld).invert());el.add(g.userData.w)}
  return el&&el.toArray();
}
// o: {E goz (oyunun TV'si), W, H, x, z, ph, bob, c, sakin, kisi:{k,D,p,yon}, oran}
export function atli(o){
  if(!oz)kurO();if(bozuk||!atHazir(o.c,1))return null;const AT=AHIR.get(o.c),E=o.E,F=E.F,k=o.kisi;if(k&&!hazirla(k.k,k.D,k.hep))return null;const A=k&&ODA.get(k.k).a;
  // ekranda kapladigi yer
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const izd=(X,Y,Z)=>{const a=X-E.x,b=Y-E.y,c=Z-E.z,u=a*E.ca-c*E.sa,f=a*E.sa+c*E.ca;return[u,b*E.cp-f*E.sp,b*E.sp+f*E.cp]};
  for(const X of[-.62,.62])for(const Y of[0,k?2.75:2.3])for(const Z of[-1.6,1.75]){const q=izd(o.x+X,Y,o.z+Z);if(q[2]<.25){x0=y0=-1e9;x1=y1=1e9;break}const sx=o.W/2+F*q[0]/q[2],sy=o.H/2-F*q[1]/q[2];x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
  if(x1<2||y1<2||x0>o.W-2||y0>o.H-2)return{bos:1};
  // ekranin biraz disina da cizilir: resim sonraki karelerde kaydirilinca kesik kenari gorunmesin
  const pay=o.W*.14,kes=[x0<-pay,y0<-pay,x1>o.W+pay,y1>o.H+pay];x0=Math.max(-pay,Math.floor(x0));y0=Math.max(-pay,Math.floor(y0));x1=Math.min(o.W+pay,Math.ceil(x1));y1=Math.min(o.H+pay,Math.ceil(y1));
  const s=olc_(Math.min(o.oran,ORT?3:1.75),x1-x0,y1-y0),w=Math.ceil((x1-x0)*s),h=Math.ceil((y1-y0)*s),_=tuvalBoy(w,h);
  // goz: at orijinde
  const n=.12*MT,L=n/F;PK.projectionMatrix.makePerspective((x0-o.W/2)*L,(x1-o.W/2)*L,(o.H/2-y0)*L,(o.H/2-y1)*L,n,60*MT);PK.projectionMatrixInverse.copy(PK.projectionMatrix).invert();
  const sg=V(E.ca,0,E.sa),yk_=V(-E.sa*E.sp,E.cp,E.ca*E.sp),il=V(E.sa*E.cp,E.sp,-E.ca*E.cp),P=V((E.x-o.x)*MT,E.y*MT,-(E.z-o.z)*MT);PK.matrixAutoUpdate=false;PK.matrix.makeBasis(sg,yk_,il.clone().negate()).setPosition(P);PK.matrixWorldNeedsUpdate=true;PK.updateMatrixWorld(true);PK.matrixWorldInverse.copy(PK.matrixWorld).invert();
  for(const v of ODA.values())v.a.adam.visible=v.a===A;for(const v of AHIR.values())v.adam.visible=v===AT;if(AT.adam.parent!==os)os.add(AT.adam);kup.visible=false;
  AT.adam.rotation.y=o.yon??Math.PI;let el=null;
  if(A){if(A.adam.parent!==os)os.add(A.adam);const by=AT.adam.rotation.y,th=k.yon==='biz'?Math.atan2(P.x,P.z):by-k.yon,fi=Math.atan2(Math.sin(by-th),Math.cos(by-th)),f2=clamp(fi,-2.1,2.1);const ey=atDur(AT,o.ph,o.bob,o.sakin,null,o.guc);A.adam.position.set(Math.sin(by)*ey.z*MT,(.83+ey.y)*MT,Math.cos(by)*ey.z*MT);A.adam.rotation.y=by-f2;A.adam.updateMatrixWorld(true);el=binDur(A,AT,k.p,f2,ey.e)}
  atDur(AT,o.ph,o.bob,o.sakin,el,o.guc);
  const az=Math.atan2(P.x,P.z),sc=OG.shadow.camera;OG.position.set(Math.sin(az-.75)*20,23,Math.cos(az-.75)*20);OG.target.position.set(0,7,0);OD.position.set(P.x*.8,9,P.z*.8);OG.castShadow=false;sc.left=sc.bottom=-12;sc.right=sc.top=12;sc.updateProjectionMatrix();
  if(k?.p.beyaz)A.adam.traverse(m=>{if(m.material){BY.set(m,m.material);m.material=BEYAZ}});
  os.overrideMaterial=null;const son=cizdir(PK,w,h);
  for(const[m,t]of BY)m.material=t;BY.clear();sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.updateProjectionMatrix();AT.adam.visible=false;
  const nokta=v=>{v.project(PK);return[x0+(v.x+1)/2*(x1-x0),y0+(1-v.y)/2*(y1-y0)]};let namlu=null,puro=null;
  if(A){A.adam.updateMatrixWorld(true);namlu=nokta(A.namlu.clone().applyMatrix4(mA.copy(A.KEM.silah.matrixWorld).multiply(mB.makeTranslation(1.42,-3.86,-.3)).multiply(SMd)));if(A.puro)puro=nokta(A.puro.clone().sub(A.KEM.bas.userData.w).applyMatrix4(A.KEM.bas.matrixWorld));A.adam.position.set(0,0,0);A.adam.rotation.y=0;A.adam.updateMatrixWorld(true)}
  return{...son,x0,y0,x1,y1,namlu,puro,kes};
}
dene.atlar=()=>AHIR;
