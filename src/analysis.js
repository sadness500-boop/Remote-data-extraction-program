/* =====================================================================
   S-Tec Remote Data Extraction Program — 전체 분석 · 통합 검색 · 요청 파일 읽기(글자 인식)
   Designed & Developed by Rat Rae Choi
   ===================================================================== */
const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const IMG_OCR = new Set(['jpg','jpeg','png','bmp','webp','gif']);
S.failed = new Set();

/* ---------- 글자 인식(OCR) : 사진 · 스캔 PDF ---------- */
let tessReady = null, tessWorker = null;
async function ocrWorker(){
  if (!tessReady) tessReady = new Promise((res, rej) => { const s = document.createElement('script'); s.src = TESS; s.onload = res;
    s.onerror = () => { tessReady = null; rej(new Error('글자 인식 모듈을 불러오지 못했습니다(인터넷 연결 확인)')); }; document.head.appendChild(s); });
  await tessReady;
  if (!tessWorker) tessWorker = await Tesseract.createWorker('kor+eng');
  return tessWorker;
}
async function ocrImage(src){ const w = await ocrWorker(); const { data } = await w.recognize(src); return (data.text || '').replace(/[ \t]+\n/g, '\n').trim(); }
async function ocrPdf(f, pages = 5){
  await loadPdfJs(); const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), cMapUrl: PDFJS_CMAP, cMapPacked: true }).promise; const out = [];
  for (let i = 1; i <= Math.min(doc.numPages, pages); i++){ const p = await doc.getPage(i); const vp = p.getViewport({ scale: 2 }); const cv = document.createElement('canvas');
    cv.width = vp.width; cv.height = vp.height; await p.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; out.push(`[${i}쪽 · 글자 인식]\n` + await ocrImage(cv)); }
  if (doc.numPages > pages) out.push(`… (총 ${doc.numPages}쪽 중 ${pages}쪽까지 글자 인식)`); doc.destroy(); return out.join('\n');
}
/* 본문 읽기 — 글자 인식 옵션 포함 */
async function extractAny(it, opt = {}){
  const cached = await DB.get('text', tkey(it));
  if (cached !== undefined && !(opt.ocr && /^\[글자가 없는 PDF/.test(cached))) return cached;
  if (srcById(it.s)?.kind === 'remote'){ const t = (await remoteTextOf(it)).replace(/\u0000/g, '').slice(0, MAX_TEXT); if ($('#optCacheText').checked){ await DB.put('text', t, tkey(it)); addContent(it, t); } return t; }
  const f = await getFileFor(it); if (f.size > MAX_EXTRACT) throw new Error('100MB를 넘는 파일은 본문 추출을 생략합니다');
  let t;
  if (IMG_OCR.has(it.e)){ if (!opt.ocr) throw new Error('사진은 「글자 인식」을 켜야 읽습니다'); t = '[사진 · 글자 인식]\n' + await ocrImage(f); }
  else { t = await extractFromFile(f, it.e); if (opt.ocr && it.e === 'pdf' && /^\[글자가 없는 PDF/.test(t)) t = await ocrPdf(f, 3); }
  t = t.replace(/\u0000/g, '').slice(0, MAX_TEXT);
  if ($('#optCacheText').checked) await DB.put('text', t, tkey(it));
  addContent(it, t); return t;
}

/* ---------- 고객사 요청 파일 읽기 (Word · PDF · PPT · 한글 · 엑셀 · 사진) ---------- */
async function readRequestFile(f){
  const e = extOf(f.name);
  if (IMG_OCR.has(e)) return ocrImage(f);
  if (e === 'pdf'){ let t = await pdfText(f); if (/^\[글자가 없는 PDF/.test(t)) t = await ocrPdf(f, 5); return t; }
  if (EXTRACT_EXT.has(e)) return extractFromFile(f, e);
  if (e === 'doc' || e === 'ppt' || e === 'xls') throw new Error('구형 DOC·PPT 파일은 한글/워드에서 DOCX·PPTX로 저장한 뒤 불러오세요');
  throw new Error('지원하지 않는 형식입니다 (Word·PDF·PPT·한글·엑셀·사진)');
}
async function addTemplateFromFile(f){
  if (!f) return;
  const job = progOpen(`요청 파일 읽는 중 — ${f.name}`); prog(30, 100, IMG_OCR.has(extOf(f.name)) ? '사진 속 글자를 인식하는 중입니다 (처음 한 번은 인식 모듈을 받느라 30초~1분 걸릴 수 있습니다)' : '문서 내용을 읽는 중…');
  let text = '';
  try { text = await readRequestFile(f); } catch(e){ progClose(); return toast(e.message || String(e), 5000, true); }
  progClose(); if (job.stop) return;
  if (!text.trim()) return toast('파일에서 글자를 찾지 못했습니다 — 메일·공문 내용을 붙여넣어 주세요', 5000, true);
  await addTemplate({ text, file: f });
}
/* 요청 원문 보기 · 원본 파일 첨부 */
function tplRawText(t){
  if (t.raw) return t.raw;
  return `[${t.client}] ${t.title}\n제출서류: ${t.doc || '-'} · 제출처: ${t.from || t.client}${t.to ? ' (' + t.to + ')' : ''} · 제출기한: ${t.due || '-'}\n\n` +
    t.items.map(i => `${i.no}. ${i.t}${i.label ? ' (' + i.label + ')' : ''}` + (i.subs.length > 1 ? '\n' + i.subs.map((s, k) => `   (${k + 1}) ${s.t}`).join('\n') : '')).join('\n') +
    (t.notes && t.notes.length ? '\n\n' + t.notes.map(n => '※ ' + n).join('\n') : '');
}
async function showRequest(t){
  const rf = DB.db ? await DB.get('reqfile', t.id) : null;
  const v = await dialog(`📄 요청 원문 — ${esc(t.client)}`, `${rf ? `<p class="hint">원본 파일: <b>${esc(rf.name)}</b> (${fmtSize(rf.size || 0)}) · ${fmtDate(rf.at)} 첨부</p>` : '<p class="hint">첨부된 원본 파일이 없습니다. 「📎 원본 파일 첨부」로 요청 공문(Word·PDF·한글·사진)을 넣어 두면 언제든 다시 열어 확인할 수 있습니다.</p>'}
    <pre style="white-space:pre-wrap;word-break:break-all;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;line-height:1.65;max-height:55vh;overflow:auto;font-family:inherit">${esc(rf && rf.text ? rf.text : tplRawText(t))}</pre>`,
    [...(rf ? [['원본 파일 열기', 'open', 'nav']] : []), ['📎 원본 파일 첨부', 'attach'], ['닫기', false, 'pri']]);
  if (v === 'open'){ window.open(URL.createObjectURL(rf.blob), '_blank'); }
  if (v === 'attach'){ const inp = $('#reqAttach'); inp.dataset.tpl = t.id; inp.click(); }
}
$('#reqAttach').onchange = async e => {
  const f = e.target.files[0]; const id = e.target.dataset.tpl; e.target.value = ''; if (!f || !id) return;
  let text = ''; const job = progOpen('원본 파일 읽는 중'); prog(40, 100, f.name);
  try { text = await readRequestFile(f); } catch(err){ text = ''; }
  progClose(); if (job.stop) return;
  await DB.put('reqfile', { id, name: f.name, size: f.size, type: f.type, blob: f, text, at: Date.now() });
  toast(`「${f.name}」을(를) 요청 원본으로 첨부했습니다`); const t = S.templates.find(x => x.id === id); if (t) showRequest(t);
};

/* ---------- 통합 검색 (파일명 + 모든 본문) ---------- */
const SYN = {
  '근태':['출근','출퇴근','근무표','근무현황'], '급여':['임금','월급','급여명세','인건비'], '계약':['계약서','약정'], '근로계약':['근로계약서','고용계약'],
  '견적':['견적서','산출내역','원가계산'], '교육':['훈련','이수','수료'], '사고':['재해','산재','경위서','아차사고'], '화재':['소방','화기'],
  '조직도':['조직표','업무분장'], '경비':['보안','경비원','경비업'], '보안':['경비'], '미화':['청소','환경미화'], '연차':['휴가','연차휴가'],
  '공문':['협조','요청','회신'], '위험성평가':['위험성 평가','유해위험요인'], '비상연락망':['비상연락'], '건강검진':['검진','배치전'],
  '재무제표':['결산','손익계산서','재무상태표'], '납세':['완납','납세증명'], '고객사':['원청','도급인'], '민원':['컴플레인','클레임','불만'],
  '컴플레인':['클레임','민원','불만'], '퇴사':['퇴직','사직'], '입사':['채용','신규'], '주차':['주차관리'], '시설':['시설관리','설비']
};
const GSTOP = new Set(['찾아줘','찾아','찾기','관련','관련된','자료','파일','문서','내용','있는','대한','관한','좀','모든','전부','어디','어디에','있나','있어']);
const TOPICS = [
  ['🦺 안전보건', '안전보건|위험성평가|TBM|보호구|산재|재해|MSDS|중대재해|안전점검'],
  ['🕒 근태·급여', '근태|출근|근무표|급여|임금|연차|주휴|야간|가산'],
  ['👥 인사·노무', '근로계약|취업규칙|채용|입사|퇴사|퇴직|징계|인사|노무'],
  ['📑 계약·견적·입찰', '계약서|견적|입찰|도급|용역계약|단가|제안서|산출'],
  ['🎓 교육·훈련', '교육|수료|이수|훈련|교육일지'],
  ['📨 고객사 공문·요청', '공문|협조|요청|회신|제출|평가'],
  ['💰 재무·세무', '재무제표|결산|세금|부가세|납세|매출|세무'],
  ['📊 보고서·현황', '보고서|업무보고|월간|주간|현황|실적'],
  ['🚨 사고·민원', '사고|경위서|민원|컴플레인|클레임|화재|분실']
];
function qGroups(q){
  const years = yearsIn(q, false);
  const txt = q.replace(/(?:^|\s)(20[1-3]\d)\s*년?도?/g, ' ').replace(/(?:^|\s)([12]\d)\s*년도?/g, ' ');
  const useSyn = $('#gSyn').checked;
  const words = txt.split(/[\s,·/|]+/).map(w => w.replace(/(에서|에게|으로|이랑|하고|이나|에|의|을|를|은|는|이|가|와|과|로|도)$/, '')).filter(w => w && !GSTOP.has(w));
  return { years, groups: [...new Set(words)].map(w => { const alts = [w, ...((useSyn && SYN[w]) || [])]; return { w, alts: alts.map(a => a.toLowerCase()), n: alts.map(norm).filter(Boolean) }; }).filter(g => g.n.length) };
}
function gScore(it, G){
  const nn = it.nn || (it.nn = norm(it.n.replace(/\.[^.]+$/, ''))), dn = it.dn || (it.dn = norm(it.p.slice(0, it.p.length - it.n.length)));
  const c = S.content.get(keyOf(it)); let s = 0, hit = 0, cnt = 0, where = new Set();
  for (const g of G.groups){ let gs = 0;
    for (const a of g.n){ let x = 0;
      if (nn.includes(a)){ x += 14; where.add('파일명'); } else if (dn.includes(a)){ x += 6; where.add('폴더'); }
      if (c){ let k = 0, i = c.n.indexOf(a); while (i >= 0 && k < 30){ k++; i = c.n.indexOf(a, i + a.length); } if (k){ x += 3 + Math.min(k, 12) * 1.2; cnt += k; where.add('본문'); } }
      gs = Math.max(gs, x); }
    if (gs > 0){ hit++; s += gs; } }
  if (G.groups.length && !hit) return null;
  const d = docYear(it);
  if (G.years.length){ if (G.years.includes(d.y) && d.src !== '수정일') s += 12; else if (G.years.includes(d.y)) s += 5; else if (!G.groups.length) return null; else s -= 3; }
  if (!G.groups.length) s = 10;
  return { s, hit, all: hit === G.groups.length, cnt, where: [...where] };
}
function snippetOf(raw, G){
  const low = raw.toLowerCase(); let best = -1, alt = '';
  for (const g of G.groups) for (const a of g.alts){ const i = low.indexOf(a); if (i >= 0 && (best < 0 || i < best)){ best = i; alt = a; } }
  if (best < 0) return '';
  let sn = esc(raw.slice(Math.max(0, best - 70), best + 180).replace(/\s+/g, ' '));
  for (const g of G.groups) for (const a of g.alts) if (a) sn = sn.replace(new RegExp(reEsc(esc(a)), 'gi'), m => `<mark>${m}</mark>`);
  return '…' + sn + '…';
}
async function globalSearch(qText, opt = {}){
  const q = (qText ?? $('#gq').value).trim(); const box = $('#gRes'), info = $('#gInfo');
  if (!S.files.length){ info.textContent = ''; box.innerHTML = '<div class="empty">먼저 「📁 자료원 연결」에서 폴더·외장하드를 연결하세요.</div>'; return; }
  if (!q){ box.innerHTML = ''; info.textContent = ''; return; }
  let G = qGroups(q);
  if (opt.or){ G = { years: [], groups: opt.or.map(w => ({ w, alts: [w.toLowerCase()], n: [norm(w)] })) }; }
  const cat = $('#gCat').value, sid = $('#gSrc').value; const t0 = performance.now();
  const res = [];
  for (const it of S.files){ if (sid && it.s !== sid) continue; if (cat && catOf(it.e) !== cat) continue; const r = gScore(it, G); if (r) res.push({ it, ...r }); }
  const full = opt.or ? res : res.filter(r => r.all), part = opt.or ? [] : res.filter(r => !r.all);
  full.sort((a, b) => b.s - a.s || b.it.m - a.it.m); part.sort((a, b) => b.hit - a.hit || b.s - a.s);
  const list = full.length >= 5 ? full : [...full, ...part.map(r => ({ ...r, partial: true }))];
  const ms = Math.round(performance.now() - t0);
  info.innerHTML = `「${esc(q)}」 — 파일 ${S.files.length.toLocaleString()}개 · 본문 ${S.content.size.toLocaleString()}개에서 <b>${full.length.toLocaleString()}개</b> 일치${part.length && !full.length ? ` (일부 단어만 일치 ${part.length.toLocaleString()}개)` : ''} · ${ms}ms`
    + (G.groups.length ? ` · 찾은 말: ${G.groups.map(g => esc(g.alts.join('/'))).join(' + ')}` : '') + (G.years.length ? ` · 연도 ${G.years.join(', ')}년 우선` : '')
    + (analyzeTargets(false).todo.length ? ` · <a href="#" id="gGoAnalyze">본문 분석이 덜 끝났습니다 — 전체 분석 시작</a>` : '');
  if ($('#gGoAnalyze')) $('#gGoAnalyze').onclick = e => { e.preventDefault(); analyzeAll(); };
  // 많이 나온 폴더
  const dirs = {}; for (const r of list.slice(0, 500)){ const d = (srcById(r.it.s)?.name || '') + ' › ' + (r.it.p.slice(0, r.it.p.length - r.it.n.length).replace(/\/$/, '') || '(최상위)'); dirs[d] = (dirs[d] || 0) + 1; }
  const topDirs = Object.entries(dirs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  S.gList = list; S.gG = G; S.gShown = 0;
  box.innerHTML = (topDirs.length ? `<div class="gdirs"><b>📂 이 내용이 많이 있는 폴더</b>${topDirs.map(([d, n]) => `<span class="chipx">${esc(d)} <i>${n}</i></span>`).join('')}</div>` : '') +
    (list.length ? '<div id="gList"></div><div style="text-align:center;margin:10px" id="gMore"></div>' : '<div class="empty">일치하는 파일이 없습니다. 다른 말로 찾거나, 「비슷한 말 함께 찾기」를 켜 보세요.</div>');
  if (list.length) await gRender(40);
}
async function gRender(n){
  const list = S.gList, G = S.gG; const el = $('#gList'); if (!el) return; const from = S.gShown, to = Math.min(list.length, from + n);
  const html = [];
  for (let i = from; i < to; i++){ const r = list[i], it = r.it; let sn = '';
    if (r.where.includes('본문')){ const raw = await DB.get('text', tkey(it)); if (raw) sn = snippetOf(raw, G); }
    html.push(`<div class="gres"><div class="rk">${i + 1}</div><div class="bd2"><div class="t"><span class="ftag" style="background:${CAT_COLOR[catOf(it.e)]}">${esc((it.e || '-').toUpperCase().slice(0, 4))}</span><a href="#" data-k="${esc(keyOf(it))}">${hl(it.n, G.groups.flatMap(g => g.alts))}</a> ${yBadge(it, 0)} ${r.partial ? '<span class="st old">일부 일치</span>' : ''}</div>
      <div class="p">${esc(srcById(it.s)?.name || '')} › ${esc(it.p)} · ${fmtSize(it.z)} · ${fmtDate(it.m, true)} · 일치: ${r.where.join('·')}${r.cnt ? ` (본문 ${r.cnt}회)` : ''}</div>${sn ? `<div class="s">${sn}</div>` : ''}</div>
      <div class="acts2"><button class="btn sm" data-prev="${esc(keyOf(it))}">미리보기</button><button class="btn sm" data-addsel="${esc(keyOf(it))}">${S.selected.has(keyOf(it)) ? '선택됨 ✓' : '선택에 추가'}</button></div></div>`); }
  el.insertAdjacentHTML('beforeend', html.join('')); S.gShown = to;
  $('#gMore').innerHTML = to < list.length ? `<button class="btn" id="gMoreBtn">더 보기 (${(list.length - to).toLocaleString()}개 남음)</button>` : '';
  if ($('#gMoreBtn')) $('#gMoreBtn').onclick = () => gRender(60);
}
$('#gRes').addEventListener('click', e => {
  const a = e.target.closest('[data-k],[data-prev]'); if (a){ e.preventDefault(); const it = S.byKey.get(a.dataset.k || a.dataset.prev); if (it) openPreview(it); return; }
  const b = e.target.closest('[data-addsel]'); if (b){ S.selected.add(b.dataset.addsel); b.textContent = '선택됨 ✓'; renderTable(); toast('「파일 검색·추출」 탭의 선택 목록에 추가했습니다 — ZIP·복사로 꺼낼 수 있습니다'); }
});
let gT; $('#gq').addEventListener('input', () => { clearTimeout(gT); gT = setTimeout(() => globalSearch(), 350); });
$('#gq').addEventListener('keydown', e => { if (e.key === 'Enter'){ clearTimeout(gT); globalSearch(); } });
$('#gBtn').onclick = () => globalSearch();
for (const id of ['gCat', 'gSrc', 'gSyn']) $('#' + id).addEventListener('change', () => globalSearch());
$('#gExport').onclick = () => {
  if (!S.gList || !S.gList.length) return toast('먼저 통합 검색을 하세요'); if (!window.XLSX) return toast('엑셀 모듈을 불러오지 못했습니다', 3500, true);
  const rows = S.gList.map((r, i) => { const d = docYear(r.it); return [i + 1, srcById(r.it.s)?.name || '', r.it.p.replace(/\//g, '\\'), r.it.n, d.y || '', d.src, r.where.join('·'), r.cnt, fmtSize(r.it.z), fmtDate(r.it.m)]; });
  const ws = XLSX.utils.aoa_to_sheet([[`통합 검색 결과 — 「${$('#gq').value}」`], [`${fmtDate(Date.now())} · ${rows.length}개 · ${SIGN}`], [], ['순위', '자료원', '경로', '파일명', '자료 연도', '연도 근거', '일치 위치', '본문 일치 횟수', '크기', '수정일'], ...rows]);
  ws['!cols'] = [{ wch: 6 }, { wch: 18 }, { wch: 70 }, { wch: 40 }, { wch: 9 }, { wch: 9 }, { wch: 14 }, { wch: 10 }, { wch: 10 }, { wch: 17 }];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, '통합검색'); saveWb(wb, `S-Tec_통합검색_${stamp()}.xlsx`);
};
$('#gSelAll').onclick = () => { if (!S.gList) return; S.gList.forEach(r => S.selected.add(keyOf(r.it))); renderTable(); toast(`${S.gList.length.toLocaleString()}개를 선택 목록에 추가했습니다 — 「파일 검색·추출」 탭에서 ZIP·복사`, 4000); };

/* ---------- 주제별 자동 분류 ---------- */
function renderTopics(){
  const box = $('#gTopics'); if (!S.files.length){ box.innerHTML = '<div class="empty">자료원을 연결하면 전체 자료를 주제별로 나눠 보여 줍니다.</div>'; return; }
  const out = TOPICS.map(([lab, kws]) => { const ks = kws.split('|').map(norm); let n = 0, inBody = 0;
    for (const it of S.files){ const nn = it.nn || (it.nn = norm(it.n)), dn = it.dn || (it.dn = norm(it.p.slice(0, it.p.length - it.n.length))); const c = S.content.get(keyOf(it));
      if (ks.some(k => nn.includes(k) || dn.includes(k))) n++; else if (c && ks.some(k => c.n.includes(k))){ n++; inBody++; } }
    return { lab, kws, n, inBody }; });
  const imgs = S.files.filter(f => catOf(f.e) === '이미지').length;
  box.innerHTML = out.map(t => `<button class="topic" data-kw="${esc(t.kws)}"><b>${t.lab}</b><span>${t.n.toLocaleString()}<small>개</small></span><i>${t.inBody ? `본문에서만 찾은 ${t.inBody.toLocaleString()}개 포함` : '파일·폴더 이름 기준'}</i></button>`).join('')
    + `<button class="topic" data-cat="이미지"><b>📷 사진·현장</b><span>${imgs.toLocaleString()}<small>개</small></span><i>${$('#gOcr').checked ? '글자 인식 포함' : '「글자 인식」을 켜면 사진 속 글자도 검색'}</i></button>`;
  box.querySelectorAll('.topic').forEach(b => b.onclick = () => { if (b.dataset.cat){ $('#gCat').value = b.dataset.cat; $('#gq').value = ''; S.gList = S.files.filter(f => catOf(f.e) === '이미지').map(it => ({ it, s: 1, where: ['파일명'], cnt: 0 })); S.gG = { groups: [], years: [] }; S.gShown = 0;
      $('#gInfo').textContent = `사진 ${S.gList.length.toLocaleString()}개`; $('#gRes').innerHTML = '<div id="gList"></div><div style="text-align:center;margin:10px" id="gMore"></div>'; gRender(40); return; }
    $('#gCat').value = ''; $('#gq').value = b.querySelector('b').textContent.replace(/^\S+\s/, ''); globalSearch(b.dataset.kw.split('|').join(' '), { or: b.dataset.kw.split('|') }); $('#gRes').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/* ---------- 전체 파일 내용 분석 ---------- */
function analyzeTargets(ocr){
  const avail = new Set(S.sources.filter(s => s.status === 'ok').map(s => s.id));
  const all = S.files.filter(it => (EXTRACT_EXT.has(it.e) || (ocr && IMG_OCR.has(it.e))) && it.z > 0 && it.z < 50 * 1024 * 1024);
  const todo = all.filter(it => avail.has(it.s) && !S.content.has(keyOf(it)) && !S.failed.has(keyOf(it)));
  const offline = all.filter(it => !avail.has(it.s) && !S.content.has(keyOf(it))).length;
  return { all, todo, offline };
}
function renderAnalyzeStats(){
  const ocr = $('#gOcr').checked; const { all, todo, offline } = analyzeTargets(ocr); const done = all.filter(it => S.content.has(keyOf(it))).length;
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  $('#gStats').innerHTML = `<div class="kpi main"><small>전체 분석 진행률</small><b>${pct}%</b><span>${done.toLocaleString()} / ${all.length.toLocaleString()}개 문서</span></div>
    <div class="kpi" style="--c:var(--gr)"><small>분석 완료</small><b>${done.toLocaleString()}</b><span>본문 검색 가능</span></div>
    <div class="kpi" style="--c:var(--nv2)"><small>남은 문서</small><b>${todo.length.toLocaleString()}</b><span>이어서 분석</span></div>
    <div class="kpi" style="--c:var(--or)"><small>분리됨 · 대기</small><b>${offline.toLocaleString()}</b><span>외장하드 연결 후 분석</span></div>
    <div class="kpi" style="--c:var(--rd)"><small>읽기 실패</small><b>${S.failed.size.toLocaleString()}</b><span>암호·손상·구형 형식</span></div>`;
  $('#gPct').style.width = pct + '%';
}
async function analyzeAll(){
  const ocr = $('#gOcr').checked; const { todo } = analyzeTargets(ocr);
  if (!S.files.length){ toast('먼저 자료원을 연결하세요', 3000, true); return switchTab('src'); }
  if (!todo.length){ toast('새로 분석할 문서가 없습니다 — 모두 분석되었습니다'); renderAnalyzeStats(); return; }
  const max = Math.min(todo.length, +$('#gMax').value);
  todo.sort((a, b) => (IMG_OCR.has(a.e) - IMG_OCR.has(b.e)) || (b.m - a.m));   // 문서 먼저 · 최신 파일 먼저
  for (const id of new Set(todo.slice(0, max).map(i => i.s))){ const s = srcById(id); if (s && s.handle){ try { await ensurePerm(s); } catch(e){} } }
  const job = progOpen(`전체 파일 내용 분석 — ${max.toLocaleString()}개`); const t0 = Date.now(); let ok = 0, bad = 0;
  for (let i = 0; i < max; i++){ if (job.stop) break; const it = todo[i];
    const el = (Date.now() - t0) / 1000, eta = i ? Math.round(el / i * (max - i)) : 0;
    prog(i, max, `${i + 1} / ${max.toLocaleString()} · 완료 ${ok.toLocaleString()} · 실패 ${bad}${eta ? ` · 남은 시간 약 ${eta >= 60 ? Math.round(eta / 60) + '분' : eta + '초'}` : ''}\n${it.p}`);
    try { await extractAny(it, { ocr }); ok++; } catch(e){ S.failed.add(keyOf(it)); bad++; }
    if (i % 3 === 0) await tick(); }
  const stopped = job.stop; progClose(); renderAnalyzeStats(); renderTopics(); updateHero();
  toast(`${stopped ? '(중지됨 — 다음에 이어서 분석) ' : ''}본문 ${ok.toLocaleString()}개 분석 완료${bad ? ` · 읽기 실패 ${bad}개` : ''}`, 5000);
  if ($('#gq').value.trim()) globalSearch();
}
$('#gAnalyze').onclick = analyzeAll;
$('#gOcr').onchange = () => { renderAnalyzeStats(); renderTopics(); };
$('#gReset').onclick = async () => {
  if (!(await dialog('분석 결과 초기화', '<p>저장된 본문 분석 결과를 모두 지울까요? (실제 파일은 그대로이며, 다시 분석하면 됩니다)</p>', [['취소', false], ['초기화', true, 'warn']]))) return;
  await DB.req('text', 'readwrite', o => o.clear()); S.failed.clear(); await loadContent(); renderAnalyzeStats(); renderTopics(); updateHero(); toast('분석 결과를 지웠습니다');
};
function renderAllTab(){ const sel = $('#gSrc'), v = sel.value; sel.innerHTML = '<option value="">전체 자료원</option>' + S.sources.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join(''); sel.value = S.sources.some(s => s.id === v) ? v : '';
  renderAnalyzeStats(); renderTopics(); }
for (const c of [...Object.keys(CATS), '기타']) $('#gCat').insertAdjacentHTML('beforeend', `<option>${c}</option>`);
