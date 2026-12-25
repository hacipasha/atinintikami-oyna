// Claude dışında açılınca çalışan canlı bağlantı. Oyunun beklediği "room" nesnesini sağlar.
// Mesajlar iki açık aktarma sunucusundan birden gider: biri susarsa öbürü taşır.
// Hiçbir şey saklanmaz. Giden bilgi: takma ad, görünüş, puanlar ve düello durumu.
window.openRoom=(brokers=[
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt'
])=>new Promise(done=>{
  const BASE='hacipasha-atinintikami/v1',BEAT=2000,GONE=9000,GAP=50;
  const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  const rooms=new Map(),links=[];
  let seq=0;
  const online=()=>links.some(l=>l.connected);
  const put=(topic,o)=>{const t=JSON.stringify(o);for(const l of links)if(l.connected)l.publish(topic,t,{qos:0})};
  function open(name){
    const topic=BASE+'/r/'+name,others=new Map(),left=new Map(),subs=new Set();
    let mine={},timer=0,last=0,queued=false,closed=false,list=[];
    const self=()=>({peer:id,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine});
    const tell=()=>{
      list=[self(),...[...others].map(([peer,o])=>({peer,by:null,isMe:false,sameTab:false,kind:'viewer',guest:true,presence:o.p}))];
      if(queued)return;queued=true;
      queueMicrotask(()=>{queued=false;if(!closed)for(const f of subs)f({peers:list})});
    };
    const push=()=>{timer=0;last=Date.now();put(topic+'/'+id,{q:++seq,p:mine})};
    const soon=()=>{if(!timer&&!closed)timer=setTimeout(push,Math.max(0,GAP-(Date.now()-last)))};
    const room={
      name,
      presence:async patch=>{const n={...mine};for(const k in patch)if(patch[k]===null)delete n[k];else n[k]=patch[k];mine=n;soon();tell()},
      peers:()=>list,connected:online,
      onPeers:f=>{subs.add(f);tell();return()=>subs.delete(f)},
      leave:async()=>{if(closed)return;closed=true;clearTimeout(timer);clearInterval(beat);rooms.delete(name);
        put(topic+'/'+id,{q:++seq,x:1});for(const l of links)l.unsubscribe(topic+'/+')},
      hear(peer,m){
        if(peer===id||!m||!Number.isFinite(m.q))return;
        const o=others.get(peer);if(o&&m.q<=o.q||m.q<=left.get(peer))return; // çıkandan geç gelen eski mesaj onu geri getirmez
        if(m.x){left.set(peer,m.q);if(left.size>200)left.delete(left.keys().next().value);if(others.delete(peer))tell();return}
        if(!m.p||typeof m.p!=='object'||!o&&others.size>=60)return;
        others.set(peer,{q:m.q,p:m.p,t:Date.now()});
        if(!o)soon(); // yeni gelen bizi hemen görsün
        tell();
      },
      topic,soon
    };
    const beat=setInterval(()=>{const t=Date.now();let c=false;
      // Bağlantımız koptuysa rakibi silme: geri gelince kaldığı yerden sürer.
      if(online())for(const [k,o] of others)if(t-o.t>GONE){others.delete(k);c=true}
      if(c)tell();if(Date.now()-last>=BEAT)soon()},1000);
    rooms.set(name,room);tell();
    for(const l of links)if(l.connected)l.subscribe(topic+'/+');
    return room;
  }
  const lobby=open('meydan');
  lobby.join=async name=>rooms.get(name)||open(name);
  // Sıralama kartları: sunucu her oyuncunun son kartını saklar, sonradan gelen de görür.
  const cards=new Map(),watch=new Set();let own=null;
  const sendCard=l=>{if(own&&l.connected)l.publish(BASE+'/s/'+own[0],JSON.stringify(own[1]),{qos:1,retain:true})};
  lobby.score=(pid,card)=>{own=[pid,card];cards.set(pid,card);links.forEach(sendCard)};
  lobby.onScores=f=>{watch.add(f);f(cards);return()=>watch.delete(f)};
  let told=0;const tellCards=()=>{told||=setTimeout(()=>{told=0;for(const f of watch)f(cards)},150)};
  let ready=false;const ok=()=>{if(!ready){ready=true;done(lobby)}};
  for(const url of brokers){
    const l=mqtt.connect(url,{clientId:'ai-'+id,clean:true,keepalive:20,reconnectPeriod:2000,connectTimeout:8000});
    links.push(l);
    l.on('error',()=>{});
    l.on('connect',()=>{
      for(const r of rooms.values()){l.subscribe(r.topic+'/+');r.soon()}
      l.subscribe(BASE+'/s/+');sendCard(l);
      ok();
    });
    l.on('message',(t,b)=>{
      if(b.length>4096)return;
      const s=t.split('/');
      let m;try{m=JSON.parse(b.toString())}catch{return}
      if(s[2]==='s'){
        const c=cards.get(s[3]);
        if(!m||typeof m!=='object'||!Number.isFinite(m.t)||c&&c.t>=m.t||!c&&cards.size>=2000)return;
        cards.set(s[3],m);tellCards();return;
      }
      const r=rooms.get(s[3]);if(!r)return;
      r.hear(s[4],m);
    });
  }
  addEventListener('pagehide',()=>{for(const r of rooms.values())put(r.topic+'/'+id,{q:++seq,x:1})});
  addEventListener('pageshow',()=>{for(const r of rooms.values())r.soon()});
});
