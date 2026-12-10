/* Data, all from the iOS app at its 1.0.1 commit (e8a2c89):
   ports.json    [token, port, port line, adapter, file, line, provideDevice line, 1 if own Swift plugin, plugin, Swift file]
   athan.json    AthanSchedulerService.reschedule() output per scenario: slots [days from now, kind, label, hh:mm]
   prints.json   AndroidPrints.swift: [key, name, url, version, MB]
   compare.json  prayer-defaults.ts against Android's PrayerLocaleDefaults.java: countries, 2 degree map
   extras.json   carplay-library.json names and counts, widget strings */
const PORTS = /*@@DATA:ports@@*/;
const ATHAN = /*@@DATA:athan@@*/;
const PRINTS = /*@@DATA:prints@@*/;
const CMP = /*@@DATA:compare@@*/;
const EXTRAS = /*@@DATA:extras@@*/;
const AUDIT = [['Same', 295], ['Adapted', 101], ['Internal', 97], ['Dead on Android', 44], ['Dropped', 42], ['Reduced', 9]];
const num = n => n.toLocaleString('en-US');

/* Hero: one call followed from a screen down to Swift */
(() => {
  const el = $('#d-hero'), list = $('#ios-chain');
  const CHAINS = [
    [['Screen', 'this.mushaf.open({ page })', 'home.page.ts:231'],
     ['Port', 'MushafPort, injected as MUSHAF', 'ports.ts:113, :484'],
     ['Adapter', 'CapacitorMushaf.open()', 'mushaf.plugin.ts:52-55'],
     ['Plugin', 'Mushaf.open(target), the plugin named Mushaf', 'mushaf.plugin.ts:36'],
     ['Swift', 'MushafPlugin.open, then MushafReader.open presents the reader', 'MushafPlugin.swift:46, MushafReader.swift:53']],
    [['Service', 'AthanSchedulerService calls alarms.schedule(alarms)', 'athan-scheduler.service.ts:155'],
     ['Port', 'AthanAlarmPort, injected as ATHAN_ALARM', 'ports.ts:297, :492'],
     ['Adapter', 'CapacitorAthanAlarm.schedule()', 'athan-alarm.plugin.ts:45-47'],
     ['Plugin', 'NativeAlarm.schedule(), the plugin named AthanAlarm', 'athan-alarm.plugin.ts:26'],
     ['Swift', 'AthanAlarmPlugin.schedule, then AlarmManager.shared.schedule on iOS 26', 'AthanAlarmPlugin.swift:64, :128']],
    [['Service', 'PrayerSettingsService.setMode() stores the mode as a number', 'prayer-settings.service.ts:59-61'],
     ['Port', 'KeyValueStore, injected as KEY_VALUE_STORE', 'ports.ts:11, :480'],
     ['Adapter', 'CapacitorStore.set()', 'capacitor-adapters.ts:19-21'],
     ['Plugin', 'Preferences.set(), an official Capacitor plugin', 'capacitor-adapters.ts:20'],
     ['System', 'Saved in UserDefaults under the CapacitorStorage. prefix', 'CarPlayContent.swift:55']]
  ];
  const btns = $$('[data-chain]', el);
  let cur = 0, touched = false;
  const draw = i => {
    cur = i;
    btns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.chain === i)));
    list.innerHTML = CHAINS[i].map(([l, t, r], k) =>
      `<li style="--k:${k}"><b>${l}</b><span>${esc(t)}</span><code>${esc(r)}</code></li>`).join('');
  };
  const lis = () => $$('li', list);
  btns.forEach(b => b.addEventListener('click', () => { touched = true; draw(+b.dataset.chain); lis().forEach(l => l.classList.add('on')); }));
  draw(0);
  demo(el, {
    reset() { touched = false; draw(0); },
    final() { draw(0); lis().forEach(l => l.classList.add('on')); },
    async play(me) {
      for (let c = 0; c < CHAINS.length; c++) {
        if (touched) return;
        draw(c);
        for (const l of lis()) { await wait(380, me); if (touched) return; l.classList.add('on'); }
        await wait(1100, me);
      }
    }
  });
})();

