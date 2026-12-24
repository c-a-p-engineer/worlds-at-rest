const data = [["木星のオーロラ","空の棚","木星","木星にもオーロラがあります。地球と同じように極の近くが光りますが、木星では、火山活動が盛んな衛星イオから来た粒子も、その光に関わっています。木星の空には、遠くの月から届いたものも混じっているのです。"],["シーラカンス","海の棚","シーラカンス","長いあいだ化石で知られていたシーラカンス。生きた仲間が見つかったのは、一九三八年、南アフリカ沖のことでした。この魚のひれには肉厚な付け根があり、左右のひれを交互に動かして泳ぎます。"],["光る海","海の棚","夜光虫","夜の波が青く光ることがあります。その光を生むものの一つが、夜光虫という小さな生き物です。波に揺さぶられたときなどに光るので、暗い海で波の形だけが浮かび上がることがあります。"],["月の海","空の棚","月の海","月の表面に見える暗い模様は、昔から海と呼ばれてきました。けれど、水がたまっているわけではありません。昔、流れ出た溶岩が広がり、冷えて固まった平原です。"],["渡りをする蝶","生き物の棚","オオカバマダラ","北アメリカのオオカバマダラは、寒い季節を越すために、何千キロも移動することがあります。春になって北に戻る旅は、何世代かにまたがります。一匹だけでは終わらない、長い旅です。"],["琥珀","地球の棚","琥珀","琥珀は、昔の木から出た樹脂が長い年月を経て固まったものです。中に小さな虫や植物のかけらが閉じ込められていることもあります。透明な石のように見えて、木が残した記録でもあるのです。"],["ミズクラゲ","海の棚","ミズクラゲ","水族館でもよく見るミズクラゲ。透き通った傘の中央には、花びらのような模様が四つ見えます。これは胃ではなく、生殖腺です。透明だからこそ、体の内側の形まで見えるのです。"]];

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const g = canvas.getContext('2d', { alpha: false });
const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const synth = window.speechSynthesis;
const apiRoot = 'https://ja.wikipedia.org/w/api.php';
const wikiRoot = 'https://ja.wikipedia.org/wiki/';
const storageKey = 'worlds-at-rest.library-card.v1';
const jaNumber = new Intl.NumberFormat('ja-JP');
const jaDate = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short' });
const jaPercent = new Intl.NumberFormat('ja-JP', { style: 'percent', maximumFractionDigits: 6 });
const page = $('page');
const card = $('reading-card');
const randomBuffer = [];
let stats = { total: null, loading: true };
let storageAvailable = true;
let history = loadHistory();
let pendingShelf = false, pictureCheck = null;

let w, h, scale, scenery;
let clock = 0, last = performance.now(), since = 0, chapter = 0, state = 'walk';
let paused = false, audible = false, actx, worker, pending = new Map(), job = 0, token = 0;
let source, speechAlive = false, engine = '', narrated = false, finishAt = 0, shown = 0;
let randomBusy = false, randomRetryAt = 0;
const shuffle = () => data.map((book) => [book, Math.random()]).sort((a,b) => a[1]-b[1]).map((item) => item[0]);
let order = shuffle(), current = order[0];

const rand = (j,k=0) => { const x = Math.sin(j*78.233+k*66.71+3.123)*43758.5453; return x-Math.floor(x); };
const clamp = (x) => Math.max(0, Math.min(1,x));
const soft = (x) => (x=clamp(x))*x*(3-2*x);
function titleKey(title) { return title.normalize('NFC').replace(/_/g,' ').trim(); }

function loadHistory() {
  const entries = new Map();
  try {
    const raw = localStorage.getItem(storageKey);
    const list = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(list)) throw Error('invalid card');
    for (const item of list) {
      if (typeof item?.wiki !== 'string' || !item.wiki || typeof item.title !== 'string' ||
          !Number.isFinite(item.time) || Math.abs(item.time) > 8.64e15) continue;
      const key = titleKey(item.wiki);
      if (key && (!entries.has(key) || entries.get(key).time < item.time)) entries.set(key, item);
    }
  } catch { storageAvailable = false; }
  return entries;
}

function recordOpened(title, wiki) {
  const key = titleKey(wiki);
  pendingShelf = !history.has(key);
  history.set(key, { title, wiki, time: Date.now() });
  if (storageAvailable) {
    try { localStorage.setItem(storageKey, JSON.stringify([...history.values()])); }
    catch { storageAvailable = false; }
  }
  updateCard();
  displayCollection();
}

