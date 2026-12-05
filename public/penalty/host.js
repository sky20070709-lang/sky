// Only this adapter accesses the card game's inventory and save transaction.
(() => {
  'use strict';
  const P = window.MinePenalty;
  // Integer weights out of 10,000. Each completed goal transfers 25 points
  // from the basic pack to the four premium packs for the following kick.
  const prizes = [
    [0,7000,-25], [1,2500,0], [legendIndex,300,15],
    [packs.findIndex(p => p.isGolden && !p.jumbo),150,7],
    [packs.findIndex(p => p.isGolden && p.jumbo),40,2], [darkLegendIndex,10,1]
  ];
  const stats = () => state.penalties;
  function streak() {
    const n=stats()?.streak;
    return Number.isSafeInteger(n) && n>=0 ? n : 0;
  }
  function prizeWeights(completed) {
    const bonus=Math.min(20,completed);
    return prizes.map(([pack,base,step]) => [pack,base+step*bonus]);
  }
  function drawPrize(completed) {
    let roll=Math.floor(Math.random()*10000);
    for (const [pack,weight] of prizeWeights(completed)) {
      if (roll<weight) return pack;
      roll-=weight;
    }
  }
  function odds(completed) {
    return prizeWeights(completed).map(([pack,weight]) => packs[pack].name+' '+(weight/100)+'%').join(' · ');
  }
  const eligible = player => player && tiers.indexOf(player.tier) >= tiers.indexOf('SR');
  function shoot(aim, power, done, refresh) {
    transact(() => {
      const stamina = P.energy(stats());
      if (!power || stamina.percent === 0 || stats()?.pendingReward) { refresh(); return false; }
      const shot = P.resolve(aim, power, Math.random, stamina.percent);
      const record = state.penalties ??= {attempts:0, goals:0};
      record.attempts++;
      record.staminaFullAt = stamina.afterKick;
      shot.priorStreak=streak();
      if (shot.outcome === 'goal') {
        record.goals++;
        record.pendingReward = {id:record.attempts, pack:drawPrize(shot.priorStreak)};
        record.streak=shot.priorStreak+1;
      } else {
        record.streak=0;
      }
      return shot;
    }, done, 'penalty_kick');
  }
  function claim(ticket, done, refresh) {
    transact(() => {
      const reward = stats()?.pendingReward;
      if (!reward || reward.id !== ticket || !packs[reward.pack]) { refresh(); return false; }
      state.bag[reward.pack]++;
      delete state.penalties.pendingReward;
      return packs[reward.pack].name;
    }, done);
  }
  function recoveryCards() {
    const options = [];
    for (const id of Object.keys(state.cards)) {
      const p = by.get(id);
      if (!eligible(p)) continue;
      const active = selectedCopy(p);
      for (const card of copiesOf(p)) {
        const role = active !== card ? '' : state.lineup.some(slot => slot?.id === id) ? '首发' : state.reserves?.includes(id) ? '替补' : '';
        options.push({id, serial:card.serial, role, grade:tiers.indexOf(p.tier), level:copyLevel(card),
          label:[displayPlayerName(p), p.tier, copyCaption(p, card), role].filter(Boolean).join(' · ')});
      }
    }
    return options.sort((a,b) => Boolean(a.role) - Boolean(b.role) || a.grade - b.grade || a.level - b.level || a.serial - b.serial);
  }
  function recover(choice, done, refresh) {
    transact(() => {
      const player = by.get(choice.id);
      const card = eligible(player) && copyBySerial(player, choice.serial);
      if (!card || P.energy(stats()).percent === 100) { refresh(); return false; }
      removeCopies([{p:player, c:card}]);
      delete stats().staminaFullAt;
      return displayPlayerName(player);
    }, done);
  }
  P.host = {stats, shoot, claim, recover, recoveryCards,
    reward: index => packs[index], art: pack => wrapArt(pack), ball: kitBall,
    streak, odds,
    busy: () => busy, reduced: () => reduced(), selectTab: tab, saveKey: key};
})();
