import {initOceanScene} from './ocean-scene.mjs?v=13';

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
  food: {label:'食と発酵',mark:'♨',books:[
    ['パンがふくらむ理由','パン','発酵させるパンでは、酵母が糖を使って二酸化炭素を生み出します。生地に閉じ込められた気泡がふくらみ、焼き上がったパンの内側に小さな穴を残します。'],
    ['牛乳がヨーグルトに','ヨーグルト','牛乳に乳酸菌を加えると、乳酸菌が乳糖から乳酸をつくります。酸が増えると牛乳のたんぱく質が集まって固まり、なめらかな食感になります。'],
    ['味噌ができるまで','味噌','味噌は大豆に麹と塩を合わせ、発酵・熟成させてつくります。麹に米を使う米味噌、麦を使う麦味噌などがあり、材料や熟成の違いが味に表れます。'],
  ]},
  travel: {label:'乗り物',mark:'↝',books:[
    ['新幹線のための線路','新幹線','東海道新幹線は一九六四年に東京と新大阪の間で開業しました。高速で列車を走らせるため、踏切がない専用の線路がつくられました。'],
    ['熱気球はどう浮く？','熱気球','袋の中の空気をバーナーで温めると、周囲の空気より密度が小さくなります。その差で気球は浮き、空気を冷ましたり逃がしたりして高度を下げます。'],
    ['帆船は風を受けて進む','帆船','帆船は風の向きに合わせて帆の角度を変えます。風上に向かうときは、風に真っすぐ逆らう代わりに、斜めに進む向きを交互に変えます。'],
  ]},
  landforms: {label:'地形と風景',mark:'△',books:[
    ['川がつくる三角州','三角州','川が海や湖に入ると、水の流れがゆるくなります。運ばれてきた砂や泥がたまり、長い時間をかけて河口の周りに低い土地が広がります。'],
    ['風が砂丘をつくる','砂丘','風に運ばれた砂がたまると、砂丘ができます。風が当たる側から移動した砂は、風下の斜面に落ちるため、砂丘の形や位置は少しずつ変わります。'],
    ['フィヨルドの深い入り江','フィヨルド','昔の氷河が陸地を削り、深い谷をつくりました。氷が退いたあと、その谷に海水が入り込むと、切り立った斜面が両側に迫る細長い入り江になります。'],
  ]},
};
const allBooks=Object.entries(catalog).flatMap(([id,cat])=>cat.books.map(([title,wiki,text])=>[title,cat.label,wiki,text,id]));


const $ = (id) => document.getElementById(id);
const canvas = $('scene');
initOceanScene(canvas);
const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
let pictureCheck = null;

let last = performance.now(), since = 0, state = 'welcome';
let paused = false, audible = true, audioReady = false, audioStarting = false, actx, worker, pending = new Map(), job = 0, token = 0;
let source, speechAlive = false, narrationFailed = false, shown = 0;
let advanceOnReady=false;
const voiceStorageKey='worlds-at-rest.library.chibi-voice.v1';
const chibiVoices=new Set(['mio','yamato']);
let voice='mio';
try {
  const saved=localStorage.getItem(voiceStorageKey);
  if(chibiVoices.has(saved))voice=saved;
} catch {}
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
  history.set(key, { title, wiki, time: Date.now(), finished: history.get(key)?.finished===true });
  saveHistory();
  updateCard();
}

function saveHistory() {
  if (storageAvailable) {
    try { localStorage.setItem(storageKey, JSON.stringify([...history.values()])); }
    catch { storageAvailable = false; }
  }
}
function markCurrentFinished(){
  if(state!=='read'||!current)return;
  const item=history.get(titleKey(current[2]));
  if(item&&item.finished!==true){item.finished=true;saveHistory();updateCard();}
  updateCurrentProgress();
}
const completedExcerpts=()=>[...history.values()].filter(item=>item.finished===true).length;
const aggregateFraction=n=>stats.total===null?null:jaPercent.format(Math.min(1,n/stats.total));