function updateCard(renderRows = card.open) {
  const n = history.size;
  const total = stats.total;
  $('progress-chip').textContent = total === null ? jaNumber.format(n)+'記事' : jaPercent.format(n/total);
  $('card-percent').textContent = total === null ? (stats.loading ? '割合を取得中' : '割合を取得できません') : jaPercent.format(n/total);
  $('card-count').textContent = (total === null ? jaNumber.format(n)+' 記事を開きました' :
    jaNumber.format(n)+' / 約 '+jaNumber.format(total)+' 記事を開きました');
  $('card-storage').hidden = storageAvailable;
  $('card-empty').hidden = n > 0;
  if (!renderRows) return;
  const list = $('card-list');
  list.replaceChildren();
  for (const item of [...history.values()].sort((a,b)=>b.time-a.time).slice(0,60)) {
    const li = document.createElement('li'), link = document.createElement('a'), time = document.createElement('time');
    link.href = wikiRoot + encodeURIComponent(item.wiki);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title;
    const date = new Date(item.time);
    time.dateTime = date.toISOString();
    time.textContent = jaDate.format(date);
    li.append(link,time);
    list.append(li);
  }
}

async function wikiQuery(params, endpoint=apiRoot, signal) {
  const query = new URLSearchParams({action:'query', format:'json', formatversion:'2', origin:'*', ...params});
  const timer = new AbortController();
  const timeout = setTimeout(() => timer.abort(), 7500);
  const abort=()=>timer.abort();
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted) abort();
  try {
    const response = await fetch(endpoint+'?'+query, {signal:timer.signal, credentials:'omit', referrerPolicy:'no-referrer'});
    if (!response.ok) throw Error('Wiki '+response.status);
    const json = await response.json();
    if (json.error || !json.query) throw Error('Wiki response unavailable');
    return json.query;
  } finally { clearTimeout(timeout);signal?.removeEventListener('abort',abort); }
}

function httpsURL(raw,host,prefix) {
  if(typeof raw!=='string')return null;
  try {
    const url=new URL(raw.startsWith('//')?'https:'+raw:raw);
    return url.protocol==='https:' && url.host===host && !url.username && !url.password && url.pathname.startsWith(prefix) ? url.href : null;
  } catch { return null; }
}
function commonsThumbnail(raw) {
  if(typeof raw!=='string')return null;
  for(const host of ['upload.wikimedia.org','thumb.wikimedia.org']){
    const safe=httpsURL(raw,host,'/wikipedia/commons/thumb/');
    if(!safe)continue;
    const url=new URL(safe);url.search='';url.hash='';
    return url.href;
  }
  return null;
}
function textMetadata(html) {
  if(typeof html!=='string') return '';
  const inert=document.createElement('template');
  inert.innerHTML=html.slice(0,12000);
  return (inert.content.textContent||'').replace(/\s+/g,' ').trim();
}
function selectedImage(info) {
  const md=info?.extmetadata, artist=textMetadata(md?.Attribution?.value||md?.Artist?.value);
  const label=textMetadata(md?.LicenseShortName?.value);
  const domain=/^public domain$/i.test(label) || /^cc0(?: 1\.0)?$/i.test(label);
  const cc=/^cc by(?:-sa)? [1-4]\.[05](?: [\w -]+)?$/i.test(label);
  if(!(domain||cc)||(!artist&&!domain)||!/^image\/(jpeg|png|webp)$/.test(info?.mime||''))return null;
  const requirement=textMetadata(md?.AttributionRequired?.value);
  if(requirement.toLowerCase()==='true'&&!artist)return null;
  const file=httpsURL(info.descriptionurl,'commons.wikimedia.org','/wiki/File:');
  const image=commonsThumbnail(info.thumburl);
  const directLicense=httpsURL(md?.LicenseUrl?.value,'creativecommons.org',cc?'/licenses/':'/publicdomain/');
  if(!file||!image||(cc&&!directLicense))return null;
  return {file,image,artist,label,license:directLicense||file};
}
function clearPhoto() {
  pictureCheck?.abort();
  pictureCheck=null;
  const img=$('photo-image');
  img.onload=img.onerror=null;
  img.removeAttribute('src');
  $('book-photo').hidden=true;
  $('book-copy').classList.remove('has-photo');
}
async function showPhoto(wiki) {
  const request=new AbortController();
  pictureCheck=request;
  const alive=()=>pictureCheck===request&&!request.signal.aborted&&state==='read'&&current[2]===wiki;
  try {
    const pages=await wikiQuery({titles:wiki,redirects:'1',prop:'pageimages',piprop:'name|thumbnail',pithumbsize:'480',pilicense:'free'},apiRoot,request.signal);
    if(!alive())return;
    const representative=pages.pages?.[0];
    const name=representative?.pageimage;
    if(typeof name!=='string'||name.includes('|')||!commonsThumbnail(representative?.thumbnail?.source))return;
    const commons=await wikiQuery({
      titles:'File:'+name, redirects:'1', prop:'imageinfo', iiurlwidth:'480', iiprop:'url|mime|extmetadata',
      iiextmetadatafilter:'Artist|Attribution|AttributionRequired|LicenseShortName|LicenseUrl',
    },'https://commons.wikimedia.org/w/api.php',request.signal);
    if(!alive())return;
    const photo=selectedImage(commons.pages?.[0]?.imageinfo?.[0]);
    if(!photo)return;
    const img=$('photo-image');
    img.alt=current[0]+'の記事画像';
    $('photo-file').href=photo.file;
    $('photo-license').href=photo.license;
    $('photo-license').textContent=photo.label+' ↗';
    $('photo-artist').textContent=photo.artist?'作者：'+photo.artist:'';
    img.onload=()=>{
      if(!alive())return;
      if(img.naturalWidth<64||img.naturalHeight<64){clearPhoto();return;}
      $('book-photo').hidden=false;$('book-copy').classList.add('has-photo');
    };
    img.onerror=()=>{if(alive())clearPhoto();};
    img.src=photo.image;
  } catch { /* A missing or unverifiable image leaves the book text-only. */ }
}

