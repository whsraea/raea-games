(function () {
  'use strict';
  var G = window.GAME, $ = function (id) { return document.getElementById(id); };
  var TIMER_SECONDS = 30; // set to 0 to hide the timer bar
  var KEY = 'raeaj:' + G.title;

  function fresh() {
    return {
      round: 0,
      teams: [{ n: 'Team 1', s: 0 }, { n: 'Team 2', s: 0 }, { n: 'Team 3', s: 0 }],
      used: {},
      dd: G.rounds.map(function (r) { return Math.floor(Math.random() * r.categories.length) + ':' + (1 + Math.floor(Math.random() * (r.values.length - 1))); })
    };
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  // ---------- header, teams, board ----------
  function drawTabs() {
    var t = $('tabs'); t.innerHTML = '';
    G.rounds.map(function (r) { return r.name; }).concat(G.final ? ['Final'] : []).forEach(function (name, i) {
      var b = document.createElement('button'); b.className = 'tab' + (S.round === i ? ' on' : ''); b.textContent = name;
      b.onclick = function () { S.round = i; save(); drawAll(); if (i === G.rounds.length) openFinal(); };
      t.appendChild(b);
    });
  }
  function drawTeams() {
    var t = $('teams'); t.innerHTML = '';
    S.teams.forEach(function (m) {
      var d = document.createElement('div'); d.className = 'team';
      d.innerHTML = '<input aria-label="Team name"><div class="row"><div class="s"></div><div class="adj"><button>−100</button><button>+100</button></div></div>';
      var inp = d.querySelector('input'); inp.value = m.n; inp.oninput = function () { m.n = inp.value; save(); };
      var s = d.querySelector('.s'); s.textContent = m.s; if (m.s < 0) s.classList.add('neg');
      var b = d.querySelectorAll('.adj button');
      b[0].onclick = function () { m.s -= 100; save(); drawTeams(); };
      b[1].onclick = function () { m.s += 100; save(); drawTeams(); };
      t.appendChild(d);
    });
  }
  function drawBoard() {
    var b = $('board'); b.innerHTML = '';
    if (S.round >= G.rounds.length) { b.style.gridTemplateColumns = '1fr'; b.innerHTML = '<button class="tile" id="finalTile" style="min-height:220px">FINAL JEOPARDY</button>'; $('finalTile').onclick = openFinal; return; }
    var R = G.rounds[S.round];
    b.style.gridTemplateColumns = 'repeat(' + R.categories.length + ',minmax(0,1fr))';
    R.categories.forEach(function (c) { var e = document.createElement('div'); e.className = 'cat'; e.textContent = c.name; b.appendChild(e); });
    for (var v = 0; v < R.values.length; v++) R.categories.forEach(function (c, ci) {
      var vi = v, k = S.round + ':' + ci + ':' + vi, tile = document.createElement('button');
      tile.className = 'tile' + (S.used[k] ? ' used' : '');
      tile.textContent = c.clues[vi] ? R.values[vi] : '';
      if (!c.clues[vi]) tile.classList.add('used');
      tile.onclick = function () { openClue(ci, vi); };
      b.appendChild(tile);
    });
  }
  function drawAll() { drawTabs(); drawTeams(); drawBoard(); }

  // ---------- clue flow ----------
  var cur = null, timerH = null;
  function show(html) { $('card').innerHTML = html; $('modal').classList.add('on'); }
  function hide() { $('modal').classList.remove('on'); cur = null; clearInterval(timerH); }
  function startTimer() {
    if (!TIMER_SECONDS) return;
    var bar = $('card').querySelector('.timer i'), t0 = Date.now();
    clearInterval(timerH);
    timerH = setInterval(function () {
      var f = 1 - (Date.now() - t0) / (TIMER_SECONDS * 1000);
      if (!bar) return clearInterval(timerH);
      bar.style.transform = 'scaleX(' + Math.max(0, f) + ')';
      if (f < .25) bar.style.background = 'var(--bad)';
      if (f <= 0) clearInterval(timerH);
    }, 100);
  }
  function openClue(ci, vi) {
    var R = G.rounds[S.round], cat = R.categories[ci];
    cur = { ci: ci, vi: vi, value: R.values[vi], q: cat.clues[vi][0], a: cat.clues[vi][1], cat: cat.name, dd: S.dd[S.round] === ci + ':' + vi };
    if (cur.dd) return dailyDouble();
    clueCard();
  }
  function dailyDouble() {
    var max = Math.max(cur.value * 2, Math.max.apply(null, S.teams.map(function (t) { return t.s; })), 1000);
    show('<div class="dd"><div class="big">DAILY DOUBLE</div><p class="mono" style="color:var(--mut)">' + esc(cur.cat) + '</p>' +
      '<div class="field"><select id="ddTeam">' + S.teams.map(function (t, i) { return '<option value="' + i + '">' + esc(t.n) + '</option>'; }).join('') + '</select>' +
      '<input type="number" id="ddWager" min="5" step="100" value="' + cur.value + '" aria-label="Wager"></div>' +
      '<p style="color:var(--mut)">The team that picked it wagers up to ' + max + ' points. Only that team answers.</p>' +
      '<button class="primary" id="ddGo">Show the clue</button></div>');
    $('ddGo').onclick = function () {
      cur.team = +$('ddTeam').value;
      cur.value = Math.max(0, Math.min(max, parseInt($('ddWager').value, 10) || 0));
      clueCard();
    };
  }
  function clueCard() {
    var teams = cur.dd ? [cur.team] : S.teams.map(function (_, i) { return i; });
    show('<div class="mono" style="color:var(--amb)">' + esc(cur.cat) + ' · ' + cur.value + (cur.dd ? ' · DAILY DOUBLE' : '') + '</div>' +
      (TIMER_SECONDS ? '<div class="timer"><i></i></div>' : '') +
      '<div class="q">' + esc(cur.q) + '</div><div class="a" id="ans">' + esc(cur.a) + '</div>' +
      '<div class="btns" id="cbtns"><button class="primary" id="rev">Reveal answer (Space)</button>' +
      teams.map(function (i) { return '<span class="judge" data-i="' + i + '">' + esc(S.teams[i].n) + ' <button class="yes">+</button><button class="no">−</button></span>'; }).join('') +
      '<button class="primary" id="done" style="margin-left:auto">Done</button></div>');
    $('rev').onclick = reveal;
    $('done').onclick = finishClue;
    $('card').querySelectorAll('.judge').forEach(function (j) {
      var i = +j.dataset.i;
      j.querySelector('.yes').onclick = function () { S.teams[i].s += cur.value; j.classList.add('done'); save(); drawTeams(); };
      j.querySelector('.no').onclick = function () { S.teams[i].s -= cur.value; j.classList.add('done'); save(); drawTeams(); };
    });
    startTimer();
  }
  function reveal() { var a = $('ans'); if (a) a.classList.add('on'); clearInterval(timerH); }
  function finishClue() { S.used[S.round + ':' + cur.ci + ':' + cur.vi] = 1; save(); hide(); drawBoard(); }

  // ---------- final ----------
  function openFinal() {
    var F = G.final; if (!F) return;
    cur = { final: true };
    show('<div class="dd"><div class="big" style="font-size:clamp(34px,6vw,72px)">FINAL JEOPARDY</div><p class="mono" style="color:var(--cy);font-size:20px">' + esc(F.category) + '</p>' +
      '<p style="color:var(--mut)">Each team secretly writes a wager (0 up to its score), then the officer types them in.</p>' +
      '<div class="wagers">' + S.teams.map(function (t, i) { return '<label>' + esc(t.n) + ' (' + t.s + ')<input type="number" min="0" step="100" value="0" data-i="' + i + '"></label>'; }).join('') + '</div>' +
      '<button class="primary" id="fGo">Show the clue</button></div>');
    $('fGo').onclick = function () {
      var w = {};
      $('card').querySelectorAll('.wagers input').forEach(function (inp) { var i = +inp.dataset.i; w[i] = Math.max(0, Math.min(Math.max(S.teams[i].s, 0), parseInt(inp.value, 10) || 0)); });
      show('<div class="mono" style="color:var(--amb)">FINAL · ' + esc(F.category) + '</div>' + (TIMER_SECONDS ? '<div class="timer"><i></i></div>' : '') +
        '<div class="q">' + esc(F.clue) + '</div><div class="a" id="ans">' + esc(F.answer) + '</div>' +
        '<div class="btns"><button class="primary" id="rev">Reveal answer (Space)</button>' +
        S.teams.map(function (t, i) { return '<span class="judge" data-i="' + i + '">' + esc(t.n) + ' (' + w[i] + ') <button class="yes">+</button><button class="no">−</button></span>'; }).join('') +
        '<button class="primary" id="done" style="margin-left:auto">Done</button></div>');
      $('rev').onclick = reveal;
      $('done').onclick = hide;
      $('card').querySelectorAll('.judge').forEach(function (j) {
        var i = +j.dataset.i;
        j.querySelector('.yes').onclick = function () { S.teams[i].s += w[i]; j.classList.add('done'); save(); drawTeams(); };
        j.querySelector('.no').onclick = function () { S.teams[i].s -= w[i]; j.classList.add('done'); save(); drawTeams(); };
      });
      startTimer();
    };
  }

  // ---------- controls ----------
  $('addT').onclick = function () { if (S.teams.length < 8) { S.teams.push({ n: 'Team ' + (S.teams.length + 1), s: 0 }); save(); drawTeams(); } };
  $('rmT').onclick = function () { if (S.teams.length > 1) { S.teams.pop(); save(); drawTeams(); } };
  var resetArmed = false;
  $('reset').onclick = function () {
    if (!resetArmed) { resetArmed = true; $('reset').textContent = 'Click again to reset'; setTimeout(function () { resetArmed = false; $('reset').textContent = 'New game'; }, 3000); return; }
    var names = S.teams.map(function (t) { return t.n; });
    S = fresh(); S.teams = names.map(function (n) { return { n: n, s: 0 }; });
    resetArmed = false; $('reset').textContent = 'New game'; save(); drawAll();
  };
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) hide(); });
  document.addEventListener('keydown', function (e) {
    if (!$('modal').classList.contains('on')) return;
    if (e.key === 'Escape') hide();
    if (e.key === ' ' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); reveal(); }
  });

  document.title = G.title; $('title').textContent = G.title;
  drawAll();
})();
