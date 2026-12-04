// Install the entry only after the physics, presentation and host adapter are available.
(() => {
  'use strict';
  const P = window.MinePenalty, host = P?.host;
  if (!host || !P.resolve || !P.drawKeeper || !P.bodyHit || !P.stadium || !P.mount || !P.pitch) return;
  const {panel, navButton, ui} = P.mount();
  const match = {phase:'aim', shot:null, ms:0};
  let draw, frame, timer, ticket, choices = [], lastEnergy;
  const aim = () => Number(ui.Aim.value);
  const power = () => Number(ui.Power.value);
  const stamina = () => P.energy(host.stats());
  const hidden = () => panel.hidden || document.hidden;
  const moving = () => match.phase === 'shot' || match.phase === 'reset';
  function report(message) { ui.Comment.textContent = message; }
  function paint() {
    if (hidden()) return;
    draw ??= P.pitch(ui.Pitch);
    draw(match,aim(),power(),stamina().percent);
  }
  function showAim() {
    const direction = aim() === 0 ? '正中' : (aim() < 0 ? '向左 ' : '向右 ') + Math.abs(aim()) + '%';
    ui.Direction.textContent = direction;
    ui.Strength.textContent = power() + '%';
    ui.Aim.setAttribute('aria-valuetext',direction);
    ui.Power.setAttribute('aria-valuetext',ui.Strength.textContent);
    const spread = P.spread(power(),stamina().percent);
    const label = (v, scale) => (v * 100 / scale).toFixed(1) + '%';
    ui.Spread.textContent = '落点误差　左右 ±' + label(spread.rx,P.goal.width) +
      (spread.ry < .1 ? ' · 贴地滚射' : ' / 上下 ±' + label(spread.ry,P.goal.height));
  }
  function showCard() {
    const choice = choices.find(o => String(o.serial) === ui.Card.value);
    const full = stamina().percent === 100;
    ui.Confirm.disabled = !choice || full;
    ui.ConfirmNote.textContent = full ? '体能已恢复至 100%。' : choice ?
      '确认后消耗「'+choice.label+'」并回满体能。' :
      choices.length ? '仅消耗你选中的这一张卡。' : '暂无符合条件的球员卡，每满一分钟会自动恢复 10%。';
  }
  function listCards() {
    const previous = ui.Card.value;
    choices = host.recoveryCards();
    ui.Card.replaceChildren(new Option('请选择球员卡',''), ...choices.map(o => new Option(o.label,String(o.serial))));
    ui.Card.value = choices.some(o => String(o.serial) === previous) ? previous : '';
    ui.Card.disabled = choices.length === 0;
    showCard();
  }
  function showEnergy() {
    const {percent,next} = stamina();
    ui.Percent.textContent = percent + '%';
    ui.Energy.value = percent;
    ui.Energy.dataset.level = percent < 30 ? 'tired' : percent < 70 ? 'low' : 'full';
    ui.Rest.disabled = percent === 100 || moving();
    const note = percent === 0 ? '体能耗尽' : percent < 30 ? '门将增强 · 误差增加' : percent < 70 ? '误差增加' : '';
    ui.Timer.textContent = [note, next ? next + ' 秒后 +10%' : '体能已满'].filter(Boolean).join(' · ');
    const kickLabel = {aim:percent === 0 ? '体能耗尽' : '射门', shot:'射门中…', result:'再踢一球', reset:'回位中…'};
    ui.Kick.textContent = kickLabel[match.phase];
    ui.Kick.disabled = moving() || !!host.stats()?.pendingReward || (match.phase === 'aim' && percent === 0);
    if (lastEnergy !== percent) {
      lastEnergy = percent;
      showAim();
      if (match.phase === 'aim') paint();
      if (ui.Dialog.open) showCard();
    }
  }
  function sync() {
    if (panel.hidden) return;
    const record = host.stats(), reward = record?.pendingReward;
    let goals = record?.goals || 0;
    if (match.phase === 'shot' && match.shot?.outcome === 'goal' && match.ms < match.shot.crossingMs) goals--;
    ui.Goals.textContent = Math.max(0,goals);
    ui.Shots.textContent = record?.attempts || 0;
    const streak=match.phase==='shot' ? match.shot.priorStreak : host.streak();
    ui.Streak.textContent=streak;
    ui.Odds.textContent=host.odds(streak)+'。';
    const showPrize = !!reward && !moving();
    ui.Prize.hidden = !showPrize;
    ui.Controls.hidden = showPrize;
    if (showPrize && ticket !== reward.id) {
      const pack = host.reward(reward.pack);
      ui.Art.innerHTML = host.art(pack);
      ui.Pack.textContent = pack.name + ' ×1';
    }
    ticket = showPrize ? reward.id : null;
    ui.Aim.disabled = ui.Power.disabled = match.phase !== 'aim' || showPrize;
    showEnergy();
  }
  function outcome(shot) {
    const post = [...new Set(shot.posts.map(hit => hit.name))].join('、');
    if (shot.outcome === 'goal') return post ? '击中'+post+'后弹入！领取本球的卡包奖励。' : '进球！整球越过门线，领取你的卡包奖励。';
    if (shot.outcome === 'save') return post ? '反弹球被门将扑出。' : '门将扑出了这脚射门！';
    if (post) return '击中'+post+'后弹出。';
    return shot.outcome === 'high' ? '高出横梁！下一脚可以收一点力度。' : '偏出门柱！下一脚可以向门内瞄一点。';
  }
  function finish() {
    cancelAnimationFrame(frame);
    if (!moving()) return;
    if (match.phase === 'shot') {
      match.phase = 'result';
      report(outcome(match.shot));
    } else {
      match.phase = 'aim'; match.shot = null;
      report('足球就位，可以重新瞄准。');
    }
    sync(); paint();
  }
  function animate(phase, duration) {
    match.phase = phase; match.ms = 0;
    sync();
    if (host.reduced() || hidden()) { finish(); return; }
    const start = performance.now();
    let crossed = false;
    function tick(now) {
      match.ms = Math.max(0,now - start);
      if (match.ms >= duration) { finish(); return; }
      if (!crossed && phase === 'shot' && match.ms >= match.shot.crossingMs) {
        crossed = true; sync();
      }
      paint();
      frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function kick() {
    if (host.busy() || ui.Kick.disabled) return;
    if (match.phase === 'result') {
      report('门将和足球正在回位。'); animate('reset',P.resetTime); return;
    }
    if (!power()) { report('力度为零，调高力度即可射门。'); ui.Power.focus(); return; }
    host.shoot(aim(),power(),shot => {
      match.shot = shot;
      report(shot.power <= 23 ? '贴地轻推！' : '射门！');
      animate('shot',P.flightTime(shot) + P.afterShot);
    },sync);
  }
  function resume() {
    clearInterval(timer);
    if (hidden()) { finish(); return; }
    sync(); paint();
    timer = setInterval(showEnergy,1000);
  }
  P.navigate = name => {
    const active = name === 'penalty';
    panel.hidden = !active;
    navButton.setAttribute('aria-pressed',String(active));
    if (!active && ui.Dialog.open) ui.Dialog.close();
    resume();
  };
  navButton.onclick = () => host.selectTab('penalty');
  ui.Aim.oninput = ui.Power.oninput = () => { showAim(); paint(); };
  ui.Pitch.onclick = e => {
    if (match.phase !== 'aim' || host.stats()?.pendingReward) return;
    const box = ui.Pitch.getBoundingClientRect();
    if (!box.width) return;
    const x = (e.clientX - box.left) * ui.Pitch.width / box.width;
    ui.Aim.value = P.clamp(Math.round((x - P.center) / P.goal.width * 100),-60,60);
    showAim(); paint();
  };
  ui.Kick.onclick = kick;
  ui.Claim.onclick = () => {
    if (ticket == null) return;
    host.claim(ticket,name => { report('已领取「'+name+'」×1，可在「开包」中查看。'); sync(); ui.Kick.focus(); },sync);
  };
  ui.Rest.onclick = () => { ui.Card.value = ''; listCards(); ui.Dialog.showModal(); };
  ui.Card.onchange = showCard;
  ui.Cancel.onclick = () => ui.Dialog.close();
  ui.Confirm.onclick = () => {
    const choice = choices.find(o => String(o.serial) === ui.Card.value);
    if (!choice || ui.Confirm.disabled || !ui.Dialog.open) return;
    host.recover(choice,name => { ui.Dialog.close(); report('已消耗「'+name+'」，体能恢复至 100%。'); sync(); },listCards);
  };
  window.addEventListener('storage',e => {
    if (e.key !== host.saveKey || panel.hidden) return;
    sync(); if (ui.Dialog.open) listCards();
  });
  document.addEventListener('visibilitychange',resume);
  if (location.protocol === 'file:' || location.hash === '#penalty') host.selectTab('penalty');
})();
