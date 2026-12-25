// Original low-poly geometry. Projected on Canvas so the scenery also works
// without WebGL or model downloads.
const clamp = x => Math.max(0, Math.min(1, x));
const faces = [
  [0,1,7,6],[1,2,8,7],[2,3,9,8],[3,4,10,9],[4,5,11,10],[5,0,6,11],
  [6,7,9],[7,8,9],[9,10,6],[10,11,6],
];

function rock(seed, sx, sy, size) {
  let s=seed;
  const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  const turn=rand()*Math.PI*2;
  const vertices=Array.from({length:12},(_,i)=>{
    const top=i>=6, a=i%6*Math.PI/3+turn+(top?.17:0);
    const r=(top?.69:1)*(.68+rand()*.39);
    return [Math.cos(a)*r,top?.36+rand()*.44:0,Math.sin(a)*r];
  });
  const polygons=faces.map(ids=>{
    const v=ids.map(i=>vertices[i]).reverse(), a=v[0], b=v[1], c=v[2];
    const u=b.map((x,i)=>x-a[i]), w=c.map((x,i)=>x-a[i]);
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    const length=Math.hypot(...n)||1;
    return {v,n:n.map(x=>x/length),z:v.reduce((z,p)=>z+p[2],0)/v.length,jitter:rand()*.2};
  }).sort((a,b)=>a.z-b.z);
  return {sx,sy,size,polygons};
}

const rocks=[
  rock(3,.094,.975,1.0),rock(11,.028,.989,.66),rock(88,.15,.982,.47),
  rock(700,.91,.869,.56),rock(17,.959,.851,.41),rock(197,.986,.821,.23),
];

export function paintCoastRocks(c,W,H,day,warm,lightX){
  const unit=Math.min(W*.10,H*.085);
  for(const {sx,sy,size,polygons} of rocks){
    const k=size*unit, x=sx*W, y=sy*H;
    c.beginPath();
    c.ellipse(x+(lightX<W*.5?.25:-.25)*k,y,k*1.05,k*.29,0,0,Math.PI*2);
    c.fillStyle='rgba(9,26,23,.35)';c.fill();
    for(const {v,n,jitter} of polygons){
      // The camera looks downward toward the water. Cull the unseen facets.
      if(n[1]*.36+n[2]*.93<=0)continue;
      const light=clamp(.38+jitter+n[1]*.31+n[0]*(lightX/W-.5)*.42-n[2]*.14);
      c.beginPath();
      v.forEach(([vx,vy,vz],i)=>{
        const px=x+k*vx,py=y+k*(vz*.36-vy*.93);
        if(i)c.lineTo(px,py);else c.moveTo(px,py);
      });
      c.closePath();
      c.fillStyle=`rgb(${Math.round(22+light*(36+day*100)+warm*day*12)},${Math.round(35+light*(39+day*81))},${Math.round(36+light*(40+day*62))})`;
      c.strokeStyle=c.fillStyle;c.lineWidth=.75;c.stroke();c.fill();
    }
  }
}
