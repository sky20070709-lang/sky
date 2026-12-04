/* MINEFOOTBALL · EPIC 传奇精选. Loaded before the main game's card indexes are built. */
window.MineEpicExpansion = (() => {
  // Six FC face stats in source order, followed by acceleration and stamina.
  // For goalkeepers the first six are DIV, HAN, KIC, REF, SPD and POS.
  const entries = [
    {key:'gullit', name:'Ruud Gullit', short:'Gullit', cn:'古力特', aka:'路德·古利特', country:'荷兰', team:'NED', pos:'MF', role:'AM', year:1962, height:191, look:[10,5,0], hair:'locks', fc:91, stats:[86,88,89,87,80,88,86,92], celebration:'跃步举臂'},
    {key:'kaka', name:'Kaká', short:'Kaká', cn:'卡卡', aka:'Ricardo Kaká', country:'巴西', team:'BRA', pos:'MF', role:'AM', year:1982, height:186, look:[8,2,1], hair:'part', fc:90, stats:[90,85,87,90,43,71,92,85], celebration:'双食指指天'},
    {key:'r9', name:'Ronaldo Nazário', short:'Ronaldo', cn:'罗纳尔多', aka:'大罗 罗纳尔多·纳扎里奥 R9', country:'巴西', team:'BRA', pos:'FW', role:'ST', year:1976, height:183, look:[9,4,0], hair:'bald', fc:94, stats:[94,94,79,94,43,75,95,81], celebration:'举起食指摇指庆祝'},
    {key:'ronaldinho', name:'Ronaldinho', short:'Ronaldinho', cn:'罗纳尔迪尼奥', aka:'小罗 Ronaldinho Gaúcho', country:'巴西', team:'BRA', pos:'FW', role:'LW', year:1980, height:180, look:[10,5,0], hair:'band', fc:93, stats:[91,89,90,95,38,80,93,82], celebration:'桑巴摇摆与沙卡手势'},
    {key:'henry', name:'Thierry Henry', short:'Henry', cn:'亨利', aka:'蒂埃里·亨利', country:'法国', team:'FRA', pos:'FW', role:'ST', year:1977, height:188, look:[12,6,0], hair:'bald', fc:91, stats:[93,90,84,90,51,78,93,86], celebration:'屈臂握拳滑跪'},
    {key:'neymar', name:'Neymar Jr', short:'Neymar Jr', cn:'内马尔', aka:'内马尔·达席尔瓦 Neymar Júnior', country:'巴西', team:'BRA', pos:'MF', role:'AM', year:1992, height:175, look:[10,4,1], hair:'fade', fc:83, stats:[76,79,85,88,37,53,80,54], celebration:'双手贴耳吐舌'},
    {key:'hazard', name:'Eden Hazard', short:'Hazard', cn:'阿扎尔', aka:'埃登·阿扎尔', country:'比利时', team:'BEL', pos:'MF', role:'LM', year:1991, height:175, look:[10,1,1], hair:'short', fc:89, stats:[91,84,85,93,37,69,93,83], celebration:'张臂滑跪'},
    {key:'pepe', name:'Pepe', short:'Pepe', cn:'佩佩', aka:'Képler Laveran Lima Ferreira', country:'葡萄牙', team:'POR', pos:'DF', role:'CB', year:1983, height:188, look:[3,3,0], hair:'bald', fc:89, stats:[78,51,61,65,90,89,76,85], celebration:'握拳怒吼'},
    {key:'cannavaro', name:'Fabio Cannavaro', short:'Cannavaro', cn:'卡纳瓦罗', aka:'法比奥·卡纳瓦罗', country:'意大利', team:'ITA', pos:'DF', role:'CB', year:1973, height:176, look:[5,2,1], hair:'bald', fc:89, stats:[80,44,62,67,93,83,83,77], celebration:'双手高举大力神杯'},
    {key:'schmeichel', name:'Peter Schmeichel', short:'P. Schmeichel', cn:'舒梅切尔', aka:'彼得·舒梅切尔 老舒梅切尔', country:'丹麦', team:'DEN', pos:'GK', role:'GK', year:1963, height:193, look:[1,0,4], hair:'short', fc:89, stats:[89,84,86,91,47,87,50,67], celebration:'侧手翻后高举双手'}
  ];
  const cards = entries.map(e => {
    const ovr = Math.min(96, Math.max(93, Math.round(93 + (e.fc - 88) / 2)));
    const boosted = e.stats.map(n => Math.min(99, n + ovr - e.fc));
    return {
      id:'epic-' + e.key, code:'EPIC-' + e.key.toUpperCase(), legendKey:e.key,
      name:e.name, shortName:e.short, alias:[e.cn,e.aka,e.name].join(' '),
      zh:e.country, nation:e.country, club:'nt-' + e.team, league:'ICON', tier:'EPIC',
      edition:'传奇精选', fcRating:e.fc, ovr, height:e.height, year:e.year, pos:e.pos,
      role:e.role, look:e.look, hairStyle:e.hair, celebration:e.celebration,
      skills:[boosted[2],boosted[1],boosted[0],boosted[6],boosted[7]], face:boosted.slice(0,6)
    };
  });
  const names = entries.map(e => ['epic-' + e.key, [e.cn,e.cn]]);
  const gestures = {
    gullit:[[0,-13,16,15,14],[.28,-18,5,19,-7],[.54,-20,12,16,-29],[1,-17,11,15,-28]],
    kaka:[[0,-13,15,13,15],[.3,-15,4,15,4],[.66,-15,-22,15,-22],[1,-13,-26,13,-26]],
    r9:[[0,-13,14,14,14],[.3,-18,8,18,-10],[.55,-17,12,19,-22],[.72,-16,11,13,-23],[.87,-17,12,20,-22],[1,-15,10,16,-24]],
    ronaldinho:[[0,-13,15,13,15],[.24,-22,0,19,10],[.45,-20,9,25,-4],[.7,-25,-4,18,8],[1,-23,-4,23,-1]],
    henry:[[0,-13,15,13,15],[.3,-23,10,22,12],[.6,-14,3,14,2],[1,-13,3,14,3]],
    neymar:[[0,-14,16,14,16],[.4,-21,-6,21,-6],[.70,-13,-14,13,-14],[1,-13,-16,13,-16]],
    hazard:[[0,-13,15,13,15],[.29,-16,11,18,9],[.68,-29,3,30,2],[1,-31,-2,31,-1]],
    pepe:[[0,-13,14,13,14],[.3,-19,0,19,0],[.61,-15,13,15,13],[1,-18,10,18,10]],
    cannavaro:[[0,-5,9,5,9],[.28,-5,3,5,3],[.6,-5,-14,5,-14],[1,-5,-26,5,-26]],
    schmeichel:[[0,-19,8,19,8],[.32,-23,-12,21,-17],[.67,-15,-26,17,-27],[1,-19,-25,19,-25]]
  };
  const actions = {ronaldinho:'doubleDribble',neymar:'doubleDribble',hazard:'doubleDribble',henry:'dribble'};

  function slide(key, progress) {
    return (key === 'henry' || key === 'hazard') ? ramp(progress,.13,.63) : 0;
  }
  function finish(c,p,u,floor,scale) {
    const key=p.legendKey;
    if (!(key in gestures)) return false;
    const progress=ramp(u,0,.9), pulse=Math.sin(2*Math.PI*u);
    let x=160, y=floor, sway=0;
    if (key==='henry' || key==='hazard') x-=49*(1-ramp(u,0,.70));
    if (key==='gullit') {x-=24*(1-ramp(u,0,.68)); y-=13*Math.sin(Math.PI*ramp(u,.12,.62));}
    if (key==='r9') x-=26*(1-ramp(u,0,.7));
    if (key==='ronaldinho') sway=5*Math.sin(4*Math.PI*u)*(1-ramp(u,.78,1));
    if (key==='pepe') sway=2.4*pulse*(1-ramp(u,.6,1));
    if (key==='schmeichel' && u<.84) {
      const flip=ramp(u,.04,.81), angle=2*Math.PI*flip, split=Math.sin(Math.PI*flip);
      const sn=Math.sin(angle), cs=Math.cos(angle);
      const feet=[[-9-24*split,46-9*split],[9+24*split,46-9*split]];
      const gloves=[[-18,-46],[18,-46]];
      const support=Math.max(...feet.concat(gloves).map(([px,py])=>sn*px+cs*py));
      const center=160-85*(1-flip);
      c.save();c.fillStyle='#131c353e';c.beginPath();c.ellipse(center,floor+1,17,2.2,0,0,Math.PI*2);c.fill();
      c.translate(center,floor-scale*support);c.scale(scale,scale);c.rotate(angle);c.translate(-48,-69);
      paintModel(c,p,u*3.5,Math.max(progress,split),{gesture:'epic',wheel:split,noShadow:true},0);
      c.restore();
      return true;
    }
    drawPortrait(c,p,x,y,scale,u*3.5,progress,{gesture:'epic',sway},0);
    return true;
  }
  function hands(c,p,arms,k,hx,hy,u,t) {
    if (u<=0 || !(p.legendKey in gestures)) return;
    const key=p.legendKey;
    c.save();c.globalAlpha*=ramp(u,.32,.72);c.lineCap='round';c.lineJoin='round';
    function finger(x,y,dx,dy) {
      for (const [color,width] of [['#513c34',2.25],[k.skin,1.55]]) {
        c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
      }
    }
    for (const {w:[x,y],i} of arms) {
      if(key==='kaka' || (key==='r9' && i===1)) finger(x,y-1,key==='r9'?1.8*Math.sin(t*3):i*.65,-5.1);
      if(key==='ronaldinho') {finger(x-1.55*i,y,-3*i,-2.8);finger(x+1.45*i,y,3*i,-4);}
      if(key==='neymar') for(let j=0;j<4;j++) finger(x+i*(j-1.5)*1.05,y-1,i*(j-1)*.73,-(j===1?4.3:3.25));
    }
    if(key==='neymar' || key==='pepe') {
      c.fillStyle='#5e3033';c.beginPath();c.ellipse(hx+.4,hy+5.2,key==='pepe'?3:2.2,key==='pepe'?2.7:1.4,0,0,2*Math.PI);c.fill();
      if(key==='neymar'){c.fillStyle='#d77f80';c.beginPath();c.ellipse(hx+1,hy+6.8,1.65,2.45,-.2,0,2*Math.PI);c.fill();}
    }
    c.restore();
  }
  function runner(t) {
    const lane=motion([[0,-6],[.14,-5],[.24,-19],[.32,-17],[.43,6],[.50,8],[.62,-5],[1,-5]],t)[0];
    const rig=skeleton('FW',t);
    rig.ang+=.10*Math.sin(Math.PI*ramp(t,.13,.29))-.12*Math.sin(Math.PI*ramp(t,.34,.52));
    matchRunningArms(rig,1-ramp(t,.53,.66));
    return pitchActor(rig,{x:17+47*ramp(t,0,.60),y:lane});
  }
  function marker(t,x,y,start,direction) {
    const bite=ramp(t,start,start+.14), recover=ramp(t,start+.18,start+.42);
    return pitchActor(goatRunner(0,0,32+12*bite+16*recover),{
      x:x-4*bite+7*recover, y:y+direction*(9*bite-4*recover),face:-1,size:.87,floor:0,team:'opponent'
    });
  }
  function doubleDribble(t) {
    const hero=runner(t), hit=routes.FW.hit, net=.92;
    const defenders=[marker(t,111,133,.12,1),marker(t,171,134,.31,-1)];
    const ball=t<hit ? urFieldPoint(hero,drivenShot(t)) : scoreBall(bootPoint(runner(hit),1,[7,-2]),t,hit,net,80);
    return {hero,others:defenders,ball,net};
  }
  return {cards,names,gestures,actions,slide,finish,hands,doubleDribble};
})();
