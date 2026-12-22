/* 자캐 노트 · 위치란 가져오기 북마클릿 원본. bookmarklet.html이 이 파일을 읽어 버튼으로 만들어요. __APP__ 자리에 자캐 노트 주소가 들어가요. */
(() => {
  const APP = '__APP__';
  if (!/(^|\.)(x|twitter)\.com$/.test(location.hostname)) { alert('트위터(X)의 캐릭터 프로필 화면에서 눌러 주세요.'); return; }
  const txt = el => { let o = ''; const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) o += c.nodeValue; else if (c.nodeType === 1) { if (c.tagName === 'IMG') o += c.alt || ''; else if (c.tagName !== 'svg' && c.tagName !== 'SVG') { walk(c); if (c.tagName === 'DIV') o += '\n'; } } } }; if (el) walk(el); return o; };
  const N = document.querySelector('[data-testid="primaryColumn"] [data-testid="UserName"]') || document.querySelector('[data-testid="UserName"]');
  if (!N) { alert('캐릭터 프로필 화면(트윗 목록 위에 프로필이 보이는 곳)에서 눌러 주세요.'); return; }
  const lines = txt(N).split('\n').map(s => s.trim()).filter(Boolean);
  const name = (lines.find(s => !s.startsWith('@')) || '').slice(0, 30);
  const hl = lines.find(s => /^@\w+$/.test(s));
  const h = (hl ? hl.slice(1) : location.pathname.split('/')[1] || '').slice(0, 20);
  const L = document.querySelector('[data-testid="primaryColumn"] [data-testid="UserLocation"]') || document.querySelector('[data-testid="UserLocation"]');
  const t = txt(L).replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!t && !confirm(name + ' 님의 위치란이 비어 있어요. 그래도 자캐 노트를 열까요?')) return;
  window.open(APP + '#loc=' + encodeURIComponent(JSON.stringify({ n: name, h, t })), '_blank');
})();
