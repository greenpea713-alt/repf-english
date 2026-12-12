/* Easy REPF English · 14~23강 스튜디오
   라이트 고정 · 2인 프로필 · 게이미피케이션 · 표현 카드 · 퀴즈 · 본문 듣기 · 검색 · 형광펜
   기존 진도 키(repfAll_done / repfAll_hideKo / repfAll_cur)는 '유저 1'이 그대로 이어받는다. */
(function () {
  'use strict';

  /* ─────────────── 기본 유틸 ─────────────── */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(n) { try { return (n || 0).toLocaleString('ko-KR'); } catch (e) { return String(n || 0); } }
  function tx(n) { return (n && n.textContent || '').replace(/[🔊🎧]/g, '').replace(/\s+/g, ' ').trim(); }
  function read(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  var toastT = 0;
  function toast(m) {
    var t = $('#toast'); if (!t) return;
    t.textContent = m; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function today() { return dayStr(); }

  /* ─────────────── 2인 프로필 ───────────────
     비밀번호·잠금 없음. 프로필 칩을 한 번 탭하면 바로 상대 프로필로 바뀐다.
     유저 1은 기존 키를 그대로 쓰므로 예전 진도가 자동으로 이어진다. */
  var PKEY = 'repfProfiles';
  var PROF = read(PKEY, null);
  if (!PROF || typeof PROF !== 'object') PROF = { active: 'u1', names: {} };
  if (!PROF.names || typeof PROF.names !== 'object') PROF.names = {};
  if (!PROF.names.u1) PROF.names.u1 = '유민';
  if (!PROF.names.u2) PROF.names.u2 = '친구';
  if (PROF.active !== 'u1' && PROF.active !== 'u2') PROF.active = 'u1';
  function saveProf() { write(PKEY, PROF); }
  function uname(u) { u = u || PROF.active; return PROF.names[u] || (u === 'u1' ? '유민' : '친구'); }
  function otherUid(u) { return (u || PROF.active) === 'u1' ? 'u2' : 'u1'; }
  function LS(k) { return PROF.active === 'u1' ? k : k + '|' + PROF.active; }
  function keyFor(uid, k) { return uid === 'u1' ? k : k + '|' + uid; }

  /* ─────────────── 상태 ─────────────── */
  var ST = null;
  function defaultGame() { return { xp: 0, days: {}, badges: {}, avatar: 'o', cards: 0, quiz: 0, answered: 0, right: 0 }; }
  function loadState() {
    var g = read(LS('repfGame'), null);
    if (!g || typeof g !== 'object') g = defaultGame();
    if (!g.days || typeof g.days !== 'object') g.days = {};
    if (!g.badges || typeof g.badges !== 'object') g.badges = {};
    if (!g.award || typeof g.award !== 'object') g.award = {};
    if (!g.avatar) g.avatar = 'o';
    var done = read(LS('repfAll_done'), null);
    if (!done || typeof done !== 'object') done = {};
    var expr = read(LS('repfExpr'), null); if (!expr || typeof expr !== 'object') expr = {};
    var star = read(LS('repfStar'), null); if (!star || typeof star !== 'object') star = {};
    var notes = read(LS('repfNotes'), null); if (!notes || typeof notes !== 'object') notes = {};
    var marks = read(LS('repfMarks'), null); if (!marks || typeof marks !== 'object') marks = {};
    var wrong = read(LS('repfWrong'), null); if (!(wrong instanceof Array)) wrong = [];
    var cfg = read(LS('repfCfg'), null); if (!cfg || typeof cfg !== 'object') cfg = {};
    if (typeof cfg.rate !== 'number') cfg.rate = 0.92;
    if (!cfg.fs) cfg.fs = 'md';
    cfg.blindKo = !!cfg.blindKo; cfg.blindEn = !!cfg.blindEn;
    var cur = read(LS('repfAll_cur'), null);
    ST = {
      done: done, hideKo: !!read(LS('repfAll_hideKo'), false), cur: typeof cur === 'string' ? cur : null,
      game: g, expr: expr, star: star, notes: notes, marks: marks, wrong: wrong, cfg: cfg,
      last: (function () { var l = read(LS('repfLast'), null); return typeof l === 'string' ? l : null; })()
    };
  }
  function saveDone() { write(LS('repfAll_done'), ST.done); }
  function saveHideKo() { write(LS('repfAll_hideKo'), ST.hideKo); }
  function saveCur() { write(LS('repfAll_cur'), ST.cur); }
  function saveGame() { write(LS('repfGame'), ST.game); }
  function saveExpr() { write(LS('repfExpr'), ST.expr); }
  function saveStar() { write(LS('repfStar'), ST.star); }
  function saveNotes() { write(LS('repfNotes'), ST.notes); }
  function saveMarks() { write(LS('repfMarks'), ST.marks); }
  function saveWrong() { write(LS('repfWrong'), ST.wrong); }
  function saveCfg() { write(LS('repfCfg'), ST.cfg); }
  function saveLast() { write(LS('repfLast'), ST.last); }

  /* ─────────────── 콘텐츠 색인 ─────────────── */
  var IDX = { sess: [], segs: [], exprs: [], slides: [], map: {}, bySess: {} };

  function buildIndex() {
    $$('.sess').forEach(function (s) {
      var key = s.getAttribute('data-key');
      var hero = s.querySelector('.hero');
      var h2 = hero ? hero.querySelector('h2') : null;
      var segs = $$('section.seg', s);
      var chip = s.getAttribute('data-chip') || key;
      var kind = chip.indexOf('요약') >= 0 ? 'slide' : 'cap';
      var item = { key: key, el: s, title: h2 ? tx(h2) : key, n: segs.length, chip: chip, kind: kind, exprIds: [] };
      IDX.sess.push(item); IDX.bySess[key] = item;
    });

    IDX.sess.forEach(function (s) {
      $$('section.seg', s.el).forEach(function (seg) {
        var key = seg.getAttribute('data-k');
        var h3 = seg.querySelector('h3');
        var item = { key: key, sess: s.key, el: seg, title: h3 ? tx(h3) : key };
        seg.setAttribute('data-seg', key);
        IDX.segs.push(item); IDX.map[key] = item;
      });
    });

    IDX.segs.forEach(function (sg) {
      var i = 0;
      $$('.expr', sg.el).forEach(function (x) {
        var isPt = x.classList.contains('pt');
        var termEl = x.querySelector('.term');
        var term = '', mean = '';
        if (termEl) {
          var c = termEl.cloneNode(true);
          $$('small,button', c).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
          term = tx(c);
          var sm = termEl.querySelector('small');
          if (sm) mean = tx(sm);
        }
        var enEl = x.querySelector('.en');
        var koEl = x.querySelector('.ko');
        var o = {
          id: sg.key + '#' + i, seg: sg.key, sess: sg.sess, el: x,
          term: term, mean: mean, en: enEl ? tx(enEl) : '', ko: koEl ? tx(koEl) : ''
        };
        i++;
        if (isPt) { IDX.slides.push(o); return; }
        IDX.exprs.push(o);
        IDX.bySess[sg.sess].exprIds.push(o.id);
      });
    });
  }

  /* 각 구간에 ★중요 · 📝메모 · 표현 ★ 버튼을 붙인다 */
  function augment() {
    IDX.segs.forEach(function (sg) {
      var foot = sg.el.querySelector('.foot');
      if (foot) {
        var fb = el('div', 'fbtns');
        var db = foot.querySelector('.done-btn');
        if (db) fb.appendChild(db);
        var sb = el('button', 'btn seg-star', '☆ 중요');
        sb.type = 'button';
        fb.appendChild(sb);
        foot.appendChild(fb);
      }
      var memo = el('div', 'memo');
      memo.innerHTML = '<button class="memo-tog" type="button">📝 내 메모</button>' +
        '<span class="msave"></span>' +
        '<div class="memo-body"><textarea placeholder="이 구간에서 기억할 점, 헷갈린 표현을 적어 두세요."></textarea></div>';
      var host = foot || sg.el;
      if (host.parentNode) host.parentNode.insertBefore(memo, host.nextSibling); else sg.el.appendChild(memo);
    });
    IDX.exprs.forEach(function (o) {
      var b = el('button', 'exstar', '☆');
      b.type = 'button';
      b.setAttribute('aria-label', '표현 저장');
      b.setAttribute('data-id', o.id);
      o.el.appendChild(b);
    });
  }

  /* ─────────────── 하이라이트(형광펜) ─────────────── */
  function unwrapMarks(root) {
    $$('mark.hl', root).forEach(function (m) {
      var p = m.parentNode; if (!p) return;
      while (m.firstChild) p.insertBefore(m.firstChild, m);
      p.removeChild(m);
      if (p.normalize) p.normalize();
    });
  }
  function wrapOcc(root, s, nth) {
    if (!s) return null;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), node, seen = 0;
    while ((node = w.nextNode())) {
      var host = node.parentNode;
      if (!host || /^(BUTTON|TEXTAREA|SCRIPT|STYLE|MARK)$/.test(host.nodeName)) continue;
      var idx = node.data.indexOf(s);
      while (idx >= 0) {
        if (seen === nth) {
          var r = document.createRange();
          r.setStart(node, idx); r.setEnd(node, idx + s.length);
          var m = document.createElement('mark'); m.className = 'hl';
          try { r.surroundContents(m); } catch (e) { return null; }
          return m;
        }
        seen++;
        idx = node.data.indexOf(s, idx + s.length);
      }
    }
    return null;
  }
  function wrapText(root, s, nth) {
    var tries = [s];
    var n = s.replace(/\s+/g, ' ');
    if (n !== s) tries.push(n);
    if (s.length > 30) tries.push(s.slice(0, 30));
    if (s.length > 16) tries.push(s.slice(0, 16));
    for (var i = 0; i < tries.length; i++) {
      var m = wrapOcc(root, tries[i], i === 0 ? nth : 0);
      if (m) return m;
    }
    return null;
  }
  function paintMarks(k) {
    var sg = IDX.map[k]; if (!sg) return;
    unwrapMarks(sg.el);
    var list = ST.marks[k] || [];
    if (!list.length) return;
    for (var i = 0; i < list.length; i++) {
      var nth = 0;
      for (var j = 0; j < i; j++) if (list[j] === list[i]) nth++;
      wrapText(sg.el, list[i], nth);
    }
  }
  function removeMark(segKey, text) {
    var list = ST.marks[segKey] || [], i = -1, j;
    for (j = list.length - 1; j >= 0; j--) { if (list[j] === text) { i = j; break; } }
    if (i < 0) for (j = 0; j < list.length; j++) { if (list[j].indexOf(text) >= 0 || text.indexOf(list[j]) >= 0) { i = j; break; } }
    if (i < 0) return;
    list.splice(i, 1);
    if (!list.length) delete ST.marks[segKey]; else ST.marks[segKey] = list;
    saveMarks(); paintMarks(segKey);
    toast('🖍️ 형광펜을 지웠어요');
  }

  /* ─────────────── 게임: XP · 레벨 · 스트릭 · 배지 ─────────────── */
  var RANKS = [[46, 'Global Energy Partner'], [39, 'Managing Director'], [30, 'PF Vice President'],
    [21, 'Senior Associate'], [12, 'PF Associate'], [5, 'Junior Analyst'], [1, 'PF 입문자']];
  var LEVELS = [];
  (function () {
    for (var i = 1; i <= 50; i++) {
      var nm = 'PF 입문자';
      for (var r = 0; r < RANKS.length; r++) { if (i >= RANKS[r][0]) { nm = RANKS[r][1]; break; } }
      LEVELS.push({ x: Math.round(5 * Math.pow(i - 1, 2)), n: nm, lv: i });
    }
  })();
  function levelOf(xp) {
    var lv = 0;
    for (var i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].x) lv = i;
    return { i: lv, cur: LEVELS[lv], next: LEVELS[lv + 1] || null };
  }

  function masteryOf(id) { var r = ST.expr[id]; if (!r) return 0; var s = r.st || 0; return s > 4 ? 4 : s; }

  /* ─────────────── 간격 반복(복습 일정) ───────────────
     맞힐 때마다 다음 복습까지 간격이 1→3→7→16→35일로 늘고, 틀리면 10분 뒤 다시 나온다.
     예전 기록(due 없음)은 마지막으로 본 시각 + 간격으로 계산한다. */
  var DAY = 86400000, IVL = [0, 1, 3, 7, 16, 35];
  function ivlDays(reps) { return IVL[Math.min(Math.max(reps || 0, 0), IVL.length - 1)]; }
  function dueOf(r) {
    if (!r) return 0;
    if (typeof r.due === 'number') return r.due;
    if (!r.seen) return 0;
    return (r.reps || 0) > 0 ? r.seen + ivlDays(r.reps) * DAY : r.seen + 600000;
  }
  function endOfToday() { var d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); }
  function isDue(id) { var r = ST.expr[id]; if (!r || !r.seen) return false; return dueOf(r) <= endOfToday(); }
  function dueCount() { var n = 0; IDX.exprs.forEach(function (o) { if (isDue(o.id)) n++; }); return n; }
  function review(o, ok) {
    var before = masteryOf(o.id);
    var r = ST.expr[o.id] || { st: 0, reps: 0 };
    var now = Date.now();
    if (ok) {
      r.reps = (r.reps || 0) + 1;
      r.st = r.reps >= 5 ? 4 : r.reps >= 3 ? 3 : 2;
      if (r.st < before) r.st = before;
      r.due = now + ivlDays(r.reps) * DAY;
    } else {
      r.st = 1; r.reps = 0;
      r.due = now + 600000;
    }
    r.seen = now;
    ST.expr[o.id] = r;
    saveExpr();
    return { before: before, gain: xpGain(before, masteryOf(o.id)), next: ok ? ivlDays(r.reps) : 0 };
  }
  function nextTxt(d) { return d >= 1 ? '다음 복습 ' + d + '일 뒤' : '10분 뒤 다시'; }
  function masteredCount() { var n = 0; IDX.exprs.forEach(function (o) { if (masteryOf(o.id) === 4) n++; }); return n; }
  function xpGain(before, after) {
    if (after <= before) return 0;
    if (before === 0) return after === 1 ? 2 : 6;
    if (before === 1) return 4;
    if (before === 2) return 3;
    if (before === 3) return 6;
    return 0;
  }
  function dayRec(t) { return ST.game.days[t] || (ST.game.days[t] = { xp: 0 }); }
  function attended(t) { var r = ST.game.days[t]; return !!(r && (r.xp || 0) > 0); }
  function weekKey(d) {
    var t = new Date(d.getTime());
    var off = (t.getDay() + 6) % 7;
    t.setDate(t.getDate() - off);
    return dayStr(t);
  }
  function streak() {
    var n = 0, d = new Date(), first = true, pass = {};
    for (var i = 0; i < 400; i++) {
      var k = dayStr(d), a = attended(k);
      if (a) n++;
      else if (first) { /* 오늘 아직 안 했으면 어제까지로 센다 */ }
      else {
        var wk = weekKey(d);
        if (pass[wk]) break;
        pass[wk] = 1; /* 주 1회는 쉬어도 끊기지 않는다 */
      }
      first = false;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }
  function dailyGoal() {
    var r = ST.game.days[today()] || { xp: 0 };
    var p = Math.min(1, (r.xp || 0) / 30);
    return { xp: r.xp || 0, p: p, done: p >= 1 };
  }
  function doneCount() {
    var n = 0;
    IDX.segs.forEach(function (s) { if (ST.done[s.key]) n++; });
    return n;
  }
  function accPct() { var g = ST.game; return g.answered ? Math.round((g.right || 0) / g.answered * 100) : 0; }
  function sessFull() {
    var ok = false;
    IDX.sess.forEach(function (s) {
      if (ok) return;
      var d = 0;
      for (var i = 1; i <= s.n; i++) if (ST.done[s.key + '-' + i]) d++;
      var m = 0;
      s.exprIds.forEach(function (id) { if (masteryOf(id) === 4) m++; });
      if (d === s.n && s.n > 0 && m === s.exprIds.length) ok = true;
    });
    return ok;
  }
  function badgeList() {
    var st = streak(), lv = levelOf(ST.game.xp).i + 1, g = ST.game;
    var d = doneCount(), m = masteredCount();
    return [
      ['first_seg', '🎯', '첫 구간', '구간 1개 완료', d >= 1],
      ['seg30', '📖', '30구간', '구간 30개 완료', d >= 30],
      ['segall', '🏁', '전체 완주', '모든 구간 완료', d >= IDX.segs.length],
      ['m1', '💯', '첫 정복', '표현 1개 숙달', m >= 1],
      ['m100', '🧠', '표현 100', '표현 100개 숙달', m >= 100],
      ['streak3', '🔥', '3일 연속', '3일 연속 학습', st >= 3],
      ['streak7', '⚡', '7일 연속', '7일 연속 학습', st >= 7],
      ['cards50', '🃏', '카드 50장', '표현 카드 50장', (g.cards || 0) >= 50],
      ['quiz50', '🎯', '퀴즈 50', '퀴즈 50문제', (g.quiz || 0) >= 50],
      ['acc90', '🎓', '정답률 90', '20문제 이상 · 정답률 90%', (g.answered || 0) >= 20 && accPct() >= 90],
      ['sessfull', '🌟', '한 강의 정복', '한 강의 구간+표현 모두', sessFull()],
      ['lv20', '👑', 'Lv.20', 'PF Associate 달성', lv >= 20]
    ];
  }
  function checkBadges() {
    badgeList().forEach(function (b) {
      if (b[4] && !ST.game.badges[b[0]]) {
        ST.game.badges[b[0]] = 1;
        ST.game.xp += 25;
        var r = dayRec(today()); r.xp = (r.xp || 0) + 25;
        toast(b[1] + ' 배지 획득 — ' + b[2] + ' (+25 XP)');
      }
    });
  }
  function addXp(n) {
    if (!n) return;
    var before = levelOf(ST.game.xp).i;
    ST.game.xp += n;
    var r = dayRec(today()); r.xp = (r.xp || 0) + n;
    var after = levelOf(ST.game.xp);
    if (after.i > before) toast('🎉 Lv.' + (after.i + 1) + ' ' + after.cur.n + ' — 레벨 업!');
    checkBadges();
    saveGame(); paintGame();
  }
  function gameRebase() {
    var xp = 0;
    IDX.segs.forEach(function (s) { if (ST.done[s.key]) xp += 15; });
    IDX.exprs.forEach(function (o) {
      var st = masteryOf(o.id);
      xp += st === 1 ? 2 : st === 2 ? 6 : st === 3 ? 13 : st === 4 ? 19 : 0;
    });
    if (xp > ST.game.xp) ST.game.xp = xp;
  }

  /* ─────────────── 14종 피클 캐릭터 ─────────────── */
  var AV = [
    { k: 'o', ch: 'ㅇ', n: '애기토순 ㅇ 피클', e: '기본 친구', c: '#E3ACF6', lock: 1, a: [63, 68, 96, 132], b: [126, 68, 158, 132] },
    { k: 'g', ch: 'ㄱ', n: '코랄 ㄱ 피클', e: '프로젝트 발굴', c: '#F15D48', lock: 1, a: [79, 66, 108, 127], b: [136, 66, 165, 127] },
    { k: 'n', ch: 'ㄴ', n: '탠저린 ㄴ 피클', e: '재무 모델러', c: '#FA9127', lock: 1, a: [68, 79, 93, 134], b: [120, 79, 146, 134] },
    { k: 'd', ch: 'ㄷ', n: '핑크 ㄷ 피클', e: '세무·감가상각', c: '#F34D95', lock: 1, a: [64, 75, 91, 127], b: [120, 75, 147, 127] },
    { k: 'r', ch: 'ㄹ', n: '라임 ㄹ 피클', e: '리스크 분석', c: '#A6EE56', lock: 1, a: [65, 78, 93, 135], b: [120, 78, 149, 135] },
    { k: 'm', ch: 'ㅁ', n: '스카이 ㅁ 피클', e: '자금조달', c: '#59BFFB', lock: 1, a: [59, 61, 94, 129], b: [124, 61, 158, 129] },
    { k: 'b', ch: 'ㅂ', n: '코발트 ㅂ 피클', e: '계약서 마스터', c: '#3075F2', lock: 1, a: [65, 74, 93, 133], b: [125, 74, 154, 133] },
    { k: 's', ch: 'ㅅ', n: '퍼플 ㅅ 피클', e: '보험·보증', c: '#C540F1', lock: 1, a: [66, 68, 95, 136], b: [124, 68, 154, 136] },
    { k: 'j', ch: 'ㅈ', n: '베리 ㅈ 피클', e: '오프테이커', c: '#F151A1', lock: 1, a: [70, 62, 94, 118], b: [126, 61, 150, 118] },
    { k: 'ch', ch: 'ㅊ', n: '피치 ㅊ 피클', e: 'EPC 협상', c: '#FABBD7', lock: 1, a: [71, 79, 96, 135], b: [122, 79, 146, 135] },
    { k: 'k', ch: 'ㅋ', n: '버터 ㅋ 피클', e: '세일즈앤리스백', c: '#ECDAAB', lock: 1, a: [67, 78, 94, 135], b: [123, 78, 150, 135] },
    { k: 't', ch: 'ㅌ', n: '민트 ㅌ 피클', e: '스터디 버디', c: '#8FEDDE', lock: 1, a: [66, 83, 94, 136], b: [123, 83, 151, 136] },
    { k: 'p', ch: 'ㅍ', n: '그린 ㅍ 피클', e: '정책·인센티브', c: '#61CE61', lock: 1, a: [63, 74, 93, 137], b: [125, 74, 155, 136] },
    { k: 'h', ch: 'ㅎ', n: '라벤더 ㅎ 피클', e: '야간 복습왕', c: '#B9C6F4', lock: 1, a: [69, 84, 94, 137], b: [123, 84, 148, 136] }
  ];
  function avatarByKey(k) { var r = null; AV.forEach(function (a) { if (a.k === k) r = a; }); return r; }
  function avatarOf() {
    return avatarByKey(ST.game.avatar) || AV[0];
  }
  function lidHtml(a, box) {
    var x = (box[0] + box[2]) / 2 / 220 * 100, y = (box[1] + box[3]) / 2 / 220 * 100;
    var w = (box[2] - box[0]) / 220 * 100 * 1.09, h = (box[3] - box[1]) / 220 * 100 * 1.07;
    return '<i style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + w.toFixed(2) + '%;height:' + h.toFixed(2) +
      '%;margin-left:' + (-w / 2).toFixed(2) + '%;margin-top:' + (-h / 2).toFixed(2) + '%;background:' + a.c + '"></i>';
  }
  function avatarHtml(a, mode) {
    a = a || avatarOf();
    var src = 'assets/chars/' + a.k + '.png';
    var lids = '<span class="pk-lids">' + lidHtml(a, a.a) + lidHtml(a, a.b) + '</span>';
    if (mode === 'study') {
      return '<span class="pk-wrap study"><img class="pk-char" src="' + src + '" alt="' + esc(a.n) + '">' + lids +
        '<svg class="pk-mac" viewBox="0 0 100 44" xmlns="http://www.w3.org/2000/svg">' +
        '<circle class="pk-hl" cx="20" cy="14" r="6" fill="' + a.c + '" stroke="rgba(0,0,0,.08)" stroke-width="1"/>' +
        '<circle class="pk-hr" cx="80" cy="14" r="6" fill="' + a.c + '" stroke="rgba(0,0,0,.08)" stroke-width="1"/>' +
        '<rect x="14" y="4" width="72" height="33" rx="5" fill="#E4E4E7" stroke="#A1A1AA" stroke-width="1.5"/>' +
        '<circle cx="50" cy="20" r="4.5" fill="#FFFFFF" opacity=".92"/>' +
        '<path d="M4 37 L96 37 C98 37 99 40 97 42 L3 42 C1 40 2 37 4 37 Z" fill="#D4D4D8" stroke="#A1A1AA" stroke-width="1"/></svg></span>';
    }
    return '<span class="pk-wrap"><img class="pk-char" src="' + src + '" alt="' + esc(a.n) + '">' + lids + '</span>';
  }

  /* ─────────────── 게임바 ─────────────── */
  function paintGame() {
    var bar = $('#gamebar'); if (!bar) return;
    var lv = levelOf(ST.game.xp), st = streak(), g = dailyGoal(), dn = dueCount();
    bar.innerHTML =
      '<span class="gmk" aria-hidden="true">' + avatarHtml(null, 'study') + '</span>' +
      '<span class="gpill prof" id="profChip" title="한 번 누르면 프로필 전환">👤 ' + esc(uname()) + '</span>' +
      '<span class="gpill" title="연속 학습"><span aria-hidden="true">🔥</span><b>' + st + '</b></span>' +
      (dn ? '<span class="gpill due" id="dueChip" title="오늘 복습할 표현 — 누르면 복습 카드">🔁<b>' + dn + '</b></span>' : '') +
      '<span class="gbar' + (g.done ? ' full' : '') + '" title="오늘 목표 ' + Math.round(g.p * 100) + '%"><i style="width:' + Math.round(g.p * 100) + '%"></i></span>' +
      '<span class="gpill xp" title="경험치">⚡' + num(ST.game.xp) + ' · Lv.' + (lv.i + 1) + '</span>' +
      '<span class="gpill done" title="완료 구간">✔' + doneCount() + '/' + IDX.segs.length + '</span>' +
      '<span class="chev" aria-hidden="true">›</span>';
    setTopH();
  }
  function setTopH() {
    var t = $('#top'); if (!t) return;
    document.documentElement.style.setProperty('--topH', t.offsetHeight + 'px');
  }

  /* ─────────────── 탭 · 칩 ─────────────── */
  function paintSeg(sg) {
    var on = !!ST.done[sg.key], star = !!ST.star[sg.key];
    sg.el.classList.toggle('is-done', on);
    sg.el.classList.toggle('is-star', star);
    var b = sg.el.querySelector('.done-btn');
    if (b) { b.textContent = on ? '★ 완료됨' : '완료 표시'; b.classList.toggle('on', on); }
    var s = sg.el.querySelector('.seg-star');
    if (s) { s.textContent = star ? '★ 저장됨' : '☆ 중요'; s.classList.toggle('on', star); }
    var c = $('#chips a[href="#' + sg.key + '"]');
    if (c) c.classList.toggle('done', on);
    var a = $('#chips a[data-star="' + sg.key + '"]');
    if (a) a.classList.toggle('mark', star);
  }
  function paint() {
    IDX.segs.forEach(paintSeg);
    IDX.sess.forEach(function (s) {
      var t = null;
      $$('.tab').forEach(function (x) { if (x.getAttribute('data-key') === s.key) t = x; });
      if (!t) return;
      var d = 0;
      for (var i = 1; i <= s.n; i++) if (ST.done[s.key + '-' + i]) d++;
      t.innerHTML = esc(s.chip) + '<small>' + d + '/' + s.n + '</small>';
    });
  }
  function curSess() {
    var k = ST.cur;
    return (k && IDX.bySess[k]) ? IDX.bySess[k] : IDX.sess[0];
  }
  function show(key, scroll) {
    var s = IDX.bySess[key] || IDX.sess[0];
    key = s.key;
    ST.cur = key; saveCur();
    IDX.sess.forEach(function (x) { x.el.classList.toggle('on', x.key === key); });
    $$('.tab').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-key') === key); });
    var h = '';
    for (var i = 1; i <= s.n; i++) {
      var k = key + '-' + i;
      h += '<a href="#' + k + '"' + (ST.done[k] ? ' class="done"' : '') + '>' + i + '</a>';
    }
    var stars = [];
    IDX.segs.forEach(function (sg) { if (sg.sess === key && ST.star[sg.key]) stars.push(sg); });
    if (stars.length) {
      h += '<span class="csep"></span>';
      stars.forEach(function (sg) {
        h += '<a href="#' + sg.key + '" data-star="' + sg.key + '" class="mark" title="중요 구간">★' + sg.key.split('-')[1] + '</a>';
      });
    }
    $('#chips').innerHTML = h;
    paint();
    if (scroll) window.scrollTo(0, 0);
  }

  /* ─────────────── 성장 · 마스터리 뷰 ─────────────── */
  function gvDays() {
    var out = '<div class="gv-days">', d = new Date();
    for (var i = 6; i >= 0; i--) {
      var dd = new Date(d.getTime() - i * 86400000), k = dayStr(dd);
      out += '<div class="gv-day' + (attended(k) ? ' on' : '') + (i === 0 ? ' today' : '') + '"><i></i>' + dd.getDate() + '</div>';
    }
    return out + '</div>';
  }
  function gvGoal(g) {
    return '<div class="gv-goal"><span class="gl"><b>' + (g.done ? '오늘 목표 달성 🎉' : '오늘 목표 ' + Math.round(g.p * 100) + '%') + '</b>' +
      '<span>오늘 ' + num(g.xp) + ' XP / 30 XP · 주 1회는 쉬어도 연속이 이어집니다</span></span>' +
      '<button class="gv-go" data-go="quiz">퀴즈 풀기</button></div>';
  }
  function gvPals() {
    var cur = avatarOf().k;
    return AV.map(function (a) {
      return '<button class="gv-pal" data-pal="' + a.k + '" title="' + esc(a.n) + '" aria-label="' + esc(a.n) + '" aria-pressed="' + (a.k === cur ? 'true' : 'false') + '">' +
        '<span class="chk">✓</span><span class="pkm">' + avatarHtml(a, 'idle') + '</span>' +
        '<span class="pn">' + esc(a.ch) + ' 피클</span>' +
        '<span class="pk">' + esc(a.e) + '</span></button>';
    }).join('');
  }
  function gvBadges() {
    return badgeList().map(function (b) {
      return '<div class="gv-badge' + (b[4] ? '' : ' off') + '"><span class="be">' + b[1] + '</span>' +
        '<span class="bn">' + esc(b[2]) + '</span><span class="bd">' + (b[4] ? '달성' : esc(b[3])) + '</span></div>';
    }).join('');
  }
  function gvSessions() {
    return IDX.sess.map(function (s) {
      var d = 0, m = 0;
      for (var i = 1; i <= s.n; i++) if (ST.done[s.key + '-' + i]) d++;
      s.exprIds.forEach(function (id) { if (masteryOf(id) === 4) m++; });
      var total = s.n + s.exprIds.length;
      var pct = total ? Math.round((d + m) / total * 100) : 0;
      return '<button class="gv-subj' + (pct >= 100 ? ' full' : '') + '" data-seg="' + s.key + '-1">' +
        '<span class="sh"><b>' + esc(s.kind === 'slide' ? s.chip : s.chip) + '</b>' +
        '<span class="mp">' + d + '/' + s.n + ' · 숙달 ' + m + '/' + s.exprIds.length + '</span></span>' +
        '<span class="sb"><i style="width:' + pct + '%"></i></span>' +
        '<span class="sf">' + esc(s.title).slice(0, 62) + '</span></button>';
    }).join('');
  }
  function gvStarred() {
    var out = '';
    IDX.segs.forEach(function (sg) {
      if (!ST.star[sg.key]) return;
      out += '<button class="gv-subj" data-seg="' + sg.key + '"><span class="sh"><b>★ ' + esc(sg.key) + '</b>' +
        '<span class="mp">' + esc(IDX.bySess[sg.sess] ? IDX.bySess[sg.sess].chip : '') + '</span></span>' +
        '<span class="sf">' + esc(sg.title).slice(0, 60) + '</span></button>';
    });
    return out;
  }
  function gvRender() {
    var box = $('#gvBody'); if (!box) return;
    var lv = levelOf(ST.game.xp), st = streak(), g = dailyGoal();
    var need = lv.next ? Math.max(0, lv.next.x - ST.game.xp) : 0;
    var p = lv.next ? Math.round((ST.game.xp - lv.cur.x) / (lv.next.x - lv.cur.x) * 100) : 100;
    p = Math.max(0, Math.min(100, p));
    var bl = badgeList();
    var got = 0; bl.forEach(function (b) { if (b[4]) got++; });
    var stars = gvStarred();
    var h = '<div class="gv-hero"><div class="gv-hrow">' +
      '<span class="gv-av"><span class="halo"></span>' + avatarHtml(null, 'study') + '</span>' +
      '<span class="gv-hx"><span class="gv-lv">LV.' + (lv.i + 1) + '</span>' +
      '<b class="gv-title">' + esc(lv.cur.n) + '</b>' +
      '<span class="gv-xp">' + num(ST.game.xp) + ' XP' + (lv.next ? ' · 다음까지 ' + num(need) + ' XP' : ' · 최고 레벨') + '</span>' +
      '<span class="gv-bar"><i style="width:' + p + '%"></i></span></span></div>' +
      '<div class="gv-stats">' +
      '<div class="gv-stat"><b>🔥 ' + st + '일</b><span>연속 학습</span></div>' +
      '<div class="gv-stat"><b>' + doneCount() + '/' + IDX.segs.length + '</b><span>완료 구간</span></div>' +
      '<div class="gv-stat"><b>' + num(masteredCount()) + '</b><span>숙달 표현</span></div>' +
      '</div>' + gvDays() + gvGoal(g) + '</div>' +

      '<div class="gv-sec"><h3>내 피클 친구들</h3><span class="gv-sub">' + AV.length + '종 · ' + uname() + ' 님</span></div>' +
      '<p class="gv-hint">14종 피클을 처음부터 모두 고를 수 있어요. 고른 캐릭터는 이 프로필에만 저장됩니다.</p>' +
      '<div class="gv-pals">' + gvPals() + '</div>' +

      '<div class="gv-sec"><h3>업적 배지</h3><span class="gv-sub">' + got + '/' + bl.length + '</span></div>' +
      '<div class="gv-badges">' + gvBadges() + '</div>' +

      '<div class="gv-sec"><h3>강의 · 슬라이드 숙달도</h3><span class="gv-sub">완료 구간 + 숙달 표현</span></div>' +
      '<div class="gv-list">' + gvSessions() + '</div>' +

      (stars ? '<div class="gv-sec"><h3>★ 중요 구간</h3><span class="gv-sub">북마크</span></div><div class="gv-list">' + stars + '</div>' : '') +

      '<div class="gv-acts">' +
      '<button class="gv-act" data-go="due"><span class="ae">🔁</span><span class="ax"><b>오늘 복습</b><span>' + (dueCount() ? dueCount() + '개 표현이 복습할 때예요' : '오늘 복습 끝 🎉') + '</span></span></button>' +
      '<button class="gv-act" data-go="cards"><span class="ae">🗂️</span><span class="ax"><b>표현 카드</b><span>' + IDX.exprs.length + '개 표현으로 암기</span></span></button>' +
      '<button class="gv-act" data-go="quiz"><span class="ae">⚡</span><span class="ax"><b>퀴즈</b><span>정답 ' + num(ST.game.right) + ' · 정답률 ' + (ST.game.answered ? accPct() + '%' : '–') + '</span></span></button>' +
      '</div>';
    box.innerHTML = h;
    var pp = $('#gvProf');
    if (pp) {
      var ph = '';
      ['u1', 'u2'].forEach(function (u) {
        var gx = read(keyFor(u, 'repfGame'), null);
        var l = levelOf(gx && gx.xp ? gx.xp : 0);
        ph += '<button data-prof="' + u + '" class="' + (PROF.active === u ? 'on' : '') + '">' +
          esc(uname(u)) + ' · Lv.' + (l.i + 1) + '</button>';
      });
      pp.innerHTML = ph;
    }
  }
  function openGv() { var g = $('#gv'); if (!g) return; g.classList.add('open'); g.scrollTop = 0; gvRender(); }
  function closeGv() { var g = $('#gv'); if (g) g.classList.remove('open'); }
  function gvOpen() { var g = $('#gv'); return !!(g && g.classList.contains('open')); }

  /* ─────────────── 확인용 말풍선 ─────────────── */
  var comboN = 0, comboT = 0;
  function combo(ok) {
    if (!ok) { comboN = 0; return; }
    comboN++;
    if (comboN < 2) return;
    var old = $('.combo'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = el('div', 'combo');
    d.innerHTML = '<span class="pkm">' + avatarHtml(null, 'idle') + '</span><span>' + comboN + ' COMBO!</span>';
    document.body.appendChild(d);
    clearTimeout(comboT);
    comboT = setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1500);
  }

  /* ─────────────── 표현 카드 ─────────────── */
  var CARD = { list: [], i: 0, flip: false, filter: 'all', sess: null };
  function cardPool() {
    var f = CARD.filter, sk = ST.cur;
    var arr = IDX.exprs.filter(function (o) {
      if (f === 'sess') return o.sess === sk;
      if (f === 'star') return !!ST.star[o.id];
      if (f === 'weak') return masteryOf(o.id) < 3;
      if (f === 'due') return isDue(o.id);
      return true;
    });
    return arr;
  }
  function buildDeck() {
    var pool = shuffle(cardPool().slice(0));
    /* 복습할 때가 된 카드부터, 그다음 처음 보는 카드 순서로 */
    var rank = function (o) { return isDue(o.id) ? 0 : !ST.expr[o.id] ? 1 : 2; };
    pool.sort(function (a, b) { return rank(a) - rank(b); });
    CARD.list = pool;
    paintDueCounts();
    CARD.i = 0; CARD.flip = false;
    renderCard();
  }
  function cardLabel(f) {
    return f === 'sess' ? '현재 강의' : f === 'star' ? '★ 저장' : f === 'weak' ? '미숙달' : f === 'due' ? '오늘 복습' : '전체';
  }
  function paintDueCounts() {
    var n = dueCount();
    $$('[data-cfilter="due"],[data-qfilter="due"]').forEach(function (b) {
      b.innerHTML = '🔁 오늘 복습' + (n ? ' <b class="cnt">' + n + '</b>' : '');
    });
  }
  function renderCard() {
    var meta = $('#cardMeta'), box = $('#fcard'), fname = $('#cardFilterName');
    var cnt = $('#cardCount');
    if (cnt) cnt.textContent = CARD.list.length + '장';
    if (fname) fname.textContent = cardLabel(CARD.filter);
    if (!CARD.list.length) {
      if (meta) meta.textContent = '';
      var emp = CARD.filter === 'due'
        ? '<span class="fc-hint">오늘 복습할 카드를 다 끝냈어요 🎉</span><span class="fc-src">전체나 미숙달 카드로 새 표현을 익혀 보세요.</span>'
        : '<span class="fc-hint">' + esc(cardLabel(CARD.filter)) + ' 조건에 카드가 없어요.</span><span class="fc-src">다른 필터를 골라 보세요.</span>';
      if (box) box.innerHTML = '<div class="fc-face">' + emp + '</div>';
      return;
    }
    if (CARD.i >= CARD.list.length) CARD.i = 0;
    var o = CARD.list[CARD.i], st = masteryOf(o.id), sess = IDX.bySess[o.sess];
    if (meta) meta.textContent = (CARD.i + 1) + ' / ' + CARD.list.length + ' · ' + (MSTXT[st] || '') + (isDue(o.id) ? ' · 🔁 복습할 때' : '');
    if (box) {
      box.classList.toggle('flip', CARD.flip);
      box.innerHTML = '<div class="fc-inner">' +
        '<div class="fc-face front">' +
        '<span class="fc-tag">' + esc(sess ? sess.chip : '') + ' · ' + esc(o.seg) + '</span>' +
        '<span class="fc-term">' + esc(o.term || '–') + '</span>' +
        (o.mean ? '<span class="fc-mean">' + esc(o.mean) + '</span>' : '') +
        '<span class="fc-hint">탭하면 뜻과 예문이 보여요</span></div>' +
        '<div class="fc-face back">' +
        '<span class="fc-tag">' + esc(o.term || '표현') + '</span>' +
        (o.mean ? '<span class="fc-mean"><b>뜻</b> ' + esc(o.mean) + '</span>' : '') +
        (o.en ? '<span class="fc-en">' + esc(o.en) + '</span>' : '') +
        (o.ko ? '<span class="fc-ko">' + esc(o.ko) + '</span>' : '') +
        '<span class="fc-src">' + esc(sess ? sess.chip : '') + ' · ' + esc(o.seg) + '</span></div></div>';
    }
  }
  var MSTXT = ['안 봄', '다시 볼래요', '한 번 맞힘', '복습 맞힘', '숙달'];
  function cardSpeak() {
    if (!CARD.list.length) return;
    var o = CARD.list[CARD.i];
    say(o.en || o.term, 'en-US');
  }
  function gradeCard(ok) {
    if (!CARD.list.length) return;
    var o = CARD.list[CARD.i];
    var res = review(o, ok);
    ST.game.cards = (ST.game.cards || 0) + 1;
    var gain = res.gain;
    addXp(gain); saveGame();
    combo(ok);
    CARD.flip = false;
    if (CARD.filter === 'due' && ok) {
      /* 오늘 복습 덱에서는 맞힌 카드를 빼고 진행 */
      CARD.list.splice(CARD.i, 1);
      if (CARD.i >= CARD.list.length) CARD.i = 0;
    } else {
      CARD.i = (CARD.i + 1) % CARD.list.length;
    }
    renderCard(); paintDueCounts(); paintGame();
    toast((ok ? '✅ 알아요 · ' : '🔁 ') + nextTxt(res.next) + (gain > 0 ? ' · +' + gain + ' XP' : ''));
  }
  function openCards() {
    setMode('cards');
  }

  /* ─────────────── 퀴즈 ─────────────── */
  var QZ = { o: null, type: 'mean', opts: [], locked: false, filter: 'all', comboN: 0 };
  function quizPool() {
    var f = QZ.filter, sk = ST.cur;
    return IDX.exprs.filter(function (o) {
      if (f === 'sess') return o.sess === sk;
      if (f === 'star') return !!ST.star[o.id];
      if (f === 'wrong') return ST.wrong.indexOf(o.id) >= 0;
      if (f === 'due') return isDue(o.id);
      return true;
    });
  }
  function hasCloze(o) {
    if (!o.en || !o.term) return false;
    return o.en.toLowerCase().indexOf(o.term.toLowerCase()) >= 0;
  }
  function clozeText(o) {
    var i = o.en.toLowerCase().indexOf(o.term.toLowerCase());
    if (i < 0) return null;
    return o.en.slice(0, i) + '___' + o.en.slice(i + o.term.length);
  }
  function buildQuestion() {
    var pool = quizPool();
    var box = $('#quizBox');
    if (!box) return;
    if (!pool.length) {
      box.innerHTML = '<div class="qcard"><span class="q-tag">' + esc(quizLabel(QZ.filter)) + '</span>' +
        '<p class="q-sent">이 조건에 문제가 없어요.</p><p class="q-fb show">필터를 바꾸거나 표현 카드로 먼저 익혀 보세요.</p></div>';
      QZ.o = null; return;
    }
    /* 복습할 때가 된 표현 → 아직 숙달하지 않은 표현 순서로 낸다. 방금 낸 문제는 피한다 */
    var lastId = QZ.o ? QZ.o.id : null;
    var dueP = pool.filter(function (o) { return isDue(o.id) && o.id !== lastId; });
    var un = pool.filter(function (o) { return masteryOf(o.id) < 4 && o.id !== lastId; });
    var src = dueP.length ? dueP : un.length ? un : pool;
    var o = src[Math.floor(Math.random() * src.length)];
    var type = 'mean';
    if (o.term && hasCloze(o) && (o.mean ? Math.random() < 0.5 : true)) type = 'cloze';
    if (type === 'mean' && !o.mean) type = 'cloze';
    if (type === 'cloze' && !hasCloze(o)) {
      /* 뜻이 있는 다른 표현으로 대체 */
      var alt = src.filter(function (x) { return x.mean; });
      if (alt.length) { o = alt[Math.floor(Math.random() * alt.length)]; type = 'mean'; }
      else { box.innerHTML = '<div class="qcard"><p class="q-sent">문제를 만들 표현이 부족해요.</p></div>'; return; }
    }
    var key = type === 'cloze' ? 'term' : 'mean';
    var correct = o[key];
    var seen = {}, opts = [correct];
    var norm = function (s) { return String(s || '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); };
    seen[norm(correct)] = 1;
    /* 오답 보기는 같은 강의 표현에서 먼저 뽑아 헷갈릴 만한 보기를 만든다 */
    var near = shuffle(IDX.exprs.filter(function (c) { return c.sess === o.sess && c.id !== o.id; }));
    var far = shuffle(pool.slice(0));
    [near, far].forEach(function (list) {
      for (var gi = 0; gi < list.length && opts.length < 4; gi++) {
        var v = list[gi][key], nv = norm(v);
        if (!v || !nv || seen[nv]) continue;
        seen[nv] = 1; opts.push(v);
      }
    });
    if (opts.length < 4) {
      /* 풀 전체에서 보충 */
      IDX.exprs.forEach(function (c) {
        if (opts.length >= 4) return;
        var v = c[key]; if (!v || seen[norm(v)]) return;
        seen[norm(v)] = 1; opts.push(v);
      });
    }
    shuffle(opts);
    QZ.o = o; QZ.type = type; QZ.opts = opts; QZ.locked = false;
    var qs = type === 'cloze'
      ? esc(clozeText(o)).replace('___', '<span class="blank">?</span>')
      : '이 표현의 뜻은? <span class="blank">' + esc(o.term || '') + '</span>';
    var h = '<div class="qcard">' +
      '<span class="q-tag">' + esc(quizLabel(QZ.filter)) + ' · ' + (type === 'cloze' ? '예문 빈칸 채우기' : '영어 → 한글 뜻') + '</span>' +
      '<div class="q-sent">' + qs + '</div>' +
      '<div class="q-opts" id="qOpts">';
    var letters = ['A', 'B', 'C', 'D'];
    opts.forEach(function (v, i) {
      h += '<button class="q-opt" data-opt="' + i + '"><span class="k">' + letters[i] + '</span><span>' + esc(v) + '</span></button>';
    });
    h += '</div><div class="q-fb" id="qFb"></div>' +
      '<div class="q-acts"><button class="cb spk" id="qSpeak" type="button">🔊 예문</button>' +
      '<button class="cb ok" id="qNext" type="button">다음 문제 →</button></div></div>';
    box.innerHTML = h;
    paintQuizStats();
  }
  function quizLabel(f) { return f === 'sess' ? '현재 강의' : f === 'star' ? '★ 저장' : f === 'wrong' ? '오답 노트' : f === 'due' ? '오늘 복습' : '전체'; }
  function paintQuizStats() {
    var b = $('#quizStats'); if (!b) return;
    var g = ST.game;
    b.innerHTML = '<div class="q-stat"><b>' + num(g.quiz || 0) + '</b><span>푼 문제</span></div>' +
      '<div class="q-stat"><b>' + (g.answered ? accPct() + '%' : '–') + '</b><span>정답률</span></div>' +
      '<div class="q-stat"><b>' + ST.wrong.length + '</b><span>오답 노트</span></div>' +
      '<div class="q-stat"><b>' + streak() + '일</b><span>연속 학습</span></div>';
  }
  function answer(i) {
    if (QZ.locked || !QZ.o) return;
    QZ.locked = true;
    var o = QZ.o, type = QZ.type;
    var opts = QZ.opts, pick = opts[i];
    var correct = type === 'cloze' ? o.term : o.mean;
    var ok = pick === correct;
    ST.game.quiz = (ST.game.quiz || 0) + 1;
    ST.game.answered = (ST.game.answered || 0) + 1;
    if (ok) ST.game.right = (ST.game.right || 0) + 1;
    var res = review(o, ok), gain = res.gain;
    if (ok) { var wi = ST.wrong.indexOf(o.id); if (wi >= 0) ST.wrong.splice(wi, 1); }
    else if (ST.wrong.indexOf(o.id) < 0) ST.wrong.push(o.id);
    saveWrong();
    addXp(gain);
    paintDueCounts();
    combo(ok);
    $$('#qOpts .q-opt').forEach(function (b, idx) {
      b.disabled = true;
      if (opts[idx] === correct) b.classList.add('ok');
      else if (idx === i) b.classList.add('no');
    });
    var fb = $('#qFb');
    if (fb) {
      fb.className = 'q-fb show ' + (ok ? 'good' : 'bad');
      fb.innerHTML = (ok ? '<b>정답이에요!</b>' : '<b>아쉬워요 — 정답은 ‘' + esc(correct) + '’</b>') +
        '<div style="margin-top:4px">' + esc(o.term || '') + (o.mean ? ' · ' + esc(o.mean) : '') + '</div>' +
        (o.en ? '<div class="q-ex">' + esc(o.en) + '</div>' : '') +
        (o.ko ? '<div style="margin-top:4px;color:#5b5a52">' + esc(o.ko) + '</div>' : '') +
        '<div style="margin-top:4px;font-weight:700">' + nextTxt(res.next) + (gain > 0 ? ' · +' + gain + ' XP' : '') + '</div>';
    }
    if (!ok) QZ.comboN = 0; else QZ.comboN++;
    saveGame(); paintGame(); paintQuizStats();
  }
  function openQuizView() { setMode('quiz'); }

  /* ─────────────── 모드 전환 ─────────────── */
  function setMode(m) {
    var th = $('#thumb');
    if (m === 'read') {
      $('#cardsView').classList.remove('open');
      $('#quizView').classList.remove('open');
      closeGv();
    } else if (m === 'cards') {
      $('#cardsView').classList.add('open');
      $('#quizView').classList.remove('open');
      closeGv();
      buildDeck();
    } else if (m === 'quiz') {
      $('#quizView').classList.add('open');
      $('#cardsView').classList.remove('open');
      closeGv();
      paintQuizStats(); buildQuestion();
    } else if (m === 'gv') {
      openGv();
    }
    if (th) {
      $$('button[data-mode]', th).forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m ? 'true' : 'false');
      });
    }
    document.body.setAttribute('data-mode', m);
    setTopH();
  }

  /* ─────────────── 본문 듣기 (TTS) ─────────────── */
  var RATES = [0.8, 0.92, 1.0, 1.15, 1.3];
  /* gen: 지금 읽는 문장의 번호표. 건너뛰기·배속 변경·일시정지 때 번호를 올려서
     취소된 문장의 onend가 다음 문장을 또 부르는(두 문장씩 건너뛰는) 문제를 막는다. */
  var TTS = { on: false, items: [], i: 0, playing: false, gen: 0 };
  var VOICE = null;
  function ttsSupported() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function pickVoice() {
    if (!ttsSupported()) return;
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      var us = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); });
      var en = us.length ? us : vs.filter(function (v) { return /^en/i.test(v.lang); });
      if (!en.length) { VOICE = null; return; }
      var pref = ['Samantha', 'Ava', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Allison', 'Alex', 'Zoe', 'Nicky'];
      var hit = null;
      for (var i = 0; i < pref.length && !hit; i++) {
        for (var j = 0; j < en.length; j++) {
          if (en[j].name.indexOf(pref[i]) >= 0 && !/compact|novelty|whisper|bad news|bells|bubbles|jester|organ|zarvox|trinoids|albert|cellos|boing/i.test(en[j].name)) { hit = en[j]; break; }
        }
      }
      VOICE = hit || en.filter(function (v) { return v.localService; })[0] || en[0];
    } catch (e) { VOICE = null; }
  }
  function utter(t, lang) {
    var u = new SpeechSynthesisUtterance(String(t).replace(/[🔊🎧]/g, ''));
    u.lang = lang || 'en-US';
    if (VOICE && /^en/i.test(u.lang)) u.voice = VOICE;
    u.rate = ST.cfg.rate || 0.92;
    return u;
  }
  function say(t, lang) {
    if (!t || !ttsSupported()) return;
    if (TTS.on) ttsStop(false);
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter(t, lang));
    } catch (e) {}
  }
  function sentSplit(t) {
    var out = [], buf = '';
    for (var i = 0; i < t.length; i++) {
      var c = t.charAt(i);
      buf += c;
      if ((c === '.' || c === '!' || c === '?') && (i + 1 >= t.length || /\s/.test(t.charAt(i + 1)))) {
        if (buf.trim()) out.push(buf.trim());
        buf = '';
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  function wrapSents(host) {
    if (host.getAttribute('data-sx') === '1') return $$('.tts-s', host);
    var nodes = [], w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || /^(BUTTON|SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue;
      if (!n.data || !n.data.trim()) continue;
      nodes.push(n);
    }
    nodes.forEach(function (node) {
      var parts = sentSplit(node.data);
      if (!parts.length) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (s, i) {
        if (i > 0) frag.appendChild(document.createTextNode(' '));
        var sp = document.createElement('span');
        sp.className = 'tts-s'; sp.textContent = s;
        frag.appendChild(sp);
      });
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
    host.setAttribute('data-sx', '1');
    return $$('.tts-s', host);
  }
  function ttsCollectSess(sessKey) {
    var s = IDX.bySess[sessKey] || curSess();
    if (!s) return [];
    var hosts = [];
    var caps = $$('.cap p', s.el);
    if (caps.length) hosts = caps;
    else $$('.expr .en', s.el).forEach(function (p) { hosts.push(p); });
    var items = [];
    hosts.forEach(function (h) {
      var spans = wrapSents(h);
      spans.forEach(function (sp) {
        var t = tx(sp);
        if (t) items.push({ t: t, el: sp });
      });
    });
    return items;
  }
  function ttsStart(sessKey) {
    if (!ttsSupported()) { toast('이 브라우저에서는 소리 읽기를 지원하지 않아요'); return; }
    var items = ttsCollectSess(sessKey || ST.cur);
    if (!items.length) { toast('읽을 본문이 없어요'); return; }
    TTS.items = items; TTS.i = 0; TTS.on = true; TTS.playing = false;
    var bar = $('#ttsbar');
    if (bar) {
      bar.classList.add('open');
      var cv = $('#tbCv'); if (cv) cv.innerHTML = avatarHtml(null, 'idle');
      var sp = $('#tbSpd'); if (sp) sp.textContent = rstr(ST.cfg.rate);
    }
    paintTtsBtn();
    speakItem();
  }
  function rstr(r) { return String(r).replace(/0$/, '0') + '×'; }
  function speakItem() {
    if (!TTS.on) return;
    if (TTS.i >= TTS.items.length) { ttsStop(true); return; }
    var it = TTS.items[TTS.i];
    $$('.tts-now').forEach(function (n) { n.classList.remove('tts-now'); });
    if (it.el) {
      it.el.classList.add('tts-now');
      var r = it.el.getBoundingClientRect();
      if (r.top < 130 || r.bottom > window.innerHeight - 160) {
        try { it.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { it.el.scrollIntoView(); }
      }
    }
    var line = $('#tbLine');
    if (line) line.textContent = (TTS.i + 1) + '/' + TTS.items.length + ' · ' + it.t;
    var g = ++TTS.gen;
    var u = utter(it.t, 'en-US');
    u.onend = function () { if (!TTS.on || g !== TTS.gen) return; TTS.i++; speakItem(); };
    u.onerror = function (ev) {
      if (g !== TTS.gen) return;
      var er = ev && ev.error;
      if (er === 'interrupted' || er === 'canceled') return;
      TTS.playing = false; paintTtsPlay();
    };
    try { window.speechSynthesis.resume(); window.speechSynthesis.speak(u); } catch (e) { ttsStop(false); return; }
    TTS.playing = true; paintTtsPlay();
  }
  /* 지금 문장을 끊고 (필요하면 위치를 바꿔) 다시 읽는다. cancel 직후 바로 speak하면
     크롬에서 소리가 안 나는 경우가 있어 살짝 쉬고 시작한다. */
  function ttsRestart() {
    TTS.gen++;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    setTimeout(function () { if (TTS.on && TTS.playing !== 'paused') speakItem(); }, 90);
  }
  function paintTtsPlay() { var b = $('#tbPlay'); if (b) b.textContent = TTS.playing === true ? '❚❚' : '▶'; }
  function paintTtsBtn() { var b = $('#ttsBtn'); if (b) b.setAttribute('aria-pressed', TTS.on ? 'true' : 'false'); }
  function ttsStop(done) {
    TTS.on = false; TTS.playing = false; TTS.gen++;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    $$('.tts-now').forEach(function (n) { n.classList.remove('tts-now'); });
    var bar = $('#ttsbar'); if (bar) bar.classList.remove('open');
    paintTtsBtn();
    if (done) toast('🔊 끝까지 읽었어요');
  }

  /* ─────────────── 암기 가리기 · 글자 크기 ─────────────── */
  function applyBlind() {
    document.body.classList.toggle('hide-ko', !!ST.cfg.blindKo);
    document.body.classList.toggle('hide-en', !!ST.cfg.blindEn);
    var b = $('#blindBtn');
    if (b) b.setAttribute('aria-pressed', (ST.cfg.blindKo || ST.cfg.blindEn) ? 'true' : 'false');
    if (!ST.cfg.blindKo) $$('.ko.peek').forEach(function (x) { x.classList.remove('peek'); });
    if (!ST.cfg.blindEn) $$('.expr.peek').forEach(function (x) { x.classList.remove('peek'); });
  }
  function applyFs() {
    var h = document.documentElement;
    h.classList.remove('fs-sm', 'fs-md', 'fs-lg');
    h.classList.add('fs-' + (ST.cfg.fs || 'md'));
  }

  /* ─────────────── 검색 ─────────────── */
  var SEARCH = { data: null, timer: 0 };
  function searchData() {
    if (SEARCH.data) return SEARCH.data;
    var d = [];
    IDX.segs.forEach(function (s) {
      var body = tx(s.el);
      d.push({ t: 'seg', key: s.key, seg: s.key, title: s.title, desc: body.slice(0, 150), hay: (s.title + ' ' + body).toLowerCase() });
    });
    IDX.exprs.forEach(function (o) {
      d.push({
        t: 'expr', key: o.id, seg: o.seg, title: o.term + (o.mean ? ' — ' + o.mean : ''),
        desc: (o.en || '') + (o.ko ? ' / ' + o.ko : ''), hay: (o.term + ' ' + o.mean + ' ' + o.en + ' ' + o.ko).toLowerCase()
      });
    });
    IDX.slides.forEach(function (o) {
      d.push({ t: 'slide', key: o.id, seg: o.seg, title: (IDX.bySess[o.sess] ? IDX.bySess[o.sess].chip : '') + ' 슬라이드', desc: o.en + (o.ko ? ' / ' + o.ko : ''), hay: (o.en + ' ' + o.ko).toLowerCase() });
    });
    SEARCH.data = d;
    return d;
  }
  function hlTerm(s, q) {
    if (!q) return esc(s);
    var i = s.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length));
  }
  function runSearch(q) {
    var box = $('#srchRes'); if (!box) return;
    q = (q || '').trim();
    if (!q) {
      box.innerHTML = '<div class="sr-empty">구간 제목·본문·주요 표현·슬라이드 요약을 한 번에 찾아요.<br>예: “carry forward”, “감가상각”, “off-taker”</div>';
      return;
    }
    var ql = q.toLowerCase(), data = searchData(), hits = [];
    for (var i = 0; i < data.length && hits.length < 60; i++) if (data[i].hay.indexOf(ql) >= 0) hits.push(data[i]);
    var cnt = $('#srchCnt'); if (cnt) cnt.textContent = hits.length ? hits.length + '건' : '';
    if (!hits.length) { box.innerHTML = '<div class="sr-empty">“' + esc(q) + '” 검색 결과가 없어요.</div>'; return; }
    var LAB = { seg: '구간 본문', expr: '주요 표현', slide: '슬라이드 요약' };
    box.innerHTML = hits.slice(0, 40).map(function (h) {
      return '<button class="sr-hit" data-goseg="' + esc(h.seg) + '"><span class="sk">' + LAB[h.t] + ' · ' + esc(h.seg) + '</span>' +
        '<span class="st">' + hlTerm(h.title, q) + '</span>' +
        '<span class="sd">' + hlTerm(h.desc || '', q) + '</span></button>';
    }).join('');
  }

  /* ─────────────── 시트 ─────────────── */
  function openSheet(title, html) {
    var t = $('#sheetTitle'); if (t) t.innerHTML = title;
    var b = $('#sheetBody'); if (b) b.innerHTML = html;
    var s = $('#sheet'); if (s) { s.classList.add('open'); if (b) b.scrollTop = 0; }
  }
  function closeSheet() { var s = $('#sheet'); if (s) s.classList.remove('open'); }
  function sheetOpen() { var s = $('#sheet'); return !!(s && s.classList.contains('open')); }

  function openSearch() {
    openSheet('🔍 검색', '<div class="srch-box"><input id="srchInp" type="search" placeholder="구간·표현·슬라이드 검색" autocomplete="off" enterkeyhint="search"><span id="srchCnt"></span></div><div class="srch-res" id="srchRes"></div>');
    var inp = $('#srchInp');
    runSearch('');
    if (inp) {
      inp.addEventListener('input', function () {
        clearTimeout(SEARCH.timer);
        var v = inp.value;
        SEARCH.timer = setTimeout(function () { runSearch(v); }, 110);
      });
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
  }
  function openBlind() {
    var on1 = !!ST.cfg.blindKo, on2 = !!ST.cfg.blindEn;
    openSheet('🙈 암기 가리기',
      '<div class="set-sec"><div class="set-row"><span class="sl"><b>한글 번역·뜻 가리기</b><span>가려진 곳을 탭하면 잠깐 보여요</span></span>' +
      '<button class="sw" id="swKo" role="switch" aria-checked="' + (on1 ? 'true' : 'false') + '"></button></div>' +
      '<div class="set-row"><span class="sl"><b>영어 핵심 표현 가리기</b><span>표현과 예문을 가리고 뜻만 봐요</span></span>' +
      '<button class="sw" id="swEn" role="switch" aria-checked="' + (on2 ? 'true' : 'false') + '"></button></div>' +
      '<p class="set-note">두 가지를 함께 켜면 ‘영어 문장 → 한글’ 양방향 암기 테스트가 됩니다. 설정한 값은 지금 프로필(' + esc(uname()) + ')에만 저장돼요.</p></div>');
  }
  function openSettings() {
    var fs = ST.cfg.fs || 'md';
    var rates = RATES.map(function (r) {
      return '<button data-rate="' + r + '" class="' + (Math.abs(ST.cfg.rate - r) < 0.001 ? 'on' : '') + '">' + rstr(r) + '</button>';
    }).join('');
    var cards = ['u1', 'u2'].map(function (u) {
      var gx = read(keyFor(u, 'repfGame'), null);
      var dn = read(keyFor(u, 'repfAll_done'), {}) || {};
      var n = 0; for (var k in dn) if (dn[k]) n++;
      var l = levelOf(gx && gx.xp ? gx.xp : 0);
      var on = PROF.active === u;
      return '<div class="profcard' + (on ? ' on' : '') + '">' +
        '<span class="pkm">' + avatarHtml(avatarByKey((gx && gx.avatar) || 'o') || AV[0], 'idle') + '</span>' +
        '<span class="pi"><b>' + esc(uname(u)) + ' · Lv.' + (l.i + 1) + '</b>' +
        '<span>완료 ' + n + '구간 · ' + num((gx && gx.xp) || 0) + ' XP</span></span>' +
        '<input data-name="' + u + '" value="' + esc(uname(u)) + '" maxlength="10" aria-label="이름">' +
        '<button class="go" data-prof="' + u + '">' + (on ? '사용 중' : '전환') + '</button></div>';
    }).join('');
    openSheet('⚙️ 설정',
      '<div class="set-sec"><h4>프로필 · 각자 따로 저장</h4>' + cards +
      '<p class="set-note">위쪽 <b>👤 이름</b> 칩을 한 번 탭하면 바로 상대 프로필로 바뀝니다. 완료 구간·XP·연속 학습·배지·피클·북마크·메모·형광펜·카드 숙달·오답 노트가 모두 프로필별로 따로 쌓여요.</p></div>' +
      '<div class="set-sec"><h4>읽기</h4>' +
      '<div class="set-row"><span class="sl"><b>글자 크기</b><span>본문·카드에 바로 적용</span></span>' +
      '<span class="seg3" id="fsPick"><button data-fs="sm" class="' + (fs === 'sm' ? 'on' : '') + '">작게</button>' +
      '<button data-fs="md" class="' + (fs === 'md' ? 'on' : '') + '">보통</button>' +
      '<button data-fs="lg" class="' + (fs === 'lg' ? 'on' : '') + '">크게</button></span></div>' +
      '<div class="set-row"><span class="sl"><b>기본 듣기 속도</b><span>본문 듣기 시작 속도</span></span>' +
      '<span class="seg3" id="ratePick">' + rates + '</span></div></div>' +
      '<div class="set-sec"><h4>암기 가리기</h4>' +
      '<div class="set-row"><span class="sl"><b>한글 번역·뜻 가리기</b><span>탭하면 잠깐 보임</span></span><button class="sw" id="swKo2" role="switch" aria-checked="' + (ST.cfg.blindKo ? 'true' : 'false') + '"></button></div>' +
      '<div class="set-row"><span class="sl"><b>영어 핵심 표현 가리기</b><span>표현·예문 숨기기</span></span><button class="sw" id="swEn2" role="switch" aria-checked="' + (ST.cfg.blindEn ? 'true' : 'false') + '"></button></div></div>' +
      '<div class="set-sec bk-io"><h4>진도 백업 · 옮기기</h4>' +
      '<div class="set-row"><span class="sl"><b>‘' + esc(uname()) + '’ 진도 내보내기</b><span>완료 ' + doneCount() + '구간 · ' + num(ST.game.xp) + ' XP</span></span>' +
      '<span class="row2" style="margin:0"><button id="bkExp">JSON 보기</button><button id="bkCopy">복사</button></span></div>' +
      '<textarea id="bkBox" placeholder="내보낸 JSON을 붙여 넣고 [가져오기]를 누르면 지금 프로필에 덮어써요."></textarea>' +
      '<div class="row2"><label class="file">파일 선택<input type="file" id="bkFile" accept="application/json,.json"></label>' +
      '<button id="bkDown">파일로 저장</button><button class="pri" id="bkImp">가져오기</button></div>' +
      '<p class="set-note">기기는 브라우저마다 따로 저장돼요. 폰을 바꾸거나 같은 기기에서 번갈아 쓸 때 JSON을 복사해 옮기면 됩니다.</p></div>');
  }

  /* ─────────────── 백업 ─────────────── */
  function exportJson() {
    var d = {
      app: 'repf-english', v: 1, uid: PROF.active, user: uname(), at: new Date().toISOString(),
      data: {
        done: ST.done, hideKo: ST.hideKo, cur: ST.cur, game: ST.game, expr: ST.expr,
        star: ST.star, notes: ST.notes, marks: ST.marks, wrong: ST.wrong, cfg: ST.cfg, last: ST.last
      }
    };
    return JSON.stringify(d, null, 1);
  }
  function importJson(str) {
    var o;
    try { o = JSON.parse(str); } catch (e) { toast('JSON을 읽지 못했어요'); return false; }
    var d = (o && o.data) ? o.data : o;
    if (!d || typeof d !== 'object') { toast('진도 형식이 아니에요'); return false; }
    if (d.done && typeof d.done === 'object') ST.done = d.done;
    if (typeof d.hideKo === 'boolean') ST.hideKo = d.hideKo;
    if (typeof d.cur === 'string') ST.cur = d.cur;
    if (d.game && typeof d.game === 'object') { ST.game = d.game; if (!ST.game.days) ST.game.days = {}; if (!ST.game.badges) ST.game.badges = {}; }
    if (d.expr && typeof d.expr === 'object') ST.expr = d.expr;
    if (d.star && typeof d.star === 'object') ST.star = d.star;
    if (d.notes && typeof d.notes === 'object') ST.notes = d.notes;
    if (d.marks && typeof d.marks === 'object') ST.marks = d.marks;
    if (d.wrong instanceof Array) ST.wrong = d.wrong;
    if (typeof d.last === 'string') { ST.last = d.last; saveLast(); }
    if (d.cfg && typeof d.cfg === 'object') {
      ST.cfg = d.cfg;
      if (typeof ST.cfg.rate !== 'number') ST.cfg.rate = 0.92;
      if (!ST.cfg.fs) ST.cfg.fs = 'md';
    }
    saveDone(); saveHideKo(); saveCur(); saveGame(); saveExpr(); saveStar(); saveNotes(); saveMarks(); saveWrong(); saveCfg();
    gameRebase(); saveGame();
    applyUserUI();
    return true;
  }
  function download(name, text) {
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1200);
    } catch (e) { toast('파일 저장을 지원하지 않는 브라우저예요'); }
  }

  /* ─────────────── 프로필 전환 ─────────────── */
  function setProfile(uid) {
    if (uid !== 'u1' && uid !== 'u2') return;
    if (uid === PROF.active) { toast('이미 ‘' + uname(uid) + "’ 프로필이에요"); return; }
    PROF.active = uid; saveProf();
    loadState(); gameRebase(); saveGame();
    applyUserUI();
    TTS.on = false; try { window.speechSynthesis.cancel(); } catch (e) {}
    var bar = $('#ttsbar'); if (bar) bar.classList.remove('open');
    paintTtsBtn();
    if ($('#cardsView').classList.contains('open')) buildDeck();
    if ($('#quizView').classList.contains('open')) { QZ.filter = 'all'; syncFilters(); paintQuizStats(); buildQuestion(); }
    if (gvOpen()) gvRender();
    if (sheetOpen()) openSettings();
    paintDueCounts();
    toast('👤 ‘' + uname() + '’ 프로필로 전환 — 진도·XP·메모가 따로 저장돼요');
    if (!$('#cardsView').classList.contains('open') && !$('#quizView').classList.contains('open') && !gvOpen() && !sheetOpen()) setTimeout(resumeLast, 1900);
  }

  /* ─────────────── 사용자별 화면 반영 ─────────────── */
  function applyUserUI() {
    applyBlind(); applyFs();
    IDX.segs.forEach(function (sg) {
      paintSeg(sg);
      var ta = sg.el.querySelector('.memo textarea');
      if (ta) ta.value = ST.notes[sg.key] || '';
      var mt = sg.el.querySelector('.memo-tog');
      if (mt) mt.classList.toggle('has', !!(ST.notes[sg.key] || '').trim());
      paintMarks(sg.key);
    });
    IDX.exprs.forEach(function (o) {
      var b = o.el.querySelector('.exstar'); if (!b) return;
      var on = !!ST.star[o.id];
      b.textContent = on ? '★' : '☆';
      b.classList.toggle('on', on);
    });
    var key = (ST.cur && IDX.bySess[ST.cur]) ? ST.cur : IDX.sess[0].key;
    show(key, false);
    paintGame();
  }

  /* ─────────────── 선택 도구 (형광펜) ─────────────── */
  var SEL = null;
  function hideSelBar() { var b = $('#selBar'); if (b) b.classList.remove('show'); }
  function showSelBar() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { hideSelBar(); return; }
    var r = sel.getRangeAt(0);
    var node = r.commonAncestorContainer;
    node = node.nodeType === 3 ? node.parentNode : node;
    var seg = node && node.closest ? node.closest('section.seg') : null;
    if (!seg) { hideSelBar(); return; }
    var text = String(sel).trim();
    if (text.length < 2) { hideSelBar(); return; }
    SEL = { seg: seg.getAttribute('data-k'), range: r.cloneRange(), text: text };
    var rect = r.getBoundingClientRect();
    var bar = $('#selBar'); if (!bar) return;
    bar.classList.add('show');
    var x = Math.min(Math.max(rect.left + rect.width / 2, 76), window.innerWidth - 76);
    var y = rect.top - 46;
    if (y < 8) y = Math.min(rect.bottom + 10, window.innerHeight - 60);
    bar.style.left = x + 'px'; bar.style.top = y + 'px';
  }
  function hlAdd() {
    if (!SEL) return;
    var k = SEL.seg, text = SEL.text;
    var list = ST.marks[k] || [];
    list.push(text); ST.marks[k] = list;
    saveMarks();
    hideSelBar();
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    if (SEL.range) {
      /* 즉시 감싸서 반응을 보여 준다 */
      try {
        var m = document.createElement('mark'); m.className = 'hl';
        var r = SEL.range.cloneRange();
        r.surroundContents(m);
      } catch (e) { paintMarks(k); }
    } else paintMarks(k);
    toast('🖍️ 형광펜 저장 — 표시를 누르면 지워져요');
  }
  function hlDel() {
    if (!SEL) return;
    var k = SEL.seg, sel = String(window.getSelection() || '') || SEL.text;
    var list = ST.marks[k] || [], keep = [];
    list.forEach(function (t) {
      if (sel && (t.indexOf(sel) >= 0 || sel.indexOf(t) >= 0)) return;
      keep.push(t);
    });
    if (keep.length === list.length) { toast('선택한 곳에 형광펜이 없어요'); return; }
    if (keep.length) ST.marks[k] = keep; else delete ST.marks[k];
    saveMarks(); paintMarks(k); hideSelBar();
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    toast('🖍️ 형광펜을 지웠어요');
  }

  /* ─────────────── 이벤트 연결 ─────────────── */
  var memoTimer = 0;
  function wire() {
    /* 탭 */
    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        show(t.getAttribute('data-key'), true);
        if (TTS.on) ttsStop(false);
      });
    });

    /* 상단 도구 */
    var tb = $('#ttsBtn'); if (tb) tb.addEventListener('click', function () { if (TTS.on) ttsStop(false); else ttsStart(); });
    var bb = $('#blindBtn'); if (bb) bb.addEventListener('click', openBlind);
    var sb = $('#srchBtn'); if (sb) sb.addEventListener('click', openSearch);
    var st = $('#setBtn'); if (st) st.addEventListener('click', openSettings);
    var gb = $('#gamebar');
    if (gb) {
      gb.addEventListener('click', function (e) {
        var p = e.target.closest ? e.target.closest('#profChip') : null;
        if (p) { setProfile(otherUid()); return; }
        var dc = e.target.closest ? e.target.closest('#dueChip') : null;
        if (dc) { CARD.filter = 'due'; syncFilters(); setMode('cards'); return; }
        openGv();
      });
      gb.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGv(); }
      });
    }

    /* 본문 클릭 (위임) */
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;

      var mark = t.closest('mark.hl');
      if (mark) { var sec = mark.closest('section.seg'); if (sec) removeMark(sec.getAttribute('data-k'), tx(mark)); return; }

      var sp = t.closest('.speak');
      if (sp) {
        var ex = sp.closest('.expr');
        var p = ex ? ex.querySelector('.en') : null;
        say(p ? tx(p) : (ex ? tx(ex) : ''), 'en-US');
        return;
      }
      var ra = t.closest('.read-all');
      if (ra) {
        var s0 = ra.closest('section.seg');
        if (s0) ttsStart(s0.getAttribute('data-k'));
        return;
      }
      var db = t.closest('.done-btn');
      if (db) {
        var sg = db.closest('section.seg'); if (!sg) return;
        var k = sg.getAttribute('data-k');
        var on = !ST.done[k];
        if (on) ST.done[k] = 1; else delete ST.done[k];
        saveDone();
        var item = IDX.map[k];
        if (item) paintSeg(item);
        paint(); paintGame();
        if (on) {
          if (!ST.game.award[k]) { ST.game.award[k] = 1; saveGame(); addXp(15); toast('✅ 완료 +15 XP'); }
          else toast('✅ 완료 표시');
        } else toast('완료를 해제했어요');
        return;
      }
      var star = t.closest('.seg-star');
      if (star) {
        var sg2 = star.closest('section.seg'); if (!sg2) return;
        var k2 = sg2.getAttribute('data-k');
        if (ST.star[k2]) delete ST.star[k2]; else ST.star[k2] = 1;
        saveStar();
        var it2 = IDX.map[k2]; if (it2) paintSeg(it2);
        show(ST.cur, false);
        toast(ST.star[k2] ? '★ 중요 구간으로 저장했어요' : '중요 표시를 해제했어요');
        return;
      }
      var exs = t.closest('.exstar');
      if (exs) {
        var id = exs.getAttribute('data-id');
        if (ST.star[id]) delete ST.star[id]; else ST.star[id] = 1;
        saveStar();
        exs.textContent = ST.star[id] ? '★' : '☆';
        exs.classList.toggle('on', !!ST.star[id]);
        toast(ST.star[id] ? '★ 저장한 표현이에요' : '저장을 해제했어요');
        return;
      }
      var mt = t.closest('.memo-tog');
      if (mt) { var box = mt.closest('.memo'); if (box) box.classList.toggle('open'); return; }

      var ko = t.closest('.ko');
      if (ko && ST.cfg.blindKo) { ko.classList.toggle('peek'); return; }
      var ex2 = t.closest('.expr');
      if (ex2 && ST.cfg.blindEn) {
        if (t.closest('.exstar') || t.closest('.speak')) return;
        ex2.classList.toggle('peek');
        return;
      }
    });

    /* 메모 저장 */
    document.addEventListener('input', function (e) {
      var ta = e.target;
      if (!ta || ta.tagName !== 'TEXTAREA' || !ta.closest) return;
      var sg = ta.closest('section.seg'); if (!sg) return;
      var k = sg.getAttribute('data-k'), v = ta.value;
      clearTimeout(memoTimer);
      memoTimer = setTimeout(function () {
        if (v.trim()) ST.notes[k] = v; else delete ST.notes[k];
        saveNotes();
        var tog = sg.querySelector('.memo-tog');
        if (tog) tog.classList.toggle('has', !!v.trim());
        var ms = sg.querySelector('.msave');
        if (ms) { ms.textContent = '저장됨'; setTimeout(function () { ms.textContent = ''; }, 1400); }
      }, 600);
    });

    /* 형광펜 선택 */
    document.addEventListener('mouseup', function () { setTimeout(showSelBar, 8); });
    document.addEventListener('touchend', function () { setTimeout(showSelBar, 150); });
    /* 키보드 선택·길게 눌러 선택에도 도구가 뜨도록 */
    var selChT = 0;
    document.addEventListener('selectionchange', function () {
      clearTimeout(selChT);
      selChT = setTimeout(showSelBar, 260);
    });
    var sb2 = $('#selBar');
    if (sb2) {
      sb2.addEventListener('click', function (e) {
        if (e.target.closest('#hlAdd')) { hlAdd(); return; }
        if (e.target.closest('#hlDel')) { hlDel(); return; }
        if (e.target.closest('#hlClose')) { hideSelBar(); try { window.getSelection().removeAllRanges(); } catch (er) {} }
      });
    }

    /* 본문 듣기 바 */
    var ttsBar = $('#ttsbar');
    if (ttsBar) {
      ttsBar.addEventListener('click', function (e) {
        var b = e.target;
        if (b.closest('#tbPlay')) {
          if (!TTS.on) { ttsStart(); return; }
          /* pause()/resume()는 안드로이드 크롬 등에서 잘 안 먹어서,
             멈출 때 끊고 다시 누르면 그 문장 처음부터 읽는다 */
          if (TTS.playing === true) {
            TTS.playing = 'paused'; TTS.gen++;
            try { window.speechSynthesis.cancel(); } catch (er) {}
          } else { TTS.playing = true; ttsRestart(); }
          paintTtsPlay(); return;
        }
        if (b.closest('#tbPrev')) { if (!TTS.on) return; TTS.i = Math.max(0, TTS.i - 1); TTS.playing = true; ttsRestart(); return; }
        if (b.closest('#tbNext')) { if (!TTS.on) return; TTS.i++; TTS.playing = true; ttsRestart(); return; }
        if (b.closest('#tbSpd')) {
          var i = 0;
          for (var j = 0; j < RATES.length; j++) if (Math.abs(RATES[j] - ST.cfg.rate) < 0.001) i = j;
          ST.cfg.rate = RATES[(i + 1) % RATES.length];
          saveCfg();
          var sp = $('#tbSpd'); if (sp) sp.textContent = rstr(ST.cfg.rate);
          if (TTS.on && TTS.playing === true) ttsRestart();
          toast('배속 ' + rstr(ST.cfg.rate));
          return;
        }
        if (b.closest('#tbX')) { ttsStop(false); return; }
      });
    }

    /* 시트 공통 */
    var sh = $('#sheet');
    if (sh) {
      sh.addEventListener('click', function (e) {
        if (e.target.closest('#sheetClose') || e.target.classList.contains('sheet-bg')) { closeSheet(); return; }
        var sw = e.target.closest('.sw');
        if (sw) {
          var which = sw.id.indexOf('Ko') >= 0 ? 'blindKo' : 'blindEn';
          ST.cfg[which] = !ST.cfg[which];
          saveCfg();
          $$('.sw').forEach(function (x) {
            var w2 = x.id.indexOf('Ko') >= 0 ? 'blindKo' : 'blindEn';
            x.setAttribute('aria-checked', ST.cfg[w2] ? 'true' : 'false');
          });
          applyBlind();
          return;
        }
        var f = e.target.closest('[data-fs]');
        if (f) {
          ST.cfg.fs = f.getAttribute('data-fs'); saveCfg(); applyFs();
          $$('#fsPick button').forEach(function (x) { x.classList.toggle('on', x === f); });
          return;
        }
        var r = e.target.closest('[data-rate]');
        if (r) {
          ST.cfg.rate = parseFloat(r.getAttribute('data-rate')); saveCfg();
          $$('#ratePick button').forEach(function (x) { x.classList.toggle('on', x === r); });
          toast('기본 듣기 속도 ' + rstr(ST.cfg.rate));
          return;
        }
        var pr = e.target.closest('[data-prof]');
        if (pr) { setProfile(pr.getAttribute('data-prof')); return; }
        var hit = e.target.closest('[data-goseg]');
        if (hit) { openSeg(hit.getAttribute('data-goseg')); return; }
        if (e.target.closest('#bkExp')) {
          var box = $('#bkBox'); if (box) box.value = exportJson();
          toast('현재 프로필 진도를 담았어요 — 복사하거나 파일로 저장하세요');
          return;
        }
        if (e.target.closest('#bkCopy')) {
          var box2 = $('#bkBox');
          if (box2 && !box2.value) box2.value = exportJson();
          var v = box2 ? box2.value : exportJson();
          try { box2.select(); } catch (er) {}
          var done = false;
          try { done = document.execCommand('copy'); } catch (er2) {}
          if (!done && navigator.clipboard) { navigator.clipboard.writeText(v).then(function () { toast('복사했어요'); }, function () { toast('복사가 막혔어요 — 직접 선택해 복사해 주세요'); }); }
          else toast(done ? '복사했어요' : '복사가 막혔어요 — 직접 선택해 복사해 주세요');
          return;
        }
        if (e.target.closest('#bkDown')) {
          download('repf-english-' + uname() + '-' + today() + '.json', exportJson());
          toast('파일로 저장했어요');
          return;
        }
        if (e.target.closest('#bkImp')) {
          var box3 = $('#bkBox'); var s = box3 ? box3.value.trim() : '';
          if (!s) { toast('가져올 JSON을 붙여 넣거나 파일을 골라 주세요'); return; }
          var okGo = window.confirm('지금 ‘' + uname() + '’ 프로필의 진도·XP·메모를 가져온 내용으로 덮어쓸까요?');
          if (!okGo) return;
          if (importJson(s)) { closeSheet(); toast('✅ ‘' + uname() + '’ 진도를 가져왔어요'); }
          return;
        }
      });
      sh.addEventListener('change', function (e) {
        var inp = e.target;
        if (inp && inp.getAttribute && inp.getAttribute('data-name')) {
          var u = inp.getAttribute('data-name');
          var v = String(inp.value || '').trim().slice(0, 10);
          PROF.names[u] = v || (u === 'u1' ? '유민' : '친구');
          saveProf(); paintGame();
          var card = inp.closest('.profcard');
          if (card) {
            var bb = card.querySelector('.pi b');
            if (bb) {
              var gx2 = read(keyFor(u, 'repfGame'), null);
              var lv2 = levelOf(gx2 && gx2.xp ? gx2.xp : 0);
              bb.textContent = PROF.names[u] + ' · Lv.' + (lv2.i + 1);
            }
          }
          if (gvOpen()) gvRender();
          toast('이름을 ‘' + uname(u) + '’(으)로 바꿨어요');
          return;
        }
        if (inp && inp.id === 'bkFile' && inp.files && inp.files[0]) {
          var fr = new FileReader();
          fr.onload = function () {
            var box = $('#bkBox'); if (box) box.value = String(fr.result || '');
            toast('파일을 읽었어요 — [가져오기]를 눌러 주세요');
          };
          fr.readAsText(inp.files[0]);
        }
      });
    }

    /* 성장 뷰 */
    var gv = $('#gv');
    if (gv) {
      gv.addEventListener('click', function (e) {
        if (e.target.closest('#gvBack')) { closeGv(); setMode('read'); return; }
        var pal = e.target.closest('[data-pal]');
        if (pal) {
          var k = pal.getAttribute('data-pal'), a = avatarByKey(k);
          if (!a) return;
          ST.game.avatar = k; saveGame();
          gvRender(); paintGame();
          toast(a.n + ' 선택 — 위쪽 피클이 바뀌었어요');
          return;
        }
        var seg = e.target.closest('[data-seg]');
        if (seg) { var key = seg.getAttribute('data-seg'); closeGv(); setMode('read'); openSeg(key); return; }
        var go = e.target.closest('[data-go]');
        if (go) {
          var gm = go.getAttribute('data-go');
          if (gm === 'due') { CARD.filter = 'due'; syncFilters(); gm = 'cards'; }
          setMode(gm); return;
        }
        var pf = e.target.closest('[data-prof]');
        if (pf) { setProfile(pf.getAttribute('data-prof')); gvRender(); return; }
      });
    }

    /* 카드 */
    var cv = $('#cardsView');
    if (cv) {
      cv.addEventListener('click', function (e) {
        if (e.target.closest('[data-close]')) { setMode('read'); return; }
        var f = e.target.closest('[data-cfilter]');
        if (f) { CARD.filter = f.getAttribute('data-cfilter'); syncFilters(); buildDeck(); return; }
        if (e.target.closest('#fcard')) { CARD.flip = !CARD.flip; var b = $('#fcard'); if (b) b.classList.toggle('flip', CARD.flip); return; }
        if (e.target.closest('#cardSpk')) { cardSpeak(); return; }
        if (e.target.closest('#cardNo')) { gradeCard(false); return; }
        if (e.target.closest('#cardOk')) { gradeCard(true); return; }
        if (e.target.closest('#cardPrev')) { if (CARD.list.length) { CARD.i = (CARD.i - 1 + CARD.list.length) % CARD.list.length; CARD.flip = false; renderCard(); } return; }
      });
    }

    /* 퀴즈 */
    var qv = $('#quizView');
    if (qv) {
      qv.addEventListener('click', function (e) {
        if (e.target.closest('[data-close]')) { setMode('read'); return; }
        var f = e.target.closest('[data-qfilter]');
        if (f) { QZ.filter = f.getAttribute('data-qfilter'); syncFilters(); paintQuizStats(); buildQuestion(); return; }
        var op = e.target.closest('[data-opt]');
        if (op) { answer(parseInt(op.getAttribute('data-opt'), 10)); return; }
        if (e.target.closest('#qNext')) { buildQuestion(); return; }
        if (e.target.closest('#qSpeak')) { if (QZ.o) say(QZ.o.en || QZ.o.term, 'en-US'); return; }
      });
    }

    /* 엄지 바 */
    var th = $('#thumb');
    if (th) {
      th.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mode]');
        if (b) { setMode(b.getAttribute('data-mode')); return; }
        if (e.target.closest('#thumbTop')) { window.scrollTo({ top: 0, behavior: 'smooth' }); setMode('read'); }
      });
    }

    window.addEventListener('resize', setTopH);
    setTimeout(setTopH, 60); setTimeout(setTopH, 500);
  }
  function syncFilters() {
    $$('[data-cfilter]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cfilter') === CARD.filter); });
    $$('[data-qfilter]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-qfilter') === QZ.filter); });
  }

  function openSeg(key) {
    var sg = IDX.map[key];
    if (!sg) return;
    closeSheet();
    if (ST.cur !== sg.sess) show(sg.sess, false);
    var go = function () {
      var top = sg.el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - ($('#top') ? $('#top').offsetHeight + 8 : 120);
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      sg.el.classList.remove('flash'); void sg.el.offsetWidth; sg.el.classList.add('flash');
      setTimeout(function () { sg.el.classList.remove('flash'); }, 1800);
    };
    setTimeout(go, 40);
  }

  /* ─────────────── 이어 보기: 마지막으로 보던 구간 ─────────────── */
  var lastT = 0;
  function trackLast() {
    var m = document.body.getAttribute('data-mode');
    if (m && m !== 'read') return;
    var s = IDX.bySess[ST.cur]; if (!s) return;
    var topH = $('#top') ? $('#top').offsetHeight : 120;
    var segs = $$('section.seg', s.el);
    for (var i = 0; i < segs.length; i++) {
      var r = segs[i].getBoundingClientRect();
      if (r.bottom > topH + 80) {
        var k = segs[i].getAttribute('data-k');
        if (k !== ST.last) { ST.last = k; saveLast(); }
        return;
      }
    }
  }
  function resumeLast() {
    var k = ST.last, sg = k && IDX.map[k];
    if (!sg || /-1$/.test(k)) return false;
    var sess = IDX.bySess[sg.sess];
    openSeg(k);
    setTimeout(function () { toast('📍 지난번 보던 곳 — ' + (sess ? sess.chip : '') + ' 구간 ' + k.split('-').pop()); }, 300);
    return true;
  }

  /* ─────────────── 해시(#S17-1, #B16-3) 이동 ─────────────── */
  function handleHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return false;
    if (IDX.map[h]) { show(IDX.map[h].sess, false); return true; }
    var sess = h.split('-')[0];
    if (IDX.bySess[sess]) { show(sess, false); return true; }
    return false;
  }
  function scrollToHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var el = document.getElementById(h);
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - ($('#top') ? $('#top').offsetHeight + 8 : 120);
    window.scrollTo({ top: Math.max(0, top) });
  }

  /* ─────────────── 시작 ─────────────── */
  function init() {
    document.body.classList.add('js');
    if (ttsSupported()) document.body.classList.add('tts');
    buildIndex();
    augment();
    loadState();
    gameRebase();
    saveGame();
    wire();
    syncFilters();
    applyUserUI();
    paintGame();
    applyBlind(); applyFs();
    pickVoice();
    if (ttsSupported()) { try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { window.speechSynthesis.onvoiceschanged = pickVoice; } }
    paintDueCounts();
    if (handleHash()) setTimeout(scrollToHash, 80);
    else setTimeout(resumeLast, 120);
    window.addEventListener('scroll', function () { clearTimeout(lastT); lastT = setTimeout(trackLast, 350); }, { passive: true });
    window.addEventListener('hashchange', function () {
      if (handleHash()) setTimeout(scrollToHash, 40);
    });
    /* 외부에서 확인할 수 있는 최소 핸들 */
    window.__REPF = {
      state: function () { return ST; }, idx: IDX, prof: PROF,
      level: function () { return levelOf(ST.game.xp); }, streak: streak, badges: badgeList,
      setProfile: setProfile, exportJson: exportJson, importJson: importJson,
      ttsStart: ttsStart, openGv: openGv, setMode: setMode, buildQuestion: buildQuestion
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
