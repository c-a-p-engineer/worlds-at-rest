const catalog = {
  space: {label:'宇宙', mark:'✶', books:[
    ['木星のオーロラ','木星','木星にもオーロラがあります。地球と同じように極の近くが光りますが、木星では、火山活動が盛んな衛星イオから来た粒子も、その光に関わっています。'],
    ['月の海','月の海','月の暗い模様は、昔から「海」と呼ばれてきました。水がたまっているのではなく、広く流れた溶岩が冷えて固まった平原です。'],
    ['土星の環','土星の環','土星の環は一枚の板ではありません。大きさの異なる氷や岩の粒が、土星のまわりをそれぞれ回っています。太陽の光がその粒に反射して、地球からも輪に見えます。'],
  ]},
  life: {label:'いきもの',mark:'❦',books:[
    ['シーラカンス','シーラカンス','長いあいだ化石で知られていたシーラカンス。生きた仲間が見つかったのは、一九三八年、南アフリカ沖のことでした。肉厚な付け根をもつひれが特徴です。'],
    ['渡りをする蝶','オオカバマダラ','北アメリカのオオカバマダラは、寒い季節を越すために何千キロも移動することがあります。春の北上は何世代かにまたがる、一匹では終わらない旅です。'],
    ['ミズクラゲ','ミズクラゲ','透き通った傘の中央には、花びらのような模様が四つ見えます。これは胃ではなく、生殖腺です。透明だからこそ体の内側まで見えるのです。'],
  ]},
  nature: {label:'地球・自然',mark:'❋',books:[
    ['光る海','夜光虫','夜の波が青白く光ることがあります。光を生むものの一つが、夜光虫という小さな生き物です。波で揺れたときなどに光るため、暗い海で波の形が浮かぶことがあります。'],
    ['琥珀','琥珀','昔の木から出た樹脂が、長い年月を経て固まったものです。なかに小さな虫や植物のかけらが残っていることがあります。透き通った石のようで、木が残した記録でもあります。'],
    ['雪の結晶','雪','雪の結晶には、六角形や六方向に枝が伸びる姿が見られます。気温や空気中の水分で成長の仕方が変わるため、同じ雪でもさまざまな形が混ざっています。'],
  ]},
  history: {label:'歴史',mark:'♜',books:[
    ['ロゼッタ・ストーン','ロゼッタ・ストーン','石に刻まれていたのは、内容が対応する三種類の文字です。その一つが研究者に読める古代ギリシャ語だったため、古代エジプトの文字の解読を進める手がかりになりました。'],
    ['江戸の五街道','五街道','東海道や中山道など、江戸を起点とする五本の街道は、旅人や荷物を遠くへ運ぶ道でした。街道沿いの宿場には、泊まる場所や、人馬を継ぎ立てる仕組みがありました。'],
    ['遣唐使の旅','遣唐使','日本から唐へ向かった使節には、僧や留学生も加わっていました。難しい航海の先で制度や学問を学び、書物や品々とともに新しい知識を持ち帰りました。'],
  ]},
  technology: {label:'科学・技術',mark:'⚙',books:[
    ['時計を動かす水晶','水晶振動子','電気を加えると、水晶の薄片を一定の周期で振動させられます。水晶時計はその振動を電気回路で数え、秒の基準にしています。'],
    ['光を送る繊維','光ファイバー','光ファイバーは、ガラスなどの細い線の中に光を通します。芯と外側で光の曲がり方が異なるため、曲がった線の中でも光を導けます。'],
    ['顕微鏡のレンズ','顕微鏡','光学顕微鏡は、観察する物に近いレンズで拡大した像をつくり、目に近いレンズでもう一度大きく見せます。二段階のレンズで、肉眼では見にくい細部が見えます。'],
  ]},
  culture: {label:'文化',mark:'❖',books:[
    ['浮世絵が刷り上がるまで','浮世絵','木版の浮世絵には、絵を描く人、版木を彫る人、紙に刷る人の仕事がありました。色の異なる版を順番に重ね、位置を揃えて一枚の絵に仕上げます。'],
    ['影絵の舞台','影絵','幕の後ろで光を当て、人形の影を客席側に映します。人形の切り抜きや動きだけで、登場する人物の表情や物語の場面が伝わります。'],
    ['和紙を漉く','和紙','水に分散させた植物の繊維を、すき網の上ですくって薄い層にします。乾くと繊維同士が重なり合い、薄くても破れにくい紙になります。'],
  ]},
};
const allBooks=Object.entries(catalog).flatMap(([id,cat])=>cat.books.map(([title,wiki,text])=>[title,cat.label,wiki,text,id]));