const bindingColors=['#975b54','#667f73','#988352','#926a78','#567588','#9a6950','#715b84'];
function displayCollection() {
  const n=history.size-(pendingShelf?1:0);
  const ledge=$('collection-books');
  ledge.replaceChildren();
  for(let i=Math.max(0,n-10);i<n;i++){
    const item=document.createElement('span');item.className='shelf-book';
    item.style.setProperty('--book-c',bindingColors[i%bindingColors.length]);
    item.style.setProperty('--book-h',(24+(i*7+3)%19)+'px');ledge.append(item);
  }
  $('collection-count').textContent='開いた本 '+jaNumber.format(n)+'冊';
  ledge.dataset.count=String(n);
}
function shelveCurrent() {
  if(!pendingShelf)return;
  pendingShelf=false;
  displayCollection();
  if(motion||typeof page.animate!=='function')return;
  const slot=$('collection-books').lastElementChild?.getBoundingClientRect();
  if(!slot)return;
  const box=page.getBoundingClientRect(), book=document.createElement('span');
  book.className='shelving-book';book.setAttribute('aria-hidden','true');
  book.style.setProperty('--book-c',bindingColors[(history.size-1)%bindingColors.length]);
  const x=box.x+box.width*.58-21,y=box.y+box.height*.55-29;
  const dx=(slot.x+slot.width/2-21)-x, dy=(slot.y+slot.height/2-29)-y;
  book.style.left=x+'px';book.style.top=y+'px';
  document.body.append(book);
  const animation=book.animate([
    {transform:'translate(0,0) rotate(-13deg) scale(1.22)',opacity:0},
    {transform:'translate('+dx*.30+'px,'+(dy*.35-22)+'px) rotate(-17deg) scale(1)',opacity:1,offset:.28},
    {transform:'translate('+dx+'px,'+dy+'px) rotate(0) scale(.24,.68)',opacity:0},
  ],{duration:660,easing:'cubic-bezier(.18,.7,.24,1)'});
  animation.finished.then(()=>book.remove(),()=>book.remove());
}

async function updateStatistics() {
  try {
    const query = await wikiQuery({meta:'siteinfo', siprop:'statistics'});
    const total = query.statistics?.articles;
    if (!Number.isSafeInteger(total) || total <= 0) throw Error('Article total unavailable');
    stats = {total, loading:false};
  } catch { stats = {total:null, loading:false}; }
  updateCard();
}

