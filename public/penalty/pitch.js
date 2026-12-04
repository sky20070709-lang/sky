// MINEFOOTBALL · penalty challenge
(() => {
'use strict';
const P = window.MinePenalty;
const {goal:penaltyGoal, center:pkCenter, ballRadius:pkRadius, restBall:pkRestBall, spread:pkSpread,
  flightTime:pkFlightTime, afterShot:pkAfterShot, sample:pkSampleBall, smooth:pkSmooth, mix} = P;

function drawPenaltyStadium(c){
 const W=800,H=426,g=penaltyGoal,right=g.left+g.width;
 function band(y,end,stops){
  const grad=c.createLinearGradient(0,y,0,end);
  for(const [at,color] of stops)grad.addColorStop(at,color);
  c.fillStyle=grad;c.fillRect(0,y,W,end-y);
 }
 function line(x1,y1,x2,y2,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
 }
 band(0,200,[[0,'#10232e'],[.65,'#42606c'],[1,'#a4ada0']]);
 for(const x of [90,710]){
  const glow=c.createRadialGradient(x,29,0,x,29,122);
  glow.addColorStop(0,'rgba(255,249,205,.54)');glow.addColorStop(.28,'rgba(214,235,212,.18)');glow.addColorStop(1,'rgba(181,221,225,0)');
  c.fillStyle=glow;c.fillRect(x-125,0,250,154);
  line(x,35,x,103,'#68858a',4);
  c.fillStyle='#425963';c.fillRect(x-33,20,66,15);
  for(let row=0;row<2;row++)for(let i=0;i<9;i++){c.fillStyle=row?'#fff3c1':'#fffddd';c.fillRect(x-29+i*7,22+row*6,5,4);}
 }
 // Curved roof, stepped terraces and the rail distinguish the stands from the pitch.
 c.fillStyle='#1b343d';c.beginPath();c.moveTo(0,47);c.quadraticCurveTo(400,113,800,47);c.lineTo(800,195);c.lineTo(0,195);c.fill();
 const seats=['#45606a','#68757a','#b19777','#778d83','#3f565e','#8c7770','#aec1ae','#bcaf90'];
 for(let row=0;row<12;row++){
  for(let col=0;col<114;col++){
   if(col%19<2)continue;
   const x=col*7.2+(row%2)*3;
   const top=65+24*Math.sin(Math.PI*x/W);
   const y=top+row*7.2;
   const seed=((col*83+row*239)^(col*row*19))>>>0;
   c.fillStyle=seats[seed%seats.length];c.fillRect(x,y,3+seed%3,2+seed%2);
  }
 }
 c.strokeStyle='#90a4a5';c.lineWidth=2;c.beginPath();c.moveTo(0,47);c.quadraticCurveTo(400,113,800,47);c.stroke();
 c.fillStyle='#1c4142';c.fillRect(0,178,W,23);
 c.fillStyle='#d3d9b4'; c.font='bold 9px monospace'; c.textAlign='center';
 for (const x of [78,400,722]) c.fillText('M I N E F O O T B A L L', x, 192);
 band(199,H,[[0,'#63875b'],[.34,'#3e7953'],[1,'#205a40']]);
 for(const [y,h] of [[207,10],[232,17],[278,27],[354,46]]){c.fillStyle='rgba(188,218,141,.09)';c.fillRect(0,y,W,h);}
 line(0,251,W,251,'#dee3b4',2);line(0,316,W,316,'#c6d8af99',2);
 line(104,251,28,316,'#c6d8af99',2);line(696,251,772,316,'#c6d8af99',2);
 c.fillStyle='#eaf2d2';c.beginPath();c.ellipse(400,365,6,2.7,0,0,Math.PI*2);c.fill();
 const backL=g.left+16,backR=right-16,backT=g.top+12,backB=g.floor-9;
 c.fillStyle='rgba(13,38,39,.32)';c.fillRect(g.left,g.top,g.width,g.height);
 for(let i=0;i<=28;i++){
  const x=backL+(backR-backL)*i/28;
  line(x,backT,x,backB,'#d9e5d33e');
  line(g.left+g.width*i/28,g.top,x,backT,'#e1e4d666');
 }
 for(let i=0;i<=10;i++){
  const y=backT+(backB-backT)*i/10,front=g.top+g.height*i/10;
  line(backL,y,backR,y,'#d9e5d34b');line(g.left,front,backL,y,'#d9e5d35e');line(backR,y,right,front,'#d9e5d35e');
 }
 line(backL,backT,backR,backT,'#a5b8a8',2);line(backL,backT,backL,backB,'#9aac9f',2);line(backR,backT,backR,backB,'#9aac9f',2);
 c.lineJoin='round';c.beginPath();c.moveTo(g.left,g.floor+1);c.lineTo(g.left,g.top);c.lineTo(right,g.top);c.lineTo(right,g.floor+1);
 c.strokeStyle='#38504d';c.lineWidth=8;c.stroke();c.strokeStyle='#f2f1d8';c.lineWidth=5;c.stroke();
}
function pkDrawSpread(c,target,power,stamina){
 const {rx,ry}=pkSpread(power,stamina),floor=penaltyGoal.floor-pkRadius;
 c.save();c.lineWidth=1.6;c.fillStyle='rgba(122,223,255,.18)';c.strokeStyle='#a7e9ff';c.setLineDash([5,4]);
 c.beginPath();
 for(let i=0;i<=48;i++){
  const a=i*Math.PI/24,x=target.x+rx*Math.cos(a),y=Math.min(floor,target.y+ry*Math.sin(a));
  if(!i)c.moveTo(x,y);else c.lineTo(x,y);
 }
 c.closePath();c.fill();c.stroke();
 if(ry<2){
  c.setLineDash([]);
  for(const x of [target.x-rx,target.x+rx]){c.beginPath();c.moveTo(x,target.y-4);c.lineTo(x,target.y+4);c.stroke();}
 }
 c.restore();
}

function pkResetBall(s,t){
 const start=pkSampleBall(s,pkFlightTime(s)+pkAfterShot),f=pkSmooth((t-.15)/.85),r=mix(start.r,pkRestBall.r,f);
 const ground=mix(start.ground,pkRestBall.ground,f);
 const remainingHeight=Math.max(0,start.ground-start.r-start.y)*(1-f);
 return {x:mix(start.x,pkCenter,f),y:ground-r-remainingHeight,ground,r,spin:mix(start.spin,(Math.ceil(start.spin/(2*Math.PI))+2)*2*Math.PI,f)};
}

Object.assign(P, {stadium:drawPenaltyStadium, drawSpread:pkDrawSpread, resetBall:pkResetBall});
})();
