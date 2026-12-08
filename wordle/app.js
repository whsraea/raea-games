/* RAEA Wordle: plain JavaScript, no build step. */
(function () {
  'use strict';

  var TITLE = 'RAEA Wordle';          // change the game name here
  var MAX_GUESSES = 6;
  var DAY_ZERO = Date.UTC(2026, 11, 1); // daily puzzle #1 = 1 Dec 2026
  var SITE_URL = location.origin + location.pathname;

  var $ = function (id) { return document.getElementById(id); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('raeaw:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('raeaw:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- word data ----------
  var byLen = {};
  window.BANK.forEach(function (r) {
    var w = r[0].toUpperCase();
    (byLen[w.length] = byLen[w.length] || []).push({ w: w, cat: r[1], def: r[2] });
  });
  var dictCache = {};
  function loadDict(n) {
    if (dictCache[n]) return Promise.resolve(dictCache[n]);
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = 'dict/dict' + n + '.js';
      s.onload = function () {
        var set = new Set((window.DICT && window.DICT[n] || '').split(' '));
        byLen[n].forEach(function (e) { set.add(e.w.toLowerCase()); });
        dictCache[n] = set; res(set);
      };
      s.onerror = function () { dictCache[n] = null; res(null); }; // no dictionary: accept any guess
      document.head.appendChild(s);
    });
  }

  // seeded shuffle so the daily order is the same for everyone
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffled(arr, seed) { var a = arr.slice(), r = rng(seed); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dayNumber() { var now = new Date(); return Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - DAY_ZERO) / 864e5) + 1; }

  function dailyEntry(n) {
    var list = shuffled(byLen[n], 4242 + n);
    var d = dayNumber(); return list[((d - 1) % list.length + list.length) % list.length];
  }
  function nextUnlimited(n) {
    var q = store.get('queue' + n, null);
    var valid = q && q.length && q.every(function (w) { return byLen[n].some(function (e) { return e.w === w; }); });
    if (!valid) q = shuffled(byLen[n], Date.now() % 1e9).map(function (e) { return e.w; });
    var w = q.shift(); store.set('queue' + n, q);
    return byLen[n].filter(function (e) { return e.w === w; })[0];
  }

  // ---------- state ----------
  var S = {
    len: store.get('len', 5), play: store.get('play', 'unlimited'),
    entry: null, guesses: [], cur: '', over: false, won: false, hint: false, busy: false
  };
  function gameKey() { return S.play === 'daily' ? 'daily' + S.len + ':' + dayNumber() : 'unl' + S.len; }
  function save() { store.set('game:' + gameKey(), { w: S.entry.w, g: S.guesses, over: S.over, won: S.won, hint: S.hint }); }

  function startGame(fresh) {
    var n = S.len;
    var daily = S.play === 'daily' ? dailyEntry(n) : null;
    var saved = fresh ? null : store.get('game:' + gameKey(), null);
    var savedEntry = saved && byLen[n].filter(function (e) { return e.w === saved.w; })[0];
    // a finished Unlimited game is never restored: you always come back to a fresh word
    if (savedEntry && (daily ? daily.w === savedEntry.w : !saved.over)) {
      S.entry = savedEntry; S.guesses = saved.g || []; S.over = !!saved.over; S.won = !!saved.won; S.hint = !!saved.hint;
    } else {
      S.entry = daily || nextUnlimited(n); S.guesses = []; S.over = false; S.won = false; S.hint = false;
    }
    S.cur = ''; S.busy = false;
    save(); loadDict(n); render(true);
    if (S.over) setTimeout(showEnd, 300);
  }

  // ---------- scoring ----------
  function score(guess, ans) {
    var res = Array(ans.length).fill('absent'), left = {};
    for (var i = 0; i < ans.length; i++) { if (guess[i] === ans[i]) res[i] = 'correct'; else left[ans[i]] = (left[ans[i]] || 0) + 1; }
    for (i = 0; i < ans.length; i++) { if (res[i] !== 'correct' && left[guess[i]]) { res[i] = 'present'; left[guess[i]]--; } }
    return res;
  }

  // ---------- rendering ----------
  var KEYS = ['QWERTYUIOP', 'ASDFGHJKL', '>ZXCVBNM<'];
  function buildKeyboard() {
    var kb = $('keyboard'); kb.innerHTML = '';
    KEYS.forEach(function (row) {
      var r = document.createElement('div'); r.className = 'krow';
      row.split('').forEach(function (c) {
        var b = document.createElement('button'); b.className = 'k';
        if (c === '>') { b.textContent = 'Enter'; b.classList.add('wide'); b.dataset.k = 'Enter'; }
        else if (c === '<') { b.textContent = '⌫'; b.classList.add('wide'); b.dataset.k = 'Backspace'; b.setAttribute('aria-label', 'Delete'); }
        else { b.textContent = c; b.dataset.k = c; }
        b.addEventListener('click', function () { press(b.dataset.k); b.blur(); });
        r.appendChild(b);
      });
      kb.appendChild(r);
    });
  }
  function render(full) {
    var n = S.len;
    document.documentElement.style.setProperty('--n', n);
    if (full) {
      var board = $('board'); board.innerHTML = '';
      for (var r = 0; r < MAX_GUESSES; r++) {
        var row = document.createElement('div'); row.className = 'row';
        for (var c = 0; c < n; c++) { var t = document.createElement('div'); t.className = 't'; row.appendChild(t); }
        board.appendChild(row);
      }
      S.guesses.forEach(function (g, i) { paintRow(i, g, false); });
      paintKeys();
    }
    var rowEl = $('board').children[S.guesses.length];
    if (rowEl && !S.over) for (var i = 0; i < n; i++) {
      var tile = rowEl.children[i]; tile.textContent = S.cur[i] || '';
      tile.className = 't' + (S.cur[i] ? ' filled' : '');
    }
    document.querySelectorAll('#lenSeg button').forEach(function (b) { b.classList.toggle('on', +b.dataset.len === n); });
    document.querySelectorAll('#playSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.play === S.play); });
    var ab = $('btnAfter');
    ab.hidden = !S.over;
    ab.textContent = S.play === 'unlimited' ? 'Next word ➜' : 'Daily done · see result';
    var hb = $('btnHint'); hb.classList.toggle('used', S.hint); hb.textContent = S.hint ? 'Category: ' + S.entry.cat : 'Hint';
    $('status').textContent = S.play === 'daily' ? 'Daily #' + dayNumber() + ' · ' + n + ' letters' : 'Unlimited · ' + n + ' letters · ' + byLen[n].length + ' words in bank';
  }
  function paintRow(i, g, animate) {
    var res = score(g, S.entry.w), row = $('board').children[i];
    for (var c = 0; c < g.length; c++) (function (c) {
      var t = row.children[c]; t.textContent = g[c];
      if (!animate) { t.className = 't ' + res[c]; return; }
      setTimeout(function () { t.classList.add('reveal'); setTimeout(function () { t.className = 't reveal ' + res[c]; }, 250); }, c * 260);
    })(c);
  }
  function paintKeys() {
    var rank = { absent: 1, present: 2, correct: 3 }, best = {};
    S.guesses.forEach(function (g) { score(g, S.entry.w).forEach(function (r, i) { if (!best[g[i]] || rank[r] > rank[best[g[i]]]) best[g[i]] = r; }); });
    document.querySelectorAll('.k').forEach(function (k) { var s = best[k.dataset.k]; k.classList.remove('correct', 'present', 'absent'); if (s) k.classList.add(s); });
  }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, ms || 1400); }
  function shake() { var row = $('board').children[S.guesses.length]; row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }

  // ---------- input ----------
  function press(k) {
    if (S.over && k === 'Enter' && !anyModalOpen()) { if (S.play === 'unlimited') nextWord(); else showEnd(); return; }
    if (S.over || S.busy || anyModalOpen()) return;
    if (k === 'Enter') return submit();
    if (k === 'Backspace') { S.cur = S.cur.slice(0, -1); return render(); }
    if (/^[A-Z]$/.test(k) && S.cur.length < S.len) { S.cur += k; render(); }
  }
  function submit() {
    var n = S.len;
    if (S.cur.length < n) { shake(); return toast('Not enough letters'); }
    S.busy = true;
    loadDict(n).then(function (dict) {
      if (dict && !dict.has(S.cur.toLowerCase())) { S.busy = false; shake(); return toast('Not in word list'); }
      var g = S.cur, i = S.guesses.length;
      S.guesses.push(g); S.cur = '';
      paintRow(i, g, true);
      var done = g === S.entry.w || S.guesses.length === MAX_GUESSES;
      if (done) { S.over = true; S.won = g === S.entry.w; record(); }
      save();
      setTimeout(function () {
        paintKeys(); S.busy = false;
        if (S.won) {
          Array.prototype.forEach.call($('board').children[i].children, function (t, c) { setTimeout(function () { t.classList.add('win'); }, c * 90); });
          toast(['Nominal!', 'Clean orbit!', 'Great flight!', 'Nice burn!', 'Close one!', 'Phew, landed!'][i], 1600);
        }
        if (S.over) setTimeout(showEnd, S.won ? 1300 : 500);
        render();
      }, n * 260 + 300);
    });
  }
  function anyModalOpen() { return document.querySelector('.modal.on') !== null; }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') return closeModals();
    if (anyModalOpen()) { if (e.key === 'Enter' && $('endModal').classList.contains('on') && S.play === 'unlimited') { e.preventDefault(); nextWord(); } return; }
    var k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (k === 'Enter' || k === 'Backspace' || /^[A-Z]$/.test(k)) { e.preventDefault(); press(k); }
  });

  // ---------- stats ----------
  function statKey() { return 'stats' + S.len + S.play; }
  function record() {
    var st = store.get(statKey(), { played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0] });
    st.played++;
    if (S.won) { st.wins++; st.streak++; st.best = Math.max(st.best, st.streak); st.dist[S.guesses.length - 1]++; } else st.streak = 0;
    store.set(statKey(), st);
  }
  function showStats() {
    var st = store.get(statKey(), { played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0] });
    $('statsTitle').textContent = 'Statistics · ' + S.len + ' letters · ' + (S.play === 'daily' ? 'Daily' : 'Unlimited');
    $('statsNums').innerHTML = [['Played', st.played], ['Win %', st.played ? Math.round(100 * st.wins / st.played) : 0], ['Streak', st.streak], ['Best', st.best]]
      .map(function (p) { return '<div><b>' + p[1] + '</b><span>' + p[0] + '</span></div>'; }).join('');
    var max = Math.max.apply(null, st.dist.concat([1]));
    $('dist').innerHTML = st.dist.map(function (v, i) {
      var hi = S.over && S.won && S.guesses.length === i + 1 ? ' hi' : '';
      return '<div class="bar">' + (i + 1) + '<i class="' + hi + '" style="width:' + Math.max(8, 100 * v / max) + '%">' + v + '</i></div>';
    }).join('');
    open('statsModal');
  }

  // ---------- end of round ----------
  function showEnd() {
    $('endHead').textContent = S.won ? 'Solved in ' + S.guesses.length + '/' + MAX_GUESSES : 'Out of guesses. The word was';
    $('endWord').textContent = S.entry.w;
    $('endCat').textContent = S.entry.cat;
    $('endDef').textContent = S.entry.def;
    $('btnNext').style.display = S.play === 'unlimited' ? '' : 'none';
    open('endModal');
  }
  function shareText() {
    var em = { correct: '🟩', present: '🟨', absent: '⬛' };
    var head = TITLE + (S.play === 'daily' ? ' #' + dayNumber() : '') + ' (' + S.len + ' letters) ' + (S.won ? S.guesses.length : 'X') + '/' + MAX_GUESSES + (S.hint ? ' (hint)' : '');
    return head + '\n' + S.guesses.map(function (g) { return score(g, S.entry.w).map(function (r) { return em[r]; }).join(''); }).join('\n') + '\n' + SITE_URL;
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { toast('Copied!'); }, function () { fallbackCopy(text); });
    fallbackCopy(text);
  }
  function fallbackCopy(text) { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copied!'); } catch (e) { toast('Copy failed'); } ta.remove(); }
  function nextWord() { closeModals(); startGame(true); }

  // ---------- modals & controls ----------
  function open(id) { closeModals(); $(id).classList.add('on'); $(id).setAttribute('aria-hidden', 'false'); }
  function closeModals() { document.querySelectorAll('.modal.on').forEach(function (m) { m.classList.remove('on'); m.setAttribute('aria-hidden', 'true'); }); }
  document.querySelectorAll('.modal').forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m) closeModals(); }); });
  $('btnHelp').onclick = function () { open('helpModal'); };
  $('btnCloseHelp').onclick = closeModals;
  $('btnStats').onclick = showStats;
  $('btnCloseStats').onclick = closeModals;
  $('btnResetStats').onclick = function () { store.set(statKey(), null); showStats(); };
  $('btnCloseEnd').onclick = closeModals;
  $('btnShare').onclick = function () { copy(shareText()); };
  $('btnNext').onclick = nextWord;
  $('btnAfter').onclick = function () { if (S.play === 'unlimited') nextWord(); else showEnd(); };
  $('btnHint').onclick = function () { if (!S.hint && !S.over) { S.hint = true; save(); render(); } };
  document.querySelectorAll('#lenSeg button').forEach(function (b) {
    b.onclick = function () { S.len = +b.dataset.len; store.set('len', S.len); S.entry = null; startGame(false); b.blur(); };
  });
  document.querySelectorAll('#playSeg button').forEach(function (b) {
    b.onclick = function () { S.play = b.dataset.play; store.set('play', S.play); S.entry = null; startGame(false); b.blur(); };
  });

  // ---------- go ----------
  document.title = TITLE; $('gameTitle').textContent = TITLE;
  buildKeyboard();
  startGame(false);
  if (!store.get('seenHelp', false)) { store.set('seenHelp', true); open('helpModal'); }
})();