/* 1. Ports: the table, filtered, with a chain for the picked row */
(() => {
  const el = $('#d-ports'), host = $('#ios-ports'), pick = $('#ios-pick');
  host.innerHTML = PORTS.map(([tok, port, , adapter, , , , own, plugin], i) =>
    `<button type="button" class="ios-port${own ? ' is-own' : ''}" data-i="${i}" data-own="${own}" aria-pressed="false"><b>${esc(tok)}</b><span>${esc(adapter)}</span><em>${esc(plugin)}</em></button>`).join('');
  const rows = $$('.ios-port', host), fbtns = $$('[data-f]', el);
  const show = i => {
    rows.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
    if (i < 0) { pick.innerHTML = '<span>Pick a port.</span>'; return; }
    const [tok, port, pl, adapter, file, line, prov, own, plugin, swift] = PORTS[i];
    pick.innerHTML = `<span><code>${port}</code> (<code>ports.ts:${pl}</code>) is bound to <code>${adapter}</code> (<code>${file}:${line}</code>) at <code>provide-device.ts:${prov}</code>.</span>`
      + `<span>${own ? `That adapter calls the plugin <code>${plugin}</code>, written in Swift in <code>${swift}</code>.` : `That adapter calls an official Capacitor plugin: <code>${esc(plugin)}</code>.`}</span>`;
  };
  host.addEventListener('click', e => { const b = e.target.closest('.ios-port'); if (b) show(+b.dataset.i); });
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    rows.forEach(r => { r.hidden = b.dataset.f !== 'all' && r.dataset.own !== b.dataset.f; });
  }));
  show(-1);
  demo(el, {
    reset() { rows.forEach(r => r.classList.remove('in')); show(-1); },
    final() { rows.forEach(r => r.classList.add('in')); show(4); },
    async play(me) {
      await wait(300, me);
      for (const r of rows) { r.classList.add('in'); await wait(55, me); }
      await wait(500, me);
      show(4);
    }
  });
})();

/* 2. Parity: the same table run on both sides, plus the audit */
(() => {
  const el = $('#d-parity'), cc = $('#ios-cc'), two = $('#ios-two'), cv = $('#ios-map'), key = $('#ios-key');
  const NAMES = { M: 'Muslim World League', N: 'North America', K: 'Karachi', E: 'Egyptian', S: 'Singapore', U: 'Umm al-Qura', D: 'Dubai' };
  const COLOR = { M: '#9aa4ad', N: '#4a7fb5', K: '#d9a441', E: '#b5654a', S: '#4f9d78', U: '#7a5aa6', D: '#d96ea0' };
  const pretty = s => s.toLowerCase().replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()).replace('Umm al qura', 'Umm al-Qura').replace('Muslim world league', 'Muslim World League');
  const SHOW = ['EG', 'PK', 'SA', 'AE', 'TR', 'US', 'FR', 'NG'];
  cc.innerHTML = SHOW.map((c, i) => `<button type="button" data-c="${c}" aria-pressed="${i === 0}">${c}</button>`).join('');
  const cbtns = $$('button', cc);
  const by = Object.fromEntries(CMP.countries.map(r => [r[0], r]));
  const side = (who, code, m, h) => `<div class="ios-side"><small>${who}</small><b>${pretty(m)}</b><span>${h === 'HANAFI' ? 'Hanafi' : 'Shafi'}</span></div>`;
  const pickC = c => {
    cbtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
    const [, im, ih, am, ah] = by[c];
    const same = im === am && ih === ah;
    two.innerHTML = side('iPhone code', c, im, ih) + `<div class="ios-eq${same ? '' : ' is-bad'}" aria-label="${same ? 'Same answer' : 'Different answer'}">${same ? '=' : '≠'}</div>` + side('Android code', c, am, ah);
  };
  cbtns.forEach(b => b.addEventListener('click', () => pickC(b.dataset.c)));
  pickC('EG');
  key.innerHTML = Object.keys(NAMES).map(k => `<span><i style="background:${COLOR[k]}"></i>${NAMES[k]}</span>`).join('');
  $('#ios-cc-table tbody').innerHTML = CMP.countries.map(([c, im, ih, am, ah]) =>
    `<tr><td><code>${c}</code></td><td>${pretty(im)}, ${ih === 'HANAFI' ? 'Hanafi' : 'Shafi'}</td><td>${pretty(am)}, ${ah === 'HANAFI' ? 'Hanafi' : 'Shafi'}</td></tr>`).join('');
  const ctx = cv.getContext('2d');
  const W = CMP.map[0].length / 2, H = CMP.map.length;
  const paint = upto => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < H; y++) {
      if (y > upto) break;
      for (let x = 0; x < W; x++) { ctx.fillStyle = COLOR[CMP.map[y][x * 2]]; ctx.fillRect(x, y, 1, 1); }
    }
  };
  const nCc = $('#ios-n-cc'), nPt = $('#ios-n-pt'), nDiff = $('#ios-n-diff');
  const tally = f => { nCc.textContent = Math.round(CMP.countries.length * f); nPt.textContent = num(Math.round(CMP.gridPoints * f)); nDiff.textContent = '0'; };
  const bars = $('#ios-audit');
  const top = AUDIT[0][1];
  bars.innerHTML = AUDIT.map(([n, v]) => `<div class="bar-row"><span>${n}</span><span class="bar"><i style="--w:${r1(v / top * 100)}%"></i></span><span>${v}</span></div>`).join('');
  const fills = $$('.bar i', bars);
  demo(el, {
    reset() { paint(-1); tally(0); fills.forEach(f => { f.style.width = '0'; }); },
    final() { paint(H); tally(1); fills.forEach(f => { f.style.width = ''; }); },
    async play(me) {
      await wait(300, me);
      for (let y = 0; y < H; y += 3) { paint(y); tally(y / H); await wait(16, me); }
      paint(H); tally(1);
      await wait(300, me);
      for (const f of fills) { f.style.width = ''; await wait(120, me); }
    }
  });
})();

