import {canvasPhotos,drawPhotos} from './photos.js';
export function fallback({canvas,state,context}){
 const c=canvas.getContext('2d');if(!c)return false;
 const P=Math.PI;
 const layer=document.createElement('canvas');layer.width=416;layer.height=180;
 const lc=layer.getContext('2d'), pixels=lc.createImageData(layer.width,layer.height), d=pixels.data;
 const pictures=canvasPhotos();let cloudFrame=-1;
 const tilt=(t)=>Math.sin(t*.08)*.9;
 const c01=x=>Math.min(1,Math.max(0,x));const lerp=(a,b,t)=>a+(b-a)*t;const ease=x=>{const z=c01(x);return z*z*(3-2*z)};
 let seed=(context.seed||407)*31+71;const grid=new Float32Array(128*128);
 for(let i=0;i<grid.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;grid[i]=seed/4294967296}
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b,s=dx*dx*(3-2*dx),t=dy*dy*(3-2*dy);
  const k=(b&127)*128,m=((b+1)&127)*128;
  return lerp(lerp(grid[k+(a&127)],grid[k+((a+1)&127)],s),lerp(grid[m+(a&127)],grid[m+((a+1)&127)],s),t);
 }
 function fb(x,y){const v=noise(x,y);return .52*v+.27*noise(2.05*x+9.3,2.05*y+3.5)+.14*noise(4.19*x-7,4.19*y)+.07*noise(8.31*x,8.31*y+5)}
 function poly(points,col){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
 const tones=context.night?{top:'#112042',mid:'#3d567e',low:'#969eb6',air:'#8d9dbe',sun:[191,221,255],cloud:[178,197,222],sh:[50,70,110],water:['#425c79','#233c5b','#152643']}:
  context.dusk?{top:'#2b4b78',mid:'#b28e9b',low:'#ffd3a4',air:'#efbcab',sun:[255,211,153],cloud:[255,223,190],sh:[98,99,139],water:['#d09d99','#73839a','#435970']}:
  {top:'#1456a0',mid:'#5e99c7',low:'#c2dfe9',air:'#bed8e9',sun:[255,245,217],cloud:[244,251,253],sh:[112,154,187],water:['#acced9','#5a91ad','#286383']};
 function skies(w,h,t){
  let g=c.createLinearGradient(0,0,0,h*.70);g.addColorStop(0,tones.top);g.addColorStop(.58,tones.mid);g.addColorStop(1,tones.low);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  const sx=w*(.32+.026*Math.sin(t*.046)),sy=h*(context.dusk?.336:context.night?.246:.222),scale=Math.min(w,h),[r,gc,b]=tones.sun;
  function halo(rad,stops){const k=c.createRadialGradient(sx,sy,0,sx,sy,rad);for(const [f,a] of stops)k.addColorStop(f,'rgba('+r+','+gc+','+b+','+a+')');c.fillStyle=k;c.fillRect(sx-rad,sy-rad,rad*2,rad*2)}
  halo(scale*(context.night?.20:.55),[[0,.76],[.11,.30],[.4,.13],[1,0]]);halo(scale*.085,[[0,.95],[.12,.89],[.31,.36],[1,0]]);
  c.beginPath();c.arc(sx,sy,scale*(context.night?.012:context.dusk?.014:.010),0,P*2);c.fillStyle='rgb('+r+','+gc+','+b+')';c.fill();
  if(context.night)for(let i=0;i<98;i++){let x=((i*1709+373)%991)/991*w,y=((i*389+4)%509)/509*h*.48;c.fillStyle='rgba(224,235,249,.42)';c.fillRect(x,y,i%10===0?1.5:.8,i%10===0?1.5:.8)}
  for(let i=0;i<9;i++){
   const x=w*(.08+((i*69)%181)/200)+Math.sin(t*.014+i)*w*.014,y=h*(.20+((i*43)%137)/450),rad=w*(.14+i%5*.035);
   c.save();c.translate(x,y);c.scale(1,.055);c.rotate(.025);let v=c.createRadialGradient(0,0,0,0,0,rad);v.addColorStop(0,context.night?'#d7dcf021':'#fff8e837');v.addColorStop(1,'#fff0');c.fillStyle=v;c.fillRect(-rad,-rad,rad*2,rad*2);c.restore();
  }
 }
 function ground(w,h,t){
  const opening=ease((1+Math.sin(t*.058))/2),y=h*(.494-tilt(t)*.008);let sea=c.createLinearGradient(0,y,0,h);sea.addColorStop(0,tones.water[0]);sea.addColorStop(.52,tones.water[1]);sea.addColorStop(1,tones.water[2]);c.fillStyle=sea;c.fillRect(0,y,w,h-y);
  for(let i=1;i<=42;i++){const z=i/43,v=y+(h-y)*z*z;c.strokeStyle='rgba(236,246,252,'+(.03+.09*z*opening)+')';c.lineWidth=.6+z;c.beginPath();for(let j=0;j<=10;j++){let x=w*j/10,u=v+Math.sin(j*.78+t*.45+i*.22)*(1+z*4);j?c.lineTo(x,u):c.moveTo(x,u)}c.stroke()}
  const op=ease((opening-.38)/.62);
  for(let k=0;k<5;k++){
   const y0=h*(.555+k*.074),amp=h*(.057+k*.073),m=k*.27,shift=t*(.055+k*.053),ps=[[0,h]];
   for(let x=0;x<=w+5;x+=5){const a=(x/w)*8.2+shift;
    const shape=(.95*Math.sin(a*.83+k*.9)+.51*Math.sin(a*1.86-k*.27)+.31*Math.sin(a*3.74+.7)+.14*Math.sin(a*8.3)+.055*Math.sin(a*19.1))/1.74;
    const fade=1-ease((x/w-(.79-.52*op+k*.026))/.30);
    ps.push([x,y0-amp*(.14+Math.max(-.4,shape)) * fade*(1-.60*op)]);
   }
   const gx=w*(.63-.45*op+.043*k),blend=c.createLinearGradient(0,0,w,0);
   const palettes=context.night?['#8594ad','#687d99','#49637f','#324c69','#233953']:context.dusk?['#b6a3b1','#8d879c','#716e86','#5c657c','#405a71']:['#9bb5c7','#849fac','#668d99','#517483','#2d6575'];
   blend.addColorStop(0,palettes[k]);blend.addColorStop(c01(gx/w),palettes[k]);blend.addColorStop(Math.max(c01(gx/w)+.02,.98),'#0000');ps.push([w,h]);poly(ps,blend)
  }
 }
 function clouds(w,h,t,photo){
  const tick=Math.floor(t*10);const sw=layer.width,sh=layer.height;
  if(tick!==cloudFrame){
   cloudFrame=tick;const tt=tick*.1,u=t*.017;const open=(1+Math.sin(t*.066-.65))/2;
   const density=(context.weather==='雲海'?.401:context.weather==='霞'?.431:.460)-.054*open;
   const [sr,sg,sb]=tones.sh,[hr,hg,hb]=tones.cloud;
   for(let j=0;j<sh;j++){
    const y=j/(sh-1),z=1/(.095+y*.97),vz=z*3.55+u;
    for(let i=0;i<sw;i++){
     const a=(i/(sw-1)-.5)*3.42*z+u*.66;
     const n=fb(a,vz), lightFace=n-fb(a-.126,vz+.185);
     const cover=ease((n-density)/.20);
     const form=ease(.35+lightFace*4.1+(n-density)*.91);
     const cloudDark=(1-form)*(.72-.49*Math.exp(-y*2.9));
     const p=(j*sw+i)*4;
     d[p]=lerp(hr,sr,cloudDark);d[p+1]=lerp(hg,sg,cloudDark);d[p+2]=lerp(hb,sb,cloudDark);
     d[p+3]=255*Math.min(.94,(cover*.93+ease((n-density+.07)/.20)*.17))*ease(y/.105)*(.60+.33*open);
    }
   }
   lc.putImageData(pixels,0,0);
  }
  c.save();c.globalAlpha=photo?.36:1;c.drawImage(layer,0,h*(.465+.007*tilt(t)),w,h*.575);c.restore();
 }
 function flight(w,h,t){
  skies(w,h,t);ground(w,h,t);const real=drawPhotos(c,pictures,context,w,h,t);
  if(real){const px=w*(.335+.023*Math.sin(t*.040)),py=h*(context.dusk?.40:context.night?.24:.246),r=Math.min(w,h)*.32;const halo=c.createRadialGradient(px,py,0,px,py,r);halo.addColorStop(0,context.night?'#d9eaff42':'#fff7d93d');halo.addColorStop(.20,context.night?'#dadfff14':'#fff4d822');halo.addColorStop(1,'#fff0');c.fillStyle=halo;c.fillRect(px-r,py-r,r*2,r*2)}
  clouds(w,h,t,real)
 }
 let prev=0;
 function frame(now){if(now-prev>=26){
  prev=now;const t=state(now);const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio,1.5);
  if(canvas.width!==Math.round(w*p)||canvas.height!==Math.round(h*p)){canvas.width=Math.round(w*p);canvas.height=Math.round(h*p)}
  c.setTransform(p,0,0,p,0,0);flight(w,h,t)
 }requestAnimationFrame(frame)}
 requestAnimationFrame(frame);return true;
}
