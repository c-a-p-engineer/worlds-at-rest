// Local, metadata-free photo derivatives. Attribution and license: SOURCES.md.
export const photoPaths=['./assets/alps-day.webp','./assets/alps-dawn.webp','./assets/ocean-clouds.webp'];
export const photoAspects=[1960/915,1800/1344,1800/1200];
export function openness(t,ctx){
 const q=Math.max(0,Math.min(1,((1+Math.sin(t*.043-.89))/2-.32)/.54));
 return q*q*(3-2*q);
}
export function photoTone(ctx){return ctx.night?[.28,.36,.56]:ctx.dusk?[1.01,.81,.68]:[1.0,1.0,1.0]}
export function canvasPhotos(){
 if(typeof Image==='undefined')return null;
 return photoPaths.map(path=>{const im=new Image();im.decoding='async';im.src=path;return im});
}
export function drawPhotos(c,im,ctx,w,h,t){
 if(!im)return 0;
 const m=ctx.dusk||ctx.night?1:0,main=im[m],sea=im[2],ready=x=>x.complete&&x.naturalWidth>0;
 if(!ready(main)&&!ready(sea))return 0;
 const blend=ready(sea)?(ready(main)?openness(t,ctx):1):0;
 const drift=Math.sin(t*.040),roll=Math.sin(t*.038)*.014;
 c.save();c.translate(w*.5,h*.5);c.rotate(roll);
 c.filter=ctx.night?'saturate(.64) brightness(.38) hue-rotate(16deg)':ctx.dusk?'saturate(.89) brightness(.95)':'saturate(.93)';
 function plate(image,amount,index){
  if(!ready(image)||amount<=.001)return;
  const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)*1.25;
  const sw=scale*image.naturalWidth,sh=scale*image.naturalHeight;
  const y=(index===1?-.034:index===2?.002:.022)*h;
  c.globalAlpha=amount;
  c.drawImage(image,-sw*.5+drift*(sw-w)*.20,-sh*.5+y+Math.cos(t*.037)*(sh-h)*.09,sw,sh);
 }
 if(ready(main))plate(main,1,m);
 plate(sea,blend,2);
 c.restore();
 return 1;
}