/* 3. Athan: what the scheduler kept, placed by days from now */
(() => {
  const el = $('#d-athan'), tl = $('#ios-tl'), sc = $('#ios-sc');
  const SCEN = [['plain', 'Defaults'], ['pre10', '10 min reminder'], ['daily2', '2 daily reminders'], ['moments', '2 moments'], ['alarms', 'iOS 26 alarms']];
  const KIND = { athan: ['Athan', 'var(--g-ink)'], pre: ['Reminder before', 'var(--blue)'], daily: ['Daily reminder', 'var(--green)'], moment: ['Moment', 'var(--magenta, #a5517a)'], refresh: ['Warning to open the app', 'var(--yellow)'] };
  sc.innerHTML = SCEN.map(([k, n], i) => `<button type="button" data-s="${k}" aria-pressed="${i === 0}">${n}</button>`).join('');
  const btns = $$('button', sc);
  const AXIS = 30;
  let cur = 'plain', run = null;
  const slotsOf = k => (k === 'alarms' ? ATHAN.alarms.alarmSlots.map(([d, p, h]) => [d, 'athan', p, h]).concat(ATHAN.alarms.slots) : ATHAN[k].slots);
  const set = (id, v) => { $(id).textContent = v; };
  const stats = k => {
    const s = ATHAN[k];
    set('#ios-t3', 'Reaches');
    set('#ios-v3', `${s.untilDays} days`);
    if (k === 'alarms') {
      set('#ios-t1', 'Alarms set'); set('#ios-v1', s.alarms);
      set('#ios-t2', 'Notifications'); set('#ios-v2', s.total);
    } else {
      set('#ios-t1', 'Notifications set'); set('#ios-v1', `${s.total} of ${ATHAN.max}`);
      set('#ios-t2', 'Of them athan'); set('#ios-v2', s.counts.athan || 0);
    }
  };
  const draw = (k, upto) => {
    const slots = slotsOf(k);
    tl.innerHTML = slots.map(([d, kind, label, hm], i) =>
      `<i class="ios-tick${i < upto ? ' in' : ''}" style="left:${r1(Math.min(d / AXIS, 1) * 100)}%;--c:${KIND[kind][1]}" title="${esc(`${d < 1 ? 'today' : 'day ' + Math.floor(d)} ${hm}, ${kind === 'athan' ? label : KIND[kind][0].toLowerCase()}`)}"></i>`).join('');
    const present = [...new Set(slots.map(s => s[1]))];
    $('#ios-lg').innerHTML = present.map(p => `<span><i class="ios-k" style="background:${KIND[p][1]}"></i>${KIND[p][0]}</span>`).join('');
    $('#ios-axis-mid').textContent = 'day 15';
    $('#ios-axis-end').textContent = 'day 30';
    stats(k);
  };
  const select = (k, animate) => {
    cur = k;
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === k)));
    const n = slotsOf(k).length;
    draw(k, animate ? 0 : n);
    return n;
  };
  btns.forEach(b => b.addEventListener('click', async () => {
    if (run) run.alive = false;
    select(b.dataset.s, false);
  }));
  demo(el, {
    reset() { select('plain', true); },
    final() { select('plain', false); },
    async play(me) {
      run = me;
      for (const [k] of SCEN) {
        if (k !== cur || k === 'plain') {
          const n = select(k, true);
          const ticks = $$('.ios-tick', tl);
          const step = Math.max(1, Math.ceil(n / 40));
          for (let i = 0; i < n; i += step) { for (let j = i; j < Math.min(n, i + step); j++) ticks[j].classList.add('in'); await wait(22, me); }
        }
        await wait(1300, me);
      }
    }
  });
})();

