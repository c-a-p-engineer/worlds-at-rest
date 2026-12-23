const $=id=>document.getElementById(id);
const pause=$('pause'),error=$('error'),screen=$('screen'),sound=$('sound'),hud=$('hud'),hudToggle=$('hud-toggle'),heading=$('heading'),altitude=$('altitude'),horizon=$('horizon');
hudToggle.onclick=()=>{hud.hidden=!hud.hidden;hudToggle.setAttribute('aria-pressed',String(!hud.hidden));hudToggle.blur();reveal()};
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,age=0,last=0,idle;
let hudTick=-1;function updateHud(t,v,y){if(Math.floor(t*5)===hudTick)return;hudTick=Math.floor(t*5);const h=v?(Math.atan2(v.x,-v.z)*180/Math.PI+360)%360:(90+t*3.3)%360;heading.value=String(Math.floor(h)).padStart(3,'0')+'°';altitude.value=Math.round(y*30).toLocaleString('ja-JP')+' m';horizon.setAttribute('transform','rotate('+(-5*Math.sin(t*.06))+' 130 45)')}
function reveal(){document.body.classList.remove('quiet');clearTimeout(idle);if(!paused)idle=setTimeout(()=>{if(!document.querySelector('.controls:focus-within'))document.body.classList.add('quiet')},4500)}
function button(){pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'再生':'一時停止'}
button();pause.onclick=()=>{paused=!paused;button();audioLevel();pause.blur();reveal()};
for(const evt of ['pointermove','pointerdown','keydown'])document.addEventListener(evt,reveal,{passive:true});
if(!document.documentElement.requestFullscreen)screen.hidden=true;
screen.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}screen.blur();reveal()};
document.addEventListener('fullscreenchange',()=>screen.textContent=document.fullscreenElement?'全画面を終了':'全画面');
reveal();
let audio,volume,soundOn=false;
function audioLevel(){
 if(volume&&audio){volume.gain.setTargetAtTime(soundOn && !paused && !document.hidden ? .10 : 0,audio.currentTime,.12);}
}
function soundLabel(){sound.setAttribute('aria-pressed',String(soundOn));sound.textContent=soundOn?'消音':'音を入れる'}
function makeAudio(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('no audio');
 audio=new C();const size=audio.sampleRate*5,b=audio.createBuffer(1,size,audio.sampleRate),f=b.getChannelData(0);
 let slow=0; for(let i=0;i<size;i++){slow=(slow+.035*(Math.random()*2-1))/1.035;const tail=Math.min(1,i/1024,(size-1-i)/1024);f[i]=slow*4*tail;}
 const noise=audio.createBufferSource();noise.buffer=b;noise.loop=true;
 const gust=audio.createBiquadFilter();gust.type='lowpass';gust.frequency.value=560;gust.Q.value=.45;
 const whir=audio.createOscillator();whir.type='sine';whir.frequency.value=55;
 const hum=audio.createGain();hum.gain.value=.042; volume=audio.createGain();volume.gain.value=0;
 noise.connect(gust).connect(volume);whir.connect(hum).connect(volume);volume.connect(audio.destination);
 noise.start();whir.start();
}
sound.onclick=async()=>{try{if(!audio)makeAudio();if(!soundOn)await audio.resume();soundOn=!soundOn;audioLevel();soundLabel()}catch{soundOn=false;soundLabel();sound.hidden=true}sound.blur();reveal()};
document.addEventListener('visibilitychange',audioLevel);soundLabel();
const fmt=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',month:'numeric',day:'numeric',hourCycle:'h23'});
const jst=()=>new Date(Date.now()+32400000);const rnd=()=>{let h=974129;return ()=>{h=Math.imul(1664525,h)+1013904223|0;return(h>>>0)/4294967296}};
const when=(()=>{const d=jst(),h=d.getUTCHours(),slot=Math.floor(h/3),seed=(d.getUTCDate()*31+d.getUTCMonth()*7+slot*47);return {h,slot,day:d.getUTCDate(),night:h<5||h>=19,dusk:h>=16&&h<19||h>=5&&h<7,weather:['晴れ','雲海','霞'][seed%3],land:['山岳','渓谷','海岸'][(seed>>1)%3],seed}})();
$('detail').textContent=when.land+'・'+when.weather+' ｜ '+fmt.format(new Date())+'（日本時間）';
async function init(){
 const T=await import('./three.module.js');
 const cv=$('world'),ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});
 ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.outputColorSpace=T.SRGBColorSpace;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();error.hidden=false;paused=true;button();audioLevel()});cv.addEventListener('webglcontextrestored',()=>{error.hidden=true});
 const cam=new T.PerspectiveCamera(53,1,.15,450);
 const resize=()=>{ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
 const r=rnd(), V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI;
 const std=(color,roughness=.82)=>new T.MeshStandardMaterial({color,roughness});const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity});
 const box=(w,h,d,mat,x,y,z,group)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m};
 const scene=new T.Scene();
 function ambient(s,sky,floor,p,lc){s.add(new T.HemisphereLight(sky,floor,p));const l=new T.DirectionalLight(lc,2);l.position.set(-9,16,11);s.add(l)}
 const shades=when.night?[0x191f47,0x676287,0xc3ccff]:when.dusk?[0x4c4569,0xffb68b,0xffd1a9]:[0x347ab8,0xc6e9f2,0xfff5df];
 ambient(scene,shades[2],0x6b6b7d,when.night?1.5:2,shades[2]);scene.fog=new T.FogExp2(shades[1],when.weather==='霞'?.016:.008);
 const sphere=new T.SphereGeometry(1,24,14);
 const sky=new T.Mesh(new T.SphereGeometry(390,32,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{high:{value:new T.Color(shades[0])},horizon:{value:new T.Color(shades[1])}},vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p; uniform vec3 high,horizon; void main(){float a=clamp(normalize(p).y*1.65+.15,0.,1.);gl_FragColor=vec4(mix(horizon,high,a),1.); #include <colorspace_fragment>\n}'.replace('; #',';\n#')}));scene.add(sky);
 const glow=new T.Mesh(sphere,basic(shades[2]));glow.position.set(-87,when.dusk?17:62,-140);glow.scale.setScalar(when.night?4:8);scene.add(glow);
 if(when.night){let pts=[];for(let i=0;i<260;i++){const z=r()*2-1,a=r()*PI*2;pts.push(180*Math.sqrt(1-z*z)*Math.cos(a),Math.abs(175*z)+22,180*Math.sqrt(1-z*z)*Math.sin(a))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0xdbe9fa,size:.47,fog:false})))}
 const water=new T.Mesh(new T.PlaneGeometry(700,700),std(when.night?0x1f3952:0x387989,.65));water.rotation.x=-PI/2;scene.add(water);
 const land=new T.PlaneGeometry(390,390,91,91);land.rotateX(-PI/2);const pp=land.attributes.position;const cols=[];
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i),field=Math.sin(x*.082+z*.021)*Math.cos(z*.073)+.52*Math.sin(z*.119-x*.125)+.28*Math.sin(x*.23+z*.17);const valley=when.land==='渓谷'?Math.exp(-Math.pow((x-19*Math.sin(z*.023))/17,2))*16:0;const coast=65+16*Math.sin(z*.025)+(when.land==='海岸'?-17:when.land==='渓谷'?8:0);const cst=Math.max(0,(x-coast)*.95);const y=4+17*Math.max(0,(field+.6))**1.35-valley-cst;pp.setY(i,y);let c=new T.Color(y>25?0xd6dce1:y>16?0x777c79:y>7?0x526963:y>1?0x767a65:0x476e72);c.multiplyScalar(.76+r()*.24);cols.push(c.r,c.g,c.b)}
 land.setAttribute('color',new T.Float32BufferAttribute(cols,3));land.computeVertexNormals();scene.add(new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1})));
 const cloudTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const z=c.getContext('2d'),g=z.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.4,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=g;z.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const cloud=new T.Group();scene.add(cloud);for(let i=0;i<(when.weather==='晴れ'?50:130);i++){const sm=new T.SpriteMaterial({map:cloudTexture,color:when.night?0x9fadd3:0xffffff,depthWrite:false,opacity:.38+r()*.35});const m=new T.Sprite(sm);m.position.set((r()-.5)*290,22+r()*27,(r()-.5)*290);m.scale.set(11+r()*28,3.3+r()*5,1);cloud.add(m)}
 const craft=new T.Group();scene.add(craft);const silver=std(0xe4ecf1,.4),accent=std(0xd26842),canopy=std(0x35597c,.19);
 function ell(sx,sy,sz,mat,x,y,z){let m=new T.Mesh(sphere,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);craft.add(m)}
 ell(.58,.29,2.32,silver,0,0,0);ell(.3,.22,.73,canopy,0,.22,-.63);
 function fin(pts,mat){let p=new T.Shape(pts.map(a=>new T.Vector2(...a)));let g=new T.ExtrudeGeometry(p,{depth:.065,bevelEnabled:false});let m=new T.Mesh(g,mat);m.rotation.x=-PI/2;craft.add(m);return m}
 fin([[0,.7],[2.9,-.15],[2.9,-.48],[.31,-.96],[0,-.96],[-.31,-.96],[-2.9,-.48],[-2.9,-.15]],silver);
 fin([[2.48,.0],[2.9,-.15],[2.9,-.48],[2.48,-.53]],accent);fin([[-2.48,0],[-2.9,-.15],[-2.9,-.48],[-2.48,-.53]],accent);
 const tail=fin([[0,.4],[.71,-.38],[.76,-.83],[0,-.74]],accent);tail.rotation.set(0,-PI/2,0);tail.position.set(0,.14,1.28);
 function updateFlight(t){const a=t*.058,R=88,center=32;
  const route=q=>V(center+Math.sin(q)*R,41+Math.sin(q*2)*8+3*Math.cos(q),Math.cos(q)*66);
  craft.position.copy(route(a));const ahead=route(a+.024);
  craft.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(craft.position,ahead,V(0,1,0)));craft.rotateZ(.10+Math.sin(a*1.1)*.09);
  const p=route(a);cam.position.copy(p);cam.position.y+=1;craft.visible=false;
  const tangent=ahead.clone().sub(craft.position).normalize();const right=tangent.clone().cross(V(0,1,0));
  const facing=cam.position.clone().addScaledVector(tangent,30).add(V(0,.4,0));cam.lookAt(facing);cam.rotateZ(-.045*Math.sin(a*.83));
  cloud.position.x=Math.sin(t*.023)*9;updateHud(t,tangent,craft.position.y)
 }
 setInterval(()=>{
  const d=jst();
  if(!paused&&(d.getUTCDate()!==when.day||Math.floor(d.getUTCHours()/3)!==when.slot))location.reload();
 },60000);
 function draw(now){const dt=last?Math.min(.045,(now-last)/1000):0;last=now;if(!paused)age+=Math.max(0,dt);updateFlight(age);ren.render(scene,cam);requestAnimationFrame(draw)}
 requestAnimationFrame(draw);
}
init().catch(async()=>{
 try{
  const {fallback}=await import('./fallback.js?v=cockpit01');
  // WebGL may already have reserved the original canvas before failing.
  const old=$('world'),canvas=old.cloneNode(false);old.replaceWith(canvas);
  if(!fallback({canvas,context:when,state(now){const dt=last?Math.min(.06,(now-last)/1000):0;last=now;if(!paused)age+=Math.max(0,dt);updateHud(age,null,41+8*Math.sin(age*.11));return age}}))throw new Error('Canvas unavailable');
 }catch{error.hidden=false}
});
