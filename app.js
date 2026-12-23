import {photoPaths,photoAspects,photoTone,openness} from './photos.js';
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
 ambient(scene,shades[2],0x6b6b7d,when.night?1.5:2,shades[2]);scene.fog=new T.FogExp2(shades[1],when.weather==='霞'?.012:.005);
 const lightDir=V(-.38,when.dusk?.21:when.night?.4:.58,-.83).normalize();
 const celestial=new T.Color(when.night?0xb3d3ff:when.dusk?0xffcb9b:0xfff2ce);
 const textureLoader=new T.TextureLoader();
 const basePhoto=when.night||when.dusk?1:0, imgReady=[false,false], tone=photoTone(when);
 const matsize=new T.Vector2();
 const range=new T.Vector2(photoAspects[basePhoto],photoAspects[2]);
 const photoUniform={viewport:{value:matsize},photoA:{value:textureLoader.load(photoPaths[basePhoto],tex=>{tex.colorSpace=T.SRGBColorSpace;imgReady[0]=true})},
  photoB:{value:textureLoader.load(photoPaths[2],tex=>{tex.colorSpace=T.SRGBColorSpace;imgReady[1]=true})},useA:{value:0},useB:{value:0},photoMix:{value:0},roll:{value:0},aspect:{value:range},
  photoColor:{value:V(...tone)},slide:{value:0},photoOffset:{value:basePhoto===1?-.034:.022}};
 const sky=new T.Mesh(new T.SphereGeometry(390,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
   uniforms:{high:{value:new T.Color(shades[0])},horizon:{value:new T.Color(shades[1])},sun:{value:celestial},dir:{value:lightDir},...photoUniform},
   vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 p;uniform vec3 high,horizon,sun,dir;
    uniform vec2 viewport,aspect;uniform vec3 photoColor;uniform sampler2D photoA,photoB;
    uniform float photoMix,useA,useB,slide,roll,photoOffset;
    vec2 frameUV(vec2 v,float a,float offset){
     float screen=viewport.x/viewport.y;
     vec2 overscan=max(vec2(screen/a,a/screen),vec2(1.))*1.25;
     v=vec2(cos(roll)*v.x+sin(roll)*v.y,-sin(roll)*v.x+cos(roll)*v.y);
     return (v+vec2(-slide,offset))/overscan+.5;
    }

    void main(){
      vec3 view=normalize(p);float h=max(view.y,0.);float sc=pow(h,.58);
      float c=max(0.,dot(view,dir));float bloom=.30*pow(c,8.)+.25*pow(c,32.)+.38*pow(c,180.);
      float disc=smoothstep(.99947,.99979,c);
      vec3 skyColor=mix(horizon,high,sc);skyColor=mix(skyColor,sun,min(.76,bloom));skyColor=mix(skyColor,sun*1.15,disc);
      vec2 v=gl_FragCoord.xy/viewport-.5;
      if(useA>.5){vec3 A=texture2D(photoA,frameUV(v,aspect.x,photoOffset)).rgb*photoColor;
        skyColor=A+sun*bloom*.10;}
      if(useB>.5){vec3 B=texture2D(photoB,frameUV(v,aspect.y,.0)).rgb*photoColor;
        skyColor=mix(skyColor,B+sun*bloom*.08,photoMix);}
      gl_FragColor=vec4(skyColor,1.);
    #include <colorspace_fragment>
    }`}));
 sky.renderOrder=-10;scene.add(sky);
 if(when.night){let pts=[];for(let i=0;i<260;i++){const z=r()*2-1,a=r()*PI*2;pts.push(180*Math.sqrt(1-z*z)*Math.cos(a),Math.abs(175*z)+22,180*Math.sqrt(1-z*z)*Math.sin(a))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0xdbe9fa,size:.47,fog:false})))}
 const water=new T.Mesh(new T.PlaneGeometry(700,700),std(when.night?0x1f3952:0x387989,.65));water.rotation.x=-PI/2;scene.add(water);
 const land=new T.PlaneGeometry(390,390,91,91);land.rotateX(-PI/2);const pp=land.attributes.position;const cols=[];
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i),field=Math.sin(x*.082+z*.021)*Math.cos(z*.073)+.52*Math.sin(z*.119-x*.125)+.28*Math.sin(x*.23+z*.17);const valley=when.land==='渓谷'?Math.exp(-Math.pow((x-19*Math.sin(z*.023))/17,2))*16:0;const coast=65+16*Math.sin(z*.025)+(when.land==='海岸'?-17:when.land==='渓谷'?8:0);const cst=Math.max(0,(x-coast)*.95);const y=4+17*Math.max(0,(field+.6))**1.35-valley-cst;pp.setY(i,y);let c=new T.Color(y>25?0xd6dce1:y>16?0x777c79:y>7?0x526963:y>1?0x767a65:0x476e72);c.multiplyScalar(.76+r()*.24);cols.push(c.r,c.g,c.b)}
 land.setAttribute('color',new T.Float32BufferAttribute(cols,3));land.computeVertexNormals();const landscape=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:1}));scene.add(landscape);
 const floatClouds=`
   float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
   float valueNoise(vec2 p){
      vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash21(a),hash21(a+vec2(1,0)),f.x),mix(hash21(a+vec2(0,1)),hash21(a+vec2(1,1)),f.x),f.y);
   }
   float fb(vec2 p){return valueNoise(p)*.51+valueNoise(p*2.07+vec2(4.8,2.1))*.27+valueNoise(p*4.23+vec2(-1.8,8.4))*.15+valueNoise(p*8.21)*.07;}
 `;
 function cloudPlane(height,offset,coverage){
  const U={time:{value:0},coverage:{value:coverage},offset:{value:offset},opacity:{value:1},low:{value:new T.Color(when.night?0x47709c:when.dusk?0xb79fb9:0x86abc7)},white:{value:new T.Color(when.night?0xc2d0e6:when.dusk?0xffdec2:0xf6faff)},farColor:{value:new T.Color(shades[1])}};
  const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec3 world;void main(){vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 world;uniform float time,coverage,offset,opacity;uniform vec3 low,white,farColor;
   `+floatClouds+`
   void main(){
    vec2 q=world.xz*.066+vec2(offset+time*.035,time*.048);
    float n=fb(q);float f=smoothstep(coverage,coverage+.20,n);
    float light=clamp(.55+(n-fb(q+vec2(-.21,-.22)))*3.4+(n-coverage)*.72,0.,1.);
    float fog=smoothstep(90.,300.,distance(cameraPosition,world));
    vec3 color=mix(mix(low,white,light),farColor,fog*.70);
    float rim=1.-smoothstep(165.,229.,length(world.xz));
    gl_FragColor=vec4(color,(f*.91+smoothstep(coverage-.09,coverage+.085,n)*.10)*rim*opacity);
   #include <colorspace_fragment>
   }`
  });
  const o=new T.Mesh(new T.PlaneGeometry(500,500),m);o.rotation.x=-PI/2;o.position.y=height;scene.add(o);return U;
 }
 const density=when.weather==='雲海'?.40:when.weather==='霞'?.445:.48;
 const banks=[cloudPlane(13.3,2.3,density-.022),cloudPlane(19.6,7.7,density+.032),cloudPlane(23.7,18.1,density+.13)];
 function updateFlight(t){const a=t*.058,R=88,center=32;
  const route=q=>V(center+Math.sin(q)*R,41+Math.sin(q*2)*8+3*Math.cos(q),Math.cos(q)*66);
  const p=route(a),ahead=route(a+.024);cam.position.copy(p);cam.position.y+=1;
  const tangent=ahead.clone().sub(p).normalize();
  const facing=cam.position.clone().addScaledVector(tangent,30).add(V(0,.4,0));cam.lookAt(facing);cam.rotateZ(-.045*Math.sin(a*.83));
  sky.position.copy(cam.position);ren.getDrawingBufferSize(matsize);
  const photo=imgReady[0]||imgReady[1];water.visible=!photo;landscape.visible=!photo;
  photoUniform.useA.value=Number(imgReady[0]);photoUniform.useB.value=Number(imgReady[1]);photoUniform.photoMix.value=imgReady[0]?openness(t,when):1;
  photoUniform.slide.value=Math.sin(t*.040)*.057;photoUniform.roll.value=Math.sin(t*.038)*.014;
  for(const b of banks){b.time.value=t;b.opacity.value=photo?.31:1}updateHud(t,tangent,p.y)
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
  const {fallback}=await import('./fallback.js?v=photoplates02');
  // WebGL may already have reserved the original canvas before failing.
  const old=$('world'),canvas=old.cloneNode(false);old.replaceWith(canvas);
  if(!fallback({canvas,context:when,state(now){const dt=last?Math.min(.25,(now-last)/1000):0;last=now;if(!paused)age+=Math.max(0,dt);updateHud(age,null,41+8*Math.sin(age*.11));return age}}))throw new Error('Canvas unavailable');
 }catch{error.hidden=false}
});