const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const g = canvas.getContext('2d', { alpha: false });
const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const synth = window.speechSynthesis;
const apiRoot = 'https://ja.wikipedia.org/w/api.php';
const wikiRoot = 'https://ja.wikipedia.org/wiki/';
const storageKey = 'worlds-at-rest.library-card.v1';
const categoryKey = 'worlds-at-rest.library-category.v1';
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
let paused = false, audible = true, audioReady = false, audioStarting = false, actx, worker, pending = new Map(), job = 0, token = 0;
let source, speechAlive = false, engine = '', shown = 0;
let randomBusy = false, randomRetryAt = 0;
const shuffle = (id) => allBooks.filter((book)=>id==='all'||book[4]===id).map((book)=>[book,Math.random()]).sort((a,b)=>a[1]-b[1]).map(item=>item[0]);
let category='all';
try {
  const saved=localStorage.getItem(categoryKey);
  if(Object.hasOwn(catalog,saved))category=saved;
} catch {}
let order=shuffle(category), shelfIndex=0, current=order[0];
const mobilePage=matchMedia('(max-width: 680px)');
function placePhoto() {
  $(mobilePage.matches?'mobile-photo':'left-photo').append($('book-photo'));
}
mobilePage.addEventListener('change',placePhoto);placePhoto();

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
  page.classList.remove('has-photo');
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
      $('book-photo').hidden=false;page.classList.add('has-photo');
    };
    img.onerror=()=>{if(alive())clearPhoto();};
    img.src=photo.image;
  } catch { /* A missing or unverifiable image leaves the book text-only. */ }
}