async function fillRandom() {
  if (randomBusy || randomBuffer.length >= 3 || Date.now() < randomRetryAt) return;
  randomBusy = true;
  const known = new Set([...history.keys(), ...data.map((book)=>titleKey(book[2])),
    ...randomBuffer.map((book)=>titleKey(book[2])), titleKey(current[2])]);
  try {
    const query = await wikiQuery({
      generator:'random', grnnamespace:'0', grnlimit:'6', grnfilterredir:'nonredirects',
      prop:'extracts|pageprops', exintro:'1', explaintext:'1', exchars:'350', exlimit:'max', ppprop:'disambiguation',
    });
    for (const item of query.pages ?? []) {
      if (item.ns!==0 || item.missing || item.pageprops?.disambiguation!==undefined ||
          typeof item.title!=='string' || typeof item.extract!=='string') continue;
      const name = titleKey(item.title), excerpt = item.extract.trim();
      if (!name || excerpt.length<35 || known.has(name)) continue;
      known.add(name);
      randomBuffer.push([item.title, '偶然の棚', item.title, excerpt]);
    }
    if (!randomBuffer.length) randomRetryAt=Date.now()+15000;
  } catch { randomRetryAt=Date.now()+30000; }
  finally { randomBusy=false; }
}

function describe(msg) { $('status').textContent=msg; }
function drawGradient(ctx,x,y,xx,yy,colors) {
  const z=ctx.createLinearGradient(x,y,xx,yy);
  colors.forEach((color,i)=>z.addColorStop(i/(colors.length-1),color));
  return z;
}
function poly(ctx,color,...points) {
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();ctx.fill();
}
function glow(ctx,x,y,r,color) {
  const z=ctx.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,color);z.addColorStop(1,'#f8c77b00');
  ctx.fillStyle=z;ctx.fillRect(x-r,y-r,r*2,r*2);
}
const tones=['#9a6557','#a07560','#6d8582','#a08858','#655875','#8a747e','#c0a37b','#945650'];

