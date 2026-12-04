// MINEFOOTBALL · penalty challenge
(() => {
'use strict';
const P = window.MinePenalty;
const {goal:penaltyGoal, center:pkCenter, ballRadius:pkRadius, clamp:limit, mix, smooth:pkSmooth} = P;

// Right-facing local joints. Mirroring the drawing gives both dives identical mechanics.
// Each limb runs from its fixed shoulder or hip through one joint to the glove or boot.
const pkRig={
 ready:   [[13,-6,18,-12],[-13,-6,-18,-12],[10,13,13,23],[-10,13,-13,23]],
 reach:   [[12,-23,17,-33],[-14,-12,-18,-20],[8,14,5,21],[-8,11,-13,18]],
 down:    [[6,-18,10,-26],[-11,-11,-14,-19],[5,13,3,22],[-6,14,-9,21]],
 brace:   [[14,-7,19,1],[-10,-4,-12,2],[14,8,6,15],[-12,7,-13,16]],
 crouch:  [[14,-8,16,-16],[-14,-8,-17,-14],[13,8,11,17],[-13,8,-11,17]],
 fist:    [[15,-18,12,-32],[-13,-4,-12,-10],[9,13,12,23],[-9,13,-13,23]]
};
const pkScale=penaltyGoal.height*(2/3)/(25.7+26.5);
function pkBlendRig(a,b,t){return a.map((v,i)=>v.map((n,k)=>mix(n,b[i][k],t)));}
// Find the lowest painted point in the rotated skeleton before placing it on the turf.
function pkGroundY(rig,angle){
 const sn=Math.sin(angle),cs=Math.cos(angle);
 const bottom=(x,y,r)=>x*sn+y*cs+r;
 let max=Math.max(bottom(0,-19,Math.hypot(5.5*sn,6.7*cs)),bottom(0,-20,5.6),bottom(6,5,1),bottom(-6,5,1));
 rig.forEach(([jx,jy,ex,ey],i)=>{
  const dir=i%2?-1:1;
  if(i<2)max=Math.max(max,bottom(6*dir,-9,3),bottom(jx,jy,3),bottom(ex,ey,3),bottom(ex+dir*1.5,ey-1,2.5));
  else max=Math.max(max,bottom(5*dir,5,3.5),bottom(jx,jy,3.5),bottom(ex,ey,3.5),bottom(ex+dir*4,ey+1,2));
 });
 return penaltyGoal.floor-max*pkScale;
}
function pkGrounded(x,angle,rig,dir){
 return {x,y:pkGroundY(rig,angle),angle,rig,dir};
}
function pkMorph(a,b,t,grounded=false){
 const rig=pkBlendRig(a.rig,b.rig,t),angle=mix(a.angle,b.angle,t);
 const y=grounded?pkGroundY(rig,angle):Math.min(mix(a.y,b.y,t),pkGroundY(rig,angle));
 return {x:mix(a.x,b.x,t),y,angle,rig,dir:b.dir};
}
function pkBuildDive(s){
 const dir=s.side||1, g=penaltyGoal;
 const [lo,hi]=P.keeperRange(s);
 const tracksBall=P.covers(s,s.x)||s.reading||s.stamina<30;
 const intendedAim=tracksBall?s.actualAim:s.aim;
 // A precommitted keeper still travels to the chosen side on a wrong guess.
 const lowDrive=pkSmooth(((s.y-g.top)/g.height-.40)/.28);
 const aim=!s.reading && intendedAim*dir<10 ? dir*mix(10,32,lowDrive) : intendedAim;
 const inset=Math.max(pkRadius,P.verticalInset(s,s.x));
 const intended=tracksBall?s.y:s.target.y;
 const hy=limit(intended,g.top+inset,g.floor-inset);
 const edge=pkSmooth((Math.abs(aim)-27.5)/22.5);
 const shortfall=Math.min(g.width*.065,Math.abs(hy-limit(intended,g.top,g.floor))*.70*edge);
 const hx=pkCenter+g.width*limit(aim,lo,hi)/100-Math.sign(aim)*shortfall;
 const low=(hy-g.top)/g.height;
 if(s.reading){
  // A central reaction shifts the body towards the ball and fields it in front.
  const amount=Math.abs(hx-pkCenter)/(g.width*hi/100);
  const angle=amount*mix(.48,1.05,low),cs=Math.cos(angle),sn=Math.sin(angle);
  const x=mix(pkCenter,hx,.52);
  const rig=pkBlendRig(pkRig.ready,pkRig.crouch,low);
  const y=Math.min(pkGroundY(rig,angle),hy-mix(-30,14,low)*pkScale);
  const dx=(hx-x)*dir/pkScale,dy=(hy-y)/pkScale;
  const handX=dx*cs+dy*sn,handY=-dx*sn+dy*cs;
  rig[0]=[mix(6,handX,.54)+4,mix(-9,handY,.54),handX,handY];
  if(amount<.26)rig[1]=[mix(-6,handX,.5)-4,mix(-9,handY,.5),handX-2.5,handY+1];
  return {x,y:Math.min(y,pkGroundY(rig,angle)),angle,rig,dir};
 }
 // Keep the lower foot near the turf. For higher balls turn the shoulders
 // towards the raised hand rather than lifting the entire body to glove height.
 const maxLift=g.height*(.015+.13*pkSmooth(1-low));
 const rig=pkRig.reach,hand=rig[0];
 function extension(angle){
  const sn=Math.sin(angle),cs=Math.cos(angle);
  const x=hx-dir*(hand[2]*cs-hand[3]*sn)*pkScale;
  const y=hy-(hand[2]*sn+hand[3]*cs)*pkScale;
  const floor=pkGroundY(rig,angle);
  return {x,y:limit(y,floor-maxLift,floor),angle,rig,dir,excessLift:floor-maxLift-y};
 }
 let angle=mix(.98,1.92,low);
 let pose=extension(angle);
 if(pose.excessLift>0){
  let under=0,over=angle;
  for(let i=0;i<9;i++){
   const mid=(under+over)/2;
   if(extension(mid).excessLift>0)over=mid;else under=mid;
  }
  pose=extension(under);
 }
 return pose;
}
const pkDiveCache=new WeakMap();
function pkDive(s){
 if(!pkDiveCache.has(s)){
  const pose=pkBuildDive(s);
  // For centred high balls the feet also stay close to the ground.
  const height=limit((penaltyGoal.floor-s.y)/penaltyGoal.height);
  pose.y=Math.max(pose.y,pkGroundY(pose.rig,pose.angle)-penaltyGoal.height*(.015+.13*height));
  pkDiveCache.set(s,pose);
 }
 return pkDiveCache.get(s);
}
// Plant the supporting palm as the body reaches the turf. Keep its contact point in
// world space while the shoulder moves, and bend the elbow towards the forearm.
function pkPlantPalm(pose,anchorX,weight){
 if(weight<=0)return pose;
 const i=1,arm=pose.rig[i],cs=Math.cos(pose.angle),sn=Math.sin(pose.angle);
 const gloveBottom=Math.max(3,-1.5*sn-cs+2.5);
 const wx=(anchorX-pose.x)*pose.dir/pkScale,wy=(penaltyGoal.floor-pose.y)/pkScale-gloveBottom;
 const tx=wx*cs+wy*sn,ty=-wx*sn+wy*cs,dx=tx+6,dy=ty+9;
 const distance=Math.hypot(dx,dy)||1,reach=Math.min(25,distance);
 const ux=dx/distance,uy=dy/distance;
 const bend=Math.sqrt(Math.max(0,12.5**2-(reach*.5)**2));
 const planted=[-6+ux*reach*.5-uy*bend,-9+uy*reach*.5+ux*bend,-6+ux*reach,-9+uy*reach];
 const rig=pose.rig.slice();
 rig[i]=arm.map((n,j)=>mix(n,planted[j],weight));
 return {...pose,rig,y:Math.min(pose.y,pkGroundY(rig,pose.angle))};
}
function pkPalmAnchor(down){return down.x+down.dir*pkScale*19;}

function pkLandPose(s){
 const dive=pkDive(s),upright=s.reading&&dive.angle<.28;
 const x=limit(dive.x+dive.dir*(upright?2:13),penaltyGoal.left+15,penaltyGoal.left+penaltyGoal.width-15);
 if(upright)return pkGrounded(x,0,pkRig.crouch,dive.dir);
 return pkGrounded(x,1.41,pkRig.down,dive.dir);
}
function pkStand(s,t){
 const down=pkLandPose(s);
 const brace=pkGrounded(down.x,1.02,pkRig.brace,down.dir);
 const crouch=pkGrounded(down.x,.23,pkRig.crouch,down.dir);
 const ready=pkGrounded(down.x,0,pkRig.ready,down.dir);
 if(t<.32){
  if(t<=0)return down;
  const f=pkSmooth(t/.32),pose=pkMorph(down,brace,f,true);
  return pkPlantPalm(pose,pkPalmAnchor(down),Math.sin(Math.PI*f));
 }
 if(t<.69)return pkMorph(brace,crouch,pkSmooth((t-.32)/.37),true);
 return pkMorph(crouch,ready,pkSmooth((t-.69)/.31),true);
}
function pkReaction(s,t){
 const down=pkLandPose(s),upright=down.angle===0;
 const ready=pkGrounded(down.x,0,pkRig.ready,down.dir);
 // Stay down briefly after a miss, then push up through one knee.
 const saved=s.outcome==='save',hold=saved?.09:.22;
 const rise=limit((t-hold)/(saved?.60:.70));
 const standing=upright?pkMorph(down,ready,pkSmooth(rise),true):pkStand(s,rise);
 if(!saved||t<=.70)return standing;
 const pump=pkSmooth((t-.70)/.20);
 return pkMorph(standing,pkGrounded(down.x,0,pkRig.fist,down.dir),pump,true);
}
function pkShotPose(s,flight,after){
 const dive=pkDive(s);
 if(flight<1){
  const boosted=s.stamina<30;
  const ready=pkGrounded(pkCenter,0,pkRig.ready,dive.dir);
  const start=s.reading ? (boosted ? .25 : .37) : (boosted ? .14 : .19);
  if(s.reading && flight<=start)return ready;
  if(!s.reading){
   const step=pkSmooth(flight/start),stride=Math.sin(Math.PI*step);
   const rig=pkRig.ready.map(limb=>limb.slice());
   for(const i of [2,3]){
    const reach=(i===2?1:-1)*stride*2.4;
    rig[i][0]+=reach*.5;rig[i][2]+=reach;
    rig[i][3]-=(i===2?1:.45)*stride*2;
   }
   const shifted=pkGrounded(pkCenter+dive.dir*13*step,0,rig,dive.dir);
   if(flight<=start)return shifted;
   ready.x=shifted.x;
  }
  const finish=boosted ? .90 : .97;
  const f=pkSmooth((flight-start)/(finish-start));
  const pose=pkMorph(ready,dive,f);
  const height=limit((penaltyGoal.floor-s.y)/penaltyGoal.height);
  const maxLift=penaltyGoal.height*(.015+.13*height);
  const floor=pkGroundY(pose.rig,pose.angle);
  // No vertical hop for low balls. Feet leave the ground only after push-off.
  const lift=2.5*height*Math.sin(Math.PI*f);
  pose.y=limit(pose.y-lift,floor-maxLift*pkSmooth(f/.38),floor);
  return pose;
 }
 const landTime=380, down=pkLandPose(s);
 if(after<landTime){
  const f=limit(after/landTime);
  // Carry momentum sideways, accelerating down until the side meets the turf.
  const pose=pkMorph(dive,down,pkSmooth(f));
  pose.x=mix(dive.x,down.x,1-(1-f)**2);
  const floor=pkGroundY(pose.rig,pose.angle);
  const clearance=Math.max(0,pkGroundY(dive.rig,dive.angle)-dive.y);
  pose.y=floor-clearance*(1-f*f);
  return pose;
 }
 return pkReaction(s,limit((after-landTime)/(P.afterShot-landTime)));
}
function pkResetPose(s,t){
 const prior=pkReaction(s,1);
 const ready=pkGrounded(prior.x,0,pkRig.ready,prior.dir);
 if(t<.16){
  const f=t/.16;
  return pkMorph(prior,ready,pkSmooth(f),true);
 }
 const f=limit((t-.16)/.84),step=Math.sin(f*Math.PI*4)*Math.sin(f*Math.PI);
 const rig=pkRig.ready.map(a=>a.slice());
 for(let i=0;i<4;i++){
  const k=(i%2?-1:1)*(i<2?-1:1);
  rig[i][0]+=k*step*2;rig[i][2]+=k*step*4;rig[i][3]-=i<2?0:Math.max(0,k*step*4);
 }
 return pkGrounded(mix(ready.x,pkCenter,pkSmooth(f)),0,rig,ready.dir);
}
Object.assign(P, {keeperScale:pkScale, ready:()=>pkGrounded(pkCenter,0,pkRig.ready,1), shotPose:pkShotPose, resetPose:pkResetPose});
})();
