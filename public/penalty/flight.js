// MINEFOOTBALL · penalty challenge
(() => {
'use strict';
const P = window.MinePenalty;
const {goal:penaltyGoal, center:pkCenter, ballRadius:pkRadius, postRadius:pkPostRadius, distance:pkDistance,
  restBall:pkRestBall, flightTime:pkFlightTime, afterShot:pkAfterShot, keeperDepth,
  clamp:limit, mix, target:penaltyTarget, spread:pkSpread} = P;

const pkStep = 1 / 240;
const pkFrame=[
 {name:'左门柱',a:[penaltyGoal.left,0,0],b:[penaltyGoal.left,penaltyGoal.height,0]},
 {name:'右门柱',a:[penaltyGoal.left+penaltyGoal.width,0,0],b:[penaltyGoal.left+penaltyGoal.width,penaltyGoal.height,0]},
 {name:'横梁',a:[penaltyGoal.left,penaltyGoal.height,0],b:[penaltyGoal.left+penaltyGoal.width,penaltyGoal.height,0]}
];
function pkProjectScale(z){return 1/(1+(1-pkRadius/pkRestBall.r)*z/pkDistance);}
function pkBallView(pos,spin){
 const [x,h,z]=pos,scale=pkProjectScale(z);
 const ground=penaltyGoal.floor-z*(pkRestBall.ground-penaltyGoal.floor)*pkRadius/(pkDistance*pkRestBall.r)*scale;
 return {x:pkCenter+(x-pkCenter)*scale,y:ground-h*scale,ground,r:pkRadius*scale,spin};
}
const pkDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const pkSub=(a,b)=>a.map((v,i)=>v-b[i]);
const pkAdvance=(p,v,t)=>p.map((n,i)=>n+t*v[i]);
function pkIncoming(s,f){
 const height=penaltyGoal.floor-s.y;
 const arc=Math.max(0,(s.power-23)/77)*23;
 return [mix(pkCenter,s.x,f),mix(pkRadius,height,f)+4*arc*f*(1-f),pkDistance*(f-1)];
}
// First contact between the swept ball and a capsule (cylinder plus rounded ends).
function pkSweep(start,delta,a,b,r){
 const axis=pkSub(b,a),length2=pkDot(axis,axis),m=pkSub(start,a);
 let earliest=Infinity;
 function root(offset,step,body){
  const A=pkDot(step,step),B=pkDot(offset,step),C=pkDot(offset,offset)-r*r;
  if(A<1e-12||B>=0)return;
  const disc=B*B-A*C;if(disc<0)return;
  const t=C<=0?0:(-B-Math.sqrt(disc))/A;
  if(t<0||t>1||t>=earliest)return;
  if(body){const u=(pkDot(m,axis)+t*pkDot(delta,axis))/length2;if(u<0||u>1)return;}
  earliest=t;
 }
 if(length2){
  root(pkAdvance(m,axis,-pkDot(m,axis)/length2),pkAdvance(delta,axis,-pkDot(delta,axis)/length2),true);
 }
 root(m,delta,false);root(pkSub(start,b),delta,false);
 if(!Number.isFinite(earliest))return null;
 const p=pkAdvance(start,delta,earliest);
 const u=length2?limit(pkDot(pkSub(p,a),axis)/length2):0;
 const n=pkSub(p,pkAdvance(a,axis,u)),len=Math.hypot(...n);
 return {t:earliest,normal:len?n.map(v=>v/len):[0,0,-1]};
}
function pkBounce(v,event,random){
 const n=event.normal,d=pkDot(v,n),energy=.60+.19*random();
 let out=v.map((k,i)=>(k-2*d*n[i])*energy);
 const axis=event.name==='横梁'?1:0,angle=(random()-.5)*.54,cs=Math.cos(angle),sn=Math.sin(angle);
 const side=out[axis],z=out[2];
 out[axis]=side*cs-z*sn;out[2]=side*sn+z*cs;
 const into=pkDot(out,n);if(into<0)out=pkAdvance(out,n,-1.1*into);
 return out;
}
function pkMouth(p){
 const [x,h]=p,g=penaltyGoal;
 return x-pkRadius>=g.left+pkPostRadius && x+pkRadius<=g.left+g.width-pkPostRadius && h+pkRadius<=g.height-pkPostRadius;
}
// A shot is classified by its actual arrival at the goal, after aim scatter.
function pkKeeperHit(s,p,delta,ms,dt){
 const endZ=p[2]+delta[2],near=keeperDepth-pkRadius,far=keeperDepth+pkRadius;
 if(Math.min(p[2],endZ)>far || Math.max(p[2],endZ)<near)return null;
 const scale=pkProjectScale(keeperDepth),ground=pkBallView([pkCenter,0,keeperDepth],0).ground;
 const contact=P.bodyHit(s,p,delta,ms,dt,scale,ground);
 if(delta[2]<=0 || p[2]>keeperDepth || endZ<keeperDepth)return contact;
 const t=(keeperDepth-p[2])/delta[2];
 if(contact && contact.t<=t)return contact;
 // Rebounds may enter a different zone than the original shot.
 const goalT=-p[2]/delta[2];
 const x=s.posts.length?p[0]+delta[0]*goalT:s.x;
 const height=s.posts.length?p[1]+delta[1]*goalT:penaltyGoal.floor-s.y;
 const fraction=height/penaltyGoal.height;
 if(fraction>=.30-1e-9 && fraction<=.70+1e-9 && P.covers(s,x))return {kind:'keeper',t};
 return contact;
}
function pkTrace(s,random){
 const duration=pkFlightTime(s),T=duration/1000,f0=1-32/pkDistance,arc=Math.max(0,(s.power-23)/77)*23;
 const zLine=pkRadius+pkPostRadius;
 let p=pkIncoming(s,f0),v=[(s.x-pkCenter)/T,(penaltyGoal.floor-s.y-pkRadius+4*arc*(1-2*f0))/T,pkDistance/T];
 let ms=duration*f0,spin=f0*(7+3*s.power/100);
 const path=[{ms,pos:p,spin}];s.posts=[];
 function record(dt,point){
  spin+=Math.hypot(...pkSub(point,p))*.037;p=point;ms+=dt*1000;
  path.push({ms,pos:p,spin});
 }
 const endMs=duration+pkAfterShot;
 for(let step=0;ms<endMs && step<Math.ceil((endMs-duration*f0)/(1000*pkStep))+4;step++){
  let remaining=Math.min(pkStep,(endMs-ms)/1000);
  if(remaining<1e-7)break;
  for(let contact=0;remaining>1e-7&&contact<5;contact++){
   const delta=v.map(n=>n*remaining);let event=null;
   if(!s.outcome){
    event=pkKeeperHit(s,p,delta,ms,remaining);
    if(Math.min(p[2],p[2]+delta[2])<=zLine && Math.max(p[2],p[2]+delta[2])>=-zLine){
     for(const bar of pkFrame){
      const hit=pkSweep(p,delta,bar.a,bar.b,pkRadius+pkPostRadius);
      if(hit&&(!event||hit.t<event.t))event={...hit,kind:'frame',name:bar.name};
     }
    }
    // Interpolate the instant when the trailing edge is past the back of the line.
    if(delta[2]>0&&p[2]<=zLine&&p[2]+delta[2]>zLine){
     const t=(zLine-p[2])/delta[2];if(!event||t<event.t)event={kind:'line',t};
    }
   }
   const dt=remaining*(event?event.t:1),raw=pkAdvance(p,v,dt);
   if(raw[1]<pkRadius){raw[1]=pkRadius;if(v[1]<0)v[1]=Math.abs(v[1])>40?-v[1]*.24:0;}
   record(dt,raw);remaining-=dt;
   if(!event)break;
   if(event.kind==='frame'){
    s.posts.push({name:event.name,ms,pos:p.slice()});
    v=pkBounce(v,event,random);
    // Separate by a subpixel so the same surface is not hit twice at t=0.
    p=pkAdvance(p,event.normal,.015);
   }else if(event.kind==='keeper'){
    s.outcome='save';s.contactMs=ms;
    v=[-(s.side||1)*62,Math.max(34,Math.min(95,Math.abs(v[1])*.35)),-150-s.power*.8];
   }else{
    s.outcome=pkMouth(p)?'goal':p[1]+pkRadius>penaltyGoal.height-pkPostRadius?'high':'wide';
    s.crossing=p.slice();s.crossingMs=ms;
    if(s.outcome==='goal')v=[v[0]*.35,v[1]*.15,v[2]*.23];
   }
  }
  if(!s.outcome&&s.posts.length&&p[2]<-25&&v[2]<0)s.outcome='post';
  if(s.outcome==='goal'&&p[2]>=55&&v[2]>0)v[2]*=-.14;
  const turf=p[1]<=pkRadius+.01&&v[1]===0;
  if(!turf)v[1]-=(s.outcome||s.posts.length?690:8*arc/(T*T))*pkStep;
  const drag=s.outcome||s.posts.length?(turf?3.6:1.9):0;
  const damping=Math.exp(-drag*pkStep);v[0]*=damping;v[2]*=damping;
 }
 s.outcome||=s.posts.length?'post':'wide';
 s.path=path;
}
function resolvePenalty(aim,power,random=Math.random,stamina=100){
 const target=penaltyTarget(aim,power),spread=pkSpread(power,stamina);
 const radius=Math.sqrt(random()),angle=random()*2*Math.PI;
 const x=target.x+spread.rx*radius*Math.cos(angle);
 const y=Math.min(penaltyGoal.floor-pkRadius,target.y+spread.ry*radius*Math.sin(angle));
 // Both halves of this draw are uniform within their respective keeper mode.
 const decision=random(),reading=decision>=.5,reachRoll=decision*2-Number(reading);
 const actualAim=(x-pkCenter)/penaltyGoal.width*100;
 const side=reading?Math.sign(actualAim):(random()<.5?-1:1);
 const s={aim,power,stamina,x,y,actualAim,target,reading,side,reachRoll,outcome:null};
 pkTrace(s,random);
 return s;
}
function pkSampleBall(s,ms){
 const duration=pkFlightTime(s),path=s.path;
 if(ms<path[0].ms){const f=limit(ms/duration);return pkBallView(pkIncoming(s,f),f*(7+3*s.power/100));}
 let lo=0,hi=path.length-1;
 while(lo+1<hi){const mid=(lo+hi)>>1;if(path[mid].ms<=ms)lo=mid;else hi=mid;}
 const a=path[lo],b=path[hi],t=limit((ms-a.ms)/(b.ms-a.ms||1));
 return pkBallView(a.pos.map((v,i)=>mix(v,b.pos[i],t)),mix(a.spin,b.spin,t));
}

Object.assign(P, {resolve:resolvePenalty, sample:pkSampleBall, ballView:pkBallView});
})();