function makeScenery() {
  // A single fixed room. The view never switches to sky or crosses the window.
  const scene=document.createElement('canvas');scene.width=canvas.width;scene.height=canvas.height;
  const c=scene.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);
  const a=Math.min(w,h), x=w*.5, ceiling=h*.16, floor=h*.70, inner=Math.min(w*.26,a*.31);
  c.fillStyle=drawGradient(c,0,0,w,h,['#362732','#6c4946','#332632']);c.fillRect(0,0,w,h);
  poly(c,'#33252f',[0,0],[w,0],[x+inner,ceiling],[x-inner,ceiling]);
  poly(c,drawGradient(c,0,floor,0,h,['#5e4037','#39272c']),[0,h],[x-inner,floor],[x+inner,floor],[w,h]);
  c.strokeStyle='#b683594a';c.lineWidth=1;
  for(let i=-9;i<=9;i++){
    c.beginPath();c.moveTo(x+i*inner/9,floor);c.lineTo(x+i*Math.max(w*.11,a*.13),h);c.stroke();
  }
  c.strokeStyle='#2b1a227c';
  for(let i=1;i<=7;i++){
    const row=floor+(i*i/49)*(h-floor);
    c.beginPath();c.moveTo(0,row);c.lineTo(w,row);c.stroke();
  }
  const rw=Math.min(w*.39,a*.45), ry=h*.245, rh=h*.40, rx=x-rw/2;
  let radius=Math.min(rw*.49,rh*.43);
  c.beginPath();c.roundRect(rx-7,ry-7,rw+14,rh+14,[radius+6,radius+6,4,4]);c.fillStyle='#342631';c.fill();
  c.save();c.beginPath();c.roundRect(rx,ry,rw,rh,[radius,radius,2,2]);c.clip();
  c.fillStyle=drawGradient(c,0,ry,0,ry+rh,['#64709a','#aa8ca0','#edba92']);c.fillRect(rx,ry,rw,rh);
  glow(c,x+rw*.21,ry+rh*.38,rw*.44,'#ffdda7b8');
  c.fillStyle='#ffd8a3';c.beginPath();c.arc(x+rw*.20,ry+rh*.38,rw*.049,0,Math.PI*2);c.fill();
  for(let j=0;j<10;j++){
    c.save();c.translate(rx+rw*rand(j,20),ry+rh*(.58+rand(j,3)*.5));c.scale(1,.27);
    glow(c,0,0,rw*(.12+rand(j,11)*.46),'#ffe1c08a');c.restore();
  }
  // Rooftops, chimneys and treetops lie beneath the horizon. No exterior cut.
  const ground=ry+rh*.89;
  for(let depth=0;depth<2;depth++){
    c.fillStyle=depth===0?'#a5898c':'#80676a';
    for(let j=0;j<11;j++){
      const bx=rx-rw*.06+j*rw*.105, bw=rw*(.08+rand(j,11+depth)*.09);
      const by=ground-rh*(.18+(depth===0?.07:0)+rand(j,14+depth)*.10)+(depth===0?0:rh*.05);
      const roof=rh*(.055+rand(j,9)*.05);
      poly(c,depth===0?'#a5898c':'#786469',[bx,by],[bx+bw*.46,by-roof],[bx+bw,by],[bx+bw,ground+rh*.17],[bx,ground+rh*.17]);
      if(depth===1){
        c.fillStyle='#69535d';c.fillRect(bx+bw*.68,by-roof*.87,bw*.11,roof);
        c.fillStyle='#edbb83a0';c.fillRect(bx+bw*.30,by+rh*.045,bw*.12,rh*.021);
      }
    }
  }
  for(let j=0;j<12;j++){
    const tx=rx+j*rw*.102,ty=ground+rh*(.09+rand(j,13)*.07), rad=rw*(.037+rand(j,11)*.05);
    c.fillStyle='#695761';c.fillRect(tx-1,ty-rad*1.7,2,rad*1.7);
    for(let k=0;k<3;k++){
      c.fillStyle=['#65736a','#788073','#837e6d'][k];c.beginPath();
      c.ellipse(tx+(k-1)*rad*.43,ty-rad*(1.26+rand(j,k)*.46),rad*.63,rad*.83,0,0,Math.PI*2);c.fill();
    }
  }
  c.fillStyle='#665058';c.fillRect(x-2,ry,4,rh);c.fillRect(rx,ry+rh*.58,rw,4);
  c.restore();
  c.strokeStyle='#ba8e69';c.lineWidth=1;c.beginPath();
  c.roundRect(rx-5,ry-5,rw+10,rh+10,[radius+4,radius+4,3,3]);c.stroke();

  for(const side of [-1,1]) {
    const depth=Math.max(w*.27,a*.23);
    c.save();c.translate(x+side*(inner+.023*a),ceiling);c.scale(side,1);
    const overallHeight=h*.65;
    poly(c,drawGradient(c,0,0,depth,0,['#65443d','#4a2c31','#3e2a34']),[0,0],[depth*1.28,-h*.12],[depth*1.28,overallHeight],[0,overallHeight*.72]);
    for(let q=0;q<5;q++){
      const ySome=q*overallHeight*.142, thick=overallHeight*.122;
      poly(c,'#2d202b',[4,ySome+2],[depth*1.27,ySome-h*.065],[depth*1.27,ySome+thick*1.53],[4,ySome+thick]);
      for(let k=0;k<28;k++){
        const pos=k/28, xx=5+depth*1.26*pos, bw=Math.max(2,depth*(.022+rand(k,q+side)*.007));
        const base=ySome+thick+pos*(-h*.065+thick*.48);
        const tall=thick*(.59+rand(k+side,q)*.35)*(1+pos*.52);
        c.fillStyle=tones[Math.floor(rand(k+17*q,side+2)*tones.length)];c.fillRect(xx,base-tall,bw,tall);
        c.fillStyle='#f7daa476';c.fillRect(xx+.6,base-tall+2,Math.max(1,bw-1.2),1.3);
        c.fillStyle='#20182172';c.fillRect(xx+bw-1,base-tall,1,tall);
      }
      poly(c,'#a17056',[0,ySome+thick],[depth*1.28,ySome+thick*1.48-h*.065],[depth*1.28,ySome+thick*1.56-h*.065],[0,ySome+thick*1.1]);
    }
    poly(c,'#553a37',[0,0],[6,-2],[6,overallHeight*.735],[0,overallHeight*.73]);
    poly(c,'#ab7959',[0,0],[2,0],[2,overallHeight*.729],[0,overallHeight*.73]);
    c.restore();
    const lx=x+side*Math.min(w*.19,inner*.86), ly=h*.56;
    glow(c,lx,ly,a*.19,'#fbc78346');
    c.strokeStyle='#6d4d42';c.lineWidth=2;c.beginPath();c.moveTo(lx,ly-a*.092);c.lineTo(lx,ly+a*.026);c.stroke();
    poly(c,'#e5b476',[lx-a*.023,ly-a*.025],[lx+a*.024,ly-a*.025],[lx+a*.039,ly+a*.021],[lx-a*.041,ly+a*.021]);
    glow(c,lx,ly+a*.025,a*.076,'#eccc8e55');
  }
  const deskY=h*.65;
  poly(c,drawGradient(c,0,deskY,0,h,['#553837','#7c5142','#3b252a']),[x-w*.29,deskY],[x+w*.29,deskY],[x+w*.55,h*1.03],[x-w*.55,h*1.03]);
  c.strokeStyle='#d2925b43';c.lineWidth=1;
  for(let k=0;k<19;k++){
    const yy=deskY+(h-deskY)*rand(k,12);
    c.beginPath();c.moveTo(x-w*.34,yy);c.bezierCurveTo(x-w*.15,yy+3,x+w*.12,yy-3,x+w*.41,yy+2);c.stroke();
  }
  return scene;
}