function updateCard(renderRows = card.open) {
  const n=history.size, done=completedExcerpts(), fraction=aggregateFraction(done);
  $('progress-chip').textContent=jaNumber.format(done)+' 冊';
  $('reading-total').textContent=`抜粋を読了 ${jaNumber.format(done)} 冊${fraction===null?'':` ／ 全記事の ${fraction}`}`;
  const bottomFraction=fraction===null?(stats.loading?'割合を取得中':'割合を取得できません'):`Wikipedia全体の ${fraction}`;
  $('reading-total-bottom').textContent=`読了 ${jaNumber.format(done)}冊 ／ ${bottomFraction}`;
  $('card-percent').textContent=jaNumber.format(done)+' 冊 読了';
  $('card-count').textContent=fraction===null
    ? (stats.loading?'全記事に占める割合を取得中':'全記事に占める割合を取得できません')
    : `日本語版ウィキペディア全 ${jaNumber.format(stats.total)} 記事の ${fraction}`;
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
    li.append(link);
    if(item.finished===true){
      const done=document.createElement('span');done.className='reading-done';done.textContent='✓ 抜粋読了';li.append(done);
    }
    li.append(time);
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
const unitPause=()=>paused||card.open;
function setState(s) {
  const wasReading=state==='read', openingByKeyboard=document.activeElement===$('closed-book');
  clearPhoto();
  state=s;since=0;document.body.dataset.phase=s;
  if (wasReading && s!=='read' && page.contains(document.activeElement)) $('next').focus({preventScroll:true});
  page.classList.toggle('open',s==='read');
  page.inert=s!=='read';
  if(s==='read' && openingByKeyboard) $('title').focus({preventScroll:true});
  if(s!=='read'){updateCurrentProgress();return;}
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
  updateCurrentProgress();
  void showPhoto(wiki);
  if(audioReady&&audible&&!unitPause()) void speak();
  else if(audible&&!audioStarting)describe('本文を表示中 ／ 再生ボタンで朗読を始められます');
}

function stop() {
  token++;speechAlive=false;advanceOnReady=false;
  if(pending.size) {
    for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('cancelled'));}
    pending.clear();worker?.terminate();worker=null;
  }
  if(source){source.onended=null;try{source.stop()}catch{}source=null;}
  if(bookCue){try{bookCue.stop()}catch{}bookCue=null;}
  cancelSegment?.();cancelSegment=null;highlight(null);
}
function next() {
  stop();
  const old=current;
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
  current=order[0];
  try {localStorage.setItem(categoryKey,category);} catch {}
  setState('read');
  if(!audible)describe((catalog[id]?.label||'おまかせ')+'の本を表示中');
  void fillRandom();
}
const reopenDelay=motion ? 0.05 : 0.38;
function closeBook() {
  if(state!=='read') return;
  stop();setState('close');describe('次の本を開きます');
}

