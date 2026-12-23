export function fallback({canvas,state,context}){
 const c=canvas.getContext('2d');if(!c)return false;
 const P=Math.PI;
 function poly(points,col){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
 function lines(x,z,w,h,color){c.fillStyle=color;c.fillRect(x,z,w,h)}
 function gradient(w,h,a,b){let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)}
 function airplane(w,h,t){
  c.save();c.translate(w*.36,h*.65+Math.sin(t*.35)*h*.017);c.scale(Math.min(w,h)/1230,Math.min(w,h)/1230);c.rotate(.045+Math.sin(t*.25)*.16);
  poly([[-17,11],[-134,43],[-132,27],[-21,-17],[-7,-51],[0,-74],[7,-51],[21,-17],[132,27],[134,43],[17,11],[12,55],[-12,55]],'#bed5df');
  poly([[0,-72],[9,-27],[17,13],[12,55],[0,59]],'#849db4');poly([[-6,-52],[-8,-25],[7,-25],[6,-52],[0,-61]],'#315878');poly([[9,29],[25,42],[26,49],[9,44],[-26,49],[-25,42],[-9,29]],'#dd9a76');c.restore()
 }
 function flight(w,h,t){
  const colors=context.night?['#171d44','#67678b']:context.dusk?['#464569','#e9a387']:['#3678bb','#b9dce9'];
  gradient(w,h*.88,...colors);c.save();
  const sx=w*(.21+.035*Math.sin(t*.08)),sy=h*(context.dusk?.39:.23),r=Math.min(w,h)*.047;
  let g=c.createRadialGradient(sx,sy,r*.18,sx,sy,r*2.2);g.addColorStop(0,context.night?'#dae8f8':'#fff1c6');g.addColorStop(.43,context.night?'#dbe7fa35':'#fff1c670');g.addColorStop(1,'#ffe4a000');c.fillStyle=g;c.fillRect(sx-r*3,sy-r*3,r*6,r*6);
  if(context.night)for(let i=0;i<96;i++){let x=((i*1709+373)%991)/991*w,y=((i*389+4)%509)/509*h*.48;c.fillStyle='rgba(224,235,249,.58)';c.fillRect(x,y,i%7===0?2:1,i%7===0?2:1)}
  for(let k=0;k<4;k++){
   let y0=h*(.60+k*.122),freq=.007+k*.002,a=h*(.052+k*.071),ps=[[0,h]];
   const z=context.land==='海岸'?.72:context.land==='渓谷'?1.15:1;
   for(let x=0;x<=w+7;x+=7){let q=x*freq+t*(.13+k*.15);const open=(1+Math.cos(t*.058-1.6))*.5;const damp=1-.95*open**2;ps.push([x,y0-z*a*damp*(Math.sin(q*.73)+.48*Math.sin(q*2.13)+.28*Math.sin(q*3.51))/1.8])}
   ps.push([w,h]);const cf=context.night?['#536175','#435669','#374b5a','#273e47']:context.dusk?['#ab8d96','#887e8c','#5f6978','#344f5c']:['#a4b9c1','#889ea6','#5c827f','#376568'];poly(ps,cf[k]);
  }
  let clouds=context.weather==='晴れ'?17:context.weather==='霞'?24:45;
  for(let i=0;i<clouds;i++){let x=((i*177.1+w+t*(9+(i%4)*5))%(w*1.5))-w*.25,y=h*(.21+((i*79)%443)/690);let cr=w*(.09+(i%4)*.037);c.save();c.translate(x,y);c.scale(1,.16);let g=c.createRadialGradient(0,0,0,0,0,cr);g.addColorStop(0,context.night?'#c4d0ed5c':'#f8f9fb77');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(-cr,-cr,2*cr,2*cr);c.restore()}
  c.restore();airplane(w,h,t)
 }
 let prev=0;
 function frame(now){if(now-prev>=31){
  prev=now;const t=state(now);const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio,1.5);
  if(canvas.width!==Math.round(w*p)||canvas.height!==Math.round(h*p)){canvas.width=Math.round(w*p);canvas.height=Math.round(h*p)}
  c.setTransform(p,0,0,p,0,0);flight(w,h,t)
 }requestAnimationFrame(frame)}
 requestAnimationFrame(frame);return true;
}