function drawRoom(t) {
  g.drawImage(scenery,0,0,w,h);
  if (motion) return;
  for (let j=0;j<16;j++) {
    const x=(rand(j,20)*w+t*(2+rand(j,13)*3))%w;
    const y=h*(.24+rand(j,6)*.47)+Math.sin(t*.35+j)*4;
    glow(g,x,y,1.5+rand(j,9)*2,'#ffe3ae95');
  }
}
function size() {
  w=canvas.clientWidth;h=canvas.clientHeight;scale=Math.min(devicePixelRatio||1,1.8);
  canvas.width=w*scale;canvas.height=h*scale;g.setTransform(scale,0,0,scale,0,0);scenery=makeScenery();
}
addEventListener('resize',size);size();

const unitPause=()=>paused||card.open;
function setState(s) {
  const wasReading=state==='read', openingByKeyboard=document.activeElement===$('closed-book');
  if(wasReading) shelveCurrent();
  clearPhoto();
  state=s;since=0;document.body.dataset.phase=s;
  if (wasReading && s!=='read' && page.contains(document.activeElement)) $('next').focus({preventScroll:true});
  page.classList.toggle('open',s==='read');
  page.inert=s!=='read';
  if(s==='read' && openingByKeyboard) $('title').focus({preventScroll:true});
  if(s!=='read')return;
  narrated=false;finishAt=0;shown++;
  const [title,shelf,wiki,excerpt]=current;
  $('title').textContent=title;
  $('shelf').textContent=String(shown).padStart(2,'0')+' ／ '+shelf;
  $('excerpt').textContent=excerpt;
  $('source').href=wikiRoot+encodeURIComponent(wiki);
  $('book-copy').scrollTop=0;
  recordOpened(title,wiki);
  void showPhoto(wiki);
  if(audible&&!unitPause()) void speak();
}

function stop() {
  token++;speechAlive=false;
  if(source){source.onended=null;try{source.stop()}catch{}source=null;}
  synth?.cancel();
}
function next(immediate=true) {
  stop();
  const old=current;chapter++;
  if(chapter%order.length===0) {
    order=shuffle();
    if(order[0]===old)[order[0],order[1]]=[order[1],order[0]];
  }
  current=randomBuffer.shift() || order[chapter%order.length];
  if(current===old) current=order.find((book)=>book!==old);
  setState(immediate?'read':'walk');
  if(!immediate||!audible) describe(immediate?'本文を表示中 ／ 音声は「聴く」で開始' :'図書館の中で次の一冊を準備中');
  void fillRandom();
}
function closeBook() {
  if(state!=='read') return;
  stop();setState('close');describe('本を閉じました');
}