/* 4. Mushaf: the eight prints, and the first open of the chosen one */
(() => {
  const el = $('#d-mushaf'), shelf = $('#ios-shelf'), steps = $$('#ios-open li'), zip = $('#ios-zip'), fill = $('#ios-zipfill');
  const top = Math.max(...PRINTS.map(p => p[4]));
  shelf.innerHTML = PRINTS.map(([k, n, , v, mb], i) =>
    `<button type="button" class="ios-print" data-i="${i}" aria-pressed="${i === 0}"><b>${esc(n)}</b><span class="ios-mb"><i style="--w:${r1(mb / top * 100)}%"></i></span><em>${mb} MB, version ${v}</em></button>`).join('');
  const cards = $$('.ios-print', shelf);
  let cur = 0;
  const host = u => u.replace(/^https:\/\/([^/]+)\/(.*)$/, (_, h, p) => `${h}/<wbr>${p}`);
  const choose = i => {
    cur = i;
    cards.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    const [, , url, , mb] = PRINTS[i];
    zip.innerHTML = `<code>${host(url)}</code> (${mb} MB)`;
  };
  const reset = () => { steps.forEach(s => s.classList.remove('on')); fill.style.width = '0'; };
  const final = () => { steps.forEach(s => s.classList.add('on')); fill.style.width = '100%'; };
  choose(0);
  let sim = null;
  const playOpen = async me => {
    reset();
    for (const s of steps) {
      await wait(450, me);
      s.classList.add('on');
      if (s.dataset.k === 'zip') { fill.style.width = '100%'; await wait(1100, me); }
    }
  };
  cards.forEach(c => c.addEventListener('click', () => {
    choose(+c.dataset.i);
    if (sim) sim.alive = false;
    sim = { alive: true };
    playOpen(sim).catch(e => { if (e !== STOP) throw e; });
  }));
  demo(el, {
    reset() { reset(); choose(0); },
    final() { final(); },
    async play(me) {
      sim = me;
      choose(0);
      await wait(500, me);
      await playOpen(me);
      await wait(700, me);
      choose(7);
      await playOpen(me);
    }
  });
})();

/* 5. Extras: CarPlay paging from the bundled library, and the six widgets */
(() => {
  const el = $('#d-extras'), range = $('#ios-rows'), out = $('#ios-rows-out'), sum = $('#ios-car-sum'), pages = $('#ios-car-pages');
  const xbtns = $$('[data-x]', el), car = $('#ios-x-car'), wid = $('#ios-x-wid'), list = $('#ios-wid');
  const N = EXTRAS.reciters;
  const drawCar = () => {
    const limit = +range.value;
    out.textContent = limit;
    const folders = [];
    for (let s = 0; s < N.length; s += limit) folders.push([N[s], N[Math.min(s + limit, N.length) - 1]]);
    sum.innerHTML = `<b>${N.length}</b> reciters are longer than a ${limit}-row list, so Reciters shows <b>${folders.length}</b> pages named by their first and last row. Each reciter then lists <b>${EXTRAS.surahs}</b> surahs, and Radio lists <b>${EXTRAS.stations}</b> stations, paged the same way.`;
    pages.innerHTML = folders.map(([a, b], i) => `<div class="ios-folder" style="--k:${i}"><span>${esc(a)} – ${esc(b)}</span></div>`).join('');
  };
  range.addEventListener('input', drawCar);
  list.innerHTML = EXTRAS.widgets.map(([n, d, f, src], i) =>
    `<li style="--k:${i}"><b>${esc(n)}</b><span>${esc(d)}</span><em>${esc(f)}</em><code>${esc(src)}</code></li>`).join('');
  const show = x => {
    xbtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.x === x)));
    car.hidden = x !== 'car';
    wid.hidden = x !== 'wid';
  };
  xbtns.forEach(b => b.addEventListener('click', () => show(b.dataset.x)));
  drawCar();
  const lis = $$('li', list);
  demo(el, {
    reset() { show('car'); range.value = 12; drawCar(); lis.forEach(l => l.classList.remove('in')); },
    final() { show('car'); lis.forEach(l => l.classList.add('in')); },
    async play(me) {
      show('car');
      await wait(700, me);
      for (const v of [12, 20, 30, 12]) {
        for (let c = +range.value; c !== v; c += c < v ? 1 : -1) { range.value = c; drawCar(); await wait(45, me); }
        await wait(500, me);
      }
      show('wid');
      for (const l of lis) { l.classList.add('in'); await wait(220, me); }
      await wait(600, me);
    }
  });
})();
