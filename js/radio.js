/* New York Radio • the parent is the sole writer for a linked farm slot.
   A per-visit MessagePort also works for a folder opened directly over file:. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const G = CS.game;
  const win = $('city-window');
  const picker = $('city-profile');
  const SOLO = 'concreteSeasons.rooftopRadio.v1';
  const payment = 'Earn $15 for each new neighborhood recording and $30 for each seasonal show.';
  const postcards = {
    island: 'Roosevelt Island · Steel wheels sang above the East River.',
    manhattan: 'East Midtown · A cart let off steam in time with the saxophone.',
    park: 'Central Park · The soft knock of oars against the boat.',
    times: 'Times Square · Two yellow cabs joined the countdown.',
    brooklyn: 'Williamsburg · A guitar solo between the stoop and the hydrant.',
    queens: 'Flushing · Under the 7 train, everyone kept eating.',
    bronx: 'The Bronx · For a second after the crack of the bat, the whole park held its breath.',
    staten: 'Staten Island · A ferry horn on a foggy stretch of water.'
  };
  let session = null;
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function cityProgress(data) {
    if (!data?.ny) return '';
    return (data.ny.records?.length || 0) + '/8 recordings · ' + (data.tracks?.length || 0) + '/4 shows';
  }
  function updateInfo() {
    const linked = picker.value !== 'solo';
    const farm = linked ? G.loadSlot(+picker.value) : null;
    let solo;
    try { solo = JSON.parse(read(SOLO)); } catch {}
    $('city-copy').hidden = !(linked && !farm?.newYork && solo?.ny);
    $('city-copy-input').checked = false;
    const progress = cityProgress(linked ? farm?.newYork : solo);
    $('city-info').textContent = linked
      ? (progress ? progress + '. ' : '') + payment
      : (progress ? progress + '. ' : '') + 'A solo trip through eight neighborhoods. Saves separately from Harbor Point.';
  }
  function updateTitle() {
    const selected = picker.value;
    picker.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const farm = G.loadSlot(i);
      if (farm) picker.add(new Option('Slot ' + (i+1) + ' · ' + farm.player.name, String(i)));
    }
    picker.add(new Option('Solo trip', 'solo'));
    if ([...picker.options].some(o => o.value === selected)) picker.value = selected;
    $('city-label').hidden = picker.hidden = picker.options.length === 1;
    updateInfo();
  }
  function updateMenu(farm) {
    const progress = cityProgress(farm.newYork);
    $('menu-city-info').textContent = (progress ? progress + '. ' : '') + payment + ' Farm time pauses while you travel.';
  }

  // The existing Discoveries journal is also our receipt ledger. A city-only
  // reset or import must never clear it. Credit and receipt commit together.
  function settle(farm, city) {
    const discoveries = (farm.discoveries || []).slice();
    let bonus = 0;
    function earn(key, text, amount) {
      const id = 'radio-' + key;
      if (discoveries.some(d => d.id === id)) return;
      const time = farm.time;
      discoveries.push({ id, text: text + '  FM 88.6 paid $' + amount + '.',
        when: 'Y' + time.year + ' ' + CS.SEASONS[time.seasonIndex] + ' ' + time.day });
      bonus += amount;
    }
    for (const id of city.ny.records) {
      if (Object.prototype.hasOwnProperty.call(postcards,id)) earn(id,postcards[id],15);
    }
    city.tracks.forEach((_,i) => earn('show-' + i, CS.SEASONS[i] + ' · My first rooftop broadcast went out across the river.',30));
    return { discoveries, bonus };
  }
  function commit(job, packet) {
    const {farm, key} = job;
    const city = packet.city;
    if (read(key) !== job.previous) throw Error('conflict');
    let bonus = 0;
    if (farm) {
      const result = settle(farm,city);
      bonus = result.bonus;
      const next = { ...farm, newYork:city, discoveries:result.discoveries,
        player:{ ...farm.player, money:farm.player.money + bonus },
        totalEarned:(farm.totalEarned || 0) + bonus };
      if (!G.writeSlot(job.slot, next, job.recovering)) throw Error('quota');
      farm.newYork = next.newYork;
      farm.player.money = next.player.money;
      farm.totalEarned = next.totalEarned;
      farm.discoveries = next.discoveries;
    } else {
      const next = JSON.stringify(city);
      if (next !== job.previous) {
        if (job.previous && !job.recovering) localStorage.setItem(SOLO+'.bak',job.previous);
        localStorage.setItem(SOLO,next);
      }
    }
    job.previous = read(key);
    job.recovering = false;
    job.paid += bonus;
    return bonus;
  }
  function leave() {
    const job = session;
    if (!job) return;
    // Stay paused until the new page has read the other tab's changes.
    // A stale active farm would otherwise auto-save on visibilitychange.
    if (job.conflict && job.playing) return location.reload();
    session = null;
    clearTimeout(job.timer);
    job.port.close();
    job.frame.remove();
    win.close();
    if (job.playing) {
      CS.ui.closePanels();
      CS.ui.refreshHUD();
      CS.audio.update(job.farm);
      CS.ui.toast(job.paid ? 'FM 88.6 · +$' + job.paid + ' — check Journal → Discoveries' : 'Welcome back to Harbor Point');
    } else {
      CS.ui.renderMenu();
      if (job.paid) $('city-info').textContent = 'FM 88.6 paid $' + job.paid + ' to your farm. ' + cityProgress(job.farm.newYork);
    }
  }
  function open(slot, playing = false) {
    if (session) return;
    const farm = playing ? G.state() : slot === null ? null : G.loadSlot(slot);
    if (slot !== null && !farm) return;
    if (playing && !G.saveToSlot(slot)) return;
    const key = farm ? 'concreteSeasons_slot' + slot : SOLO;
    const previous = read(key);
    const copy = !playing && farm && !farm.newYork && !$('city-copy').hidden && $('city-copy-input').checked;
    let data = farm && !copy ? farm.newYork : read(SOLO);
    let backup = read(SOLO+'.bak');
    if (farm && !copy) {
      try { backup = JSON.parse(read(key+'_bak'))?.newYork; } catch { backup = null; }
      // An unrelated backup must not start a new farm in someone else's city.
      if (!data) backup = null;
    }
    const frame = document.createElement('iframe');
    const {port1,port2} = new MessageChannel();
    const job = session = {farm,slot,key,frame,playing,previous,port:port1,paid:0};
    function loading(message) {
      $('city-loading').hidden = false;
      $('city-message').textContent = message;
    }
    function fail(reason) {
      clearTimeout(job.timer);
      loading(reason === 'invalid'
        ? 'The city save and its backup could not be read. Your farm is unchanged.'
        : 'The 3D chapter could not start. Use a browser with WebGL 2, or return to Harbor Point.');
    }
    port1.onmessage = ({data:packet}) => {
      if (session !== job) return;
      if (packet.type === 'error') return fail(packet.reason);
      if (packet.type === 'ready') {
        clearTimeout(job.timer);
        job.recovering = packet.recovered;
        $('city-loading').hidden = true;
        frame.focus();
      } else if (packet.type === 'discard') leave();
      else if (packet.type === 'save' || packet.type === 'leave') {
        try {
          const bonus = commit(job,packet);
          if (packet.type === 'leave') return leave();
          port1.postMessage({type:'saved', bonus});
        } catch (e) {
          job.conflict = e.message === 'conflict';
          port1.postMessage({type:'failed', conflict:job.conflict});
        }
      }
    };
    frame.title = 'New York Radio · 紐約漫遊';
    frame.addEventListener('load', () => {
      if (session !== job) return;
      const origin = location.protocol === 'file:' ? '*' : location.origin;
      frame.contentWindow.postMessage({type:'harbor', data, backup, playing, linked:!!farm,
        season:farm?.time.seasonIndex,
        farmDay:farm && ((farm.time.year-1)*120+farm.time.seasonIndex*30+farm.time.day),
        harvest:!!farm?.flags?.firstHarvest, quiet:farm?.settings?.sound === false},
        origin, [port2]);
    }, {once:true});
    frame.src = 'nyc/index.html?v=63#harbor';
    loading('Crossing the East River…');
    win.showModal();
    CS.audio.pauseForCity();
    job.timer = setTimeout(fail,20000);
    win.appendChild(frame);
  }
  picker.onchange = updateInfo;
  $('city-start').onclick = () => open(picker.value === 'solo' ? null : +picker.value);
  $('menu-city').onclick = () => open(G.state().slot,true);
  $('city-back').onclick = leave;
  win.addEventListener('cancel', ev => {
    ev.preventDefault();
    if (!$('city-loading').hidden) leave();
    else session?.port.postMessage({type:'exit'});
  });
  CS.radio = {updateTitle,updateMenu,get active() { return !!session; }};
})();
