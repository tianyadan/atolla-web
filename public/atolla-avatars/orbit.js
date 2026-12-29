/* Orbit 4.0 public component API: new OrbitAvatar(el, options).setState(state). */
(function(global){
'use strict';
/* Small analytic ribbons: a 3D pose, projected into Canvas 2D. No WebGL or dependency. */
const TAU=Math.PI*2, SAMPLES=32;
// 采样角不随时间变化。所有头像共用同一圈坐标，帧内只算形变和透视。
const circleSamples=Array.from({length:SAMPLES+1},(_,index)=>{
 const angle=index/SAMPLES*TAU;
 return {angle,cos:Math.cos(angle),sin:Math.sin(angle)};
});
const RIBBONS=[
 {r:103,w:51,tilt:1.05,az:-.68,spin:.35,phase:.35,color:[75,139,246],edge:[189,228,255]},
 {r:103,w:60,tilt:.83,az:.94,spin:-.29,phase:2.1,color:[142,90,234],edge:[227,194,250]},
 {r:116,w:25,tilt:1.15,az:-.32,spin:.24,phase:4.3,color:[177,108,241],edge:[245,216,255]}
];
const BLOOM_RIBBONS=[
 {r:92,w:42,tilt:1.05,az:-.53,spin:.27,phase:.4,color:[255,125,190],edge:[255,225,239]},
 {r:93,w:45,tilt:.9,az:1.02,spin:-.24,phase:2.5,color:[201,113,251],edge:[255,217,249]},
 {r:103,w:23,tilt:1.21,az:-.24,spin:.22,phase:4.1,color:[232,150,250],edge:[255,226,242]}
];
const BLOOM={cx:157,cy:183,rx:105,ry:84,angle:.18,
 bow:{x:192,y:84},ribbons:BLOOM_RIBBONS};
// Orbit 2.0: the flagship folded glass petals are the actual silhouette, not an ellipse crop.
const ORBIT={cx:160,cy:165,rx:108,ry:100,angle:-.20,shaped:true,ribbons:RIBBONS};
// 耳机的命中范围沿用原始 320 × 320 坐标。Echo 只在原图轮廓内绘制反光。
const ECHO={shaped:true,
 ears:[{x:59,y:168,rx:40,ry:50,angle:-.10},{x:269,y:148,rx:29,ry:50,angle:-.17}]};
const PRISM_RIBBONS=[
 {r:100,w:45,tilt:1.03,az:-.61,spin:.29,phase:.4,color:[76,215,184],edge:[208,255,238]},
 {r:99,w:53,tilt:.88,az:1.01,spin:-.25,phase:2.1,color:[79,164,190],edge:[189,255,249]},
 {r:110,w:23,tilt:1.2,az:-.28,spin:.22,phase:4.2,color:[118,221,212],edge:[218,255,242]}
];
// Coordinates in the shared 320x320 logical canvas, aligned to the original art.
const PRISM={cx:160,cy:160,rx:111,ry:113,angle:-.20,ribbons:PRISM_RIBBONS,
 visor:{cx:177,cy:158,rx:101,ry:62,angle:-.24},
 lenses:{x:188,y:155,w:65,h:47,gap:19,angle:-.19}};
const SPARK_RIBBONS=[
 {r:103,w:49,tilt:1.06,az:-.66,spin:.39,phase:.48,color:[245,160,65],edge:[255,237,174]},
 {r:101,w:55,tilt:.88,az:.96,spin:-.34,phase:2.15,color:[255,196,92],edge:[255,249,220]},
 {r:108,w:27,tilt:1.22,az:-.24,spin:.28,phase:4.2,color:[199,142,232],edge:[255,229,193]}
];
const SPARK={cx:166,cy:155,rx:94,ry:101,angle:.13,ribbons:SPARK_RIBBONS,spark:true};
const DREAM_RIBBONS=[
 {r:88,w:38,tilt:1.0,az:-.55,spin:.18,phase:.4,color:[92,124,230],edge:[191,216,255]},
 {r:89,w:42,tilt:.88,az:.94,spin:-.16,phase:2.1,color:[116,117,240],edge:[209,214,255]},
 {r:96,w:20,tilt:1.22,az:-.24,spin:.14,phase:4.2,color:[84,173,236],edge:[189,237,255]}
];
const DREAM={cx:160,cy:160,rx:111,ry:106,angle:-.12,ribbons:DREAM_RIBBONS,dream:true};
// Expanded Family designs: geometry only, shared renderer and state vocabulary.
const CROWN={cx:160,cy:176,rx:105,ry:99,angle:-.20,shaped:true,ribbons:[
 {r:101,w:43,tilt:1.05,az:-.68,spin:.29,phase:.35,color:[227,197,147],edge:[255,248,220]},
 {r:100,w:48,tilt:.83,az:.94,spin:-.25,phase:2.1,color:[182,168,237],edge:[238,226,255]},
 {r:107,w:27,tilt:1.15,az:-.32,spin:.24,phase:4.3,color:[255,215,166],edge:[255,246,224]}
]};
const NEW_PROFILES={"sprout":{"cx":160,"cy":190,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[112,212,50],"edge":[186,234,157]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[35,161,113],"edge":[149,210,187]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[205,245,98],"edge":[231,250,180]}]},"nova":{"cx":160,"cy":171,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[255,108,83],"edge":[255,184,172]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[219,76,112],"edge":[238,169,186]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[255,187,100],"edge":[255,222,181]}]},"purr":{"cx":160,"cy":173,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[100,134,251],"edge":[181,197,253]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[170,118,242],"edge":[214,189,249]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[62,212,225],"edge":[162,234,241]}]},"luna":{"cx":160,"cy":170,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[87,98,236],"edge":[174,180,246]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[152,117,245],"edge":[206,189,250]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[180,218,251],"edge":[219,237,253]}]},"tide":{"cx":160,"cy":168,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[19,163,241],"edge":[142,211,248]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[29,217,222],"edge":[147,237,239]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[64,105,242],"edge":[163,183,249]}]},"ember":{"cx":160,"cy":174,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[254,114,38],"edge":[255,187,151]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[227,56,77],"edge":[242,159,170]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[255,191,91],"edge":[255,224,176]}]},"oasis":{"cx":160,"cy":167,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[201,129,242],"edge":[229,195,249]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[251,191,112],"edge":[253,224,186]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[249,148,186],"edge":[252,204,222]}]},"frost":{"cx":160,"cy":167,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[121,179,249],"edge":[191,219,252]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[164,152,244],"edge":[211,206,250]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[184,221,255],"edge":[221,239,255]}]},"aegis":{"cx":160,"cy":169,"rx":105,"ry":99,"angle":-0.2,"shaped":true,"ribbons":[{"r":101,"w":43,"tilt":1.05,"az":-0.68,"spin":0.29,"phase":0.35,"color":[104,148,207],"edge":[183,204,232]},{"r":100,"w":48,"tilt":0.83,"az":0.94,"spin":-0.25,"phase":2.1,"color":[173,187,224],"edge":[216,222,240]},{"r":107,"w":27,"tilt":1.15,"az":-0.32,"spin":0.24,"phase":4.3,"color":[125,191,236],"edge":[193,224,246]}]}};
const PROFILES={orbit:ORBIT,bloom:BLOOM,echo:ECHO,prism:PRISM,spark:SPARK,dream:DREAM,crown:CROWN,...NEW_PROFILES};
// Original art direction, not identity color. Chat avatars default to screen-right.
const NATIVE_FACING={orbit:"right",bloom:"left",echo:"right",prism:"right",spark:"right",dream:"right",crown:"right",sprout:"right",nova:"right",purr:"right",luna:"right",tide:"right",ember:"right",oasis:"right",frost:"right",aegis:"right"};
function rgba(c,a){return 'rgba('+c.join(',')+','+a+')'}
function curve(ctx,points,move=true){
 if(!points.length)return;
 if(move)ctx.moveTo(points[0].x,points[0].y);else ctx.lineTo(points[0].x,points[0].y);
 for(let i=1;i<points.length-1;i++){
  const a=points[i],b=points[i+1];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
 }
 const p=points[points.length-1];ctx.lineTo(p.x,p.y);
}
function projectBand(r,t,amount=1,profile=ORBIT,split=true){
 // The prior idle geometry completed a turn in ~35s; increase angular motion
 // without increasing frame rate or sample count.
 t*=2.2;
 // Azimuth rotates in one direction, never oscillates or reverses.
 // Precession and twist combine at different rates, changing the projected curve itself.
 const az=r.az+t*r.spin, tilt=r.tilt+.18*Math.sin(t*.49+r.phase),
  ca=Math.cos(az),sa=Math.sin(az),ct=Math.cos(tilt),st=Math.sin(tilt);
 const points=[];
 for(const {angle:a,cos:c,sin:s} of circleSamples){
  const swell=1+.095*Math.cos(a*2+t*.51+r.phase)+.065*Math.sin(3*a-t*.43);
  const radius=r.r*swell, width=r.w*(.39+.61*Math.sin(a*.5+t*.36+r.phase)**2);
  const twist=.40*Math.sin(a*2-t*.57+r.phase), t0=Math.cos(twist),t1=Math.sin(twist);
  const wave=8*Math.sin(2*a+t*.42+r.phase);
  const edge=k=>{
   const radial=radius+k*width*t0/2, lift=k*width*t1/2+wave;
   const x=c*radial,y=s*radial*ct-lift*st,z=s*radial*st+lift*ct;
   const p=1+z/760;
   return {x:profile.cx+(x*ca-y*sa)*p*amount,y:profile.cy+(x*sa+y*ca)*p*amount,z};
  };
  const outer=edge(1),inner=edge(-1);
  points.push({outer,inner,z:(outer.z+inner.z)/2});
 }
 // 贴图轮廓内只绘整条光带，不需要计算正反面的分割点和深度排序。
 if(!split)return [{r,points,all:points,az,profile}];
 // The ribbon is split at actual camera-plane crossings; endpoints are interpolated.
 const pieces=[];let current=[];
 const interp=(a,b)=>{const f=a.z/(a.z-b.z),mix=(p,q)=>({x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,z:0});return {outer:mix(a.outer,b.outer),inner:mix(a.inner,b.inner),z:0}};
 let front=points[0].z>=0;current.push(points[0]);
 for(let i=1;i<points.length;i++){
  const p=points[i],next=p.z>=0;
  if(next!==front){const p0=interp(points[i-1],p);current.push(p0);pieces.push({front,points:current,r});current=[p0];front=next;}
  current.push(p);
 }
 pieces.push({front,points:current,r});
 if(pieces.length>1&&pieces[0].front===pieces[pieces.length-1].front){
  const end=pieces.pop();pieces[0].points=end.points.concat(pieces[0].points.slice(1));
 }
 for(const p of pieces){p.depth=p.points.reduce((sum,v)=>sum+v.z,0)/p.points.length;p.az=az;p.all=points;p.profile=profile;}
 return pieces;
}
function paintPiece(ctx,p,liteShine=null){
 const r=p.r, pts=p.points;
 if(pts.length<2)return;
 const az=p.az, dx=Math.cos(az+.85),dy=Math.sin(az+.85),cx=p.profile.cx,cy=p.profile.cy;
 // Same longitudinal illumination on both halves, so their join does not flash.
 const gr=ctx.createLinearGradient(cx-140*dx,cy-140*dy,cx+140*dx,cy+140*dy);
 gr.addColorStop(0,rgba(r.edge,.62));
 gr.addColorStop(.15,rgba(r.color,.66));
 gr.addColorStop(.44,rgba(r.color,.19));
 gr.addColorStop(.66,rgba(r.color,.26));
 gr.addColorStop(.88,rgba(r.color,.69));
 gr.addColorStop(1,rgba(r.edge,.76));
 const row=f=>pts.map(v=>{
  // Smooth taper at the front/back depth crossing; hidden by the core when outside.
  let q=p.taper?Math.max(0,Math.min(1,v.z/32)):1;q=q*q*(3-2*q);
  const k=.5+(f-.5)*q;
  return {x:v.outer.x+(v.inner.x-v.outer.x)*k,y:v.outer.y+(v.inner.y-v.outer.y)*k};
 });
 // 轻量模式沿用原 SVG 的两层填充和细描边，一次构造路径即可完成三次绘制。
 const band=(start,end,style)=>{
  ctx.beginPath();
  curve(ctx,!p.taper&&start===0?pts.map(point=>point.outer):row(start));
  curve(ctx,(!p.taper&&end===1?pts.map(point=>point.inner):row(end)).reverse(),false);
  ctx.closePath();ctx.fillStyle=style;ctx.fill();
 };
 band(0,1,gr);
 if(liteShine){
  ctx.fillStyle=liteShine;ctx.fill();
  ctx.lineWidth=.85;ctx.strokeStyle=rgba(r.edge,.55);ctx.stroke();
  return;
 }
 const shine=ctx.createRadialGradient(cx-38,cy-84,4,cx-38,cy-84,116);
 shine.addColorStop(0,rgba(r.edge,.5));shine.addColorStop(.25,rgba(r.edge,.22));shine.addColorStop(1,rgba(r.edge,0));
 band(0,1,shine);
 // Narrow edge volumes, not separate moving lines: follow the continuous glass deformation.
 const gloss=ctx.createLinearGradient(cx+140*dy,cy-140*dx,cx-140*dy,cy+140*dx);
 gloss.addColorStop(0,rgba(r.edge,.72));gloss.addColorStop(.25,rgba(r.color,.22));gloss.addColorStop(.55,rgba(r.edge,.13));gloss.addColorStop(.83,rgba(r.edge,.34));gloss.addColorStop(1,rgba(r.edge,.82));
 band(0,.095,gloss);band(.095,.22,rgba(r.color,.12));band(.83,1,rgba(r.edge,.10));
 ctx.lineWidth=.95;ctx.strokeStyle=gloss;ctx.beginPath();curve(ctx,row(0));ctx.stroke();
 ctx.lineWidth=.55;ctx.strokeStyle=rgba(r.edge,.36);ctx.beginPath();curve(ctx,row(1));ctx.stroke();
}
// A short moving reflection follows the ACTUAL deforming ribbon, not a fixed
// circle. Two counter-moving arcs keep the shell visibly alive at 24–80px.
function flowArc(points,t,index){
 const n=points.length-1,dir=index===0?1:-1;
 const start=((t*.60*dir+.10+index*.43)%1+1)%1;
 const out=[];
 for(let i=0;i<=10;i++){
  const pos=((start+i/10*.24)%1)*n,k=Math.floor(pos),u=pos-k;
  const a=points[k],b=points[(k+1)%n];
  const edge=q=>({x:q.outer.x+(q.inner.x-q.outer.x)*.16,y:q.outer.y+(q.inner.y-q.outer.y)*.16});
  const x=edge(a),y=edge(b);
  out.push({x:x.x+(y.x-x.x)*u,y:x.y+(y.y-x.y)*u});
 }
 return out;
}
function flowIntensity(state){
 return ({idle:.90,thinking:1,working:1,replying:1,waiting:.72,success:1,error:.40,offline:0})[state]??.90;
}
function surfaceOpacity(state,p){
 const strength=({idle:.40,thinking:.48,working:.50,replying:.48,waiting:.34,success:.52,error:.25,offline:.17})[state]??.40;
 return p.dream?strength*.85:strength;
}
function flowStops(edge){
 const hot=edge.map(v=>Math.round(v*.50+255*.50));
 return [[0,edge,0],[.20,edge,.48],[.49,hot,.98],[.76,edge,.60],[1,edge,0]];
}
function paintSurfaceLights(ctx,groups,t,p,state,overlay=false){
 const intensity=flowIntensity(state);
 if(!intensity)return;
 ctx.save();ctx.globalCompositeOperation=overlay?'source-over':'source-atop';ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=0;i<2;i++){
  const points=flowArc(groups[i][0].all,t,i),a=points[0],b=points.at(-1);
  const gradient=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
  flowStops(p.ribbons[i].edge).forEach(([at,c,alpha])=>gradient.addColorStop(at,rgba(c,alpha)));
  ctx.strokeStyle=gradient;ctx.beginPath();
  if(overlay){
   ctx.moveTo(a.x,a.y);
   for(let index=1;index<points.length;index++)ctx.lineTo(points[index].x,points[index].y);
  }else curve(ctx,points);
  // Broad soft rim remains visible at small sizes, thin bright center gives depth.
  ctx.lineWidth=11;ctx.globalAlpha=intensity*.46;ctx.stroke();
  ctx.lineWidth=4.6;ctx.globalAlpha=intensity*.94;ctx.stroke();
 }
 ctx.restore();
}
function corePath(ctx,t,p){
 const sx=1+.012*Math.sin(t*.83),sy=1-.012*Math.sin(t*.83);
 ctx.translate(p.cx,p.cy);ctx.rotate(p.angle);ctx.scale(sx,sy);
 ctx.beginPath();ctx.ellipse(0,0,p.rx,p.ry,0,0,TAU);
 return {sx,sy};
}
function paintCore(ctx,img,t,p){
 ctx.save();corePath(ctx,t,p);ctx.clip();ctx.rotate(-p.angle);ctx.translate(-p.cx,-p.cy);
 if(img&&img.width)ctx.drawImage(img,0,0,320,320);
 else{const fill=ctx.createRadialGradient(p.cx-35,p.cy-60,12,p.cx,p.cy,125);fill.addColorStop(0,p===BLOOM?'#eea5d7':'#5258b8');fill.addColorStop(.55,'#19152d');fill.addColorStop(1,p===BLOOM?'#e3a3df':'#9d74db');ctx.fillStyle=fill;ctx.fillRect(0,0,320,320)}
 ctx.restore();
 ctx.save();corePath(ctx,t,p);
 let gr=ctx.createLinearGradient(-90,-94,86,106);gr.addColorStop(0,p===BLOOM?'#ffe1f199':'#b6d8ff99');gr.addColorStop(.45,'#c7a6ff18');gr.addColorStop(.8,'#cc94ff66');gr.addColorStop(1,'#ffe7ffc2');
 ctx.strokeStyle=gr;ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
}
function paintBow(ctx,img,t,p){
 if(!p.bow)return;
 const b=p.bow;
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(.028*Math.sin(t*.94));ctx.scale(1+.016*Math.sin(t*.87),1-.012*Math.sin(t*.87));ctx.translate(-b.x,-b.y);
 if(img&&img.width){
   ctx.beginPath();bowPath(ctx);ctx.clip();ctx.drawImage(img,0,0,320,320);
 }
 ctx.restore();
}
function bowPath(ctx){
 ctx.moveTo(86,87);ctx.bezierCurveTo(78,69,91,32,119,26);ctx.bezierCurveTo(147,17,174,37,185,64);
 ctx.bezierCurveTo(197,62,206,65,210,71);ctx.bezierCurveTo(238,52,269,49,283,68);
 ctx.bezierCurveTo(299,90,292,120,276,138);ctx.bezierCurveTo(258,159,232,148,217,135);
 ctx.bezierCurveTo(206,125,200,113,198,100);ctx.bezierCurveTo(190,104,181,99,176,94);
 ctx.bezierCurveTo(138,110,104,114,86,100);ctx.bezierCurveTo(82,96,82,90,86,87);ctx.closePath();
}
// Echo 的头梁和耳罩之间是透明的。沿外壳画反光，避开深色面罩，不能用球体背面的整条光带填充。
function paintEcho(ctx,image,phase,state,interaction){
 if(!image)return;
 ctx.save();
 if(interaction){
  // 展台将原图和反光合并在同一画布，source-atop 保留原图的透明通道。
  ctx.drawImage(image,0,0,320,320);
  ctx.globalCompositeOperation='source-atop';
 }
 const intensity=flowIntensity(state);
 const center=158+Math.sin(phase*1.7)*96;
 const sheen=ctx.createLinearGradient(center-68,0,center+68,0);
 sheen.addColorStop(0,'rgba(113,208,255,0)');
 sheen.addColorStop(.32,'rgba(125,215,255,.18)');
 sheen.addColorStop(.52,'rgba(225,249,255,.65)');
 sheen.addColorStop(.73,'rgba(166,190,255,.23)');
 sheen.addColorStop(1,'rgba(132,193,255,0)');
 ctx.fillStyle=sheen;ctx.strokeStyle=sheen;ctx.lineCap='round';
 ctx.globalAlpha=intensity;
 ctx.beginPath();
 ctx.moveTo(73,122);ctx.bezierCurveTo(105,74,165,53,229,103);
 ctx.bezierCurveTo(175,76,116,100,77,130);
 ctx.closePath();
 ctx.moveTo(78,218);ctx.bezierCurveTo(129,243,207,216,252,185);
 ctx.bezierCurveTo(210,239,135,253,78,218);
 ctx.closePath();ctx.fill();
 ctx.lineWidth=1.45;
 ctx.beginPath();
 ctx.moveTo(79,115);ctx.bezierCurveTo(111,73,171,59,224,100);
 ctx.moveTo(94,227);ctx.bezierCurveTo(158,242,213,215,246,193);
 ctx.stroke();
 // 只改变耳罩上的光强，保留原有悬停和点击反馈，轮廓本身不再缩放穿出原图。
 for(const [index,ear] of ECHO.ears.entries()){
  const side=index===0?'left':'right';
  const pulse=interaction?.[side]??0;
  const hover=interaction?.hover===side ? .16 : 0;
  const beat=.5+.5*Math.sin(phase*3.1+index*Math.PI);
  const shine=ctx.createRadialGradient(ear.x,ear.y,0,ear.x,ear.y,ear.rx);
  shine.addColorStop(0,'rgba(171,244,255,.8)');
  shine.addColorStop(1,'rgba(114,214,255,0)');
  ctx.globalAlpha=Math.min(1,(.12+.32*beat+hover+.56*pulse)*intensity);
  ctx.fillStyle=shine;
  ctx.beginPath();ctx.ellipse(ear.x,ear.y,ear.rx,ear.ry,ear.angle,0,TAU);ctx.fill();
  const start=phase*1.9+index*Math.PI;
  ctx.lineWidth=1.5+pulse;ctx.strokeStyle='#d9faff';
  ctx.beginPath();ctx.ellipse(ear.x,ear.y,ear.rx*.72,ear.ry*.76,ear.angle,start,start+1.6);
  ctx.stroke();
 }
 if(!interaction){
  // 首屏由静态 WebP 承载主体，画布只有光。最后统一按原图 alpha 裁切，覆盖所有动画相位。
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(image,0,0,320,320);
 }
 ctx.restore();
}
// Reconstruct the clean dark visor within the source core only in full mode.
// The original small avatar keeps its baked glasses; the large one draws a separate pair.
function paintVisor(ctx,p){
 if(!p.visor)return;
 const v=p.visor;ctx.save();ctx.translate(v.cx,v.cy);ctx.rotate(v.angle);
 const fill=ctx.createRadialGradient(-v.rx*.23,-v.ry*.42,3,0,0,v.rx*1.13);
 fill.addColorStop(0,'#18454a');fill.addColorStop(.40,'#10383d');fill.addColorStop(.73,'#0b292e');fill.addColorStop(.95,'#123e43');fill.addColorStop(1,'#194d51');
 ctx.beginPath();ctx.ellipse(0,0,v.rx,v.ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();
 ctx.restore();
}
function roundedLens(ctx,x,y,w,h,r){
 ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
 ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);
 ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function paintGlasses(ctx,t,p,fx={}){
 if(!p.lenses)return;
 const l=p.lenses,state=fx.state||'idle',active=['thinking','working','replying'].includes(state);
 const lift=(fx.bridge||0)*-5, tilt=(fx.bridge||0)*.065+.014*Math.sin(t*.85);
 ctx.save();ctx.translate(l.x,l.y+lift);ctx.rotate(l.angle+tilt);ctx.scale(1+(fx.bridge||0)*.018,1);
 const centers=[-(l.w+l.gap)/2,(l.w+l.gap)/2];
 centers.forEach((x,i)=>{
  const side=i===0?'left':'right',tap=fx[side]||0,hover=fx.hover===side?1:0;
  const lx=x-l.w/2,ly=-l.h/2, strength=.38+(active?.14:.05)*(.5+.5*Math.sin(t*2.2+i*2))+hover*.19+tap*.32;
  // Transparent lens and thin glass frame.
  ctx.beginPath();roundedLens(ctx,lx,ly,l.w,l.h,13);
  let g=ctx.createLinearGradient(lx,ly,lx+l.w,ly+l.h);
  g.addColorStop(0,'rgba(177,255,233,.21)');g.addColorStop(.45,'rgba(111,235,220,.025)');g.addColorStop(1,'rgba(141,244,227,.10)');
  ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='rgba(102,231,205,'+(Math.min(.8,strength))+')';ctx.lineWidth=5+tap*1.2;ctx.stroke();
  ctx.strokeStyle='rgba(208,255,239,'+(Math.min(1,strength+.32))+')';ctx.lineWidth=2.25;ctx.stroke();
  // Specular reflection travels over lens surface, not the eyes.
  ctx.save();ctx.clip();
  const pos=lx-l.w*.9+((t*(active?.52:.22)+i*.47)%1)*l.w*2.2;
  const reflection=ctx.createLinearGradient(pos-14,ly,pos+16,ly+4);
  reflection.addColorStop(0,'rgba(211,255,248,0)');reflection.addColorStop(.48,'rgba(211,255,248,'+(.08+hover*.1+tap*.23)+')');reflection.addColorStop(1,'rgba(211,255,248,0)');
  ctx.fillStyle=reflection;ctx.fillRect(lx,ly,l.w,l.h);ctx.restore();
  if(active||tap>.02){const y=ly+l.h*(.15+.7*((t*.52+i*.4)%1));
   ctx.beginPath();ctx.moveTo(lx+6,y);ctx.lineTo(lx+l.w-6,y);ctx.strokeStyle='rgba(173,255,236,'+(.16+tap*.28)+')';ctx.lineWidth=1;ctx.stroke();}
 });
 ctx.beginPath();ctx.moveTo(-l.gap/2,0);ctx.quadraticCurveTo(0,-8,l.gap/2,0);
 ctx.lineCap='round';ctx.strokeStyle=fx.hover==='bridge'?'#eaffe9':'rgba(188,255,233,.86)';ctx.lineWidth=3+(fx.bridge||0)*1.4;ctx.stroke();
 ctx.restore();
}
// All energy feedback is composited on the existing detail canvas.
function paintSpark(ctx,t,p,fx){
 if(!p.spark)return;
 const charge=Math.max(0,Math.min(1,fx.charge||0)),burst=Math.max(0,Math.min(1,fx.burst||0)),state=fx.state||'idle';
 const active=['working','thinking','replying'].includes(state);
 const wave=.5+.5*Math.sin(t*(active?4.2:1.8)),alpha=(active?.16:.07)+wave*(active?.20:.08)+charge*.22+burst*.38;
 ctx.save();
 const x=p.cx,y=p.cy;
 // A traveling amber highlight hugs the lower glass shell, away from the face.
 const r=Math.max(p.rx,p.ry);
 const g=ctx.createRadialGradient(x,y+r*.78,2,x,y+r*.78,r*.72);
 g.addColorStop(0,'rgba(255,217,126,'+Math.min(.5,alpha)+')');g.addColorStop(.45,'rgba(255,173,72,'+alpha*.42+')');g.addColorStop(1,'rgba(255,163,60,0)');
 ctx.beginPath();ctx.ellipse(x,y,p.rx,p.ry,p.angle,0,TAU);ctx.clip();ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
 if(charge>0||burst>0||active){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.32);
  const progress=1-burst, radius=1+progress*.18*(burst>0?1:0)-charge*.05;
  ctx.lineCap='round';
  const opacity=charge*.58+burst*.75+(active?.09+wave*.12:0);
  ctx.strokeStyle='rgba(255,228,160,'+Math.min(.92,opacity)+')';ctx.lineWidth=1.4+charge*1.3+burst;
  const theta=t*1.8;
  ctx.beginPath();ctx.ellipse(0,0,(p.rx+9)*radius,(p.ry*.59+7)*radius,-.16,theta,theta+1.25+charge*3);ctx.stroke();
  if(burst>.025){
   // One bounded expanding ring plus 5 tiny local motes; no particles or timers.
   ctx.globalAlpha=burst*.85;ctx.strokeStyle='#ffe2a0';ctx.lineWidth=1.25;
   ctx.beginPath();ctx.ellipse(0,0,(p.rx+12+progress*20),(p.ry*.67+8+progress*11),-.16,0,TAU);ctx.stroke();
   ctx.fillStyle='#fff2ca';
   for(let i=0;i<5;i++){const a=theta+i*TAU/5;ctx.beginPath();ctx.arc(Math.cos(a)*(p.rx+10+progress*22),Math.sin(a)*(p.ry*.65+10+progress*17),1+burst*1.8,0,TAU);ctx.fill();}
  }
  ctx.restore();
 }
}
// Prism is also silhouette-preserving: compact original shell, shared moving currents,
 // and a separate, interactive visor/glasses layer. No detached orbital trail.
