(() => {
  'use strict';
  const P = window.MinePenalty;
  function mount() {
    const navButton = document.createElement('button');
    navButton.type = 'button';
    navButton.id = 'penaltyBtn';
    navButton.textContent = '点球';
    navButton.setAttribute('aria-controls', 'penalty');
    navButton.setAttribute('aria-pressed', 'false');
    const panel = document.createElement('section');
    panel.id = 'penalty';
    panel.hidden = true;
    panel.setAttribute('aria-labelledby', 'pkTitle');
    panel.innerHTML = `
      <div class="pk-header">
        <div class="pk-title"><span class="pk-emblem" aria-hidden="true">⚽︎</span><h1 id="pkTitle">点球挑战</h1></div>
        <dl class="pk-score"><div><dt>进球</dt><dd id="pkGoals">0</dd></div><div><dt>射门</dt><dd id="pkShots">0</dd></div><div><dt>连中</dt><dd id="pkStreak">0</dd></div></dl>
      </div>
      <div class="pk-grid">
        <div class="pk-field">
          <canvas id="pkPitch" width="800" height="426" aria-label="点球球场。点击可调整方向，键盘可使用右侧的方向和力度滑块。"></canvas>
          <p id="pkComment" role="status" aria-live="polite">点球就位。点球场瞄准，调好力度后射门。</p>
        </div>
        <div class="pk-side">
          <div class="pk-energy">
            <label for="pkEnergy">体能</label><output id="pkPercent">100%</output>
            <progress id="pkEnergy" max="100" value="100"></progress>
            <small id="pkTimer"></small><button id="pkRest" type="button" aria-haspopup="dialog">用卡回满</button>
          </div>
          <div id="pkControls">
            <label class="pk-range" for="pkAim">方向 <output id="pkDirection" for="pkAim">正中</output></label>
            <input type="range" id="pkAim" min="-60" max="60" value="0">
            <label class="pk-range" for="pkPower">力度 <output id="pkStrength" for="pkPower">60%</output></label>
            <input type="range" id="pkPower" min="0" max="100" value="60">
            <p id="pkSpread"></p>
            <button type="button" id="pkKick" class="pk-action">射门</button>
          </div>
          <div id="pkPrize" hidden>
            <h2>进球奖励</h2><div id="pkArt" class="rackArt" aria-hidden="true"></div>
            <strong id="pkPack"></strong><button type="button" id="pkClaim" class="pk-action">领取卡包</button>
          </div>
        </div>
      </div>
      <details class="pk-guide"><summary>玩法与奖励概率</summary>
        <p>点击球场或拖动方向滑块瞄准。力度越大，落点误差越大。力度在 1% 至 23% 之间时贴地滚射。浅蓝色虚线标出可能的落点。</p>
        <p>门将有一半机会在出脚时先横移一步，再扑向一侧，负责靠该侧门柱的 40% 门宽。另一半会在中间站定，等球踢出后再扑，负责中线左右各 27%。中等高度的来球最稳；越接近草皮或横梁越难扑，贴近门柱的高低球最难。球碰到四肢或躯干仍算扑救。门柱和横梁都能让球反弹，整球越线才算进球。</p>
        <p>每脚消耗 10% 体能，每满 1 分钟恢复 10%。出脚时体能低于 70% 会增加误差，低于 30% 会增强门将扑救。体能为零时暂停射门，也可以消耗一张 SR 或以上球员卡回满。</p>
        <p>每粒进球可领一个卡包。首球的高等级包合计概率为 5%。每连进一球，下一球增加 0.25 个百分点，最高 10%。罚丢即恢复至 5%。</p><p>下次进球的奖励概率：<span id="pkOdds"></span></p>
      </details>
      <dialog id="pkDialog" aria-labelledby="pkRestTitle"><h2 id="pkRestTitle">用球员卡恢复体能</h2>
        <label for="pkCard">选择一张 SR 或以上球员卡</label><select id="pkCard"></select>
        <p id="pkConfirmNote" role="status"></p><div class="pk-actions"><button id="pkCancel" type="button">取消</button>
        <button class="pk-action" id="pkConfirm" type="button">消耗此卡并回满</button></div>
      </dialog>`;
    document.getElementById('home').before(panel);
    document.getElementById('squadBtn').after(navButton);
    const ui = {};
    for (const element of panel.querySelectorAll('[id]')) ui[element.id.slice(2)] = element;
    return {panel, navButton, ui};
  }
  function pitch(canvas) {
    const c = canvas.getContext('2d');
    const scenery = document.createElement('canvas');
    scenery.width = canvas.width;
    scenery.height = canvas.height;
    const background = scenery.getContext('2d');
    if (background) P.stadium(background);
    function cursor(point) {
      c.save();
      c.strokeStyle = '#fbe5a284';
      c.setLineDash([4,8]);
      c.beginPath(); c.moveTo(P.center,P.restBall.y - 12); c.lineTo(point.x,point.y); c.stroke();
      c.setLineDash([]); c.translate(point.x,point.y); c.strokeStyle='#fff1ac'; c.lineWidth=2;
      c.beginPath(); c.arc(0,0,9,0,2*Math.PI); c.stroke();
      for (let i=0; i<4; i++) {
        c.rotate(Math.PI/2); c.beginPath(); c.moveTo(0,-6); c.lineTo(0,-15); c.stroke();
      }
      c.restore();
    }
    return function draw({phase, shot, ms}, aim, power, stamina) {
      if (!c) return;
      c.drawImage(scenery,0,0);
      let pose = P.ready(), ball = P.restBall;
      if (phase === 'aim' || !shot) {
        const point = P.target(aim,power);
        P.drawSpread(c,point,power,stamina); cursor(point);
      } else if (phase === 'reset') {
        const t = P.clamp(ms / P.resetTime);
        pose = P.resetPose(shot,t); ball = P.resetBall(shot,t);
      } else {
        const flight = P.flightTime(shot);
        const elapsed = phase === 'result' ? flight + P.afterShot : ms;
        pose = P.shotPose(shot,P.clamp(elapsed / flight),Math.max(0,elapsed - flight));
        ball = P.sample(shot,elapsed);
        if (elapsed < flight * .38) P.drawSpread(c,shot.target,shot.power,shot.stamina);
        const hit = shot.posts.find(event => elapsed >= event.ms && elapsed < event.ms + 160);
        if (hit) {
          const p = P.ballView(hit.pos,0), t = (elapsed - hit.ms) / 160;
          c.strokeStyle='rgba(255,255,255,'+(1-t)+')'; c.lineWidth=2;
          c.beginPath(); c.arc(p.x,p.y,7+12*t,0,2*Math.PI); c.stroke();
        }
      }
      P.drawKeeper(c,pose);
      c.fillStyle='rgba(13,42,30,.34)'; c.beginPath();
      c.ellipse(ball.x,ball.ground,ball.r*1.1,Math.max(1.5,ball.r*.25),0,0,Math.PI*2); c.fill();
      P.host.ball(c,ball.x,ball.y,ball.r,false,ball.spin);
    };
  }
  Object.assign(P,{mount, pitch});
})();