function request(text){
  const active=worker??=new Worker('./voice.mjs?v=10',{type:'module'});
  active.onmessage=e=>{
    if(worker!==active)return;
    const p=pending.get(e.data.id);
    if(!p)return;
    pending.delete(e.data.id);clearTimeout(p.timer);
    e.data.error?p.reject(Error(e.data.error)):p.resolve(e.data);
  };
  active.onerror=()=>{
    if(worker!==active)return;
    for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('voice worker unavailable'));}
    pending.clear();active.terminate();worker=null;
  };
  return new Promise((resolve,reject)=>{
    const id=++job,timer=setTimeout(()=>{
      pending.delete(id);reject(Error('voice timeout'));
      if(worker===active&&!pending.size){active.terminate();worker=null;}
    },26000);
    pending.set(id,{resolve,reject,timer});
    active.postMessage({id,text,voice});
  });
}
let hold=false, secondsLeft=0, oldTimerText='', speechPlan=[], speechCursor=0, activeSentence=null;
let cancelSegment=null, bookCuePlayed=false, bookCue=null;
function prepareReading(title,text) {
  bookCuePlayed=false;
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
function updateCurrentProgress(){
  const summary=$('card-current');
  summary.hidden=state!=='read'||!current;
  if(summary.hidden)return;
  const done=history.get(titleKey(current[2]))?.finished===true;
  const total=Math.max(0,speechPlan.length-1);
  let label='抜粋の表示位置 0%';
  if(done)label='抜粋 100% 読了';
  else if(audioReady&&audible&&!narrationFailed&&total>0){
    const pct=Math.min(99,Math.floor(Math.max(0,speechCursor-1)*100/total));
    label=`抜粋の朗読 ${pct}%`;
  }else{
    const copy=$('book-copy'), pane=copy.getBoundingClientRect(), excerpt=$('excerpt').getBoundingClientRect();
    const pct=copy.scrollTop===0?0:Math.min(99,Math.floor(Math.max(0,pane.bottom-excerpt.top)*100/Math.max(1,excerpt.height)));
    label=`抜粋の表示位置 ${pct}%`;
  }
  if($('book-reading-progress').textContent!==label)$('book-reading-progress').textContent=label;
  const line=`『${current[0]}』：${label}`;
  if(summary.textContent!==line)summary.textContent=line;
  const button=$('mark-read');
  button.setAttribute('aria-disabled',String(done));
  const buttonLabel=done?'✓ 読了済み':'✓ 読み終えた';
  if(button.textContent!==buttonLabel)button.textContent=buttonLabel;
}
function updateTimer() {
  const text=hold?'開いたまま ／ 自動で閉じません':unitPause()?'カウント停止中':
    narrationFailed?'朗読の再試行待ち':speechAlive?'朗読が終わると次の本へ':advanceOnReady?'次の本を開きます':Math.ceil(secondsLeft)+' 秒で閉じます';
  if(oldTimerText!==text){$('book-timer').textContent=text;oldTimerText=text;}
}
function stillReading(key) { return key===token && state==='read' && audible; }
// One quiet cue, on the same clock as the speech buffer. Suspending the
// context pauses both, and skipping the book cancels both scheduled sources.
function queueBookCue(at) {
  const tone=actx.createOscillator(), envelope=actx.createGain();
  tone.type='sine';tone.frequency.value=880;
  envelope.gain.setValueAtTime(.0001,at);
  envelope.gain.exponentialRampToValueAtTime(.055,at+.012);
  envelope.gain.exponentialRampToValueAtTime(.0001,at+.17);
  tone.connect(envelope).connect(actx.destination);
  tone.onended=()=>{
    if(bookCue===tone)bookCue=null;
    tone.disconnect();envelope.disconnect();
  };
  tone.start(at);
  tone.stop(at+.18);
  bookCue=tone;
}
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
    const cancel=()=>resolve(false);
    cancelSegment=cancel;
    clip.onended=()=>{
      if(source!==clip || !stillReading(key)){resolve(false);return;}
      source=null;
      if(cancelSegment===cancel)cancelSegment=null;
      highlight(null);resolve(true);
    };
    try {
      const cue=!bookCuePlayed;
      const at=actx.currentTime+.006;
      clip.start(cue?at+.195:0);
      if(cue){
        bookCuePlayed=true;
        try{queueBookCue(at);}catch{ /* The cue never prevents narration. */ }
      }
      highlight(segment);describe(voice+' ／ 朗読中');
    }catch(error){source=null;cancelSegment=null;reject(error);}
  });
}
async function speak() {
  if(narrationFailed||!audioReady||!audible||unitPause()||state!=='read'||speechAlive||speechCursor>=speechPlan.length)return;
  const key=++token;
  speechAlive=true;
  updateTimer();
  while(speechCursor<speechPlan.length&&stillReading(key)&&!unitPause()){
    const segment=speechPlan[speechCursor];
    let completed=false;
    try {
      describe(voice+'の音声を準備中');
      completed=await playChibi(segment,key);
    } catch { /* Stay on the selected voice even when loading fails. */ }
    if(!stillReading(key))return;
    if(!completed){
      if(unitPause())break;
      narrationFailed=true;
      describe(voice+'を再生できません。再生ボタンで再試行できます。');
      syncAudioButton();
      break;
    }
    speechCursor++;
    if(speechCursor===speechPlan.length&&speechPlan.length>1)markCurrentFinished();
    else updateCurrentProgress();
  }
  if(!stillReading(key))return;
  speechAlive=false;
  if(speechCursor===speechPlan.length){
    secondsLeft=0;
    advanceOnReady=!hold;
    if(advanceOnReady&&!unitPause()&&!document.hidden){next();return;}
    describe(hold?'朗読終了 ／ 開いたまま':'朗読終了');
  }
  updateTimer();
}