function paintPrismBody(ctx,img,t,p,fx={}){
 if(img&&img.width)ctx.drawImage(img,0,0,320,320);
 else{
  const g=ctx.createRadialGradient(125,108,5,160,160,119);
  g.addColorStop(0,'#a2ffde');g.addColorStop(.6,'#348d95');g.addColorStop(1,'#28415e');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(160,160,118,118,-.2,0,TAU);ctx.fill();
 }
 ctx.save();ctx.globalCompositeOperation='source-atop';
 ctx.globalAlpha=surfaceOpacity(fx.state,p);
 const groups=p.ribbons.slice(0,2).map(r=>projectBand(r,t,1,p));
 for(const group of groups){const v=group[0];paintPiece(ctx,{...v,points:v.all});}
 ctx.globalAlpha=1;paintSurfaceLights(ctx,groups,t,p,fx.state);paintVisor(ctx,p);paintGlasses(ctx,t,p,fx);ctx.restore();
}
// Dream uses its original alpha silhouette in every visual mode. Do not crop to corePath.
function paintDreamCloud(ctx,img,t,p,fx={}){
 if(img&&img.width)ctx.drawImage(img,0,0,320,320);
 else{
  // Temporary fallback while texture decodes: a three-lobed cloud, not an oval.
  const g=ctx.createLinearGradient(80,75,225,250);
  g.addColorStop(0,'#89c9ff');g.addColorStop(.45,'#677dcf');g.addColorStop(1,'#293460');
  ctx.fillStyle=g;
  for(const q of [[105,174,57,49],[163,133,65,69],[219,165,49,55],[170,189,77,57]]){
   ctx.beginPath();ctx.ellipse(...q,0,0,TAU);ctx.fill();
  }
 }
 // Surface currents are blended only onto the source alpha. The original cloud petals
 // remain completely intact. The shared curve engine runs fewer bands for Dream.
 const asleep=!!fx.sleeping;
 ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=asleep?.17:surfaceOpacity(fx.state,p);
 const groups=p.ribbons.slice(0,2).map(r=>projectBand(r,t,1,p));
 for(const group of groups){const v=group[0];paintPiece(ctx,{...v,points:v.all});}
 ctx.restore();
 if(!asleep)paintSurfaceLights(ctx,groups,t,p,fx.state);
 paintDream(ctx,t,p,fx);
}
// Only the Z symbols may extend beyond the cloud; the wake highlight stays inside.
function paintDream(ctx,t,p,fx){
 const asleep=!!fx.sleeping,wake=Math.max(0,Math.min(1,fx.wake||0));
 ctx.save();ctx.globalCompositeOperation='source-atop';
 if(asleep){
  const a=.10+.07*Math.sin(t*2),y=p.cy+p.ry*.68;
  const g=ctx.createRadialGradient(p.cx,y,2,p.cx,y,p.ry*.85);
  g.addColorStop(0,'rgba(156,198,255,'+a+')');g.addColorStop(1,'rgba(156,198,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,320,320);
 }
 if(wake>.01){
  const q=1-wake;
  const x=p.cx,y=p.cy+p.ry*.2,r=p.rx*(.48+q*.62);
  const g=ctx.createRadialGradient(x,y,r*.65,x,y,r);
  g.addColorStop(0,'rgba(184,224,255,0)');g.addColorStop(.65,'rgba(184,224,255,'+(wake*.26)+')');g.addColorStop(1,'rgba(184,224,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,320,320);
 }
 ctx.restore();
 if(asleep){
  const phase=(t*.9)%1;
  for(let i=0;i<2;i++){
   const q=(phase+i*.51)%1,x=253+q*10,y=107-q*38,sz=8+q*3;
   ctx.save();ctx.translate(x,y);if(fx.mirrored)ctx.scale(-1,1);
   ctx.globalAlpha=Math.sin(Math.PI*q)*.74;ctx.strokeStyle='#c9dcff';ctx.lineWidth=1.9;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(-sz/2,-sz/2);ctx.lineTo(sz/2,-sz/2);ctx.lineTo(-sz/2,sz/2);ctx.lineTo(sz/2,sz/2);ctx.stroke();ctx.restore();
  }
 }
}
// Preserve the integrated accessories and irregular alpha silhouettes.
function paintShapedBody(ctx,img,t,p,fx={}){
 if(img&&img.width)ctx.drawImage(img,0,0,320,320);
 else {ctx.fillStyle=rgba(p.ribbons[0].color,1);ctx.beginPath();ctx.ellipse(p.cx,p.cy,p.rx,p.ry,0,0,TAU);ctx.fill();}
 ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=surfaceOpacity(fx.state,p);
 const groups=p.ribbons.map(r=>projectBand(r,t,1,p));
 for(const group of groups){const v=group[0];paintPiece(ctx,{...v,points:v.all});}
 ctx.restore();
 paintSurfaceLights(ctx,groups,t,p,fx.state);
}
function paintFluid(ctx,img,t,amount=1,p=ORBIT,fx={}){
 ctx.clearRect(0,0,320,320);
 if(p===ECHO){paintEcho(ctx,img,t,fx.state,fx);return;}
 if(p.shaped){paintShapedBody(ctx,img,t,p,fx);return;}
 if(p.dream){paintDreamCloud(ctx,img,t,p,fx);return;}
 if(p.lenses){paintPrismBody(ctx,img,t,p,fx);return;}
 const groups=p.ribbons.map(r=>projectBand(r,t,amount,p));
 const pieces=groups.flat().sort((a,b)=>a.depth-b.depth);
 for(const group of groups){const v=group[0];paintPiece(ctx,{...v,points:v.all});}
 paintCore(ctx,img,t,p);
 ctx.save();const {sx,sy}=corePath(ctx,t,p);ctx.clip();
 ctx.scale(1/sx,1/sy);ctx.rotate(-p.angle);ctx.translate(-p.cx,-p.cy);
 for(const v of pieces)if(v.front)paintPiece(ctx,{...v,taper:true});
 ctx.restore();paintSurfaceLights(ctx,groups,t,p,fx.state);paintBow(ctx,img,t,p);
 if(p.lenses){paintVisor(ctx,p);paintGlasses(ctx,t,p,fx);}
 paintSpark(ctx,t,p,fx);
}
// A shared, demand-driven 30 FPS scheduler.
// 动态层共用唯一调度器，离屏时回收绘图缓冲，保留原图和当前相位。
const SPEED={idle:.62,thinking:1.05,working:1.55,replying:1.24,waiting:.38,success:1.15,error:.16,offline:0};
const LIVE=new Set();let raf=0,lastFrame=0;
const now=()=>global.performance?global.performance.now():Date.now();
function startLoop(){if(!raf&&LIVE.size&&!document.hidden){lastFrame=0;raf=global.requestAnimationFrame(tick)}}
function stopLoop(){if(raf){global.cancelAnimationFrame(raf);raf=0}lastFrame=0}
function tick(timestamp){
 raf=0;if(document.hidden||!LIVE.size)return;
 if(!lastFrame||timestamp-lastFrame>=1000/30-1){
  const dt=lastFrame?Math.min(.12,(timestamp-lastFrame)/1000):0;lastFrame=timestamp;
  for(const a of LIVE){
   const energy=a.variant==='spark'?a.energyAt(now()):{charge:0,burst:0};
   const target=(SPEED[a.state]??.62)*(a.variant==='spark'?1.15+energy.charge*.38+energy.burst*.65:1);a.speed+=(target-a.speed)*Math.min(1,dt*4);
   a.phase+=dt*a.speed;
   if(a.worker)a.requestFrame();
   else if(a.el.dataset.tier==='lite')a.renderLite();
   else a.renderFluid();
  }
 }
 if(LIVE.size)raf=global.requestAnimationFrame(tick);
}
const GAZE=new Set(['idle','waiting','success']);
// One semantic face vocabulary. Skin geometry contains ONLY eye anchors/scales.
const STATES={
 idle:['待命','双竖线 · 光圈舒缓流动'],
 thinking:['思考','专注竖眼 · 光圈逐渐加速'],
 working:['执行任务','专注横眼 · 光圈快速流动'],
 replying:['输出回复','短竖眼 · 节奏律动'],
 waiting:['等待确认','睁大双眼 · 缓慢光圈'],
 success:['任务完成','开心笑眼 · 明亮流动'],
 error:['任务受阻','哭泣眼与泪滴 · 光圈减速'],
 offline:['离线休息','闭眼休息 · 停止光圈']
};
// Coordinates in a 1000x1000 art viewbox, calibrated once per skin.
// No per-skin state paths. Both eyes use exactly the same primitive vocabulary.
const FACE_LAYOUT={
 orbit:{eyes:[[625,520],[745,498]],scale:1,angle:-.18},
 bloom:{eyes:[[369,556],[561,572]],scale:1,angle:.13},
 echo:{eyes:[[441,494],[637,472]],scale:1,angle:-.11},
 prism:{eyes:[[459,512],[717,462]],scale:1,angle:-.19},
 spark:{eyes:[[482,476],[600,463]],scale:1,angle:-.10},
 dream:{eyes:[[467,531],[627,496]],scale:1,angle:-.22},
 crown:{eyes:[[554,542],[675,526]],scale:1,angle:-.13},
sprout:{"eyes":[[550,595],[657,580]],"scale":1,"angle":-0.139},nova:{"eyes":[[567,527],[675,507]],"scale":1,"angle":-0.183},purr:{"eyes":[[590,534],[707,511]],"scale":1,"angle":-0.194},luna:{"eyes":[[565,525],[688,503]],"scale":1,"angle":-0.177},tide:{"eyes":[[631,515],[739,497]],"scale":1,"angle":-0.165},ember:{"eyes":[[569,532],[698,517]],"scale":1,"angle":-0.116},oasis:{"eyes":[[624,512],[729,494]],"scale":1,"angle":-0.17},frost:{"eyes":[[562,508],[679,496]],"scale":1,"angle":-0.102},aegis:{"eyes":[[599,516],[701,500]],"scale":1,"angle":-0.156}
};
const FACE_SHAPES={
 idle:[['M',0,-18],['L',0,18]],
 thinking:[['M',0,-25],['L',0,9]],
 working:[['M',-19,0],['L',19,0]],
 replying:[['M',0,-12],['L',0,12]],
 waiting:[['M',0,-23],['L',0,23]],
 success:[['M',-22,5],['Q',0,-29,22,5]],
 // closed, worried eyes + individual tears beneath them.
 error:[['M',-22,-11],['Q',0,9,22,-11]],
 offline:[['M',-19,-4],['Q',0,16,19,-4]]
};
const TEAR_SHAPE=[['M',10,24],['Q',-3,43,10,49],['Q',23,43,10,24]];
function fitFaceShape(variant,shape){
 const layout=FACE_LAYOUT[variant]||FACE_LAYOUT.orbit;
 const c=Math.cos(layout.angle),s=Math.sin(layout.angle),scale=layout.scale;
 return layout.eyes.map(([cx,cy])=>shape.map(([cmd,...nums])=>{
   const coords=[];
   for(let i=0;i<nums.length;i+=2){
    const x=nums[i]*scale,y=nums[i+1]*scale;
    coords.push((cx+x*c-y*s).toFixed(2),(cy+x*s+y*c).toFixed(2));
   }
   return cmd+coords.join(' ');
  }).join(' '));
}
function eyePath(variant,state){return fitFaceShape(variant,FACE_SHAPES[state]||FACE_SHAPES.idle);}
function tearPath(variant){return fitFaceShape(variant,TEAR_SHAPE);}
// 普通头像只更新光带像素。静态原图和表情独立保留，避免每帧拼接、解析 SVG 路径和重新计算样式。
function createLiteShine(ctx,profile){
 if(profile===ECHO)return null;
 const x=profile.cx-38,y=profile.cy-84,edge=profile.ribbons[0].edge;
 const shine=ctx.createRadialGradient(x,y,0,x,y,116);
 shine.addColorStop(0,rgba(edge,.5));
 shine.addColorStop(.25,rgba(edge,.22));
 shine.addColorStop(1,rgba(edge,0));
 return shine;
}
function usesSilhouette(profile){
 return Boolean(profile.shaped||profile.lenses||profile.dream);
}
function paintLite(ctx,image,phase,profile,state,shine){
 ctx.clearRect(0,0,320,320);
 if(profile===ECHO){paintEcho(ctx,image,phase,state);return;}
 const masked=usesSilhouette(profile);
 const groups=profile.ribbons.map(ribbon=>projectBand(ribbon,phase,1,profile,!masked));
 for(const [band] of groups)paintPiece(ctx,{...band,points:band.all},shine);
 if(masked){
  // 先合并三条丝带再统一衰减，不让交叠处偏亮。光斑保持独立亮度，最后沿原图透明度裁剪。
  ctx.save();
  ctx.globalCompositeOperation='destination-in';
  ctx.fillStyle=rgba([0,0,0],surfaceOpacity(state,profile));
  ctx.fillRect(0,0,320,320);
  paintSurfaceLights(ctx,groups,phase,profile,state,true);
  ctx.drawImage(image,0,0,320,320);
  ctx.restore();
  return;
 }
 // Bloom 和 Spark 有穿过球体的光带。先绘背面，再按原来的椭圆裁剪前景。
 ctx.save();
 ctx.beginPath();
 ctx.ellipse(profile.cx,profile.cy,profile.rx,profile.ry,profile.angle,0,TAU);
 ctx.clip();
 ctx.drawImage(image,0,0,320,320);
 for(const group of groups){
  for(const piece of group)if(piece.front)paintPiece(ctx,{...piece,taper:true},shine);
 }
 ctx.restore();
 paintSurfaceLights(ctx,groups,phase,profile,state);
 if(!profile.bow)return;
 ctx.save();ctx.beginPath();bowPath(ctx);
 ctx.clip();ctx.drawImage(image,0,0,320,320);ctx.restore();
}
// 同一份脚本也供专用绘制线程加载。两个执行环境复用几何、材质、相位和绘制函数。
if(!global.document){
 let canvas,context,profile,texture,shine;
 global.onmessage=({data})=>{
  if(data.canvas){
   canvas=data.canvas;
   texture=data.texture;
   profile=PROFILES[data.variant];
   context=canvas.getContext('2d',{alpha:true});
  }
  if(data.canvas||canvas.width!==data.pixels){
   canvas.width=data.pixels;canvas.height=data.pixels;
   const scale=data.pixels/320;
   context.setTransform(scale,0,0,scale,0,0);
   shine=createLiteShine(context,profile);
  }
  paintLite(context,texture,data.phase,profile,data.state,shine);
  global.postMessage('painted');
 };
 return;
}
const runtimeUrl=document.currentScript?.src;
// 只有大尺寸展示头像需要独立线程。限制为一个，避免小头像抢占线程和重复解码原图。
let workerOwner=null;
const ACTIVE=new Set(['thinking','working','replying','waiting','success','error']);
const SUPPORTS_LAYERS=typeof global.requestAnimationFrame==='function'&&typeof global.cancelAnimationFrame==='function';
const INSTANCES=new Set();let limit=8,fullLimit=1,paused=false,scheduled=false;
const reduced=global.matchMedia?global.matchMedia('(prefers-reduced-motion: reduce)'):null;
function refresh(){
 scheduled=false;
 const animate=SUPPORTS_LAYERS&&!paused&&!document.hidden&&!reduced?.matches;
 const eligible=animate?[...INSTANCES].filter(avatar=>
  avatar.visible&&avatar.state!=='offline'&&avatar.image.complete&&avatar.image.naturalWidth
 ):[];
 const full=new Set(eligible.filter(avatar=>avatar.detail&&avatar.size>=80)
  .sort((first,second)=>Number(second.priority)-Number(first.priority)).slice(0,fullLimit));
 const lite=new Set(eligible.filter(avatar=>!full.has(avatar)&&avatar.size>=24)
  .sort((first,second)=>Number(second.priority)-Number(first.priority)||
   Number(ACTIVE.has(second.state))-Number(ACTIVE.has(first.state))).slice(0,limit));
 // 先回收旧视区的缓冲。进入视区的其他头像不应触发整页重建、重画。
 for(const avatar of INSTANCES){
  if(!full.has(avatar)&&!lite.has(avatar))avatar.detachFluid();
  const inactive=String(paused||document.hidden||!avatar.visible);
  if(avatar.el.dataset.paused!==inactive)avatar.el.dataset.paused=inactive;
 }
 for(const avatar of full)if(!avatar.attachFluid('full'))full.delete(avatar);
 for(const avatar of lite)if(!avatar.attachFluid('lite'))lite.delete(avatar);
 if(LIVE.size&&!document.hidden)startLoop();else stopLoop();
 if(typeof OrbitAvatar.onBudget==='function')OrbitAvatar.onBudget({full:full.size,lite:lite.size,total:INSTANCES.size});
}
function schedule(){if(scheduled)return;scheduled=true;Promise.resolve().then(refresh);}
const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){const a=e.target._orbit;if(a)a.visible=e.isIntersecting}schedule()},{rootMargin:'0px'}):null;
// 流式布局下 512 是标称尺寸。按实际显示宽度分配像素，不在动画循环读取布局。
const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
 for(const entry of entries){
  const avatar=entry.target._orbit;
  if(!avatar||!entry.contentRect.width)continue;
  avatar.displayWidth=entry.contentRect.width;
  if(avatar.visible)schedule();
 }
}):null;
document.addEventListener('visibilitychange',schedule);if(reduced){if(reduced.addEventListener)reduced.addEventListener('change',schedule);else if(reduced.addListener)reduced.addListener(schedule)}
class OrbitAvatar{
constructor(el,{size=32,state='idle',hue=0,detail=false,priority=false,asset=null,variant='orbit',facing='right'}={}){
this.el=el;this.variant=Object.prototype.hasOwnProperty.call(PROFILES,variant)?variant:'orbit';this.profile=PROFILES[this.variant];asset=asset||this.variant+'.webp';el.dataset.variant=this.variant;this.size=size;this.detail=detail;this.priority=priority;this.visible=!io;this.canvas=null;this.ctx=null;this.phase=.05;this.dreamAwakeUntil=0;this.dreamWakeAt=-1e9;this.dreamVisualAwake=null;this.lastDreamPaint=-1e9;this.energyStart=null;this.energyBurstAt=-1e9;this.energyStrength=0;this.earPulse={left:-1e9,right:-1e9};this.earHover=null;this.glassPulse={left:-1e9,right:-1e9,bridge:-1e9};this.glassHover=null;this.speed=Object.prototype.hasOwnProperty.call(SPEED,state)?SPEED[state]:.62;el._orbit=this;el.classList.add('orbit');el.style.setProperty('--size',size+'px');el.dataset.tier='static';
el.innerHTML='<span class="orientation"><span class="whole"><span class="skin"><img alt="" decoding="async" draggable="false"></span><svg class="face" viewBox="0 0 1000 1000" aria-hidden="true"><g class="eyes"><path/><path/></g><g class="tears"><path/><path/></g></svg></span></span>';
this.skin=el.querySelector('.skin');this.face=el.querySelector('.face');this.image=el.querySelector('img');this.image.addEventListener('load',schedule);this.image.src=asset;this.setFacing(facing);this.setHue(hue);this.setState(state);INSTANCES.add(this);io?.observe(el);resizeObserver?.observe(el);schedule();
}
setFacing(facing='right'){
 this.facing=facing==='left'?'left':'right';this.mirrored=this.facing!==NATIVE_FACING[this.variant];
 this.el.dataset.facing=this.facing;this.el.dataset.mirror=String(this.mirrored);
 this.resetLook();this.earHover=null;this.glassHover=null;this.cancelCharge();this.clearDreamWake();
 this.earPulse={left:-1e9,right:-1e9};this.glassPulse={left:-1e9,right:-1e9,bridge:-1e9};
 return this;
}
// Side parameters are always screen-relative; convert once to source-art coordinates.
nativeSide(side){return this.mirrored?(side==='left'?'right':side==='right'?'left':side):side;}
nativeX(clientX,r){const x=(clientX-r.left)/r.width*320;return this.mirrored?320-x:x;}
renderLite(){
 paintLite(this.ctx,this.image,this.phase,this.profile,this.state,this.liteShine);
}
requestFrame(){
 // 同时最多有一帧在途。慢设备跳过过期帧，下一帧直接使用最新相位，不排队回放。
 if(this.framePending)return;
 this.framePending=true;
 this.worker.postMessage({phase:this.phase,state:this.state,pixels:this.pixels});
}
startWorker(canvas){
 if(workerOwner||this.workerDisabled||this.size<256||!runtimeUrl||!global.Worker||
    !global.createImageBitmap||!canvas.transferControlToOffscreen)return false;
 try{
  const worker=new global.Worker(runtimeUrl,{name:'Lumi'});
  this.worker=worker;
  workerOwner=this;
  this.framePending=true;
  const fallback=error=>{
   if(this.worker!==worker)return;
   error?.preventDefault?.();
   // 已转交的画布不能重新 getContext。释放它，再用相同绘制函数在主线程恢复。
   this.workerDisabled=true;
   this.detachFluid();
   schedule();
  };
  worker.onerror=fallback;
  worker.onmessageerror=fallback;
  worker.onmessage=()=>{
   if(this.worker!==worker)return;
   this.framePending=false;
   if(!usesSilhouette(this.profile)&&!this.image.style.visibility)this.image.style.visibility='hidden';
  };
  const surface=canvas.transferControlToOffscreen();
  Promise.resolve().then(()=>global.createImageBitmap(this.image)).then(texture=>{
   // 解码完成前用户可能已经切换形象或离开首屏。
   if(this.worker!==worker){texture.close();return;}
   worker.postMessage({canvas:surface,texture,variant:this.variant,phase:this.phase,
    state:this.state,pixels:this.pixels},[surface,texture]);
  }).catch(fallback);
  return true;
 }catch{
  this.workerDisabled=true;
  if(this.worker){
   this.worker.terminate();this.worker=null;workerOwner=null;
  }
  return false;
 }
}
attachFluid(tier){
 const isLite=tier==='lite';
 // 大图只光栅化流光。按显示尺寸匹配高分屏，并约束单张画布的像素上限。
 const pixels=isLite?Math.min(1024,Math.ceil((this.displayWidth||this.size)*(global.devicePixelRatio||1))):320;
 if(this.canvas&&this.el.dataset.tier!==tier)this.detachFluid();
 if(this.canvas&&this.pixels===pixels)return true;
 this.pixels=pixels;
 if(this.worker)return true;
 try{
  if(!this.canvas){
   const canvas=document.createElement('canvas');
   canvas.className='fluid-canvas';
   canvas.setAttribute('aria-hidden','true');
   const threaded=isLite&&this.startWorker(canvas);
   if(!threaded){
    this.ctx=canvas.getContext('2d',{alpha:true});
    if(!this.ctx)return false;
   }
   this.canvas=canvas;
   this.skin.appendChild(canvas);
   this.el.dataset.tier=tier;
   LIVE.add(this);
   if(threaded)return true;
  }
  this.canvas.width=pixels;this.canvas.height=pixels;
  this.ctx.setTransform(pixels/320,0,0,pixels/320,0,0);
  this.liteShine=isLite?createLiteShine(this.ctx,this.profile):null;
  // 第一帧已经可见之后才能隐藏底图，否则重新进入视区时会闪烁。
  if(isLite)this.renderLite();else this.renderFluid();
  this.image.style.visibility=isLite&&usesSilhouette(this.profile)?'':'hidden';
  return true;
 }catch{
  // 显存不足或上下文不可用时保持静态原图与表情，避免一个头像阻断其他实例。
  this.detachFluid();return false;
 }
}
renderFluid(){if(!this.ctx)return;const glass=this.variant==='prism',p=glass?this.glassPulse:this.earPulse,time=now(),energy=this.variant==='spark'?this.energyAt(time):{charge:0,burst:0};
 paintFluid(this.ctx,this.image.complete&&this.image.naturalWidth?this.image:null,this.phase,1-energy.charge*.055+energy.burst*.035,this.profile,{state:this.state,charge:energy.charge,burst:energy.burst,sleeping:this.variant==='dream'&&this.isDreamSleeping(time),wake:this.variant==='dream'?Math.max(0,1-(time-this.dreamWakeAt)/850):0,mirrored:this.mirrored,hover:glass?this.glassHover:this.earHover,left:Math.max(0,1-(time-p.left)/850),right:Math.max(0,1-(time-p.right)/850),bridge:glass?Math.max(0,1-(time-p.bridge)/700):0});}
// Compatibility: Dream interactions affect light only, never the face or business state.
isDreamSleeping(){return this.variant==='dream'&&this.state==='offline';}
wakeDream(){
 if(this.variant!=='dream'||this.state!=='idle'||this.el.dataset.tier!=='full'||!this.visible||document.hidden||paused)return false;
 this.dreamWakeAt=now();return true;
}
sleepDream(){
 if(this.variant!=='dream'||this.state!=='idle')return false;
 this.clearDreamWake();return true;
}
clearDreamWake(){this.dreamWakeAt=-1e9;}
energyAt(time=now()){
 const charge=this.energyStart===null?0:Math.max(0,Math.min(1,(time-this.energyStart)/1100));
 const burst=this.energyStrength*Math.max(0,1-(time-this.energyBurstAt)/900);
 return {charge,burst};
}
canEnergy(){return this.variant==='spark'&&this.el.dataset.tier==='full'&&this.visible&&!document.hidden&&!paused&&this.state!=='offline';}
beginCharge(){if(!this.canEnergy())return false;if(this.energyStart===null)this.energyStart=now();return true;}
releaseCharge(){if(!this.canEnergy()||this.energyStart===null)return false;const charge=this.energyAt().charge;this.energyStart=null;this.energyStrength=.45+.55*charge;this.energyBurstAt=now();return true;}
tapEnergy(){if(!this.canEnergy())return false;this.energyStart=null;this.energyStrength=.7;this.energyBurstAt=now();return true;}
cancelCharge(){this.energyStart=null;this.energyBurstAt=-1e9;this.energyStrength=0;}
glassAt(clientX,clientY){
 const l=this.profile.lenses;if(!l)return null;
 const r=this.el.getBoundingClientRect();if(!r.width||!r.height)return null;
 const x=this.nativeX(clientX,r)-l.x,y=(clientY-r.top)/r.height*320-l.y,c=Math.cos(l.angle),s=Math.sin(l.angle);
 const u=x*c+y*s,v=-x*s+y*c;
 if(Math.abs(v)>l.h*.66)return null;
 if(Math.abs(u)<l.gap/2+3)return 'bridge';
 if(Math.abs(u)<l.w+l.gap/2+5)return this.nativeSide(u<0?'left':'right');
 return null;
}
setGlassHover(side){this.glassHover=this.el.dataset.tier==='full'&&['left','right','bridge'].includes(side)?this.nativeSide(side):null;}
tapGlass(side){if(this.variant!=='prism'||this.el.dataset.tier!=='full'||!this.visible||document.hidden||paused||!['left','right','bridge'].includes(side))return false;this.glassPulse[this.nativeSide(side)]=now();return true;}
earAt(clientX,clientY){
 if(!this.profile.ears)return null;
 const r=this.el.getBoundingClientRect();if(!r.width||!r.height)return null;
 const x=this.nativeX(clientX,r),y=(clientY-r.top)/r.height*320;
 const i=this.profile.ears.findIndex(e=>((x-e.x)/(e.rx*1.1))**2+((y-e.y)/(e.ry*1.1))**2<=1);
 return this.nativeSide(i===0?'left':i===1?'right':null);
}
setEarHover(side){this.earHover=this.el.dataset.tier==='full'&&(side==='left'||side==='right')?this.nativeSide(side):null;}
tapEar(side){
 if(this.variant!=='echo'||this.el.dataset.tier!=='full'||!this.visible||document.hidden||paused||!['left','right'].includes(side))return false;
 this.earPulse[this.nativeSide(side)]=now();return true;
}
detachFluid(){
 if(!this.canvas)return;
 LIVE.delete(this);
 this.el.dataset.tier='static';this.image.style.visibility='';
 this.earHover=null;this.glassHover=null;this.cancelCharge();this.clearDreamWake();this.resetLook();
 if(this.worker){
  // 画布控制权已转移，主线程不能再写入宽高，终止绘制线程时一并回收。
  this.worker.terminate();this.worker=null;workerOwner=null;
 }else{
  this.canvas.width=0;this.canvas.height=0;
 }
 this.canvas.remove();
 this.canvas=null;this.ctx=null;this.liteShine=null;
}
setState(state){
 const next=Object.prototype.hasOwnProperty.call(STATES,state)?state:'idle';
 if(this.state!==next){this.clearDreamWake();this.cancelCharge();}
 this.state=next;this.el.dataset.state=next;
 if(!GAZE.has(next))this.resetLook();
 const paths=this.face.querySelectorAll('path'),eyes=eyePath(this.variant,next);
 paths[0].setAttribute('d',eyes[0]);paths[1].setAttribute('d',eyes[1]);
 if(paths.length>=4){const tears=next==='error'?tearPath(this.variant):['',''];paths[2].setAttribute('d',tears[0]);paths[3].setAttribute('d',tears[1]);}
 schedule();return this;
}
setHue(hue){hue=Number(hue)||0;this.el.dataset.hue=String(hue);this.el.style.setProperty('--h',hue+'deg');return this;}
setSize(size){this.size=Math.max(16,Number(size)||32);this.el.style.setProperty('--size',this.size+'px');schedule();return this;}
canLook(){return GAZE.has(this.state)&&!this.isDreamSleeping()&&this.visible&&!document.hidden&&!paused&&!(reduced&&reduced.matches)&&this.el.dataset.tier!=='static'&&this.priority;}
resetLook(){this.face.style.removeProperty('--gx');this.face.style.removeProperty('--gy');}
look(x,y){if(!this.canLook())return false;const radius=this.variant==='prism'?Math.min(7,this.size*.024):Math.min(15,this.size*.053),length=Math.hypot(x,y),factor=length>radius?radius/length:1;this.face.style.setProperty('--gx',(x*factor*(this.mirrored?-1:1)).toFixed(2)+'px');this.face.style.setProperty('--gy',(y*factor).toFixed(2)+'px');return true;}
lookAt(clientX,clientY){if(!this.canLook())return false;const r=this.el.getBoundingClientRect();return this.look((clientX-r.left-r.width/2)*.12,(clientY-r.top-r.height/2)*.12);}
destroy(){
 this.image.removeEventListener('load',schedule);
 io?.unobserve(this.el);resizeObserver?.unobserve(this.el);
 this.detachFluid();INSTANCES.delete(this);
 delete this.el._orbit;this.el.replaceChildren();schedule();
}
static configure({lite=8,full=1,freeze=false}={}){limit=Math.max(0,Math.min(24,lite|0));fullLimit=Math.max(0,Math.min(2,full|0));paused=!!freeze;schedule();}
}
OrbitAvatar.states=STATES;OrbitAvatar.expressionFor=eyePath;OrbitAvatar.tearsFor=tearPath;OrbitAvatar.variants=["orbit", "bloom", "echo", "prism", "spark", "dream", "crown", "sprout", "nova", "purr", "luna", "tide", "ember", "oasis", "frost", "aegis"];OrbitAvatar.fluidStats=()=>{
 let bufferBytes=0;
 for(const {pixels} of LIVE)bufferBytes+=pixels*pixels*4;
 return {canvases:LIVE.size,bufferBytes,targetFPS:30};
};
global.OrbitAvatar=OrbitAvatar;
})(typeof window==='undefined'?globalThis:window);



