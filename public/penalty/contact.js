// Canvas geometry is also the collision silhouette, in unmirrored keeper-local units.
(() => {
  'use strict';
  const P = window.MinePenalty;
  const shirt = [[-8,-12],[8,-12],[6,3],[-6,3]];
  const shorts = [[-6,2],[6,2],[6,7],[-6,7]];
  const neck = [[-2.6,-16],[2.6,-16],[2.6,-11],[-2.6,-11]];
  const torso = [shirt,shorts,neck];

  function segments(rig) {
    const parts = [];
    function add(a,b,r,color) { parts.push({a,b,r,color}); }
    for (let i=0; i<2; i++) {
      const side = i ? -1 : 1;
      const [kx,ky,fx,fy] = rig[i+2], [ex,ey,hx,hy] = rig[i];
      const knee=[kx,ky], ankle=[fx,fy], elbow=[ex,ey], hand=[hx,hy];
      add([side*5,5],knee,3.5,'#203341');
      add(knee,ankle,3.5,'#203341');
      add(ankle,[fx+side*4,fy+1],2,'#1c252b');
      add([side*6,-9],elbow,3,'#e5a93e');
      add(elbow,hand,3,'#e5a93e');
      add(hand,[hx+side*1.5,hy-1],2.5,'#e3f1dc');
    }
    return parts;
  }

  function drawKeeper(c,pose) {
    c.save(); c.translate(pose.x,pose.y); c.scale(pose.dir,1); c.rotate(pose.angle);
    c.scale(P.keeperScale,P.keeperScale); c.lineCap='round';
    function stroke(a,b,r,color) {
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.strokeStyle=color; c.lineWidth=r*2; c.stroke();
    }
    function fill(vertices,color) {
      c.beginPath(); c.moveTo(...vertices[0]);
      for (const point of vertices.slice(1)) c.lineTo(...point);
      c.closePath(); c.fillStyle=color; c.fill();
    }
    for (const part of segments(pose.rig)) stroke(part.a,part.b,part.r,part.color);
    for (const [kx,ky,fx,fy] of pose.rig.slice(2)) stroke([kx,ky],[fx,fy],2,'#f2bd51');
    fill(shirt,'#eec04e'); fill(shorts,'#273d43'); c.fillRect(-5,-9,10,2);
    fill(neck,'#b9825b');
    c.fillStyle='#e0ad7d'; c.beginPath(); c.ellipse(0,-19,5.5,6.7,0,0,2*Math.PI); c.fill();
    c.fillStyle='#342c23'; c.beginPath(); c.arc(0,-20,5.6,Math.PI,2*Math.PI); c.fill(); c.restore();
  }

  function edgeDistance(x,y,ax,ay,bx,by) {
    const dx=bx-ax, dy=by-ay;
    const u=P.clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
    return Math.hypot(x-ax-u*dx,y-ay-u*dy);
  }

  function polygonDistance(x,y,polygon) {
    let nearest=Infinity, inside=false;
    for (let i=0,j=polygon.length-1; i<polygon.length; j=i++) {
      const [ax,ay]=polygon[j], [bx,by]=polygon[i];
      if ((ay>y)!==(by>y) && x < ax+(bx-ax)*(y-ay)/(by-ay)) inside=!inside;
      nearest=Math.min(nearest,edgeDistance(x,y,ax,ay,bx,by));
    }
    return inside ? 0 : nearest;
  }

  function localBall(pose,pos,scale,ground) {
    const dx=(P.center+(pos[0]-P.center)*scale-pose.x)*pose.dir/P.keeperScale;
    const dy=(ground-pos[1]*scale-pose.y)/P.keeperScale;
    const c=Math.cos(pose.angle), s=Math.sin(pose.angle);
    return [dx*c+dy*s,dy*c-dx*s,(pos[2]-P.keeperDepth)*scale/P.keeperScale];
  }

  function bodyHit(shot,pos,delta,ms,dt,scale,ground) {
    const flight=P.flightTime(shot);
    const poseAt=t=>P.shotPose(shot,P.clamp(t/flight),Math.max(0,t-flight));
    const startPose=poseAt(ms), endPose=poseAt(ms+dt*1000);
    const a=localBall(startPose,pos,scale,ground);
    const b=localBall(endPose,pos.map((n,i)=>n+delta[i]),scale,ground);
    const start=segments(startPose.rig), end=segments(endPose.rig);
    const radius=P.ballRadius*scale/P.keeperScale;
    let jointTravel=0;
    for (let i=0;i<start.length;i++) {
      for (const key of ['a','b']) jointTravel=Math.max(jointTravel,
        Math.hypot(end[i][key][0]-start[i][key][0],end[i][key][1]-start[i][key][1]));
    }
    const travel=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])+jointTravel;
    function gap(t) {
      const x=P.mix(a[0],b[0],t),y=P.mix(a[1],b[1],t),z=P.mix(a[2],b[2],t);
      let nearest=Infinity;
      for (const polygon of torso) nearest=Math.min(nearest,polygonDistance(x,y,polygon));
      for (let i=0;i<start.length;i++) {
        const from=start[i],to=end[i];
        const d=edgeDistance(x,y,P.mix(from.a[0],to.a[0],t),P.mix(from.a[1],to.a[1],t),
          P.mix(from.b[0],to.b[0],t),P.mix(from.b[1],to.b[1],t));
        nearest=Math.min(nearest,Math.max(0,d-from.r));
      }
      return Math.hypot(nearest,z)-radius;
    }
    // A speed bound rules out entire intervals, including fast through-shots.
    // At most 0.0001 local units of uncertainty at a grazing contact.
    const tolerance=0.0001;
    function first(lo,hi,d0,d1) {
      if (d0<=0) return lo;
      const span=(hi-lo)*travel;
      if (d0+d1>span+2*tolerance) return null;
      if (span<=tolerance) return hi;
      const mid=(lo+hi)/2, dm=gap(mid);
      return first(lo,mid,d0,dm) ?? first(mid,hi,dm,d1);
    }
    const t=first(0,1,gap(0),gap(1));
    return t===null ? null : {kind:'keeper',t};
  }
  Object.assign(P,{bodyHit,drawKeeper});
})();