function syncPlayback() {
  if(unitPause()){
    if(source) void actx?.suspend().catch(()=>{});
    else if(speechAlive)stop();
  }else if(audible){
    void actx?.resume().catch(()=>{});
    if(state==='read'){
      if(advanceOnReady&&!hold&&!document.hidden){next();return;}
      void speak();
    }
  }
  if(state==='read') updateTimer();
}
function syncAudioButton() {
  const label=audioStarting?'朗読を準備中':!audioReady?'朗読を開始':paused?'朗読と自動送りを再開':narrationFailed?'朗読を再試行':'朗読と自動送りを一時停止';
  const button=$('listen');
  button.dataset.transport=audioReady&&!paused&&!narrationFailed?'pause':'play';
  button.setAttribute('aria-label',label);
  button.title=label;
}
function activateNarration(){
  if(!audible||audioStarting||audioReady)return;
  audioStarting=true;syncAudioButton();
  let resume;
  // Unlock in the user gesture itself (required by mobile autoplay policies).
  try{actx??=new (window.AudioContext||window.webkitAudioContext)();resume=actx.resume();}catch{}
  Promise.resolve(resume).catch(()=>{}).finally(()=>{
    audioStarting=false;audioReady=true;syncAudioButton();updateCurrentProgress();
    if(audible && state==='read' && !unitPause())void speak();
  });
}
function beginReading(withNarration) {
  if(state!=='welcome')return;
  // Start AudioContext synchronously in this click, before an async boundary.
  if(withNarration)activateNarration();
  $('reading-welcome').hidden=true;
  setState('read');
  requestAnimationFrame(()=>{if(state==='read')$('title').focus({preventScroll:true});});
  if(!stats.loading&&stats.total===null)void updateStatistics();
  void fillRandom();
}
$('welcome-listen').onclick=()=>beginReading(true);
$('welcome-silent').onclick=()=>beginReading(false);
$('listen').onclick=()=>{
  if(!audioReady){activateNarration();return;}
  if(!paused&&narrationFailed){
    narrationFailed=false;syncAudioButton();
    void actx?.resume().catch(()=>{});
    if(state==='read'&&!unitPause())void speak();
    return;
  }
  paused=!paused;
  if(!paused)narrationFailed=false;
  syncAudioButton();
  syncPlayback();
};
const voiceChoice=$('voice-choice');
voiceChoice.value=voice;
voiceChoice.onchange=()=>{
  const selected=voiceChoice.value;
  if(!chibiVoices.has(selected)||voice===selected)return;
  stop();
  voice=selected;narrationFailed=false;
  try {localStorage.setItem(voiceStorageKey,voice);} catch {}
  syncAudioButton();
  if(state==='read'&&speechCursor>=speechPlan.length){
    speechCursor=0;
    secondsLeft=Math.max(secondsLeft,10);
  }
  if(audioReady&&audible){
    describe(unitPause()?voice+'を選択中 ／ 一時停止':voice+'を選択中');
    syncPlayback();
  }else if(state==='read')updateTimer();
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&advanceOnReady)syncPlayback();});
$('next').onclick=next;
$('category').value=category;
$('category').onchange=event=>{changeShelf(event.target.value);};
$('closed-book').onclick=()=>{
  if(state==='close'){next();$('title').focus({preventScroll:true});}
};
$('close').onclick=closeBook;
function shareToX(text){
  const intent=new URL('https://twitter.com/intent/tweet');
  intent.searchParams.set('text',text);
  intent.searchParams.set('url',new URL('./',location.href).href);
  window.open(intent.href,'_blank','noopener,noreferrer');
}
function shareReading(){
  const n=completedExcerpts(), fraction=aggregateFraction(n);
  let currentBook='';
  if(state==='read'&&current){
    const chars=Array.from(current[0].replace(/\s+/gu,' ').trim());
    const title=chars.length>60?chars.slice(0,59).join('')+'…':chars.join('');
    currentBook=`『${title}』を読書中。`;
  }
  const ratio=fraction===null?'':`日本語版Wikipedia全記事の${fraction}。`;
  shareToX(`${currentBook}海を望む読書席で、抜粋を${jaNumber.format(n)}冊読了。${ratio}`);
}
for(const id of ['share-reading','share-bottom','share-card'])$(id).onclick=shareReading;
$('mark-read').onclick=markCurrentFinished;

$('hold-book').onclick=()=>{
  hold=!hold;$('hold-book').setAttribute('aria-pressed',String(hold));
  if(!hold&&audible&&speechCursor===speechPlan.length&&!unitPause()&&!document.hidden){next();return;}
  updateTimer();
};
$('full').onclick=()=>{
  if(document.fullscreenElement)void document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>describe('このブラウザでは全画面表示を開始できません'));
  else describe('このブラウザでは全画面表示を利用できません');
};
$('card-button').onclick=()=>{
  if(card.open)return;
  updateCurrentProgress();
  updateCard(true);
  card.showModal();
  syncPlayback();
};
card.addEventListener('close',syncPlayback);
document.addEventListener('keydown',(event)=>{
  if(event.key==='Escape'&&!card.open&&!event.defaultPrevented&&state==='read')closeBook();
});
$('book-copy').addEventListener('scroll',()=>{
  if(state==='read'&&!speechAlive){secondsLeft=Math.max(secondsLeft,8);updateTimer();updateCurrentProgress();}
},{passive:true});

function frame(now){
  const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;
  if(state!=='welcome'&&!unitPause()&&!document.hidden){
    since+=dt;
    if(state==='read'&&advanceOnReady&&!hold){next();}
    else if(state==='read'&&!hold&&!speechAlive&&!narrationFailed){secondsLeft=Math.max(0,secondsLeft-dt);if(secondsLeft===0)closeBook();}
    else if(state==='close'&&since>=reopenDelay)next();
  }
  if(state==='read')updateTimer();
  requestAnimationFrame(frame);
}
const bottomPanel=$('reading-controls');
function reserveBottomPanel(){
  const occupied=Math.ceil(window.innerHeight-bottomPanel.getBoundingClientRect().top);
  document.body.style.setProperty('--reading-footer-space',occupied+'px');
}
if(typeof ResizeObserver==='function')new ResizeObserver(reserveBottomPanel).observe(bottomPanel);
window.addEventListener('resize',reserveBottomPanel,{passive:true});
reserveBottomPanel();
updateCard();
void updateStatistics();
requestAnimationFrame(frame);
