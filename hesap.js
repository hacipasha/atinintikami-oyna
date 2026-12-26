// Hesap sunucusu bağlantısı (Firebase). Oyunun beklediği window.hesap nesnesini sağlar.
// AYAR boşken hesap yoktur, oyun eskisi gibi yalnız adla oynanır.
// AYAR gizli değildir: her Firebase sayfasında açıkta durur. Kayıtları firestore.rules korur.
{
const AYAR={apiKey:'AIzaSyDHjHJKlhtMsWwDHv5zhm_UsQzOTkAsy1g',authDomain:'atinintikami.firebaseapp.com',projectId:'atinintikami',appId:'1:573747328664:web:953a03e2916fb88dc802ed'};
const SDK='https://www.gstatic.com/firebasejs/12.0.0/';
if((AYAR||window.HESAP_DENEME)&&!window.claude?.use){
  const KOD={'auth/invalid-credential':'yanlis','auth/wrong-password':'yanlis','auth/user-not-found':'yanlis','auth/email-already-in-use':'kayitli','auth/too-many-requests':'cok','auth/invalid-email':'eposta','auth/weak-password':'zayif'};
  const hata=c=>Object.assign(new Error(c),{code:c}),cevir=async f=>{try{return await f()}catch(e){throw KOD[e?.code]?hata(KOD[e.code]):e}};
  const sure=(p,ms=12000)=>{let t;return Promise.race([p,new Promise((_,r)=>t=setTimeout(()=>r(hata('ag')),ms))]).finally(()=>clearTimeout(t))};
  const kucuk=n=>n.toLocaleLowerCase('tr');
  let yuk=null;
  const ac=()=>yuk||=(async()=>{
    const T=window.HESAP_DENEME||SDK,[A,U,F]=await Promise.all(['app','auth','firestore-lite'].map(n=>import(T+'firebase-'+n+'.js')));
    const app=A.initializeApp(AYAR||{}),au=U.getAuth(app);au.languageCode='tr';
    return{U,F,au,db:F.getFirestore(app)};
  })().catch(e=>{yuk=null;throw e});
  // Kayıt tek bir metin olarak durur: iç içe listeler Firestore'a olduğu gibi konamaz.
  async function oyuncu(u){
    const {F,db}=await ac(),yer=F.doc(db,'oyuncular',u.uid),d=(await sure(F.getDoc(yer))).data();
    return{id:u.uid,name:d?.ad||'',store:{
      async get(){const v=(await sure(F.getDoc(yer))).data()?.kayit;return{exists:!!v,metadata:{fromCache:false},data:()=>JSON.parse(v)}},
      set:o=>sure(F.setDoc(yer,{kayit:JSON.stringify(o),t:Date.now()},{merge:true}))
    }};
  }
  window.hesap={
    async user(){const {au}=await sure(ac());await sure(au.authStateReady());return au.currentUser?oyuncu(au.currentUser):null},
    async signUp(m,w,n){
      const {U,F,au,db}=await sure(ac());
      if((await sure(F.getDoc(F.doc(db,'adlar',kucuk(n))))).exists())throw hata('dolu');
      const c=await cevir(()=>U.createUserWithEmailAndPassword(au,m,w));
      try{await hesap.claim(n)}catch{} // ad son anda kapıldıysa oyun yeni ad sorar
      return oyuncu(c.user);
    },
    async signIn(m,w){const {U,au}=await sure(ac());return oyuncu((await cevir(()=>U.signInWithEmailAndPassword(au,m,w))).user)},
    async reset(m){const {U,au}=await sure(ac());try{await U.sendPasswordResetEmail(au,m)}catch(e){if(e?.code!=='auth/user-not-found')throw KOD[e?.code]?hata(KOD[e.code]):e}},
    // Ad ve oyuncu aynı anda yazılır: iki kişi aynı adı alamaz, alınan ad değişmez.
    async claim(n){
      const {F,au,db}=await ac(),uid=au.currentUser.uid,k=kucuk(n);
      await sure(F.runTransaction(db,async t=>{
        const yer=F.doc(db,'adlar',k),ben=F.doc(db,'oyuncular',uid),d=await t.get(yer),o=await t.get(ben);
        if(o.data()?.adk)return;
        if(d.exists()&&d.data().uid!==uid)throw hata('dolu');
        if(!d.exists())t.set(yer,{uid});
        t.set(ben,{ad:n,adk:k},{merge:true});
      }));
    },
    async signOut(){const {U,au}=await ac();await U.signOut(au)}
  };
}
}