const bindingColors=['#ae635b','#789785','#b2975e','#a1778c','#628da3','#a77355','#8874a6','#7b9164','#a4876c','#9a5056'];
const cabinetColumns=6, cabinetRows=3, cabinetCapacity=cabinetColumns*cabinetRows;
let cabinetPage=Math.max(0,Math.ceil(history.size/cabinetCapacity)-1);
const landingBooks=new Set();
function binding(wiki, index) {
  // Stable decoration derived from this article, not re-randomized on each redraw.
  let sum=97+(index%23)*41;
  for(const chr of wiki)sum=(sum*31+chr.codePointAt(0))%100003;
  return {color:bindingColors[sum%bindingColors.length], height:(61+(sum%33))+'%',width:(55+(Math.floor(sum/17)%39))+'%'};
}
function displayCollection() {
  const total=history.size-(pendingShelf?1:0);
  const pageCount=Math.max(1,Math.ceil(total/cabinetCapacity));
  cabinetPage=Math.min(Math.max(0,cabinetPage),pageCount-1);
  const offset=cabinetPage*cabinetCapacity, entries=[...history.values()].slice(offset,offset+cabinetCapacity);
  const ledge=$('collection-books'), rows=document.createDocumentFragment();
  for(let r=0;r<cabinetRows;r++){
    const row=document.createElement('div');row.className='shelf-row';
    for(let c=0;c<cabinetColumns;c++){
      const i=r*cabinetColumns+c, index=offset+i, slot=document.createElement('div');
      slot.className='shelf-slot';slot.dataset.index=String(index);
      const record=index<total?entries[i]:null;
      if(record){
        const spine=document.createElement('span'), {color,height,width}=binding(record.wiki,index);
        spine.className='shelf-book'+(landingBooks.has(index)?' landing':'');slot.classList.add('filled');
        spine.style.setProperty('--book-c',color);
        spine.style.setProperty('--spine-h',height);
        spine.style.setProperty('--spine-w',width);
        slot.append(spine);
      }
      row.append(slot);
    }
    rows.append(row);
  }
  ledge.replaceChildren(rows);
  $('collection-count').textContent=jaNumber.format(total)+'冊';
  ledge.dataset.count=String(total);
  $('cabinet-nav').hidden=pageCount<=1;
  $('cabinet-page').textContent=(cabinetPage+1)+' / '+pageCount;
  $('cabinet-prev').disabled=cabinetPage===0;
  $('cabinet-next').disabled=cabinetPage===pageCount-1;
}
function shelveCurrent() {
  if(!pendingShelf)return;
  pendingShelf=false;
  const index=history.size-1, record=[...history.values()].at(-1);
  cabinetPage=Math.floor(index/cabinetCapacity);
  const canAnimate=!motion&&typeof page.animate==='function';
  if(canAnimate)landingBooks.add(index);
  displayCollection();
  if(!canAnimate)return;
  const selector='[data-index="'+index+'"] .shelf-book';
  const settle=()=>{
    landingBooks.delete(index);
    $('collection-books').querySelector(selector)?.classList.remove('landing');
  };
  const slot=$('collection-books').querySelector(selector)?.getBoundingClientRect();
  if(!slot){settle();return;}
  const box=page.getBoundingClientRect(), book=document.createElement('span');
  book.className='shelving-book';book.setAttribute('aria-hidden','true');
  book.style.setProperty('--book-c',binding(record.wiki,index).color);
  const x=box.x+box.width*.70-21.5, y=box.y+box.height*.55-29;
  const dx=(slot.x+slot.width/2-21.5)-x, dy=(slot.y+slot.height/2-29)-y;
  book.style.left=x+'px';book.style.top=y+'px';
  document.body.append(book);
  const animation=book.animate([
    {transform:'translate(0,0) rotate(-24deg) scale(1.18)',opacity:0},
    {transform:'translate('+dx*.34+'px,'+(dy*.4-25)+'px) rotate(-16deg) scale(.94)',opacity:1,offset:.25},
    {transform:'translate('+dx*.92+'px,'+(dy-5)+'px) rotate(1deg) scale('+Math.max(slot.width/41,.16)+','+Math.max(slot.height/57,.26)+')',opacity:1,offset:.88},
    {transform:'translate('+dx+'px,'+dy+'px) rotate(0) scale('+slot.width/43+','+slot.height/58+')',opacity:.88},
  ],{duration:820,easing:'cubic-bezier(.26,.68,.28,1)'});
  const finish=()=>{settle();book.remove();};
  animation.finished.then(finish,finish);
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

// Random shelf must offer something to learn beyond a title and a label.
function randomIntro(raw) {
  const parts=raw.replace(/\u00a0/g,' ').trim().match(/[^。！？]+(?:[。！？]+|$)/gu)||[];
  const normalize=s=>s.replace(/[（(][^）)]*[）)]/gu,'').replace(/\s/gu,'');
  const full=[];
  for(const part of parts){
    const line=part.trim();
    if(!/[。！？]$/u.test(line) || /^目次[。！？]?$/u.test(line)) continue;
    full.push(line);
    if(full.length===3)break;
  }
  const lead=normalize(full[0]||'');
  const hasDetail=full.slice(1).some(line=>normalize(line).length>=22)
    || (lead.length>=75 && !/^[^、。]{1,32}は、?日本の(?:小説家|作家|詩人|政治家|学者|俳優)で(?:ある|す)。$/u.test(lead));
  if(!hasDetail)return '';
  return full.join('\n');
}