function request(text){worker??=new Worker('./voice.mjs',{type:'module'});worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;pending.delete(e.data.id);clearTimeout(p.timer);e.data.error?p.reject(new Error(e.data.error)):p.resolve(e.data)};worker.onerror=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('voice worker unavailable'))}pending.clear();worker.terminate();worker=null};return new Promise((resolve,reject)=>{const id=++job,timer=setTimeout(()=>{pending.delete(id);reject(new Error('voice timeout'));if(!pending.size){worker?.terminate();worker=null}},26000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,text})})}
function endVoice(key){if(key!==token)return;speechAlive=false;finishAt=since+3.5;describe(engine==='chibi'?'chibi-tts（mio） ／ 朗読終了':engine==='browser'?'端末の日本語音声 ／ 朗読終了':'字幕で読書中')}
async function speak(){if(!audible||unitPause()||state!=='read'||narrated)return;narrated=true;const key=++token,[title,,,text]=current,script=title+'。'+text;speechAlive=true;if(engine!=='browser'&&engine!=='none'){try{describe('chibi-tts（mio）を準備中');if(!actx)throw Error('Web Audio unavailable');const {audio,sampleRate}=await request(script);if(key!==token)return;if(!audio?.length||actx.state!=='running')throw Error('Audio unavailable');const b=actx.createBuffer(1,audio.length,sampleRate);b.copyToChannel(audio,0);source=actx.createBufferSource();source.buffer=b;const gain=actx.createGain();gain.gain.value=.82;source.connect(gain).connect(actx.destination);source.playbackRate.value=.94;source.onended=()=>{source=null;endVoice(key)};source.start();engine='chibi';describe('chibi-tts（mio） ／ 朗読中');return}catch{if(key!==token)return}}
const voice=synth?.getVoices().find(v=>/^ja\b/i.test(v.lang));if(voice){engine='browser';const u=new SpeechSynthesisUtterance(script);u.lang='ja-JP';u.voice=voice;u.rate=.87;u.onend=()=>endVoice(key);u.onerror=()=>{if(key!==token)return;engine='none';endVoice(key);describe('端末の音声を開始できなかったため字幕のみ')};describe('端末の日本語音声 ／ chibi-tts接続不可');synth.speak(u)}else{engine='none';endVoice(key);finishAt=since+13;describe('音声が利用できないため字幕のみ')}}

function syncPlayback() {
  if(unitPause()){
    if(source) void actx?.suspend().catch(()=>{});
    else if(engine==='browser'&&speechAlive)synth?.pause();
    else if(speechAlive){stop();narrated=false;}
  }else if(audible){
    void actx?.resume().catch(()=>{});
    if(engine==='browser'&&speechAlive)synth?.resume();
    if(state==='read')void speak();
  }
}
$('listen').onclick=async()=>{
  audible=!audible;
  $('listen').textContent=audible?'消音':'聴く';
  $('listen').setAttribute('aria-pressed',String(audible));
  if(!audible){stop();narrated=false;describe('消音中');return;}
  if(engine==='none'||engine==='browser')engine='';
  try{actx??=new (window.AudioContext||window.webkitAudioContext)();await actx.resume();}catch{}
  if(!audible)return;
  synth?.getVoices();describe('音声をオン ／ 次の朗読から');
  if(state==='read'&&!unitPause())void speak();
};
$('pause').onclick=()=>{
  paused=!paused;$('pause').textContent=paused?'再開':'一時停止';
  $('pause').setAttribute('aria-pressed',String(paused));
  syncPlayback();
};
$('next').onclick=()=>next();
$('closed-book').onclick=()=>{
  if(state==='close'){next();$('title').focus({preventScroll:true});}
  else if(state==='walk')setState('read');
};
$('close').onclick=closeBook;
$('full').onclick=()=>{
  if(document.fullscreenElement)void document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>describe('このブラウザでは全画面表示を開始できません'));
  else describe('このブラウザでは全画面表示を利用できません');
};
$('card-button').onclick=()=>{
  if(card.open)return;
  updateCard(true);
  card.showModal();
  syncPlayback();
};
card.addEventListener('close',syncPlayback);
document.addEventListener('keydown',(event)=>{
  if(event.key==='Escape'&&!card.open&&!event.defaultPrevented&&state==='read')closeBook();
});
$('book-copy').addEventListener('scroll',()=>{
  if(state==='read')finishAt=Math.max(finishAt,since+8);
},{passive:true});

updateCard();
displayCollection();
void updateStatistics();
void fillRandom();
function frame(now){
  const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;
  if(!unitPause()&&!document.hidden){
    clock+=dt;since+=dt;
    if(state==='walk'&&since>=(chapter===0?7:5))setState('read');
    else if(state==='read'&&(speechAlive?since>95:since>=Math.max(16,finishAt||Math.max(23,current[3].length/9+1))))closeBook();
    else if(state==='close'&&since>=2.5)next(false);
  }
  drawRoom(clock);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
