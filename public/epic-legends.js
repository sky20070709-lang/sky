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
    {key:'schmeichel', name:'Peter Schmeichel', short:'P. Schmeichel', cn:'舒梅切尔', aka:'彼得·舒梅切尔 老舒梅切尔', country:'丹麦', team:'DEN', pos:'GK', role:'GK', year:1963, height:193, look:[1,0,4], hair:'short', fc:89, stats:[89,84,86,91,47,87,50,67], celebration:'侧手翻后高举双手'},
    {key:'thuram', name:'Lilian Thuram', short:'L. Thuram', cn:'图拉姆', aka:'利利安·图拉姆 莉莲·图拉姆 1998 法国', country:'法国', team:'FRA', pos:'DF', role:'RB', year:1972, height:182, look:[15,6,0], hair:'bald', fc:89, stats:[88,58,76,75,90,90,89,90], celebration:'单膝跪地，食指抵唇沉思'},
    {key:'maldini', name:'Paolo Maldini', short:'Maldini', cn:'马尔蒂尼', aka:'保罗·马尔蒂尼 马甸尼 左后卫', club:'Milan', clubZh:'AC米兰', league:'SA', country:'意大利', strip:'#f5f3ed #a52a34 #f6f3ee trim', pos:'DF', role:'LB', year:1968, height:186, look:[3,2,1], hair:'swept', fc:93, stats:[85,55,75,72,95,84,84,80], celebration:'张开双臂，奔跑怒吼'},
    {key:'vandijk-1819', name:'Virgil van Dijk', short:'Van Dijk (18/19)', cn:'范戴克', compact:'范戴克（18/19）', aka:'维吉尔·范戴克 范迪克 利物浦 18-19 18/19 2018-19 2018/19', edition:'2018/19 赛季精选', club:'Liverpool', clubZh:'利物浦', league:'PL', country:'荷兰', strip:'#a51c2e #e8e1c9 #a51c2e trim', pos:'DF', role:'CB', year:1991, height:193, look:[4,4,0], hair:'bun', fc:96, stats:[86,76,86,88,97,99,81,83], celebration:'拇指抵住下巴，四指摆动'},
    {key:'debruyne-2223', name:'Kevin De Bruyne', short:'De Bruyne (22/23)', cn:'德布劳内', compact:'德布劳内（22/23）', aka:'凯文·德布劳内 德布朗内 丁丁 曼城 22-23 22/23 2022-23 2022/23', edition:'2022/23 赛季精选', club:'Manchester City', clubZh:'曼城', league:'PL', country:'比利时', strip:'#91c9e8 #713649 #f5f2ec trim', pos:'MF', role:'AM', year:1991, height:181, look:[17,0,4], hair:'short', fc:97, stats:[84,92,99,95,85,87,86,99], celebration:'跪地抬头，双指向天'},
    {key:'baresi', name:'Franco Baresi', short:'Baresi', cn:'巴雷西', aka:'弗兰科·巴雷西 AC米兰', club:'Milan', clubZh:'AC米兰', league:'SA', country:'意大利', pos:'DF', role:'CB', year:1960, height:176, look:[6,2,1], hair:'curly', fc:91, stats:[75,48,75,74,94,83,72,86], celebration:'双手高举欧洲冠军杯'},
    {key:'roberto-carlos', name:'Roberto Carlos', short:'R. Carlos', cn:'罗伯托·卡洛斯', aka:'罗伯特·卡洛斯 皇马 卡洛士', club:'Real Madrid', clubZh:'皇家马德里', league:'LL', country:'巴西', pos:'DF', role:'LB', year:1973, height:168, look:[3,5,0], hair:'bald', fc:90, stats:[91,83,83,81,85,86,92,93], celebration:'向前鱼跃，俯身贴地滑行'},
    {key:'inzaghi', name:'Filippo Inzaghi', short:'F. Inzaghi', cn:'因扎吉', aka:'菲利波·因扎吉 大因扎吉 皮波 Pippo AC米兰', club:'Milan', clubZh:'AC米兰', league:'SA', country:'意大利', strip:'#f6f4ee #a32433 #f5f2ec trim', pos:'FW', role:'ST', year:1973, height:181, look:[9,2,1], hair:'long', fc:90, stats:[79,91,69,83,36,65,80,74], celebration:'冲向角旗，张臂大喊'},
    {key:'nesta', name:'Alessandro Nesta', short:'Nesta', cn:'内斯塔', aka:'亚历山德罗·内斯塔 尼斯达 AC米兰', club:'Milan', clubZh:'AC米兰', league:'SA', country:'意大利', pos:'DF', role:'CB', year:1976, height:187, look:[13,2,0], hair:'band', fc:89, stats:[76,44,63,70,92,85,72,78], celebration:'转向看台，竖起拇指'},
    {key:'cafu', name:'Cafu', short:'Cafu', cn:'卡福', aka:'卡富 马科斯·埃万热利斯塔 2002 巴西', country:'巴西', team:'BRA', pos:'DF', role:'RB', year:1970, height:176, look:[2,5,0], hair:'short', fc:91, stats:[90,56,84,85,88,83,91,92], celebration:'迈上领奖台，高举大力神杯'}