async function fillRandom() {
  if (category!=='all' || randomBusy || randomBuffer.length >= 3 || Date.now() < randomRetryAt) return;
  randomBusy = true;
  const known = new Set([...history.keys(), ...allBooks.map((book)=>titleKey(book[2])),
    ...randomBuffer.map((book)=>titleKey(book[2])), titleKey(current[2])]);
  try {
    const query = await wikiQuery({
      generator:'random', grnnamespace:'0', grnlimit:'6', grnfilterredir:'nonredirects',
      prop:'extracts|pageprops', exintro:'1', explaintext:'1', exchars:'520', exlimit:'max', ppprop:'disambiguation',
    });
    for (const item of query.pages ?? []) {
      if (item.ns!==0 || item.missing || item.pageprops?.disambiguation!==undefined ||
          typeof item.title!=='string' || typeof item.extract!=='string') continue;
      const name = titleKey(item.title), excerpt = randomIntro(item.extract);
      if (!name || !excerpt || known.has(name)) continue;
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
  const compact=w<=680;
  const a=Math.min(w,h), x=w*(compact?.385:.5), ceiling=h*.16, floor=h*.70, inner=Math.min(w*(compact?.23:.26),a*.31);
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
  const rw=Math.min(w*(compact?.34:.39),a*.45), ry=h*.245, rh=h*.40, rx=x-rw/2;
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

  const fitting=$('collection-shelf').getBoundingClientRect();
  for(const side of [-1,1]) {
    c.save();
    if(side===1){
      // Cut an actual bay out of the public bookcase. This region is not laid over book spines.
      c.beginPath();
      c.rect(0,0,w,h);
      c.rect(fitting.left-2,fitting.top-2,fitting.width+4,fitting.height+4);
      c.clip('evenodd');
    }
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
    c.restore();c.restore();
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
  shown++;
  const [title,shelf,wiki,excerpt,theme]=current;
  $('book-emblem').textContent=catalog[theme]?.mark||'◇';
  page.dataset.theme=theme||'all';
  $('closed-book').dataset.theme=theme||'all';
  $('title').textContent=title;
  $('shelf').textContent=String(shown).padStart(2,'0')+' ／ '+shelf;
  prepareReading(title,excerpt);
  $('source').href=wikiRoot+encodeURIComponent(wiki);
  $('book-copy').scrollTop=0;
  recordOpened(title,wiki);
  void showPhoto(wiki);
  if(audioReady&&audible&&!unitPause()) void speak();
  else if(audible&&!audioStarting)describe('本文を表示中 ／ 「朗読を開始」で音声を有効にできます');
}

function stop() {
  token++;speechAlive=false;
  if(source){source.onended=null;try{source.stop()}catch{}source=null;}
  cancelSegment?.();cancelSegment=null;nativeUtterance=null;nativeStarted=false;
  synth?.cancel();highlight(null);
}
function next() {
  stop();
  const old=current;chapter++;
  if(category==='all' && randomBuffer.length)current=randomBuffer.shift();
  else {
    shelfIndex++;
    if(shelfIndex>=order.length){
      order=shuffle(category);shelfIndex=0;
      if(order[0]===old)[order[0],order[1]]=[order[1],order[0]];
    }
    current=order[shelfIndex];
  }
  setState('read');
  if(!audible)describe('消音中 ／ 本文を表示中');
  void fillRandom();
}
function changeShelf(id) {
  if(id===category || (id!=='all'&&!Object.hasOwn(catalog,id)))return;
  stop();
  category=id;shelfIndex=0;order=shuffle(category);
  if(order[0]===current && order.length>1)[order[0],order[1]]=[order[1],order[0]];
  current=order[0];chapter++;
  try {localStorage.setItem(categoryKey,category);} catch {}
  setState('read');
  if(!audible)describe((catalog[id]?.label||'おまかせ')+'の本を表示中');
  void fillRandom();
}
const reopenDelay=motion ? 0.18 : 0.72;
function closeBook() {
  if(state!=='read') return;
  stop();setState('close');describe('次の本を開きます');
}

function request(text){worker??=new Worker('./voice.mjs',{type:'module'});worker.onmessage=e=>{const p=pending.get(e.data.id);if(!p)return;pending.delete(e.data.id);clearTimeout(p.timer);e.data.error?p.reject(new Error(e.data.error)):p.resolve(e.data)};worker.onerror=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('voice worker unavailable'))}pending.clear();worker.terminate();worker=null};return new Promise((resolve,reject)=>{const id=++job,timer=setTimeout(()=>{pending.delete(id);reject(new Error('voice timeout'));if(!pending.size){worker?.terminate();worker=null}},26000);pending.set(id,{resolve,reject,timer});worker.postMessage({id,text})})}
const waitAfterVoice=3;
let hold=false, secondsLeft=0, oldTimerText='', speechPlan=[], speechCursor=0, activeSentence=null;
let nativeUtterance=null, nativeStarted=false, cancelSegment=null;
function prepareReading(title,text) {
  const target=$('excerpt');
  const pieces=text.match(/[^。！？!?\n]+(?:[。！？!?]+[」』】）”’]*)?|[。！？!?\n]+/gu)||[text];
  const fragments=pieces.join('')===text?pieces:[text];
  target.replaceChildren();
  speechCursor=0;
  speechPlan=[{el:$('title'),text:title+'。'}];
  for(const sentence of fragments){
    const span=document.createElement('span');
    span.className='sentence';span.textContent=sentence;
    target.append(span);
    if(/[\p{L}\p{N}]/u.test(sentence))speechPlan.push({el:span,text:sentence.trim()});
  }
  secondsLeft=Math.max(23,text.length/9+1);
  hold=false;oldTimerText='';
  $('hold-book').setAttribute('aria-pressed','false');
  updateTimer();
}
function highlight(segment) {
  activeSentence?.classList.remove('spoken-now');
  activeSentence=segment?.el||null;
  activeSentence?.classList.add('spoken-now');
  if(segment && segment.el.id!=='title') {
    const viewport=$('book-copy'), box=segment.el.getBoundingClientRect(), sc=viewport.getBoundingClientRect();
    if(box.y<sc.y+2||box.bottom>sc.bottom-9)
      viewport.scrollTop+=Math.max(box.y-sc.y-sc.height*.23,box.bottom-sc.bottom+9);
  }
}
function updateTimer() {
  const text=hold?'開いたまま ／ 自動で閉じません':unitPause()?'カウント停止中':
    speechAlive?'朗読後 '+waitAfterVoice+' 秒で閉じます':Math.ceil(secondsLeft)+' 秒で閉じます';
  if(oldTimerText!==text){$('book-timer').textContent=text;oldTimerText=text;}
}
function stillReading(key) { return key===token && state==='read' && audible; }
async function playChibi(segment,key) {
  if(!actx)throw Error('Web Audio unavailable');
  const reply=await request(segment.text);
  if(!stillReading(key)||unitPause())return false;
  if(!reply.audio?.length||actx.state!=='running')throw Error('Audio unavailable');
  const buffer=actx.createBuffer(1,reply.audio.length,reply.sampleRate);
  buffer.copyToChannel(reply.audio,0);
  return new Promise((resolve,reject)=>{
    const clip=actx.createBufferSource();
    const gain=actx.createGain();gain.gain.value=.82;
    clip.buffer=buffer;clip.connect(gain).connect(actx.destination);clip.playbackRate.value=.94;
    source=clip;
    cancelSegment=()=>resolve(false);
    clip.onended=()=>{
      if(source===clip)source=null;
      cancelSegment=null;highlight(null);resolve(stillReading(key));
    };
    try {
      clip.start();
      engine='chibi';highlight(segment);describe('chibi-tts（mio） ／ 朗読中');
    }catch(error){source=null;cancelSegment=null;reject(error);}
  });
}
function playNative(segment,key) {
  const voice=synth?.getVoices().find(v=>/^ja\b/i.test(v.lang));
  if(!voice||!stillReading(key)||unitPause())return Promise.resolve(false);
  return new Promise(resolve=>{
    const u=new SpeechSynthesisUtterance(segment.text);
    nativeUtterance=u;nativeStarted=false;
    const finish=(ok)=>{
      clearTimeout(startTimeout);clearTimeout(endTimeout);
      u.onstart=u.onend=u.onerror=null;
      if(nativeUtterance===u){nativeUtterance=null;nativeStarted=false;cancelSegment=null;}
      highlight(null);resolve(ok && stillReading(key));
    };
    let endTimeout;
    const startTimeout=setTimeout(()=>{finish(false);synth.cancel();},10000);
    cancelSegment=()=>finish(false);
    u.lang='ja-JP';u.voice=voice;u.rate=.87;
    u.onstart=()=>{
      if(!stillReading(key)){finish(false);return;}
      clearTimeout(startTimeout);nativeStarted=true;highlight(segment);
      // Browser engines occasionally fail to emit end. Do not expire speech while paused.
      const watchdog=()=>{if(unitPause()){endTimeout=setTimeout(watchdog,10000);return;}finish(false);synth.cancel();};
      endTimeout=setTimeout(watchdog,Math.max(20000,segment.text.length*330));
      describe('端末の日本語音声 ／ 朗読中');
    };
    u.onend=()=>finish(true);
    u.onerror=()=>finish(false);
    try{synth.resume();synth.speak(u);}catch{finish(false);}
  });
}
async function speak() {
  if(!audioReady||!audible||unitPause()||state!=='read'||speechAlive||speechCursor>=speechPlan.length)return;
  const key=++token;
  speechAlive=true;
  updateTimer();
  while(speechCursor<speechPlan.length&&stillReading(key)&&!unitPause()){
    const segment=speechPlan[speechCursor];
    let completed=false;
    if(engine!=='browser'&&engine!=='none'){
      try {
        describe('chibi-tts（mio）を準備中');
        completed=await playChibi(segment,key);
      } catch {
        if(!stillReading(key))return;
        engine='browser';
      }
    }
    if(!stillReading(key))return;
    if(!completed&&engine==='browser'&&!unitPause()) completed=await playNative(segment,key);
    if(!stillReading(key))return;
    if(!completed){
      if(unitPause())break;
      engine='none';
      secondsLeft=Math.max(secondsLeft,15);
      describe('音声が利用できないため本文のみ');
      break;
    }
    speechCursor++;
  }
  if(!stillReading(key))return;
  speechAlive=false;
  if(speechCursor===speechPlan.length){
    secondsLeft=waitAfterVoice;
    describe('朗読終了');
  }
  updateTimer();
}

