import {initOceanScene} from './ocean-scene.mjs';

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
initOceanScene(canvas);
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
let pictureCheck = null;

let last = performance.now(), since = 0, state = 'init';
let paused = false, audible = true, audioReady = false, audioStarting = false, actx, worker, pending = new Map(), job = 0, token = 0;
let source, speechAlive = false, engine = '', shown = 0;
const narrationChoiceKey='worlds-at-rest.library.narration.v1';
let narrationChoice='chibi:mio', advanceOnReady=false;
try { narrationChoice=localStorage.getItem(narrationChoiceKey)||narrationChoice; } catch {}
const nativeVoices=()=> (synth?.getVoices()||[]).filter(v=>/^ja(?:[-_]|$)/i.test(v.lang));
function selectedNativeVoice() {
  const list=nativeVoices();
  if(!narrationChoice.startsWith('native:')) return list[0];
  return list.find(v=>v.voiceURI===narrationChoice.slice(7));
}
function renderVoiceChoices() {
  const voices=$('voice-choice');
  const items=[['chibi:mio','mio（chibi-tts）']];
  if(window.speechSynthesis)items.push(['native:auto','端末の日本語音声（自動）']);
  for(const v of new Map(nativeVoices().filter(v=>v.voiceURI).map(v=>[v.voiceURI,v])).values())items.push(['native:'+v.voiceURI,v.name+'（端末）']);
  if(!items.some(([id])=>id===narrationChoice)&&narrationChoice.startsWith('native:')) {
    items.push([narrationChoice,'前回選んだ音声（現在利用できません）']);
  }
  voices.replaceChildren(...items.map(([id,label])=>new Option(label,id)));
  voices.value=narrationChoice;
}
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
  history.set(key, { title, wiki, time: Date.now() });
  if (storageAvailable) {
    try { localStorage.setItem(storageKey, JSON.stringify([...history.values()])); }
    catch { storageAvailable = false; }
  }
  updateCard();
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
  token++;speechAlive=false;advanceOnReady=false;
  if(pending.size) {
    for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('cancelled'));}
    pending.clear();worker?.terminate();worker=null;
  }
  if(source){source.onended=null;try{source.stop()}catch{}source=null;}
  cancelSegment?.();cancelSegment=null;nativeUtterance=null;nativeStarted=false;
  synth?.cancel();highlight(null);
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
  const active=worker??=new Worker('./voice.mjs',{type:'module'});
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
    active.postMessage({id,text});
  });
}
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
    speechAlive?'朗読が終わると次の本へ':advanceOnReady?'次の本を開きます':Math.ceil(secondsLeft)+' 秒で閉じます';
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
    const cancel=()=>resolve(false);
    cancelSegment=cancel;
    clip.onended=()=>{
      if(source!==clip || !stillReading(key)){resolve(false);return;}
      source=null;
      if(cancelSegment===cancel)cancelSegment=null;
      highlight(null);resolve(true);
    };
    try {
      clip.start();
      engine='chibi';highlight(segment);describe('chibi-tts（mio） ／ 朗読中');
    }catch(error){source=null;cancelSegment=null;reject(error);}
  });
}
function playNative(segment,key) {
  const voice=selectedNativeVoice()||(narrationChoice==='native:auto'?null:!narrationChoice.startsWith('native:')?nativeVoices()[0]:null);
  if(!voice||!stillReading(key)||unitPause())return Promise.resolve(false);
  return new Promise(resolve=>{
    const u=new SpeechSynthesisUtterance(segment.text);
    nativeUtterance=u;nativeStarted=false;
    let settled=false;
    const finish=(ok)=>{
      if(settled)return;
      settled=true;
      clearTimeout(startTimeout);clearTimeout(endTimeout);
      u.onstart=u.onend=u.onerror=null;
      if(nativeUtterance===u){nativeUtterance=null;nativeStarted=false;cancelSegment=null;highlight(null);}
      resolve(ok && stillReading(key));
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
      describe(voice.name+'（端末） ／ 朗読中');
    };
    u.onend=()=>finish(true);
    u.onerror=()=>finish(false);
    try{synth.resume();synth.speak(u);}catch{finish(false);}
  });
}
async function speak() {
  if(!audioReady||!audible||unitPause()||state!=='read'||speechAlive||speechCursor>=speechPlan.length)return;
  const key=++token;
  // An explicit native voice never silently switches to a different selection.
  if(narrationChoice.startsWith('native:')&&engine!=='none')engine='browser';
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
      describe('この音声は再生できません。音声を切り替えるか、「朗読を再試行」を押してください。');
      syncAudioButton();
      break;
    }
    speechCursor++;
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
    else if(nativeUtterance&&nativeStarted)synth?.pause();
    else if(speechAlive)stop();
  }else if(audible){
    void actx?.resume().catch(()=>{});
    if(nativeUtterance&&nativeStarted)synth?.resume();
    if(state==='read'){
      if(advanceOnReady&&!hold&&!document.hidden){next();return;}
      void speak();
    }
  }
  if(state==='read') updateTimer();
}
function syncAudioButton() {
  $('listen').textContent=audioReady?(audible?(engine==='none'?'朗読を再試行':'消音'):'音声オン'):'朗読を開始';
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
  if(audible&&engine==='none'){
    engine='';syncAudioButton();
    void actx?.resume().catch(()=>{});
    if(state==='read'&&!unitPause())void speak();
    return;
  }
  audible=!audible;syncAudioButton();
  if(!audible){
    stop();secondsLeft=Math.max(secondsLeft,10);
    if(state==='read')updateTimer();describe('消音中');return;
  }
  if(engine==='none'||engine==='browser')engine='';
  void actx?.resume().catch(()=>{});
  if(state==='read'&&!unitPause()){if(speechCursor>=speechPlan.length)speechCursor=0;void speak();}
};
renderVoiceChoices();
synth?.addEventListener?.('voiceschanged',renderVoiceChoices);
$('voice-choice').onchange=event=>{
  const selected=event.target.value;
  if(!selected||selected===narrationChoice)return;
  stop();narrationChoice=selected;engine='';syncAudioButton();
  try { localStorage.setItem(narrationChoiceKey,selected); } catch {}
  // The selection is independent of mute, and replaces only the current sentence.
  if(audible){
    if(!audioReady)activateNarration();
    else if(state==='read'&&!unitPause()){
      void actx?.resume().catch(()=>{});
      void speak();
    }
  }
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&advanceOnReady)syncPlayback();});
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
};
$('close').onclick=closeBook;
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

setState('read');
void updateStatistics();
void fillRandom();
function frame(now){
  const dt=Math.max(0,Math.min(.15,(now-last)/1000));last=now;
  if(!unitPause()&&!document.hidden){
    since+=dt;
    if(state==='read'&&advanceOnReady&&!hold){next();}
    else if(state==='read'&&!hold&&!speechAlive){secondsLeft=Math.max(0,secondsLeft-dt);if(secondsLeft===0)closeBook();}
    else if(state==='close'&&since>=reopenDelay)next();
  }
  if(state==='read')updateTimer();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
