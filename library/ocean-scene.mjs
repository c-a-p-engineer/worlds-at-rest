import {paintCoastRocks} from './coast-mesh.mjs';
const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const rgb=(a,b,t)=>`rgb(${a.map((x,i)=>Math.round(mix(x,b[i],t))).join(',')})`;
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
function random(seed){
  let s=seed>>>0;
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}
const LUNATION_MS=29.530588*86400000;
// Rounded reference new moon; this is scenery, not a location-based ephemeris.
const REFERENCE_NEW_MOON=Date.UTC(2000,0,6,18,14);
const wrap=(x,period)=>((x%period)+period)%period;
export function skyAt(date=new Date(),hourOverride=null){
  const override=typeof hourOverride==='number'&&Number.isFinite(hourOverride);
  const hour=override?wrap(hourOverride,24):date.getHours()+date.getMinutes()/60+date.getSeconds()/3600;
  let at=date;
  if(override){
    at=new Date(date);
    at.setHours(Math.floor(hour),0,0,0);
    at.setMinutes((hour%1)*60);
  }
  const altitude=Math.sin((hour-6)*Math.PI/12);
  const phase=wrap((at.getTime()-REFERENCE_NEW_MOON)/LUNATION_MS,1);
  const illumination=(1-Math.cos(phase*2*Math.PI))/2;
  const transit=wrap(12+24*phase,24);
  const moonOffset=wrap(hour-transit+12,24)-12;
  const moonAltitude=Math.cos(moonOffset*Math.PI/12);
  const night=1-smooth(-.34,.01,altitude);
  const moonOpacity=smooth(.008,.07,illumination)*smooth(.015,.12,moonAltitude)*night;
  return {hour,day:smooth(-.21,.3,altitude),night,warm:1-smooth(.03,.42,Math.abs(altitude)),
    sun:clamp(altitude),moon:{phase,illumination,altitude:moonAltitude,opacity:moonOpacity,
      waxing:phase<.5,x:clamp(.5+moonOffset*.07,.08,.92)}};
}
export function initOceanScene(canvas,{hourOverride=null,dateOverride=null}={}){
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)return {destroy(){},render(){}};
  const media=globalThis.matchMedia('(prefers-reduced-motion: reduce)');
  const rng=random(7118);
  const stars=Array.from({length:64},()=>[rng(), rng()*.36, .35+rng()*1.1, .25+rng()*.65]);
  const flecks=Array.from({length:280},()=>[rng(),rng(),rng()]);
  let W=1,H=1,raf=0,dead=false,epoch=null,painted=-1;
  const path=(points)=>{c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)c.lineTo(x*W,y*H);else c.moveTo(x*W,y*H);}c.closePath();};
  const horizon=.43;
  function render(now=performance.now()){
    const sky=skyAt(dateOverride??new Date(),hourOverride);
    const {day,night,warm}=sky;
    const t=media.matches?0:(now-(epoch??=now))/1000;
    const g=c.createLinearGradient(0,0,0,H*horizon);
    g.addColorStop(0,rgb([11,24,54],[87,168,212],day));
    g.addColorStop(.72,rgb([39,57,92],[169,217,230],day));
    g.addColorStop(1,rgb([65,89,114],[249,191+Math.round((1-warm)*30),174+Math.round((1-warm)*33)],day));
    c.fillStyle=g;c.fillRect(0,0,W,H*horizon+1);
    if(night>.02){
      for(const [x,y,s,a] of stars){c.globalAlpha=night*a;c.fillStyle='#e2efff';c.beginPath();c.arc(x*W,y*H,s,0,Math.PI*2);c.fill();}
      c.globalAlpha=1;
    }
    const lightX=W*mix(.17,.83,clamp((sky.hour-6)/12));
    const isSun=sky.hour>=6&&sky.hour<18;
    const {moon}=sky;
    const cx=isSun?lightX:W*moon.x;
    const cy=H*(horizon-.035-(isSun?sky.sun:clamp(moon.altitude))*.32);
    const bodyOpacity=isSun?1:moon.opacity;
    if(bodyOpacity>.005){
      const glow=c.createRadialGradient(cx,cy,2,cx,cy,Math.min(W,H)*(isSun?.35:.19));
      glow.addColorStop(0,isSun?`rgba(255,198,130,${.28+.27*warm})`
        :`rgba(203,225,252,${.23*bodyOpacity*moon.illumination})`);
      glow.addColorStop(1,'rgba(198,220,254,0)');
      c.fillStyle=glow;c.fillRect(0,0,W,H*horizon);
      const r=Math.min(W,H)*(isSun?.024:.017);
      c.save();c.translate(cx,cy);c.globalAlpha=bodyOpacity;c.fillStyle=isSun?'#fff4ce':'#e2edfb';c.beginPath();
      if(isSun)c.arc(0,0,r,0,2*Math.PI);
      else{
        // Draw the lit side only: its second boundary is the phase terminator.
        c.scale(moon.waxing?1:-1,1);
        const terminator=(1-2*moon.illumination)*r*4/3;
        c.arc(0,0,r,-Math.PI/2,Math.PI/2);
        c.bezierCurveTo(terminator,r,terminator,-r,0,-r);c.closePath();
      }
      c.fill();c.restore();
    }
    // Painted streaks, not hard geometric cloud cards.
    for(let i=0;i<4;i++){
      const x=((.23+i*.27+t*(.0019+i*.00027))%1.35-.10)*W;
      const y=(.10+i*.053)*H;
      const cloud=c.createRadialGradient(x,y,0,x,y,W*.20);
      cloud.addColorStop(0,`rgba(242,238,229,${.11+.20*day})`);cloud.addColorStop(1,'rgba(242,238,229,0)');
      c.save();c.translate(0,y*.86);c.scale(1,.14);c.fillStyle=cloud;c.fillRect(x-W*.22,y-W*.22,W*.44,W*.44);c.restore();
    }
    const water=c.createLinearGradient(0,H*horizon,0,H*.92);
    water.addColorStop(0,rgb([55,86,117],[113,184,200],day));
    water.addColorStop(.18,rgb([26,69,103],[39,132,160],day));
    water.addColorStop(1,rgb([12,39,73],[17,100,126],day));
    c.fillStyle=water;c.fillRect(0,H*horizon,W,H*(1-horizon));
    // The bands converge at the horizon; individual whitecaps break up instead of drawing stripes.
    for(let row=0;row<36;row++){
      const q=(row+1)/36, spread=q*q, y=horizon+.47*spread;
      for(let j=0;j<18;j++){
        const x=(j+.5+.35*Math.sin(row*7.63+j*15.27))/18;
        const phase=row*2.3+j*3.7, swell=Math.sin(phase+t*(.49+q*.7));
        const d=(spread*.014+.0017)*(1.2+.72*Math.sin(phase*.71));
        const yy=y+swell*(.0009+.005*q);
        const a=(.022+.14*q)*(.66+.34*day)*(.54+.46*swell*swell);
        c.beginPath();c.moveTo((x-d)*W,yy*H);
        c.quadraticCurveTo(x*W,(yy-.0015-.0023*q)*H,(x+d)*W,(yy+.0006*q)*H);
        c.lineWidth=.38+1.22*spread;
        c.strokeStyle=`rgba(167,218,222,${a})`;c.stroke();
      }
    }
    // Air haze gently softens the hard boundary between sky and sea.
    const air=c.createLinearGradient(0,H*(horizon-.018),0,H*(horizon+.025));
    air.addColorStop(0,'rgba(199,221,220,0)');
    air.addColorStop(.42,`rgba(199,221,220,${.06+.28*day})`);
    air.addColorStop(1,'rgba(199,221,220,0)');
    c.fillStyle=air;c.fillRect(0,H*(horizon-.018),W,H*.043);
    for(let i=0;i<24&&(isSun||bodyOpacity>.005);i++){
      const z=i/24, x=cx+(Math.sin(i*32.7+t*.9)*W*.047)*z;
      const y=H*(horizon+.27*z*z);
      c.fillStyle=`rgba(${isSun?'255,224,163':'196,222,255'},${(.045+.16*z)*(1-z*.62)*(isSun?1:bodyOpacity*moon.illumination)})`;
      c.fillRect(x-W*.016*z,y,W*(.013+.058*z),.45+z*H*.004);
    }
    // Layered coastal bluff. Clear sightline occupies the top 72% of the screen.
    path([[0,.82],[.11,.79],[.24,.77],[.38,.78],[.52,.83],[.67,.80],[.85,.73],[1,.71],[1,1],[0,1]]);
    c.fillStyle=rgb([34,50,55],[112,132,93],day);c.fill();
    path([[0,.85],[.16,.84],[.31,.83],[.46,.85],[.54,.88],[.72,.85],[.88,.78],[1,.76],[1,1],[0,1]]);
    const grass=c.createLinearGradient(0,H*.75,0,H);
    grass.addColorStop(0,rgb([27,58,52],[110,156,75],day));
    grass.addColorStop(1,rgb([11,33,36],[44,92,55],day));
    c.fillStyle=grass;c.fill();
    paintCoastRocks(c,W,H,day,warm,lightX);
    for(const [x,y,s] of flecks){
      const edge=.851-.085*smooth(.72,1,x), py=edge+y*(1-edge);
      const dir=(s-.5)*.027+Math.sin(t*.75+x*13+y*3)*.004;
      const length=(.009+s*.041)*(.45+.6*y), width=(.00055+s*.0011)*(.6+y);
      c.beginPath();c.moveTo((x-width)*W,py*H);
      c.quadraticCurveTo((x+dir*.18)*W,(py-length*.60)*H,(x+dir)*W,(py-length)*H);
      c.quadraticCurveTo((x+dir*.46+width)*W,(py-length*.50)*H,(x+width)*W,py*H);
      c.closePath();
      c.fillStyle=rgb([24+34*s,50+33*s,44+12*s],[53+88*s,93+64*s,39+36*s],day);
      c.fill();
    }
  }
  function resize(){
    const dpr=Math.min(globalThis.devicePixelRatio||1,1.6);
    const rect=canvas.getBoundingClientRect();
    W=Math.max(1,rect.width);H=Math.max(1,rect.height);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);render();
  }
  function loop(now){
    if(dead)return;
    if(!document.hidden && now-painted>33){render(now);painted=now;}
    if(!media.matches)raf=requestAnimationFrame(loop);
  }
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
  const motionChange=()=>{cancelAnimationFrame(raf);render();if(!media.matches)raf=requestAnimationFrame(loop);};
  media.addEventListener('change',motionChange);
  const key=setInterval(()=>{if(media.matches&&!document.hidden)render();},30000);
  resize();if(!media.matches)raf=requestAnimationFrame(loop);
  return {render,destroy(){dead=true;cancelAnimationFrame(raf);clearInterval(key);resizeObserver.disconnect();media.removeEventListener('change',motionChange);}};
}