function syncPlayback() {
  if(unitPause()){
    if(source) void actx?.suspend().catch(()=>{});
    else if(nativeUtterance&&nativeStarted)synth?.pause();
    else if(speechAlive)stop();
  }else if(audible){
    void actx?.resume().catch(()=>{});
    if(nativeUtterance&&nativeStarted)synth?.resume();
    if(state==='read')void speak();
  }
  if(state==='read') updateTimer();
}
function syncAudioButton() {
  $('listen').textContent=audioReady?(audible?'消音':'音声オン'):'朗読を開始';
  $('listen').setAttribute('aria-pressed',String(audioReady&&audible));
}
function activateNarration(){
  if(!audible||audioStarting||audioReady)return;
  audioStarting=true;
  let resume;
  // Unlock in the user gesture itself (required by mobile autoplay policies).
  try{actx??=new (window.AudioContext||window.webkitAudioContext)();resume=actx.resume();}catch{}
  synth?.getVoices();
  Promise.resolve(resume).catch(()=>{}).finally(()=>{
    audioStarting=false;audioReady=true;syncAudioButton();
    if(audible && state==='read' && !unitPause())void speak();
  });
}
$('listen').onclick=()=>{
  if(!audioReady){activateNarration();return;}
  audible=!audible;syncAudioButton();
  if(!audible){
    stop();secondsLeft=Math.max(secondsLeft,10);
    if(state==='read')updateTimer();describe('消音中');return;
  }
  if(engine==='none'||engine==='browser')engine='';
  void actx?.resume().catch(()=>{});
  if(state==='read'&&!unitPause()){if(speechCursor>=speechPlan.length)speechCursor=0;void speak();}
};
$('pause').onclick=()=>{
  paused=!paused;$('pause').textContent=paused?'再開':'一時停止';
  $('pause').setAttribute('aria-pressed',String(paused));
  syncPlayback();
};
$('next').onclick=()=>{activateNarration();next();};
$('category').value=category;
$('category').onchange=event=>{activateNarration();changeShelf(event.target.value);};
$('closed-book').onclick=()=>{
  activateNarration();
  if(state==='close'){next();$('title').focus({preventScroll:true});}
  else if(state==='walk')setState('read');
};
$('close').onclick=closeBook;
$('hold-book').onclick=()=>{hold=!hold;$('hold-book').setAttribute('aria-pressed',String(hold));updateTimer();};
$('full').onclick=()=>{
  if(document.fullscreenElement)void document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>describe('このブラウザでは全画面表示を開始できません'));
  else describe('このブラウザでは全画面表示を利用できません');
};
$('cabinet-prev').onclick=()=>{cabinetPage--;displayCollection();};
$('cabinet-next').onclick=()=>{cabinetPage++;displayCollection();};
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
  if(state==='read'&&!speechAlive){secondsLeft=Math.max(secondsLeft,8);updateTimer();}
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
    else if(state==='read'&&!hold&&!speechAlive){secondsLeft=Math.max(0,secondsLeft-dt);if(secondsLeft===0)closeBook();}
    else if(state==='close'&&since>=reopenDelay)next();
  }
  if(state==='read')updateTimer();
  drawRoom(clock);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
