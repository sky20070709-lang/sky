// POTW editions share player identity, models and animations with their source card.
const Potw = (() => {
  const chance = 1 / 5;
  const eligible = p => p?.tier === 'SSR' || p?.tier === 'UR';
  const editionId = p => 'potw-' + p.id;
  const source = p => p.potwBase ? by.get(p.potwBase) : p;
  const finish = p => p.potwBase ? (source(p).tier === 'UR' ? 'gold' : 'silver') : '';
  const attribute = p => p.potwBase ? ' data-potw="' + finish(p) + '"' : '';
  const label = p => p.potwBase ? 'POTW · ' + (finish(p) === 'gold' ? '金' : '银') : p.tier;
  const rank = p => tiers.indexOf(source(p).tier) + (p.potwBase ? 0.5 : 0);
  function editions(roster) {
    return roster.filter(eligible).map(p => ({
      ...p, id: editionId(p), potwBase: p.id, tier: 'POTW', code: null,
      ovr: p.ovr + 2, face: p.face.map(n => n + 2), skills: p.skills.map(n => n + 2)
    }));
  }
  function packResult(id, random) {
    const base = by.get(id);
    return eligible(base) && random() < chance ? editionId(base) : id;
  }
  function rateRows(values) {
    return values.flatMap((value, i) => {
      const tier = tiers[i];
      if (!eligible({tier})) return [[tier, value]];
      return [[tier, value * (1 - chance)], [tier === 'SSR' ? '银 POTW' : '金 POTW', value * chance]];
    });
  }

  function materialOptions(p, target) {
    return ownedForName(p).filter(item => item.p.tier === p.tier && item.c.serial !== target.serial)
      .map(item => {
        const equipped = selectedCopy(item.p)?.serial === item.c.serial;
        const role = !equipped ? '' : isStarterCopy(item.p, item.c) ? '首发' :
          state.reserves?.includes(item.p.id) ? '替补' : '';
        return {...item, role};
      }).sort((a, b) => Number(!!a.role) - Number(!!b.role) ||
        copyLevel(a.c) - copyLevel(b.c) || a.c.serial - b.c.serial);
  }
  function refreshFusion(p, target, reset = false) {
    const panel = $('potwFusion');
    panel.hidden = !eligible(p);
    if (panel.hidden) return;
    const options = materialOptions(p, target).map(({p: player, c, role}) => ({
      value: c.serial, label: copyCaption(player, c) + (role ? ' · ' + role : '')
    }));
    const first = $('potwMaterial1'), second = $('potwMaterial2');
    selectOptions(first, options, reset ? '' : first.value);
    selectOptions(second, options.filter(o => String(o.value) !== first.value), reset ? '' : second.value);
    first.disabled = !options.length;
    second.disabled = $('potwPromote').disabled = options.length < 2;
    $('potwHint').textContent = '保留当前卡的闪耀和阵容位置，消耗另两张同名 ' + p.tier +
      '。' + (options.length < 2 ? '还差 ' + (2 - options.length) + ' 张。' : '');
  }
  function promote(id, serial, materials) {
    const p = by.get(id);
    if (!eligible(p) || materials.length !== 2 || new Set([serial, ...materials]).size !== 3) return null;
    const target = copyBySerial(p, serial);
    if (!target) return null;
    const spent = materialOptions(p, target).filter(item => materials.includes(item.c.serial));
    if (spent.length !== 2) return null;
    const edition = by.get(editionId(p));
    const all = [{p, c: target}, ...spent];
    const assignments = [state,...parkedSquads()].map(roster => {
      const equipped = new Set(all.filter(item => selectedCopy(item.p,roster)?.serial === item.c.serial).map(item => item.p.id));
      const starter = roster.lineup.find(slot => equipped.has(slot?.id));
      const reserve = roster.reserves?.findIndex(id => equipped.has(id)) ?? -1;
      return {roster,starter,reserve};
    });
    removeCopies(all);
    (state.cards[edition.id] ??= []).push(target);
    state.counts[edition.id] = state.cards[edition.id].length;
    for (const {roster,starter,reserve} of assignments) {
      if (!starter && reserve < 0) continue;
      roster.squadCopies[edition.id] = serial;
      if (starter) starter.id = edition.id;
      if (reserve >= 0) roster.reserves[reserve] = edition.id;
    }
    return withCopy(edition, target);
  }

  // Each dialog owns a reveal. Switching players, skipping or closing cancels its pending animation.
  const reveals = new Map();
  // D-major brass fanfare. Five beats carry the card through its turn, then the tonic lands.
  const turnSeconds = 2.1;
  const beat = turnSeconds / 5;
  const fanfare = [];
  function hit(at, instrument, pitch, length, volume, pan = 0) {
    fanfare.push([at * beat, instrument, pitch, length * beat, volume, pan]);
  }
  for (const [at, note, length] of [[0, 74, .65], [.75, 78, .22], [1, 81, .65], [1.75, 83, .22],
    [2, 86, .72], [3, 85, .48], [3.5, 83, .43], [4, 81, .51], [4.65, 85, .27]]) {
    hit(at, 'horn', note, length, .22, -.12);
    hit(at, 'strings', note - 12, length, .13, .27);
  }
  for (const [at, note] of [[0, 50], [1, 57], [2, 55], [3, 57], [4, 57], [5, 50]]) {
    hit(at, 'bass', note, at === 5 ? 1.5 : .72, .26);
    hit(at, 'drum', 48, .35, .27);
  }
  for (const at of [1, 3, 4.25, 4.5, 4.75]) hit(at, 'snare', 47, .22, at >= 4 ? .17 : .22);
  [74, 78, 81, 86].forEach((note, i) => hit(5, 'horn', note, 1.75, .11, (i - 1.5) * .23));
  hit(5, 'cymbal', 0, .95, .15);
  hit(5, 'bell', 86, 1.9, .16, .18);

  function celebration(view) {
    const start = view.dataset.potwMusicStart;
    if (start === undefined) return false;
    stopCard();
    if (!state.music || document.hidden || !interacted || !audio || !performing()) return true;
    const elapsed = Math.max(0, (performance.now() - Number(start)) / 1000);
    const remaining = [];
    for (const [at, inst, note, duration, gain, pan] of fanfare) {
      if (at >= elapsed - .012) remaining.push([Math.max(0, at - elapsed), inst, note, duration, gain, pan]);
      else if (['horn', 'strings', 'bass', 'bell'].includes(inst) && at + duration > elapsed + .06)
        remaining.push([0, inst, note, at + duration - elapsed, gain, pan]);
    }
    if (remaining.length) playCue(remaining, 0, .63, true);
    return true;
  }
  function clear(view, completed = false) {
    const step = reveals.get(view);
    if (step) {
      clearTimeout(step.timer);
      step.button.disabled = false;
      reveals.delete(view);
    }
    if (view.id === 'playerCard') $('potwPreviewStep').hidden = true;
    delete view.dataset.potwStage;
    if (!completed) delete view.dataset.potwMusicStart;
  }
  function prepare(view, p) {
    const inPack = view.id === 'showCard';
    const button = $(inPack ? 'advance' : 'potwPreviewStep');
    reveals.set(view, {p, button, next: inPack ? button.textContent : '', timer: 0});
    view.dataset.potwStage = 'original';
    button.hidden = false;
    button.disabled = false;
    button.textContent = '揭晓 POTW';
    // Render the specific issued copy's training on its original face.
    return {...source(p), revealCopy: selectedCopy(p) || {gains: []}};
  }
  function turn(view) {
    const step = reveals.get(view);
    if (!step) return false;
    if (view.dataset.potwStage !== 'original') return true;
    view.dataset.potwStage = 'turning';
    step.button.disabled = true;
    step.button.textContent = '晋升中…';
    stopEntrance(view);
    if (state.music && navigator.userActivation?.isActive) { interacted = true; unlock(); }
    view.dataset.potwMusicStart = String(performance.now());
    celebration(view);
    if (view.id === 'showCard') $('entryStage').replaceChildren();
    const original = view.querySelector('article.card');
    original.classList.remove('enter');
    const frame = document.createElement('div');
    frame.className = 'potwTurn';
    original.replaceWith(frame);
    frame.append(original);
    frame.insertAdjacentHTML('beforeend', card(step.p));
    const promoted = frame.lastElementChild;
    promoted.classList.remove('enter');
    promoted.querySelector('.field').classList.add('resting');
    original.setAttribute('aria-hidden', 'true');
    const duration = reduced() ? 0 : turnSeconds * 1000;
    frame.style.setProperty('--potw-duration', duration + 'ms');
    function complete() {
      if (reveals.get(view) !== step) return;
      frame.replaceWith(promoted);
      clear(view, true);
      if (view.id === 'showCard') {
        step.button.textContent = step.next;
        step.button.focus();
      } else if (!$('previewControls').hidden) {
        $('retry').focus();
      } else {
        showCopyManager(step.p);
      }
    }
    if (duration) step.timer = setTimeout(complete, duration);
    else complete();
    return true;
  }

  function bind() {
    for (const host of ['playerCard', 'showCard']) {
      const view = $(host);
      view.addEventListener('click', e => {
        if (e.target.closest('article.card') && !e.target.closest('button,a,details')) turn(view);
      });
    }
    $('potwPreviewStep').onclick = () => turn($('playerCard'));
    $('potwMaterial1').onchange = () => {
      const p = activePlayer, target = p && selectedCopy(p);
      if (target && eligible(p)) refreshFusion(p, target);
    };
    $('potwPromote').onclick = () => {
      if ($('potwPromote').disabled || $('potwFusion').hidden) return;
      const panel = $('copyManager'), id = panel.dataset.playerId, serial = Number(panel.dataset.serial);
      const materials = [Number($('potwMaterial1').value), Number($('potwMaterial2').value)];
      transact(() => {
        const p = promote(id, serial, materials);
        if (p) return p;
        const base = by.get(id), target = base && copyBySerial(base, serial);
        if (target) inspectOwnedCopy(withCopy(base, target));
        else $('detail').close();
        $('copyMessage').textContent = '库存已更新，请重新选择材料卡。';
        return false;
      }, p => {
        if (squadDetailTarget) squadDetailTarget.id = p.id;
        $('copyMessage').textContent = '晋升成功 · ' + label(p) + ' · 闪耀 ' + shineLevel(p);
        showPlayer('playerCard', p, false, true);
      });
    };
  }
  return {editions, packResult, rateRows, source, attribute, label, rank, refreshFusion, clear, prepare, turn, bind, promote, celebration};
})();