,
    {key:'platini', name:'Michel Platini', short:'Platini', cn:'普拉蒂尼', aka:'米歇尔·普拉蒂尼 1984', edition:'1984 法国队长', team:'FRA', country:'法国', pos:'MF', role:'AM', year:1955, height:179, look:[10,2,0], hair:'curly', fc:93, stats:[83,94,95,94,51,70,86,86], celebration:'双手托起德劳内杯'},
    {key:'wang-yudong', name:'Wang Yudong', short:'Wang Yudong', cn:'王钰栋', aka:'王玉栋 中国 国足 Yudong Wang', edition:'中国国家队精选', team:'CHN', country:'中国', pos:'FW', role:'LW', year:2006, height:183, look:[10,2,0], hair:'short', fc:88, stats:[91,85,78,90,35,75,94,83], celebration:'屈膝摆臂，连续震胸'},
    {key:'zidane', name:'Zinedine Zidane', short:'Zidane', cn:'齐达内', aka:'齐丹 齐内丁·齐达内 1998', edition:'1998 法国', team:'FRA', country:'法国', pos:'MF', role:'AM', year:1972, height:185, look:[10,2,1], hair:'receding', fc:96, stats:[84,91,96,97,72,86,85,89], celebration:'转身张臂奔跑'},
    {key:'messi-19', name:'Lionel Messi', short:'Messi (19)', cn:'梅西', compact:'梅西（19岁）', aka:'里奥·梅西 巴萨 巴塞罗那 19岁 长发 2006/07', edition:'19岁 · 2006/07 巴塞罗那', club:'Barcelona', clubZh:'巴塞罗那', league:'LL', country:'阿根廷', strip:'#173c80 #a8243e #172f65 stripes', pos:'FW', role:'RW', year:1987, height:170, look:[19,2,1], hair:'long', fc:93, stats:[95,89,85,97,31,67,98,82], celebration:'仰头，双食指指天'},
    {key:'cr7-madrid', name:'Cristiano Ronaldo', short:'C. Ronaldo (RMA)', cn:'C罗', compact:'C罗（皇马）', aka:'克里斯蒂亚诺·罗纳尔多 皇马 皇家马德里 CR7 C 罗', edition:'皇马7号精选', club:'Real Madrid', clubZh:'皇家马德里', league:'LL', country:'葡萄牙', pos:'FW', role:'LW', year:1985, height:187, look:[7,3,0], hair:'fade', fc:96, stats:[95,98,86,94,39,88,94,93], celebration:'小跑起跳、转身落地 SIUU'},
    {key:'beckham', name:'David Beckham', short:'Beckham', cn:'贝克汉姆', aka:'大卫·贝克汉姆 曼联 小贝', edition:'曼联7号精选', club:'Manchester Utd', clubZh:'曼联', league:'PL', country:'英格兰', pos:'MF', role:'RM', year:1975, height:183, look:[7,1,3], hair:'part', fc:92, stats:[80,87,96,86,69,80,82,94], celebration:'缓步举起双臂'},
    {key:'drogba', name:'Didier Drogba', short:'Drogba', cn:'德罗巴', aka:'迪迪埃·德罗巴 切尔西 魔兽', edition:'切尔西精选', club:'Chelsea', clubZh:'切尔西', league:'PL', country:'科特迪瓦', pos:'FW', role:'ST', year:1978, height:189, look:[11,6,0], hair:'band', fc:91, stats:[86,93,78,85,47,94,84,88], celebration:'张臂滑跪，双手扫向身侧'},
    {key:'rummenigge', name:'Karl-Heinz Rummenigge', short:'Rummenigge', cn:'鲁梅尼格', aka:'卡尔-海因茨·鲁梅尼格 拜仁 1984', edition:'拜仁队长精选', club:'Bayern Munich', clubZh:'拜仁慕尼黑', league:'BL', country:'德国', pos:'FW', role:'SS', year:1955, height:182, look:[11,1,4], hair:'part', fc:93, stats:[92,95,84,92,46,86,94,88], celebration:'托起金色德国杯向看台致意'},
    {key:'varane', name:'Raphaël Varane', short:'Varane', cn:'瓦拉内', aka:'拉斐尔·瓦拉内 瓦拉尼 皇马', edition:'皇马中卫精选', club:'Real Madrid', clubZh:'皇家马德里', league:'LL', country:'法国', pos:'DF', role:'CB', year:1993, height:191, look:[5,4,0], hair:'tightCurl', fc:90, stats:[86,49,74,72,93,87,84,84], celebration:'冲向场边，张臂迎接队友'},
    {key:'bale', name:'Gareth Bale', short:'Bale', cn:'贝尔', aka:'加雷斯·贝尔 皇马 大圣', edition:'2018 欧冠决赛 · 皇马', club:'Real Madrid', clubZh:'皇家马德里', league:'LL', country:'威尔士', pos:'FW', role:'RW', year:1989, height:185, look:[11,1,1], hair:'bun', fc:93, stats:[96,93,88,91,60,87,95,86], celebration:'胸前双手比心'}
  ];
  const kits = Object.fromEntries(entries.filter(e => e.strip).map(e => [e.key,e.strip]));
  const cards = entries.map(e => {
    const ovr = Math.min(96, Math.max(93, Math.round(93 + (e.fc - 88) / 2)));
    const boosted = e.stats.map(n => Math.min(99, n + ovr - e.fc));
    return {
      id:'epic-' + e.key, code:'EPIC-' + e.key.toUpperCase(), legendKey:e.key,
      name:e.name, shortName:e.short, alias:[e.cn,e.aka,e.name].join(' '),
      zh:e.clubZh || e.country, nation:e.country, club:e.club || 'nt-' + e.team, league:e.league || 'ICON', tier:'EPIC',
      edition:e.edition || '传奇精选', fcRating:e.fc, ovr, height:e.height, year:e.year, pos:e.pos,
      role:e.role, look:e.look, hairStyle:e.hair, celebration:e.celebration,
      skills:[boosted[2],boosted[1],boosted[0],boosted[6],boosted[7]], face:boosted.slice(0,6)
    };
  });
  const names = entries.map(e => ['epic-' + e.key, [e.cn,e.compact || e.cn]]);
  const gestures = {
    platini:[[0,-6,11,6,11],[.28,-6,4,6,4],[.63,-6,-13,6,-13],[1,-5,-23,5,-23]],
    'wang-yudong':[[0,-14,14,14,14],[.22,-20,7,19,6],[.42,-14,8,14,7],[.57,-21,5,21,4],[.73,-14,8,14,7],[1,-18,9,18,9]],
    zidane:[[0,-15,13,12,11],[.35,-25,-1,17,3],[.66,-30,-5,27,-2],[1,-30,-3,30,-6]],
    'messi-19':[[0,-12,14,13,14],[.33,-14,1,16,1],[.67,-13,-13,15,-16],[1,-12,-23,14,-24]],
    beckham:[[0,-13,17,14,17],[.32,-23,1,24,1],[.70,-23,-16,23,-16],[1,-17,-24,18,-24]],
    drogba:[[0,-14,16,13,16],[.26,-15,5,16,3],[.55,-29,-3,29,-3],[.82,-22,11,22,10],[1,-19,14,19,13]],
    rummenigge:[[0,-8,10,7,10],[.36,-8,1,8,1],[.64,-7,-10,7,-10],[1,-7,-18,7,-18]],
    varane:[[0,-13,15,15,10],[.29,-20,4,19,-4],[.66,-26,-3,27,-8],[1,-26,0,27,-4]],
    bale:[[0,-13,15,13,15],[.28,-16,8,16,8],[.64,-6,8,6,8],[1,-4.7,7,4.7,7]],
    gullit:[[0,-13,16,15,14],[.28,-18,5,19,-7],[.54,-20,12,16,-29],[1,-17,11,15,-28]],
    kaka:[[0,-13,15,13,15],[.3,-15,4,15,4],[.66,-15,-22,15,-22],[1,-13,-26,13,-26]],
    r9:[[0,-13,14,14,14],[.3,-18,8,18,-10],[.55,-17,12,19,-22],[.72,-16,11,13,-23],[.87,-17,12,20,-22],[1,-15,10,16,-24]],
    ronaldinho:[[0,-13,15,13,15],[.24,-22,0,19,10],[.45,-20,9,25,-4],[.7,-25,-4,18,8],[1,-23,-4,23,-1]],
    henry:[[0,-13,15,13,15],[.3,-23,10,22,12],[.6,-14,3,14,2],[1,-13,3,14,3]],
    neymar:[[0,-14,16,14,16],[.4,-21,-6,21,-6],[.70,-13,-14,13,-14],[1,-13,-16,13,-16]],
    hazard:[[0,-13,15,13,15],[.29,-16,11,18,9],[.68,-29,3,30,2],[1,-31,-2,31,-1]],
    pepe:[[0,-13,14,13,14],[.3,-19,0,19,0],[.61,-15,13,15,13],[1,-18,10,18,10]],
    cannavaro:[[0,-5,9,5,9],[.28,-5,3,5,3],[.6,-5,-14,5,-14],[1,-5,-26,5,-26]],
    schmeichel:[[0,-19,8,19,8],[.32,-23,-12,21,-17],[.67,-15,-26,17,-27],[1,-19,-25,19,-25]],
    thuram:[[0,-12,16,12,15],[.32,-9,13,9,7],[.64,-9,12,4,-7],[1,-8,11,2,-9]],
    maldini:[[0,-12,15,11,9],[.29,-19,6,23,3],[.58,-28,-2,29,-3],[1,-32,-5,32,-4]],
    'vandijk-1819':[[0,-14,16,16,17],[.28,-15,14,21,12],[.5,-16,13,19,5],[.74,-16,14,11,0],[1,-16,15,7,-2]],
    'debruyne-2223':[[0,-12,14,13,13],[.35,-17,1,14,-4],[.68,-15,-20,15,-21],[1,-12,-26,13,-27]],
    baresi:[[0,-6,8,6,8],[.30,-8,0,8,0],[.63,-9,-16,9,-16],[1,-9,-25,9,-25]],
    'roberto-carlos':[[0,-11,15,13,13],[.30,-15,-8,16,-8],[.53,-12,-20,12,-20],[.74,-16,0,17,-2],[1,-25,3,26,2]],
    inzaghi:[[0,-14,12,14,4],[.25,-15,0,26,-9],[.60,-26,1,31,-10],[1,-30,-3,30,-11]],
    nesta:[[0,-15,17,14,15],[.27,-18,13,16,8],[.6,-18,12,19,-4],[1,-17,14,19,-5]],
    cafu:[[0,-5,9,5,9],[.32,-5,6,5,6],[.53,-5,-4,5,-4],[.79,-5,-21,5,-21],[1,-5,-26,5,-26]]
  };
  const actions = {bale:'bicycle','messi-19':'doubleDribble','cr7-madrid':'dribble','roberto-carlos':'flankCross',cafu:'flankCross',ronaldinho:'doubleDribble',neymar:'doubleDribble',hazard:'doubleDribble',henry:'dribble'};

  function slide(key, progress) {
    return ['henry','hazard','drogba','thuram','debruyne-2223'].includes(key) ? ramp(progress,.13,.63) : 0;
  }
  function finish(c,p,u,floor,scale) {
    const key=p.legendKey;
    if (!(key in gestures)) return false;
    const progress=ramp(u,0,.9), pulse=Math.sin(2*Math.PI*u);
    let x=160, y=floor, sway=0;
    if (key==='henry' || key==='hazard' || key==='drogba') x-=49*(1-ramp(u,0,.70));
    if (key==='gullit') {x-=24*(1-ramp(u,0,.68)); y-=13*Math.sin(Math.PI*ramp(u,.12,.62));}
    if (key==='r9') x-=26*(1-ramp(u,0,.7));
    if (key==='ronaldinho') sway=5*Math.sin(4*Math.PI*u)*(1-ramp(u,.78,1));
    if (key==='pepe') sway=2.4*pulse*(1-ramp(u,.6,1));
    let running=0, phase=0, bob=0;
    if (key==='maldini' || key==='inzaghi') {
      const corner=key==='inzaghi';
      const stride=ramp(u,0,corner?.78:.61);
      running=1-ramp(u,corner?.5:.34,corner?.78:.61);
      phase=(corner?6:4)*Math.PI*stride;
      x-=(corner?105:54)*(1-stride);
      bob=-2.9*Math.abs(Math.sin(phase))*running;
      if(corner && u<.88) {
        c.save();c.globalAlpha*=1-ramp(u,.60,.88);c.strokeStyle='#ede7d9';c.lineWidth=1.5;
        c.beginPath();c.moveTo(182,floor);c.lineTo(182,floor-33);c.stroke();
        c.fillStyle='#b63839';c.beginPath();c.moveTo(182,floor-33);c.lineTo(193,floor-29);c.lineTo(182,floor-25);c.fill();c.restore();
      }
    }
    if (key==='zidane' || key==='varane' || key==='beckham') {
      const walk=key==='beckham', stride=ramp(u,0,walk?.74:.65);
      running=(walk?.38:.92)*(1-ramp(u,.40,.72));
      phase=(walk?3:5)*Math.PI*stride;
      x-=(walk?26:key==='varane'?71:56)*(1-stride);
      bob=-2.3*Math.abs(Math.sin(phase))*running;
      sway=key==='zidane'?-4*Math.sin(stride*Math.PI):0;
    }
    if (key==='thuram') sway=-2.5*ramp(u,.22,.75);
    if (key==='debruyne-2223') x-=27*(1-ramp(u,.03,.57));
    if (key==='nesta') sway=-3.8*ramp(u,.15,.69);
    if (key==='cafu') {
      const step=ramp(u,.16,.44), show=1-ramp(u,.66,.98);
      const height=10*show;
      x-=24*(1-step); y-=height*step+4.5*Math.sin(step*Math.PI);
      if(height>.1){c.fillStyle='#6e592f';c.fillRect(153,floor-height,30,height);
        c.fillStyle='#ddc887';c.fillRect(153,floor-height,30,1.6);}
    }
    if(key==='roberto-carlos' && u<1) {
      const dive=slidePose(u);
      c.save();c.fillStyle='#131c353e';c.beginPath();
      c.ellipse(160+scale*dive.x*dive.weight,floor+1,scale*(18+22*Math.sin(dive.angle)),2.4,0,0,Math.PI*2);
      c.fill();c.restore();
      drawPortrait(c,p,160,floor,scale,u*3.5,progress,{gesture:'epic',dive,noShadow:true},0);
      return true;
    }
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
    drawPortrait(c,p,x,y,scale,u*3.5,progress,{gesture:'epic',sway,running,phase,bob},0);
    return true;
  }
  // Floor-space landmarks, in portrait pixels. Both palms bear weight before
  // the trailing knee gathers and the leading boot plants for the rise.
  const slideTrunk = [
    // time, hips x/y, inclination (degrees)
    [0,-78,-39,4],[.10,-72,-33,19],[.18,-61,-37,44],[.29,-42,-26,70],
    [.37,-32,-14,79],[.46,-24,-12,84],[.60,-17,-12,84],
    [.66,-16,-13,75],[.73,-15,-17,53],[.80,-11,-22,32],
    [.89,-5,-28,17],[.97,0,-38,2],[1,0,-38,0]
  ];
  const slideLegs = [
    // far knee, far boot, near knee, near boot
    [0,-85,-21,-85,-4,-69,-20,-65,-4],
    [.10,-80,-21,-88,-4,-57,-20,-65,-4],
    [.18,-77,-26,-88,-6,-58,-21,-68,-4],
    [.29,-62,-26,-76,-33,-58,-15,-76,-21],
    [.37,-53,-17,-69,-26,-52,-7,-70,-16],
    [.46,-45,-15,-63,-21,-45,-5,-64,-11],
    [.60,-38,-14,-57,-18,-38,-5,-57,-9],
    [.66,-36,-12,-54,-17,-35,-5,-53,-9],
    [.73,-31,-6,-49,-9,-28,-5,-45,-8],
    [.80,-24,-5,-42,-8,2,-17,-4,-4],
    [.89,-18,-12,-36,-5,6,-16,-4,-4],
    [.97,-8,-20,-16,-4,10,-19,11,-4],
    [1,-8,-20,-11,-4,10,-19,11,-4]
  ];
  const slideArms = [
    // far elbow, far palm, near elbow, near palm
    [0,-88,-56,-84,-45,-61,-54,-57,-46],
    [.10,-65,-51,-62,-43,-57,-45,-55,-36],
    [.18,-33,-55,-22,-61,-30,-41,-19,-45],
    [.29,-5,-44,8,-42,-2,-31,11,-28],
    [.37,6,-27,16,-20,7,-12,21,-7],
    [.46,12,-21,25,-16,13,-5,26,-3.2],
    [.60,19,-20,32,-15,20,-4.5,33,-3.2],
    [.66,11,-18,22,-12,8,-5,21,-3.2],
    [.73,8,-24,15,-15,15,-12,21,-3.2],
    [.80,6,-36,8,-26,16,-24,19,-15],
    [.89,-10,-44,-16,-35,13,-37,17,-28],
    [.97,-17,-57,-24,-51,17,-56,25,-51],
    [1,-20,-60,-25,-53,20,-58,26,-53]
  ];
  function slidePose(t) {
    const [x,y,degrees]=motion(slideTrunk,t);
    const weight=1-ramp(t,.87,1), angle=degrees*Math.PI/180*weight;
    const legs=motion(slideLegs,t),arms=motion(slideArms,t);
    return {x,y,weight,angle,legs,arms};
  }
  function placeSlide(c,pose,hipX,hipY) {
    const {x,y,weight,angle}=pose;
    const root=mixPt([hipX,hipY],[48+x,115+y],weight);
    c.translate(...root);c.rotate(angle);c.translate(-hipX,-hipY);
    function joint(track,index,rest) {
      const delta=[48+track[index]-root[0],115+track[index+1]-root[1]];
      return mixPt(rest,localWorld([hipX,hipY],-angle,delta),weight);
    }
    return {leg:(offset,rest)=>joint(pose.legs,offset,rest),arm:(offset,rest)=>joint(pose.arms,offset,rest)};
  }
  function chinArm(arm,hx,hy,u) {
    const raise=ramp(u,.13,.84), [sx,sy]=arm.s;
    // The elbow stays below the shoulder as the forearm folds towards the jaw.
    // Wrist and thumb follow the moving head, including the card's idle frames.
    return {...arm,e:mixPt(arm.e,[sx+4.7,sy+8.8],raise),
      w:mixPt(arm.w,[hx+6.2,hy+13.2],raise),chin:ramp(u,.42,.85)};
  }
  function chinHand(c,w,skin,t) {
    c.save();c.translate(...w);c.lineCap='round';c.lineJoin='round';
    const outline='#664d3f';
    function digit(base,control,tip,width) {
      for(const [colour,size] of [[outline,width+.55],[skin,width]]){
        c.beginPath();c.moveTo(...base);c.quadraticCurveTo(...control,...tip);c.strokeStyle=colour;c.lineWidth=size;c.stroke();
      }
    }
    c.fillStyle=skin;c.beginPath();c.ellipse(.65,.4,2.7,2.1,.26,0,Math.PI*2);c.fill();
    digit([-.8,-.1],[-2.1,-1.7],[-3.2,-3.9],1.75);
    for(let f=0;f<4;f++){
      const base=[1.9-f*.91,.20+f*.26], beat=Math.sin(t+f*.65)*.85;
      const end=[7.6-f*1.65,1.1+f*1.20+beat];
      digit(base,[(base[0]+end[0])*.5+1.05,(base[1]+end[1])*.5-.35],end,1.12);
    }
    c.restore();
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
      if(key==='debruyne-2223'||key==='messi-19') finger(x,y-1,i*.7,-5.7);
      if(key==='thuram' && i===1) finger(x,y,-4.1,-1.1);
      if(key==='nesta' && i===1) finger(x-1.1,y,-.4,-5.4);
      if(key==='ronaldinho') {finger(x-1.55*i,y,-3*i,-2.8);finger(x+1.45*i,y,3*i,-4);}
      if(key==='neymar') for(let j=0;j<4;j++) finger(x+i*(j-1.5)*1.05,y-1,i*(j-1)*.73,-(j===1?4.3:3.25));
    }
    if(key==='bale') {
      const [left,right]=arms.map(a=>a.w);
      const mid=[(left[0]+right[0])/2,(left[1]+right[1])/2];
      c.globalAlpha*=ramp(u,.64,.94);
      for(const [hand,side] of [[left,-1],[right,1]]) {
        for(const [colour,width] of [['#624a3c',2.3],[k.skin,1.5]]) {
          c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.moveTo(...hand);
          c.quadraticCurveTo(mid[0]+side*3.2,mid[1]-6,mid[0],mid[1]-2.4);
          c.moveTo(...hand);c.lineTo(mid[0],mid[1]+3);c.stroke();
        }
      }
    }
    if(['neymar','pepe','vandijk-1819','inzaghi','maldini'].includes(key)) {
      c.fillStyle='#5e3033';c.beginPath();c.ellipse(hx+.4,hy+5.2,['pepe','maldini','inzaghi'].includes(key)?3:2.2,['pepe','maldini','inzaghi'].includes(key)?2.7:1.4,0,0,2*Math.PI);c.fill();
      if(key==='neymar'||key==='vandijk-1819'){c.fillStyle='#d77f80';c.beginPath();c.ellipse(hx+1,hy+6.8,1.65,2.45,-.2,0,2*Math.PI);c.fill();}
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
  function europeanCup(c,x,y) {
    c.save();c.translate(x,y);
    c.lineWidth=1.6;c.strokeStyle='#82909a';
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(side*5,-5);c.bezierCurveTo(side*16,-12,side*14,4,side*5,5);c.stroke();
    }
    const silver=c.createLinearGradient(-7,0,7,0);
    silver.addColorStop(0,'#808b9b');silver.addColorStop(.35,'#fbfffe');silver.addColorStop(.72,'#c1cbd5');silver.addColorStop(1,'#6b788c');
    c.fillStyle=silver;c.strokeStyle='#586578';c.lineWidth=1;c.beginPath();c.moveTo(-7,-7);
    c.quadraticCurveTo(-7,3,-2,6);c.lineTo(-1.5,10);c.lineTo(-5,12);c.lineTo(5,12);c.lineTo(1.5,10);c.lineTo(2,6);
    c.quadraticCurveTo(7,3,7,-7);c.closePath();c.fill();c.stroke();
    c.fillStyle='#dae3ec';c.beginPath();c.ellipse(0,-7,7,1.6,0,0,2*Math.PI);c.fill();c.stroke();c.restore();
  }
  // Real Madrid's left-back takes the ball along the near touchline, then
  // squares it across the penalty area. The number nine controls and scores.
  const crossAt=.44, controlAt=.64, finishAt=.82, goalAt=.945;
  function wideClock(t) {
    return motion([[0,0],[.27,.49],[crossAt,routes.FW.hit],[.71,.91],[1,1]],t)[0];
  }
  function widePlayer(t) {
    const clock=wideClock(t);
    const rig=skeleton('FW',clock);
    matchRunningArms(rig,1-ramp(t,.29,.41));
    rig.legs.reverse();rig.pitches.reverse();
    return pitchActor(rig,{x:28,y:11});
  }
  function arrivingForward(t) {
    const clock=motion([[0,.08],[crossAt,.33],[controlAt,.514],[finishAt,routes.FW.hit],[1,1]],t)[0];
    return pitchActor(skeleton('FW',clock),{x:63,y:-28,team:'mate'});
  }
  function flankCross(t) {
    const hero=widePlayer(t),mate=arrivingForward(t);
    let ball;
    if(t<crossAt){
      ball=urFieldPoint(hero,drivenShot(wideClock(t)));
    }else if(t<controlAt){
      ball=flightPath(bootPoint(widePlayer(crossAt),0,[7,-2]),bootPoint(arrivingForward(controlAt),1,[7,-2]),(t-crossAt)/(controlAt-crossAt),1.5);
    }else if(t<finishAt){
      const clock=motion([[controlAt,.514],[finishAt,routes.FW.hit]],t)[0];
      ball=urFieldPoint(mate,drivenShot(clock));
    }else{
      ball=scoreBall(bootPoint(arrivingForward(finishAt),1,[7,-2]),t,finishAt,goalAt,79);
    }
    return {hero,others:[mate],ball,net:goalAt};
  }
  return {cards,names,kits,gestures,actions,slide,finish,hands,doubleDribble,europeanCup,flankCross,placeSlide,chinArm,chinHand};
})();
