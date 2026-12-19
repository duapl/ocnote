/* 자캐 노트 · 트위터 타래 저장 북마클릿
   트위터(X)에서 대화를 연 뒤 실행하면, 스크롤하는 동안 나타나는 트윗을 계속 모아 두었다가
   고른 것만 자캐 노트 타래 탭에서 읽을 수 있는 HTML 파일로 내려받아요.
   트위터는 지나간 트윗을 화면에서 지우기 때문에, 보이는 순간마다 따로 저장해 둬요. */
(() => {
  if (window.__ocGrab) { window.__ocGrab.show(); return; }
  if (!/(^|\.)(x|twitter)\.com$/.test(location.hostname)) { alert('트위터(x.com)에서 대화를 연 뒤 눌러 주세요.'); return; }

  const got = new Map();
  const T = (tag, css, txt) => { const e = document.createElement(tag); if (css) Object.assign(e.style, css); if (txt != null) e.textContent = txt; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const https = u => /^https:\/\//.test(u || '') ? u : '';

  const textOf = el => {
    let s = '';
    const walk = n => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) s += c.data;
        else if (c.nodeName === 'IMG') s += c.alt || '';
        else if (c.nodeName === 'BR') s += '\n';
        else if (c.nodeType === 1) walk(c);
      }
    };
    walk(el); return s.trim();
  };

  const read = art => {
    const tm = [...art.querySelectorAll('a[href*="/status/"] time')].find(t => !t.closest('[role="link"]') || t.closest('[role="link"]') === art) || art.querySelector('time');
    const link = tm?.closest('a'), id = (link?.getAttribute('href') || '').match(/\/status\/(\d+)/)?.[1];
    if (!id) return null;
    const un = art.querySelector('[data-testid="User-Name"]');
    const h = '@' + ((link.getAttribute('href') || '').split('/')[1] || '');
    const nm = [...(un?.querySelectorAll('a') || [])].map(e => e.innerText.trim().split('\n')[0]).find(x => x && !x.startsWith('@'))
      || (un?.innerText || '').split('\n').map(x => x.trim()).find(x => x && !x.startsWith('@') && x !== '·');
    const n = nm || h;
    const tt = [...art.querySelectorAll('[data-testid="tweetText"]')].find(e => { const q = e.closest('[role="link"]'); return !q || !art.contains(q); });
    const m = [];
    art.querySelectorAll('[data-testid="tweetPhoto"] img, video').forEach(e => {
      if (e.closest('[role="link"]') && art.contains(e.closest('[role="link"]')) && !e.closest('[data-testid="tweetPhoto"]')) return;
      const v = e.tagName === 'VIDEO', u = https(v ? e.poster : e.src);
      if (u && !m.some(x => x.u === u)) m.push({ u, v });
    });
    return {
      id, n, h, t: tm?.getAttribute('datetime') || '',
      b: tt ? textOf(tt) : '',
      a: https(art.querySelector('[data-testid="Tweet-User-Avatar"] img')?.src),
      m, more: !!art.querySelector('[data-testid="tweet-text-show-more-link"]'),
      url: 'https://x.com' + link.getAttribute('href').replace(/\/(photo|analytics).*$/, '')
    };
  };

  const scan = () => {
    let added = 0;
    document.querySelectorAll('article[data-testid="tweet"], article[role="article"]').forEach(art => {
      const x = read(art); if (!x) return;
      const old = got.get(x.id);
      if (!old) { got.set(x.id, x); added++; return; }
      if (x.b.length > old.b.length) old.b = x.b;
      if (x.m.length > old.m.length) old.m = x.m;
      if (!old.a && x.a) old.a = x.a;
      if (!x.more) old.more = false;
    });
    cnt.textContent = got.size + '개 모음';
    return added;
  };

  /* ---------- 떠 있는 작은 창 ---------- */
  const host = T('div', { position: 'fixed', zIndex: 2147483647, right: '16px', bottom: '16px' });
  const root = host.attachShadow({ mode: 'open' });
  const font = '-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const btn = (txt, dark) => { const b = T('button', { font: '600 14px ' + font, padding: '9px 14px', borderRadius: '10px', border: dark ? '0' : '1px solid #d0d5dd', background: dark ? '#111' : '#fff', color: dark ? '#fff' : '#111', cursor: 'pointer' }, txt); b.type = 'button'; return b; };
  const box = T('div', { font: '14px ' + font, background: '#fff', color: '#111', border: '1px solid #e4e7ec', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,.18)', padding: '14px', width: '270px' });
  const head = T('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' });
  head.append(T('b', { fontSize: '15px' }, '자캐 노트 · 타래 모으기'));
  const xBtn = T('button', { border: 0, background: 'none', fontSize: '18px', cursor: 'pointer', color: '#667' }, '×'); xBtn.type = 'button'; xBtn.title = '닫기';
  head.append(xBtn);
  const cnt = T('div', { fontSize: '22px', fontWeight: 800, margin: '4px 0' }, '0개 모음');
  const tip = T('div', { color: '#667085', fontSize: '12.5px', lineHeight: 1.5, marginBottom: '10px' }, '대화 맨 위에서 시작해 끝까지 내려 주세요. 지나간 트윗도 저장돼요. “답글 더 보기”는 직접 눌러 펼쳐 주세요.');
  const row = T('div', { display: 'flex', gap: '6px', flexWrap: 'wrap' });
  const autoB = btn('자동 스크롤'), topB = btn('맨 위로'), doneB = btn('다 모았어요', true);
  row.append(autoB, topB, doneB);
  box.append(head, cnt, tip, row);
  root.append(box);
  document.body.append(host);

  const obs = new MutationObserver(() => { clearTimeout(obs.t); obs.t = setTimeout(scan, 120); });
  obs.observe(document.body, { childList: true, subtree: true });
  const tick = setInterval(scan, 800);
  scan();

  let auto = null;
  const stopAuto = msg => { clearInterval(auto); auto = null; autoB.textContent = '자동 스크롤'; if (msg) tip.textContent = msg; };
  autoB.onclick = () => {
    if (auto) return stopAuto();
    autoB.textContent = '멈추기';
    let still = 0, lastY = -1, lastN = got.size;
    auto = setInterval(() => {
      scan();
      window.scrollBy(0, Math.round(innerHeight * 0.7));
      const y = Math.round(scrollY);
      if (y === lastY && got.size === lastN) still++; else still = 0;
      lastY = y; lastN = got.size;
      if (still >= 6) stopAuto('끝까지 내려왔어요. 접힌 답글이 있으면 펼친 뒤 다시 눌러 주세요.');
    }, 900);
  };
  topB.onclick = () => window.scrollTo(0, 0);

  const close = () => { stopAuto(); obs.disconnect(); clearInterval(tick); host.remove(); pick.remove(); delete window.__ocGrab; };
  xBtn.onclick = () => { if (!got.size || confirm('모은 트윗을 버리고 닫을까요?')) close(); };

  /* ---------- 고르기 화면 ---------- */
  const pick = T('div', { position: 'fixed', inset: 0, zIndex: 2147483647, background: 'rgba(0,0,0,.45)', display: 'none' });
  const pr = pick.attachShadow({ mode: 'open' });
  document.body.append(pick);

  const fmt = t => { const d = new Date(t); return isNaN(d) ? '' : `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  const showPick = () => {
    scan(); stopAuto();
    if (!got.size) { alert('아직 모은 트윗이 없어요. 대화 화면에서 스크롤해 주세요.'); return; }
    const list = [...got.values()].sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
    const on = new Set(list.map(x => x.id));
    pr.textContent = '';
    const card = T('div', { font: '14px ' + font, background: '#fff', color: '#111', maxWidth: '640px', margin: '4vh auto', height: '92vh', borderRadius: '18px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box' });
    const top = T('div', { padding: '16px 18px 10px', borderBottom: '1px solid #eef0f3' });
    top.append(T('b', { fontSize: '17px', display: 'block', marginBottom: '8px' }, '저장할 트윗 고르기'));
    const title = T('input', { width: '100%', boxSizing: 'border-box', font: '15px ' + font, padding: '10px 12px', border: '1px solid #d0d5dd', borderRadius: '10px', marginBottom: '8px' });
    title.placeholder = '타래 제목'; title.value = (list.find(x => x.b)?.b || '').split('\n')[0].slice(0, 30);
    const who = T('div', { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '6px' });
    const info = T('div', { color: '#667085', fontSize: '12.5px' });
    top.append(title, who, info);
    const body = T('div', { overflowY: 'auto', flex: 1, padding: '6px 10px' });
    const rows = new Map();
    let last = null;
    const sync = () => {
      for (const [id, r] of rows) { r.cb.checked = on.has(id); r.el.style.opacity = on.has(id) ? 1 : .45; }
      info.textContent = `${on.size}개 선택 · 칸을 누르고 Shift를 누른 채 다른 칸을 누르면 그 사이를 한 번에 골라요.`;
      save.disabled = !on.size; save.style.opacity = on.size ? 1 : .4;
    };
    const handles = [...new Set(list.map(x => x.h))];
    const all = btn('전체'), none = btn('모두 해제');
    [all, none].forEach(b => Object.assign(b.style, { padding: '5px 10px', fontSize: '12.5px' }));
    all.onclick = () => { list.forEach(x => on.add(x.id)); sync(); };
    none.onclick = () => { on.clear(); sync(); };
    who.append(all, none);
    if (handles.length > 1) handles.forEach(h => {
      const b = btn(h + '만'); Object.assign(b.style, { padding: '5px 10px', fontSize: '12.5px' });
      b.onclick = () => { on.clear(); list.forEach(x => x.h === h && on.add(x.id)); sync(); };
      who.append(b);
    });
    list.forEach((x, i) => {
      const el = T('label', { display: 'flex', gap: '10px', padding: '10px 8px', borderBottom: '1px solid #f2f4f7', cursor: 'pointer', alignItems: 'flex-start' });
      const cb = T('input', { marginTop: '3px', width: '18px', height: '18px', flex: 'none' }); cb.type = 'checkbox';
      const tx = T('div', { minWidth: 0, flex: 1 });
      const meta = T('div', { fontSize: '12.5px', color: '#667085', marginBottom: '2px' });
      meta.append(T('b', { color: '#111' }, x.n + ' '), document.createTextNode(`${x.h} · ${fmt(x.t)}${x.m.length ? ` · 사진 ${x.m.length}` : ''}`));
      const bt = T('div', { whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.45 }, x.b || (x.m.length ? '(사진)' : '(내용 없음)'));
      tx.append(meta, bt);
      if (x.more) tx.append(T('div', { color: '#b54708', fontSize: '12px', marginTop: '2px' }, '긴 글이라 일부만 보였어요. 이 트윗을 눌러 연 뒤 다시 모으면 전체가 저장돼요.'));
      el.append(cb, tx); body.append(el);
      rows.set(x.id, { cb, el });
      cb.addEventListener('click', e => {
        if (e.shiftKey && last != null) { const [a, b] = [Math.min(last, i), Math.max(last, i)]; for (let k = a; k <= b; k++) cb.checked ? on.add(list[k].id) : on.delete(list[k].id); }
        else cb.checked ? on.add(x.id) : on.delete(x.id);
        last = i; sync();
      });
    });
    const foot = T('div', { display: 'flex', gap: '8px', justifyContent: 'flex-end', padding: '12px 16px', borderTop: '1px solid #eef0f3' });
    const back = btn('계속 모으기'), save = btn('HTML로 저장', true);
    back.onclick = () => { pick.style.display = 'none'; host.style.display = ''; };
    save.onclick = () => {
      const sel = list.filter(x => on.has(x.id)); if (!sel.length) return;
      const name = title.value.trim() || '트위터 타래';
      download(name, sel);
      info.textContent = '저장했어요. 자캐 노트 → 타래 → “+ 타래 가져오기”에서 이 파일을 골라 주세요.';
    };
    foot.append(back, save);
    card.append(top, body, foot);
    pr.append(card);
    sync();
    host.style.display = 'none'; pick.style.display = 'block';
  };
  doneB.onclick = showPick;

  const download = (name, sel) => {
    const card = x => `
<article class="tweet-card" data-id="${esc(x.id)}">
  <div class="tweet-header">
    ${x.a ? `<img class="profile-img" src="${esc(x.a)}" alt="">` : ''}
    <div class="user-meta"><span class="user-name">${esc(x.n)}</span> <span class="user-handle">${esc(x.h)}</span> · <time class="tweet-time" datetime="${esc(x.t)}">${esc(fmt(x.t))}</time></div>
  </div>
  <div class="tweet-body">${esc(x.b)}</div>
  ${x.m.length ? `<div class="media-container">${x.m.map(m => m.v ? `<video poster="${esc(m.u)}" controls></video>` : `<img class="tweet-media" src="${esc(m.u)}" alt="">`).join('')}</div>` : ''}
  <a class="tweet-link" href="${esc(x.url)}">원본</a>
</article>`;
    const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="ocnote-grab">
<title>${esc(name)}</title>
<style>
body{font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;background:#f7f9f9;color:#0f1419;max-width:600px;margin:0 auto;padding:20px 10px}
h2{font-size:20px;padding-left:10px}.tweet-container{display:flex;flex-direction:column;gap:12px}
.tweet-card{background:#fff;border:1px solid #eff3f4;border-radius:16px;padding:16px}
.tweet-header{display:flex;align-items:center;margin-bottom:10px}.profile-img{width:40px;height:40px;border-radius:50%;margin-right:12px;object-fit:cover}
.user-name{font-weight:700}.user-handle,.tweet-time{color:#536471}.tweet-body{white-space:pre-wrap;line-height:1.5;font-size:15px}
.media-container{display:grid;gap:4px;margin-top:10px}.media-container img,.media-container video{width:100%;border-radius:12px}
.tweet-link{display:inline-block;margin-top:8px;color:#1d9bf0;font-size:13px;text-decoration:none}
</style></head><body>
<h2>${esc(name)}</h2>
<div class="tweet-container">${sel.map(card).join('')}
</div></body></html>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = (name.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || '타래') + '.html';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  window.__ocGrab = { show: () => { host.style.display = ''; pick.style.display = 'none'; }, got };
})();
