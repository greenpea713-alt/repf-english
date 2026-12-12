/* Easy REPF English · 14~23강
   학습 중심 미니멀 버전
   남긴 것: 자막·한글 요약·주요 표현 읽기, 문장 듣기(TTS), 한글/영어 가리기,
            전체 검색, 완료 표시, 중요 표시, 구간 메모, 형광펜, 글자 크기, 진도 백업.
   기존 저장 키(repfAll_done · repfAll_hideKo · repfAll_cur · repfStar · repfNotes · repfMarks)는 그대로 이어집니다. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function tx(n) { return ((n && n.textContent) || '').replace(/[🔊🎧]/g, '').replace(/\s+/g, ' ').trim(); }
  function num(n) { try { return (n || 0).toLocaleString('ko-KR'); } catch (e) { return String(n || 0); } }
  function read(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ── 저장 상태 ─────────────────────────────── */
  var K = {
    done: 'repfAll_done', hideKo: 'repfAll_hideKo', cur: 'repfAll_cur',
    star: 'repfStar', notes: 'repfNotes', marks: 'repfMarks', cfg: 'repfCfg'
  };
  var ST = { done: {}, hideKo: false, cur: null, star: {}, notes: {}, marks: {}, cfg: {} };

  function loadState() {
    var d = read(K.done, null); ST.done = (d && typeof d === 'object') ? d : {};
    ST.hideKo = !!read(K.hideKo, false);
    var c = read(K.cur, null); ST.cur = typeof c === 'string' ? c : null;
    var s = read(K.star, null); ST.star = (s && typeof s === 'object') ? s : {};
    var n = read(K.notes, null); ST.notes = (n && typeof n === 'object') ? n : {};
    var m = read(K.marks, null); ST.marks = (m && typeof m === 'object') ? m : {};
    var g = read(K.cfg, null); ST.cfg = (g && typeof g === 'object') ? g : {};
    if (typeof ST.cfg.rate !== 'number') ST.cfg.rate = 0.92;
    if (!ST.cfg.fs) ST.cfg.fs = 'md';
    ST.cfg.blindEn = !!ST.cfg.blindEn;
  }
  var save = {
    done: function () { write(K.done, ST.done); },
    hideKo: function () { write(K.hideKo, ST.hideKo); },
    cur: function () { write(K.cur, ST.cur); },
    star: function () { write(K.star, ST.star); },
    notes: function () { write(K.notes, ST.notes); },
    marks: function () { write(K.marks, ST.marks); },
    cfg: function () { write(K.cfg, ST.cfg); }
  };

  /* ── 색인 ──────────────────────────────────── */
  var IDX = { sess: [], segs: [], bySeg: {}, bySess: {}, expr: [], pts: [] };

  function buildIndex() {
    $$('.sess').forEach(function (s) {
      var key = s.getAttribute('data-key');
      var h2 = s.querySelector('.hero h2');
      IDX.sess.push({ key: key, el: s, chip: s.getAttribute('data-chip') || key, title: h2 ? tx(h2) : key, segs: [] });
    });
    IDX.sess.forEach(function (s) {
      $$('section.seg', s.el).forEach(function (seg) {
        var k = seg.getAttribute('data-k');
        var h3 = seg.querySelector('h3');
        var item = { key: k, sess: s.key, el: seg, title: h3 ? tx(h3) : k };
        s.segs.push(item);
        IDX.segs.push(item);
        IDX.bySeg[k] = item;
      });
      IDX.bySess[s.key] = s;
    });
    IDX.segs.forEach(function (sg) {
      var i = 0;
      $$('.expr', sg.el).forEach(function (x) {
        var termEl = x.querySelector('.term');
        var term = '', mean = '', enEl = x.querySelector('.en');
        if (termEl) {
          var c = termEl.cloneNode(true);
          $$('small,button', c).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
          term = tx(c);
          var sm = termEl.querySelector('small');
          if (sm) mean = tx(sm);
        }
        var koEl = x.querySelector('.ko');
        var o = {
          id: sg.key + '#' + i, seg: sg.key, sess: sg.sess, el: x,
          term: term, mean: mean, en: enEl ? tx(enEl) : (term ? '' : ''), ko: koEl ? tx(koEl) : ''
        };
        i++;
        if (x.classList.contains('pt')) { IDX.pts.push(o); return; }
        IDX.expr.push(o);
      });
    });
  }

  /* ── 구간에 중요 표시 · 메모 버튼 붙이기 ─────── */
  function augment() {
    IDX.segs.forEach(function (sg) {
      var foot = sg.el.querySelector('.foot');
      if (foot && !foot.querySelector('.fbtns')) {
        var box = el('div', 'fbtns');
        var db = foot.querySelector('.done-btn');
        if (db) box.appendChild(db);
        var sb = el('button', 'btn seg-star', '☆ 중요');
        sb.type = 'button';
        box.appendChild(sb);
        var mt = el('button', 'memo-tog', '📝 메모');
        mt.type = 'button';
        box.appendChild(mt);
        foot.appendChild(box);
      }
      if (foot && !sg.el.querySelector('.memo')) {
        var memo = el('div', 'memo');
        memo.innerHTML = '<div class="memo-body"><textarea placeholder="이 구간에서 기억할 점, 헷갈린 표현을 적어 두세요."></textarea>' +
          '<span class="msave"></span></div>';
        if (foot.parentNode === sg.el) foot.parentNode.insertBefore(memo, foot.nextSibling);
        else sg.el.appendChild(memo);
      }
      if (!sg.el.hasAttribute('data-sx')) wrapSents(sg.el);
    });
    IDX.expr.forEach(function (o) {
      var b = el('button', 'exstar', '☆');
      b.type = 'button';
      b.setAttribute('aria-label', '중요 표현 표시');
      b.setAttribute('data-id', o.id);
      o.el.appendChild(b);
    });
  }

  /* ── 형광펜 ────────────────────────────────── */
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
  function paintMarks(key) {
    var sg = IDX.bySeg[key]; if (!sg) return;
    unwrapMarks(sg.el);
    var list = ST.marks[key] || [];
    for (var i = 0; i < list.length; i++) {
      var nth = 0;
      for (var j = 0; j < i; j++) if (list[j] === list[i]) nth++;
      wrapText(sg.el, list[i], nth);
    }
  }

  /* ── 문장 나누기 (듣기용) ───────────────────── */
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
  function wrapSents(root) {
    var hosts = $$('.cap p', root);
    if (!hosts.length) hosts = $$('.expr .en', root);
    hosts.forEach(function (host) {
      if (host.getAttribute('data-sx') === '1') return;
      var nodes = [], w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = w.nextNode())) {
        var p = n.parentNode;
        if (!p || /^(BUTTON|SCRIPT|STYLE|TEXTAREA|MARK)$/.test(p.nodeName)) continue;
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
    });
    root.setAttribute('data-sx', '1');
  }
  function segSentences(key) {
    var sg = IDX.bySeg[key]; if (!sg) return [];
    var items = [];
    $$('.tts-s', sg.el).forEach(function (sp) {
      var t = tx(sp);
      if (t) items.push({ t: t, el: sp });
    });
    return items;
  }

  /* ── 가리기 ────────────────────────────────── */
  function applyBlind() {
    document.body.classList.toggle('hide-ko', !!ST.hideKo);
    document.body.classList.toggle('hide-en', !!ST.cfg.blindEn);
    var b = $('#koBtn');
    if (b) {
      b.classList.toggle('on', !!ST.hideKo);
      b.setAttribute('aria-pressed', ST.hideKo ? 'true' : 'false');
    }
    if (!ST.hideKo) $$('.ko.peek').forEach(function (x) { x.classList.remove('peek'); });
    if (!ST.hideKo) $$('.pk-ko.peek').forEach(function (x) { x.classList.remove('peek'); });
    if (!ST.cfg.blindEn) $$('.expr.peek').forEach(function (x) { x.classList.remove('peek'); });
  }
  function applyFs() {
    var h = document.documentElement;
    h.classList.remove('fs-sm', 'fs-md', 'fs-lg');
    h.classList.add('fs-' + (ST.cfg.fs || 'md'));
  }

  /* ── 그리기 ────────────────────────────────── */
  function doneCount() {
    var n = 0;
    IDX.segs.forEach(function (s) { if (ST.done[s.key]) n++; });
    return n;
  }
  function paintSeg(sg) {
    var on = !!ST.done[sg.key], star = !!ST.star[sg.key];
    sg.el.classList.toggle('is-done', on);
    sg.el.classList.toggle('is-star', star);
    var b = sg.el.querySelector('.done-btn');
    if (b) { b.textContent = on ? '✓ 완료됨' : '완료 표시'; b.classList.toggle('on', on); }
    var s = sg.el.querySelector('.seg-star');
    if (s) { s.textContent = star ? '★ 중요' : '☆ 중요'; s.classList.toggle('on', star); }
    var c = $('#chips a[href="#' + sg.key + '"]');
    if (c) c.classList.toggle('done', on);
    var a = $('#chips a[data-star="' + sg.key + '"]');
    if (a) a.classList.toggle('mark', star);
  }
  function paintExprStar(o) {
    var b = o.el.querySelector('.exstar'); if (!b) return;
    var on = !!ST.star[o.id];
    b.textContent = on ? '★' : '☆';
    b.classList.toggle('on', on);
  }
  function paintProg() {
    var p = $('#prog');
    if (p) p.innerHTML = '<span class="cl">완료 </span>' + num(doneCount()) + ' / ' + num(IDX.segs.length);
  }
  function paint() {
    IDX.segs.forEach(paintSeg);
    paintProg();
    setTopH();
  }
  function setTopH() {
    var t = $('#top'); if (!t) return;
    document.documentElement.style.setProperty('--topH', t.offsetHeight + 'px');
  }
  function show(key, scroll) {
    var s = IDX.bySess[key] || IDX.sess[0];
    key = s.key;
    if (TTS.on && TTS.seg && IDX.bySeg[TTS.seg] && IDX.bySeg[TTS.seg].sess !== key) ttsStop(false);
    ST.cur = key; save.cur();
    IDX.sess.forEach(function (x) { x.el.classList.toggle('on', x.key === key); });
    $$('.tab').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-key') === key); });
    var h = '';
    s.segs.forEach(function (sg, i) {
      h += '<a href="#' + sg.key + '"' + (ST.done[sg.key] ? ' class="done"' : '') + '>' + (i + 1) + '</a>';
    });
    var stars = s.segs.filter(function (sg) { return !!ST.star[sg.key]; });
    if (stars.length) {
      h += '<span class="csep"></span>';
      stars.forEach(function (sg) {
        h += '<a href="#' + sg.key + '" data-star="' + sg.key + '" class="mark" title="중요 구간">★' +
          (s.segs.indexOf(sg) + 1) + '</a>';
      });
    }
    $('#chips').innerHTML = h;
    paint();
    if (scroll) window.scrollTo(0, 0);
  }

  /* ── 듣기 ──────────────────────────────────── */
  var RATES = [0.8, 0.92, 1.0, 1.15];
  var TTS = { on: false, items: [], i: 0, playing: false, seg: null };
  function ttsSupported() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function rstr(r) { return String(r).replace(/0$/, '0') + '×'; }
  function say(t) {
    if (!t || !ttsSupported()) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(t).replace(/[🔊🎧]/g, ''));
      u.lang = 'en-US'; u.rate = ST.cfg.rate || 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function paintTtsPlay() { var b = $('#tbPlay'); if (b) b.textContent = TTS.playing ? '❚❚' : '▶'; }
  function ttsStart(key) {
    if (!ttsSupported()) { toast('이 브라우저에서는 소리 읽기를 지원하지 않아요'); return; }
    var items = segSentences(key || ST.cur);
    if (!items.length) { toast('읽을 본문이 없어요'); return; }
    TTS.items = items; TTS.i = 0; TTS.on = true; TTS.playing = false; TTS.seg = key;
    var bar = $('#ttsbar');
    if (bar) bar.classList.add('open');
    var sp = $('#tbSpd'); if (sp) sp.textContent = rstr(ST.cfg.rate);
    speakItem();
  }
  function speakItem() {
    if (!TTS.on) return;
    if (TTS.i >= TTS.items.length) { ttsStop(true); return; }
    var it = TTS.items[TTS.i];
    $$('.tts-now').forEach(function (n) { n.classList.remove('tts-now'); });
    if (it.el) {
      it.el.classList.add('tts-now');
      var r = it.el.getBoundingClientRect();
      if (r.top < 120 || r.bottom > window.innerHeight - 120) {
        try { it.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { it.el.scrollIntoView(); }
      }
    }
    var line = $('#tbLine');
    if (line) line.textContent = (TTS.i + 1) + '/' + TTS.items.length + ' · ' + it.t;
    var u = new SpeechSynthesisUtterance(it.t);
    u.lang = 'en-US'; u.rate = ST.cfg.rate || 0.92;
    u.onend = function () { if (!TTS.on) return; TTS.i++; speakItem(); };
    u.onerror = function () { TTS.playing = false; paintTtsPlay(); };
    try { window.speechSynthesis.speak(u); } catch (e) { ttsStop(false); return; }
    TTS.playing = true; paintTtsPlay();
  }
  function ttsStop(done) {
    TTS.on = false; TTS.playing = false;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    $$('.tts-now').forEach(function (n) { n.classList.remove('tts-now'); });
    var bar = $('#ttsbar'); if (bar) bar.classList.remove('open');
    if (done) toast('🔊 끝까지 읽었어요');
  }

  /* ── 알림 · 시트 ───────────────────────────── */
  var toastT = 0;
  function toast(m) {
    var t = $('#toast'); if (!t) return;
    t.textContent = m; t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function openSheet(title, html) {
    $('#sheetTitle').innerHTML = title;
    $('#sheetBody').innerHTML = html;
    $('#sheet').classList.add('open');
    $('#sheetBody').scrollTop = 0;
  }
  function closeSheet() { $('#sheet').classList.remove('open'); }

  /* ── 검색 ──────────────────────────────────── */
  var SRCH = { data: null, t: 0 };
  function searchData() {
    if (SRCH.data) return SRCH.data;
    var d = [];
    IDX.segs.forEach(function (s) {
      var body = tx(s.el);
      d.push({ t: 'seg', seg: s.key, title: s.title, desc: body.slice(0, 150), hay: (s.title + ' ' + body).toLowerCase() });
    });
    IDX.expr.forEach(function (o) {
      d.push({
        t: 'expr', seg: o.seg, title: o.term + (o.mean ? ' — ' + o.mean : ''),
        desc: (o.en || '') + (o.ko ? ' / ' + o.ko : ''),
        hay: (o.term + ' ' + o.mean + ' ' + o.en + ' ' + o.ko).toLowerCase()
      });
    });
    IDX.pts.forEach(function (o) {
      if (!o.en) return;
      d.push({
        t: 'pt', seg: o.seg, title: '슬라이드 포인트 · ' + (IDX.bySess[o.sess] ? IDX.bySess[o.sess].chip : ''),
        desc: o.en + (o.ko ? ' / ' + o.ko : ''), hay: (o.en + ' ' + o.ko).toLowerCase()
      });
    });
    SRCH.data = d;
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
      box.innerHTML = '<div class="sr-empty">구간 제목·본문·주요 표현·슬라이드 포인트를 한 번에 찾아요.<br>예: “carry forward”, “감가상각”, “basis risk”</div>';
      return;
    }
    var ql = q.toLowerCase(), data = searchData(), hits = [];
    for (var i = 0; i < data.length && hits.length < 80; i++) if (data[i].hay.indexOf(ql) >= 0) hits.push(data[i]);
    var cnt = $('#srchCnt'); if (cnt) cnt.textContent = hits.length ? hits.length + '건' : '';
    if (!hits.length) { box.innerHTML = '<div class="sr-empty">“' + esc(q) + '” 검색 결과가 없어요.</div>'; return; }
    var LAB = { seg: '구간 본문', expr: '주요 표현', pt: '슬라이드' };
    box.innerHTML = hits.slice(0, 40).map(function (h) {
      return '<button class="sr-hit" data-goseg="' + esc(h.seg) + '"><span class="sk">' + LAB[h.t] + ' · ' + esc(h.seg) + '</span>' +
        '<span class="st">' + hlTerm(h.title, q) + '</span>' +
        '<span class="sd">' + hlTerm(h.desc || '', q) + '</span></button>';
    }).join('');
  }
  function openSearch() {
    openSheet('🔍 전체 검색',
      '<div class="srch-box"><input id="srchInp" type="search" placeholder="구간·표현·슬라이드 검색" autocomplete="off" enterkeyhint="search"><span id="srchCnt"></span></div>' +
      '<div class="srch-res" id="srchRes"></div>');
    runSearch('');
    var inp = $('#srchInp');
    if (inp) {
      inp.addEventListener('input', function () {
        clearTimeout(SRCH.t);
        var v = inp.value;
        SRCH.t = setTimeout(function () { runSearch(v); }, 110);
      });
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
    }
  }

  /* ── 설정 · 백업 ───────────────────────────── */
  function exportJson() {
    return JSON.stringify({
      app: 'repf-english', v: 2, at: new Date().toISOString(),
      data: { done: ST.done, hideKo: ST.hideKo, cur: ST.cur, star: ST.star, notes: ST.notes, marks: ST.marks, cfg: ST.cfg }
    }, null, 1);
  }
  function importJson(str) {
    var o;
    try { o = JSON.parse(str); } catch (e) { toast('JSON을 읽지 못했어요'); return false; }
    var d = (o && o.data) ? o.data : o;
    if (!d || typeof d !== 'object') { toast('진도 형식이 아니에요'); return false; }
    if (d.done && typeof d.done === 'object') ST.done = d.done;
    if (typeof d.hideKo === 'boolean') ST.hideKo = d.hideKo;
    if (typeof d.cur === 'string') ST.cur = d.cur;
    if (d.star && typeof d.star === 'object') ST.star = d.star;
    if (d.notes && typeof d.notes === 'object') ST.notes = d.notes;
    if (d.marks && typeof d.marks === 'object') ST.marks = d.marks;
    if (d.cfg && typeof d.cfg === 'object') {
      ST.cfg = d.cfg;
      if (typeof ST.cfg.rate !== 'number') ST.cfg.rate = 0.92;
      if (!ST.cfg.fs) ST.cfg.fs = 'md';
    }
    save.done(); save.hideKo(); save.cur(); save.star(); save.notes(); save.marks(); save.cfg();
    applyAll();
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
  function openSettings() {
    var fs = ST.cfg.fs || 'md';
    var rates = RATES.map(function (r) {
      return '<button data-rate="' + r + '" class="' + (Math.abs(ST.cfg.rate - r) < 0.001 ? 'on' : '') + '">' + rstr(r) + '</button>';
    }).join('');
    openSheet('⚙️ 설정',
      '<div class="set-sec"><h4>읽기</h4>' +
      '<div class="set-row"><span class="sl"><b>글자 크기</b><span>본문에 바로 적용</span></span>' +
      '<span class="seg3" id="fsPick"><button data-fs="sm" class="' + (fs === 'sm' ? 'on' : '') + '">작게</button>' +
      '<button data-fs="md" class="' + (fs === 'md' ? 'on' : '') + '">보통</button>' +
      '<button data-fs="lg" class="' + (fs === 'lg' ? 'on' : '') + '">크게</button></span></div>' +
      '<div class="set-row"><span class="sl"><b>기본 듣기 속도</b><span>본문 듣기 시작 속도</span></span>' +
      '<span class="seg3" id="ratePick">' + rates + '</span></div></div>' +
      '<div class="set-sec"><h4>가리기</h4>' +
      '<div class="set-row"><span class="sl"><b>한글 번역·요약 가리기</b><span>가려진 곳을 누르면 잠깐 보여요</span></span>' +
      '<button class="sw" id="swKo" role="switch" aria-checked="' + (ST.hideKo ? 'true' : 'false') + '"></button></div>' +
      '<div class="set-row"><span class="sl"><b>영어 표현 가리기</b><span>표현과 예문을 가리고 뜻만 봐요</span></span>' +
      '<button class="sw" id="swEn" role="switch" aria-checked="' + (ST.cfg.blindEn ? 'true' : 'false') + '"></button></div></div>' +
      '<div class="set-sec bk-io"><h4>진도 백업 · 옮기기</h4>' +
      '<div class="set-row"><span class="sl"><b>내보내기</b><span>완료 ' + doneCount() + '구간 · 중요 ' + Object.keys(ST.star).length + '개 · 메모 ' + Object.keys(ST.notes).length + '개</span></span>' +
      '<span class="row2" style="margin:0"><button id="bkCopy">복사</button><button id="bkDown">파일로 저장</button></span></div>' +
      '<textarea id="bkBox" placeholder="내보낸 JSON을 붙여 넣고 [가져오기]를 누르면 지금 진도에 덮어써요."></textarea>' +
      '<div class="row2"><label class="file">파일 선택<input type="file" id="bkFile" accept="application/json,.json"></label>' +
      '<button class="pri" id="bkImp">가져오기</button></div>' +
      '<p class="set-note">진도는 이 브라우저에만 저장돼요. 폰을 바꾸거나 기기를 옮길 때 JSON으로 옮기면 됩니다.</p></div>');
  }

  /* ── 선택 도구 ─────────────────────────────── */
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
    var x = Math.min(Math.max(rect.left + rect.width / 2, 80), window.innerWidth - 80);
    var y = rect.top - 44;
    if (y < 8) y = Math.min(rect.bottom + 10, window.innerHeight - 56);
    bar.style.left = x + 'px'; bar.style.top = y + 'px'; bar.style.transform = 'translateX(-50%)';
  }
  function hlAdd() {
    if (!SEL) return;
    var k = SEL.seg, text = SEL.text;
    var list = ST.marks[k] || [];
    list.push(text); ST.marks[k] = list;
    save.marks();
    hideSelBar();
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    if (SEL.range) {
      try {
        var m = document.createElement('mark'); m.className = 'hl';
        var r = SEL.range.cloneRange();
        r.surroundContents(m);
      } catch (e) { paintMarks(k); }
    } else paintMarks(k);
    toast('🖍️ 형광펜 — 표시를 누르면 지워져요');
  }
  function hlDel() {
    if (!SEL) return;
    var k = SEL.seg, sel = String(window.getSelection() || '') || SEL.text;
    var list = ST.marks[k] || [], keep = [];
    list.forEach(function (t) {
      if (sel && (t.indexOf(sel) >= 0 || sel.indexOf(t) >= 0)) return;
      keep.push(t);
    });
    if (keep.length === list.length) { toast('선택한 곳에 형광펜이 없어요'); hideSelBar(); return; }
    if (keep.length) ST.marks[k] = keep; else delete ST.marks[k];
    save.marks(); paintMarks(k); hideSelBar();
    try { window.getSelection().removeAllRanges(); } catch (e) {}
    toast('🖍️ 형광펜을 지웠어요');
  }
  function removeMark(segKey, text) {
    var list = ST.marks[segKey] || [], i = -1, j;
    for (j = list.length - 1; j >= 0; j--) { if (list[j] === text) { i = j; break; } }
    if (i < 0) for (j = 0; j < list.length; j++) { if (list[j].indexOf(text) >= 0 || text.indexOf(list[j]) >= 0) { i = j; break; } }
    if (i < 0) return;
    list.splice(i, 1);
    if (!list.length) delete ST.marks[segKey]; else ST.marks[segKey] = list;
    save.marks(); paintMarks(segKey);
    toast('🖍️ 형광펜을 지웠어요');
  }

  /* ── 구간 이동 ─────────────────────────────── */
  function openSeg(key) {
    var sg = IDX.bySeg[key];
    if (!sg) return;
    closeSheet();
    if (ST.cur !== sg.sess) show(sg.sess, false);
    var go = function () {
      var top = sg.el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) -
        (($('#top') ? $('#top').offsetHeight : 120) + 8);
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      sg.el.classList.remove('flash'); void sg.el.offsetWidth; sg.el.classList.add('flash');
      setTimeout(function () { sg.el.classList.remove('flash'); }, 1700);
    };
    setTimeout(go, 40);
  }
  function handleHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return false;
    if (IDX.bySeg[h]) { show(IDX.bySeg[h].sess, false); return true; }
    var sess = h.split('-')[0];
    if (IDX.bySess[sess]) { show(sess, false); return true; }
    return false;
  }
  function scrollToHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var e = document.getElementById(h);
    if (!e) return;
    var top = e.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) -
      (($('#top') ? $('#top').offsetHeight : 120) + 8);
    window.scrollTo({ top: Math.max(0, top) });
  }

  /* ── 모든 화면 상태 반영 ───────────────────── */
  function applyAll() {
    applyBlind(); applyFs();
    IDX.segs.forEach(function (sg) {
      paintSeg(sg);
      var ta = sg.el.querySelector('.memo textarea');
      if (ta) ta.value = ST.notes[sg.key] || '';
      var mt = sg.el.querySelector('.memo-tog');
      if (mt) mt.classList.toggle('has', !!(ST.notes[sg.key] || '').trim());
      paintMarks(sg.key);
    });
    IDX.expr.forEach(paintExprStar);
    var key = (ST.cur && IDX.bySess[ST.cur]) ? ST.cur : IDX.sess[0].key;
    show(key, false);
  }

  /* ── 이벤트 ────────────────────────────────── */
  var memoT = 0;
  function wire() {
    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        show(t.getAttribute('data-key'), true);
        if (TTS.on) ttsStop(false);
      });
    });

    var kb = $('#koBtn');
    if (kb) kb.addEventListener('click', function () {
      ST.hideKo = !ST.hideKo; save.hideKo(); applyBlind();
      toast(ST.hideKo ? '한글 요약을 가렸어요 — 누르면 잠깐 보여요' : '한글 요약을 다시 보여요');
    });
    var sb = $('#srchBtn'); if (sb) sb.addEventListener('click', openSearch);
    var st = $('#setBtn'); if (st) st.addEventListener('click', openSettings);

    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;

      var mark = t.closest('mark.hl');
      if (mark) { var sec = mark.closest('section.seg'); if (sec) removeMark(sec.getAttribute('data-k'), tx(mark)); return; }

      var sp = t.closest('.speak');
      if (sp) {
        var ex = sp.closest('.expr');
        var p = ex ? ex.querySelector('.en') : null;
        say(p ? tx(p) : (ex ? tx(ex) : ''));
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
        save.done();
        paintSeg(IDX.bySeg[k]); paintProg();
        toast(on ? '✓ 완료로 표시했어요' : '완료를 해제했어요');
        return;
      }
      var star = t.closest('.seg-star');
      if (star) {
        var sg2 = star.closest('section.seg'); if (!sg2) return;
        var k2 = sg2.getAttribute('data-k');
        if (ST.star[k2]) delete ST.star[k2]; else ST.star[k2] = 1;
        save.star(); paintSeg(IDX.bySeg[k2]); show(ST.cur, false);
        toast(ST.star[k2] ? '★ 중요 구간으로 저장했어요' : '중요 표시를 해제했어요');
        return;
      }
      var exs = t.closest('.exstar');
      if (exs) {
        var id = exs.getAttribute('data-id');
        if (ST.star[id]) delete ST.star[id]; else ST.star[id] = 1;
        save.star();
        exs.textContent = ST.star[id] ? '★' : '☆';
        exs.classList.toggle('on', !!ST.star[id]);
        toast(ST.star[id] ? '★ 중요 표현으로 저장했어요' : '중요 표시를 해제했어요');
        return;
      }
      var mt = t.closest('.memo-tog');
      if (mt) {
        var box = mt.closest('section.seg').querySelector('.memo');
        if (box) { box.classList.toggle('open'); if (box.classList.contains('open')) { var ta = box.querySelector('textarea'); if (ta) ta.focus(); } }
        return;
      }
      var ko = t.closest('.ko');
      if (ko && ST.hideKo) { ko.classList.toggle('peek'); return; }
      var pk = t.closest('.pk-ko');
      if (pk && ST.hideKo) { pk.classList.toggle('peek'); return; }
      var ex2 = t.closest('.expr');
      if (ex2 && ST.cfg.blindEn && !t.closest('.speak') && !t.closest('.exstar')) {
        ex2.classList.toggle('peek'); return;
      }
    });

    document.addEventListener('input', function (e) {
      var ta = e.target;
      if (!ta || ta.tagName !== 'TEXTAREA' || !ta.closest) return;
      var sg = ta.closest('section.seg'); if (!sg) return;
      var k = sg.getAttribute('data-k'), v = ta.value;
      clearTimeout(memoT);
      memoT = setTimeout(function () {
        if (v.trim()) ST.notes[k] = v; else delete ST.notes[k];
        save.notes();
        var tog = sg.querySelector('.memo-tog');
        if (tog) tog.classList.toggle('has', !!v.trim());
        var ms = sg.querySelector('.msave');
        if (ms) { ms.textContent = '저장됨'; setTimeout(function () { ms.textContent = ''; }, 1300); }
      }, 600);
    });

    document.addEventListener('mouseup', function () { setTimeout(showSelBar, 8); });
    document.addEventListener('touchend', function () { setTimeout(showSelBar, 160); });
    var selChT = 0;
    document.addEventListener('selectionchange', function () {
      clearTimeout(selChT);
      selChT = setTimeout(showSelBar, 280);
    });
    var sbar = $('#selBar');
    if (sbar) {
      sbar.addEventListener('click', function (e) {
        if (e.target.closest('#hlAdd')) { hlAdd(); return; }
        if (e.target.closest('#hlDel')) { hlDel(); return; }
      });
    }

    var ttsBar = $('#ttsbar');
    if (ttsBar) {
      ttsBar.addEventListener('click', function (e) {
        var b = e.target;
        if (b.closest('#tbPlay')) {
          if (!TTS.on) { ttsStart(ST.cur); return; }
          if (TTS.playing) { try { window.speechSynthesis.pause(); } catch (er) {} TTS.playing = false; }
          else { try { window.speechSynthesis.resume(); } catch (er) {} TTS.playing = true; }
          paintTtsPlay(); return;
        }
        if (b.closest('#tbNext')) { if (!TTS.on) return; try { window.speechSynthesis.cancel(); } catch (er) {} TTS.i++; speakItem(); return; }
        if (b.closest('#tbSpd')) {
          var i = 0;
          for (var j = 0; j < RATES.length; j++) if (Math.abs(RATES[j] - ST.cfg.rate) < 0.001) i = j;
          ST.cfg.rate = RATES[(i + 1) % RATES.length];
          save.cfg();
          var spd = $('#tbSpd'); if (spd) spd.textContent = rstr(ST.cfg.rate);
          if (TTS.on) { try { window.speechSynthesis.cancel(); } catch (er) {} speakItem(); }
          toast('배속 ' + rstr(ST.cfg.rate));
          return;
        }
        if (b.closest('#tbX')) { ttsStop(false); return; }
      });
    }

    var sh = $('#sheet');
    if (sh) {
      sh.addEventListener('click', function (e) {
        if (e.target.closest('[data-close]') || e.target.closest('#sheetClose')) { closeSheet(); return; }
        var sw = e.target.closest('.sw');
        if (sw) {
          if (sw.id === 'swKo') { ST.hideKo = !ST.hideKo; save.hideKo(); }
          else { ST.cfg.blindEn = !ST.cfg.blindEn; save.cfg(); }
          $$('.sw').forEach(function (x) {
            var on = x.id === 'swKo' ? ST.hideKo : ST.cfg.blindEn;
            x.setAttribute('aria-checked', on ? 'true' : 'false');
          });
          applyBlind();
          return;
        }
        var f = e.target.closest('[data-fs]');
        if (f) {
          ST.cfg.fs = f.getAttribute('data-fs'); save.cfg(); applyFs();
          $$('#fsPick button').forEach(function (x) { x.classList.toggle('on', x === f); });
          setTopH();
          return;
        }
        var r = e.target.closest('[data-rate]');
        if (r) {
          ST.cfg.rate = parseFloat(r.getAttribute('data-rate')); save.cfg();
          $$('#ratePick button').forEach(function (x) { x.classList.toggle('on', x === r); });
          toast('기본 듣기 속도 ' + rstr(ST.cfg.rate));
          return;
        }
        var hit = e.target.closest('[data-goseg]');
        if (hit) { openSeg(hit.getAttribute('data-goseg')); return; }
        if (e.target.closest('#bkCopy')) {
          var box = $('#bkBox');
          var v = exportJson();
          if (box) box.value = v;
          var okCopy = false;
          try { if (box) { box.select(); okCopy = document.execCommand('copy'); } } catch (er) {}
          if (!okCopy && navigator.clipboard) {
            navigator.clipboard.writeText(v).then(function () { toast('복사했어요'); }, function () { toast('복사가 막혔어요 — 직접 선택해 복사해 주세요'); });
          } else toast(okCopy ? '복사했어요' : '복사가 막혔어요 — 직접 선택해 복사해 주세요');
          return;
        }
        if (e.target.closest('#bkDown')) {
          download('repf-english-' + new Date().toISOString().slice(0, 10) + '.json', exportJson());
          toast('파일로 저장했어요');
          return;
        }
        if (e.target.closest('#bkImp')) {
          var b3 = $('#bkBox'); var s = b3 ? b3.value.trim() : '';
          if (!s) { toast('가져올 JSON을 붙여 넣거나 파일을 골라 주세요'); return; }
          if (!window.confirm('지금 진도·중요 표시·메모·형광펜을 가져온 내용으로 덮어쓸까요?')) return;
          if (importJson(s)) { closeSheet(); toast('✅ 진도를 가져왔어요'); }
          return;
        }
      });
      sh.addEventListener('change', function (e) {
        var inp = e.target;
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

    window.addEventListener('resize', setTopH);
    window.addEventListener('hashchange', function () { if (handleHash()) setTimeout(scrollToHash, 40); });
    setTimeout(setTopH, 60); setTimeout(setTopH, 500);
  }

  /* ── 시작 ──────────────────────────────────── */
  function init() {
    document.documentElement.classList.add('js');
    if (ttsSupported()) document.documentElement.classList.add('tts');
    buildIndex();
    loadState();
    augment();
    applyAll();
    wire();
    if (handleHash()) setTimeout(scrollToHash, 80);
    window.__REPF = {
      state: function () { return ST; }, idx: IDX, doneCount: doneCount,
      show: show, openSeg: openSeg, ttsStart: ttsStart, exportJson: exportJson, importJson: importJson
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
