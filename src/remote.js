/* =====================================================================
   S-Tec Remote Data Extraction Program — 원격으로 타인 PC 연결 (동의 기반 P2P)
   - 상대방이 같은 프로그램을 자기 PC에서 열고, 공유할 폴더를 직접 고르고 「허용」해야만 연결됩니다.
   - 파일은 두 PC 사이에서 직접(P2P·WebRTC) 오가며 서버에 올라가지 않습니다.
     처음 연결(코드 교환)만 통합 로그인 서버(Supabase)를 신호 통로로 씁니다.
   - 동의 없는 접속은 정보통신망법 제48조 위반입니다. 반드시 PC 주인의 허락을 받고 쓰세요.
   Designed & Developed by Rat Rae Choi
   ===================================================================== */
const RTC_CFG = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };
const CHUNK = 64 * 1024;
const RID = () => Math.random().toString(36).slice(2, 10);
const randCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
S.remote = { role: null, code: null, sig: null, pc: null, dc: null, items: null, host: '', srcId: null, peerId: RID(), to: null, ice: [], reqId: 0, pend: new Map(), cur: null, q: [], busy: false, status: '' };
window.__RDX_PEERID = S.remote.peerId;   // 신호 통로 구현이 내 식별자를 쓰도록 노출(무작위 값)

/* ---------- 신호 통로: Supabase Realtime (처음 연결 코드 교환만) ---------- */
let _sb = null;
async function sbClient() {
  if (_sb) return _sb;
  if (!window.supabase || !window.supabase.createClient) throw new Error('이 버전(파일 하나 배포본·로그인 없는 화면)에서는 원격 연결 신호 서버를 쓸 수 없습니다. 웹 주소(로그인) 버전에서 사용하세요.');
  let url = 'https://mnsuebexlzhvomxhrear.supabase.co', key = 'sb_publishable_QAD9rHyR_zI8Oyl30VuXqw_tDof_Ctx';
  try { const r = await fetch('auth-config.json', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j.supabaseUrl) { url = j.supabaseUrl; key = j.supabaseAnonKey; } } } catch (e) {}
  _sb = window.supabase.createClient(url, key, { auth: { persistSession: false } }); return _sb;
}
function supaSignal(code, onMsg) {
  return new Promise(async (res, rej) => {
    let sb; try { sb = await sbClient(); } catch (e) { return rej(e); }
    const ch = sb.channel('rdx-remote-' + code, { config: { broadcast: { self: false, ack: false } } });
    ch.on('broadcast', { event: 'sig' }, ({ payload }) => { if (payload && payload.from !== S.remote.peerId) onMsg(payload); });
    ch.subscribe(st => { if (st === 'SUBSCRIBED') res({ send: m => ch.send({ type: 'broadcast', event: 'sig', payload: Object.assign({ from: S.remote.peerId }, m) }), close: () => { try { sb.removeChannel(ch); } catch (e) {} } });
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') rej(new Error('신호 서버에 연결하지 못했습니다(인터넷·로그인 확인)')); });
  });
}
const makeSignal = (code, onMsg) => (window.__RDX_SIGNAL ? window.__RDX_SIGNAL(code, onMsg) : supaSignal(code, onMsg));

/* ---------- 공통: 데이터 채널 파일 보내기(끊어 보내기 · 밀림 방지) ---------- */
async function dcSendBuf(dc, u8) {
  for (let o = 0; o < u8.length; o += CHUNK) {
    if (dc.readyState !== 'open') throw new Error('연결이 끊겼습니다');
    if (dc.bufferedAmount > 8 * 1024 * 1024) await new Promise(r => { dc.bufferedAmountLowThreshold = 1024 * 1024; const h = () => { dc.removeEventListener('bufferedamountlow', h); r(); }; dc.addEventListener('bufferedamountlow', h); setTimeout(() => { dc.removeEventListener('bufferedamountlow', h); r(); }, 4000); });
    dc.send(u8.slice(o, o + CHUNK));
  }
}

/* ---------- 제공자(HOST): 상대가 내 폴더를 보도록 허용 ---------- */
function setupHostDC(dc) {
  dc.binaryType = 'arraybuffer';
  dc.onopen = () => { S.remote.status = '연결됨'; hostRenderStatus();
    const files = [...S.remote.items.keys()].map(p => { const it = S.remote.items.get(p); return [p, it.z, it.m]; });
    dc.send(JSON.stringify({ t: 'index', host: getMgr().name || getMgr().company || '상대 PC', files })); };
  dc.onclose = () => { S.remote.status = '연결 끊김'; hostRenderStatus(); };
  dc.onmessage = async ev => {
    if (typeof ev.data !== 'string') return;
    let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (m.t !== 'req') return;
    const it = S.remote.items.get(m.path);
    hostRenderStatus(`보내는 중: ${m.path.split('/').pop()}`);
    if (!it) { dc.send(JSON.stringify({ t: 'res-head', id: m.id, ok: false, err: '파일 없음' })); return; }
    try {
      let u8;
      if (m.kind === 'text') { let t; try { t = await extractText(it); } catch (e) { t = '[본문 추출 실패] ' + (e.message || e); } u8 = new TextEncoder().encode(t); }
      else { const f = await getFileFor(it); if (f.size > 300 * 1024 * 1024) throw new Error('300MB 초과'); u8 = new Uint8Array(await f.arrayBuffer()); }
      dc.send(JSON.stringify({ t: 'res-head', id: m.id, ok: true, size: u8.length }));
      await dcSendBuf(dc, u8);
      dc.send(JSON.stringify({ t: 'res-done', id: m.id }));
    } catch (e) { try { dc.send(JSON.stringify({ t: 'res-head', id: m.id, ok: false, err: e.message || String(e) })); } catch (_) {} }
    hostRenderStatus('연결됨 · 대기 중');
  };
}
async function hostApprove(clientId, name) {
  S.remote.to = clientId; S.remote.ice = [];
  const pc = S.remote.pc = new RTCPeerConnection(RTC_CFG);
  pc.oniceconnectionstatechange = () => { if (['failed', 'disconnected', 'closed'].includes(pc.iceConnectionState)) { S.remote.status = '연결 끊김 (' + pc.iceConnectionState + ')'; hostRenderStatus(); } };
  pc.onicecandidate = e => { if (e.candidate) S.remote.sig.send({ k: 'ice', to: clientId, c: e.candidate }); };
  const dc = S.remote.dc = pc.createDataChannel('files', { ordered: true });
  setupHostDC(dc);
  const off = await pc.createOffer(); await pc.setLocalDescription(off);
  S.remote.sig.send({ k: 'offer', to: clientId, sdp: pc.localDescription });
  S.remote.status = `${name || '상대'} 승인됨 — 연결 중…`; hostRenderStatus();
}
async function hostStart() {
  if (S.remote.role) return toast('이미 원격 세션이 열려 있습니다. 먼저 종료하세요.', 3500, true);
  const srcs = S.sources.filter(s => s.status === 'ok' && ['pc', 'ext', 'session'].includes(s.kind));
  if (!srcs.length) { toast('먼저 공유할 「이 PC 폴더」나 외장하드를 연결하세요', 4000, true); return switchTab('src'); }
  const ok = await dialog('📡 내 PC를 원격 제공', `
    <p class="hint">상대방이 아래에서 고른 폴더의 파일을 <b>보고 가져갈 수 있도록</b> 허용합니다. 파일은 두 PC 사이에서 직접 오가며 서버에 올라가지 않습니다. 연결은 언제든 끊을 수 있습니다.</p>
    <div class="remc" style="margin:10px 0">${srcs.map(s => `<label class="chk"><input type="checkbox" class="rshare" value="${s.id}" checked> ${esc(s.name)} <span class="hint" style="margin:0">(${Number(s.count || 0).toLocaleString()}개)</span></label>`).join('')}</div>
    <label class="chk" style="align-items:flex-start"><input type="checkbox" id="rhConsent"> <span>이 PC의 선택한 폴더 자료를 상대방이 보고 가져가도록 <b>제가 직접 허용</b>합니다. (상대방 동의 없이 접속당하는 것이 아니라, 제가 허락하는 것입니다)</span></label>`,
    [['취소', false], ['코드 만들고 기다리기', true, 'pri']]);
  if (!ok) return;
  if (!$('#rhConsent').checked) return toast('허용에 동의해야 공유할 수 있습니다', 3500, true);
  const picked = [...document.querySelectorAll('.rshare:checked')].map(c => c.value);
  if (!picked.length) return toast('공유할 자료원을 하나 이상 고르세요', 3000, true);
  S.remote.items = new Map();
  for (const sid of picked) { const nm = safeName(srcById(sid).name); for (const it of S.files) if (it.s === sid) S.remote.items.set(nm + '/' + it.p, it); }
  const code = S.remote.code = randCode(); S.remote.role = 'host'; S.remote.status = '상대 접속 대기 중';
  try {
    S.remote.sig = await makeSignal(code, async m => {
      if (m.k === 'join') { if (S.remote.dc && S.remote.dc.readyState === 'open') return S.remote.sig.send({ k: 'busy', to: m.from });
        const go = await dialog('🔗 연결 요청', `<p><b>${esc(m.name || '상대')}</b> 님이 이 PC에 연결하려 합니다.</p><p class="hint">허용하면 선택한 폴더의 파일 목록이 전달되고, 상대가 파일을 열거나 가져갈 수 있습니다.</p>`, [['거절', false, 'warn'], ['허용', true, 'pri']]);
        if (go) hostApprove(m.from, m.name); else S.remote.sig.send({ k: 'reject', to: m.from }); }
      else if (m.k === 'answer') { try { await S.remote.pc.setRemoteDescription(m.sdp); for (const c of S.remote.ice) await S.remote.pc.addIceCandidate(c); S.remote.ice = []; } catch (e) {} }
      else if (m.k === 'ice' && m.to === S.remote.peerId) { try { if (S.remote.pc && S.remote.pc.remoteDescription) await S.remote.pc.addIceCandidate(m.c); else S.remote.ice.push(m.c); } catch (e) {} }
    });
  } catch (e) { S.remote.role = null; return toast(e.message || String(e), 5000, true); }
  hostRenderStatus();
  dialog('📡 원격 제공 중 — 이 창을 열어 두세요', `
    <p>상대방에게 아래 <b>연결 코드</b>를 알려 주세요. 상대는 자기 PC에서 이 프로그램을 열고 「🌐 타인 PC에 원격 연결」에 이 코드를 넣습니다.</p>
    <div style="text-align:center;margin:14px 0"><div style="font-size:40px;font-weight:900;letter-spacing:8px;color:var(--nv2);font-variant-numeric:tabular-nums">${code}</div>
      <button class="btn sm" id="rhCopy" style="margin-top:6px">코드 복사</button></div>
    <div class="hint" id="rhStat2">상대 접속을 기다리는 중…</div>
    <p class="hint" style="margin-top:10px">공유 폴더: ${picked.map(id => esc(srcById(id).name)).join(', ')} · 파일 ${S.remote.items.size.toLocaleString()}개</p>`,
    [['연결 종료', 'stop', 'warn'], ['닫기(계속 제공)', false]]).then(v => { if (v === 'stop') remoteStop(); });
  setTimeout(() => { const b = $('#rhCopy'); if (b) b.onclick = () => navigator.clipboard.writeText(code).then(() => toast('코드를 복사했습니다')); }, 0);
}
function hostRenderStatus(extra) {
  const el = $('#rhStat2'); if (el) el.textContent = (extra || S.remote.status || '') ;
  renderRemoteCard();
}

/* ---------- 연결자(CLIENT): 상대 PC에 연결해 자료 보기·추출 ---------- */
function setupClientDC(dc) {
  dc.binaryType = 'arraybuffer'; S.remote.dc = dc;
  dc.onopen = () => { S.remote.status = '연결됨'; try { progClose(); } catch (e) {} renderRemoteCard(); };
  dc.onclose = () => { S.remote.status = '연결 끊김'; const s = srcById(S.remote.srcId); if (s) { s.status = 'off'; renderSources(); } renderRemoteCard(); for (const [, p] of S.remote.pend) p.reject(new Error('연결이 끊겼습니다')); S.remote.pend.clear(); };
  dc.onmessage = ev => {
    if (typeof ev.data === 'string') {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 'index') { clientIndex(m); return; }
      const p = S.remote.pend.get(m.id); if (!p) return;
      if (m.t === 'res-head') { if (!m.ok) { p.reject(new Error(m.err || '실패')); S.remote.pend.delete(m.id); S.remote.cur = null; pump(); } else { p.size = m.size; p.parts = []; p.got = 0; S.remote.cur = m.id; } }
      else if (m.t === 'res-done') { const buf = new Blob(p.parts); buf.arrayBuffer().then(ab => p.resolve(ab)); S.remote.pend.delete(m.id); S.remote.cur = null; S.remote.busy = false; pump(); }
    } else { const p = S.remote.pend.get(S.remote.cur); if (p) { p.parts.push(ev.data); p.got += ev.data.byteLength || ev.data.size || 0; if (p.onprog) p.onprog(p.got, p.size); } }
  };
}
function clientIndex(m) {
  try { progClose(); } catch (e) {}
  S.remote.host = m.host || '상대 PC';
  const id = S.remote.srcId = 'remote-' + S.remote.code;
  let src = srcById(id);
  if (!src) { src = { id, name: '원격 · ' + S.remote.host, kind: 'remote', added: Date.now(), lastScan: Date.now(), count: 0, size: 0, status: 'ok' }; S.sources.push(src); }
  src.status = 'ok'; src.lastScan = Date.now(); src.count = m.files.length; src.size = m.files.reduce((a, f) => a + (f[1] || 0), 0);
  setFiles(id, m.files); refreshAll();
  toast(`「${src.name}」 연결됨 · 파일 ${m.files.length.toLocaleString()}개 — 검색·추출할 수 있습니다`, 4500);
  renderRemoteCard();
}
async function clientConnect() {
  if (S.remote.role) return toast('이미 원격 세션이 열려 있습니다. 먼저 종료하세요.', 3500, true);
  const me = getMgr().name || '';
  const ok = await dialog('🌐 타인 PC에 원격 연결', `
    <p class="hint">상대방이 자기 PC에서 이 프로그램을 열고 「📡 내 PC를 원격 제공」으로 만든 <b>연결 코드</b>가 있어야 합니다. 상대가 「허용」해야 연결됩니다.</p>
    <div class="grid" style="margin:10px 0"><label class="f">연결 코드<input id="rcCode" placeholder="예) 7K2P9M" maxlength="8" style="text-transform:uppercase;font-size:18px;letter-spacing:3px"></label>
    <label class="f">내 이름 (상대 화면에 표시)<input id="rcName" value="${esc(me)}" placeholder="예) 동부지사 최민영"></label></div>
    <label class="chk" style="align-items:flex-start"><input type="checkbox" id="rcConsent"> <span>상대방의 <b>동의를 받아</b> 접속하며, 업무 목적과 허락받은 범위 안에서만 자료를 사용합니다. (동의 없는 접속은 정보통신망법 위반입니다)</span></label>`,
    [['취소', false], ['연결', true, 'pri']]);
  if (!ok) return;
  const code = ($('#rcCode').value || '').trim().toUpperCase(); const name = ($('#rcName').value || '').trim();
  if (!code) return toast('연결 코드를 입력하세요', 3000, true);
  if (!$('#rcConsent').checked) return toast('상대 동의 확인에 체크해야 연결할 수 있습니다', 3500, true);
  S.remote.code = code; S.remote.role = 'client'; S.remote.status = '연결 중…'; S.remote.ice = []; renderRemoteCard();
  const job = progOpen('원격 연결 중'); prog(20, 100, '신호 서버 접속 중…');
  try {
    S.remote.sig = await makeSignal(code, async m => {
      if (m.k === 'offer') {
        S.remote.to = m.from;
        const pc = S.remote.pc = new RTCPeerConnection(RTC_CFG);
        pc.oniceconnectionstatechange = () => { S.remote.status = '연결 ' + pc.iceConnectionState; renderRemoteCard(); if (pc.iceConnectionState === 'failed') toast('직접 연결에 실패했습니다 — 두 PC가 같은 사무실 망이 아니거나 방화벽이 막는 경우입니다. 「카탈로그」 방식을 쓰세요.', 7000, true); };
        pc.onicecandidate = e => { if (e.candidate) S.remote.sig.send({ k: 'ice', to: m.from, c: e.candidate }); };
        pc.ondatachannel = e => setupClientDC(e.channel);
        await pc.setRemoteDescription(m.sdp); for (const c of S.remote.ice) await pc.addIceCandidate(c); S.remote.ice = [];
        const ans = await pc.createAnswer(); await pc.setLocalDescription(ans);
        S.remote.sig.send({ k: 'answer', to: m.from, sdp: pc.localDescription });
      } else if (m.k === 'ice' && m.to === S.remote.peerId) { try { if (S.remote.pc && S.remote.pc.remoteDescription) await S.remote.pc.addIceCandidate(m.c); else S.remote.ice.push(m.c); } catch (e) {} }
      else if (m.k === 'reject') { progClose(); toast('상대가 연결을 거절했습니다', 4000, true); remoteStop(); }
      else if (m.k === 'busy') { progClose(); toast('상대 PC가 이미 다른 연결을 제공 중입니다', 4000, true); remoteStop(); }
    });
    S.remote.sig.send({ k: 'join', name });
    prog(60, 100, '상대의 허용을 기다리는 중… (상대 화면에서 「허용」을 눌러야 합니다)');
    setTimeout(() => { if (S.remote.role === 'client' && (!S.remote.dc || S.remote.dc.readyState !== 'open')) progClose(); }, 2500);
  } catch (e) { progClose(); S.remote.role = null; toast(e.message || String(e), 5000, true); renderRemoteCard(); }
}
/* 요청 큐(한 번에 하나씩) */
function pump() {
  if (S.remote.busy || !S.remote.q.length) return;
  const dc = S.remote.dc; if (!dc || dc.readyState !== 'open') { const j = S.remote.q.shift(); j.reject(new Error('원격 연결이 없습니다')); return pump(); }
  S.remote.busy = true; const j = S.remote.q.shift(); const id = ++S.remote.reqId;
  S.remote.pend.set(id, { resolve: j.resolve, reject: j.reject, onprog: j.onprog });
  dc.send(JSON.stringify({ t: 'req', id, kind: j.kind, path: j.path }));
}
function remoteReq(kind, path, onprog) { return new Promise((resolve, reject) => { S.remote.q.push({ kind, path, resolve, reject, onprog }); pump(); }); }
async function remoteGetFile(it) {
  const big = it.z > 3 * 1024 * 1024; let t0;
  if (big) { toast(`원격 파일 받는 중… ${it.n} (${fmtSize(it.z)})`, 60000); t0 = Date.now(); }
  const ab = await remoteReq('file', it.p); if (big) toast('받기 완료: ' + it.n, 2000);
  return new File([ab], it.n, { lastModified: it.m });
}
async function remoteTextOf(it) { const ab = await remoteReq('text', it.p); return new TextDecoder().decode(new Uint8Array(ab)); }

/* ---------- 종료 ---------- */
function remoteStop() {
  const r = S.remote;
  try { if (r.dc) r.dc.close(); } catch (e) {} try { if (r.pc) r.pc.close(); } catch (e) {} try { if (r.sig) r.sig.send({ k: 'bye' }); r.sig && r.sig.close(); } catch (e) {}
  for (const [, p] of r.pend) p.reject(new Error('연결 종료'));
  const wasClient = r.role === 'client', sid = r.srcId;
  Object.assign(S.remote, { role: null, code: null, sig: null, pc: null, dc: null, items: null, to: null, ice: [], pend: new Map(), cur: null, q: [], busy: false, status: '' });
  if (wasClient && sid) { const s = srcById(sid); if (s) s.status = 'off'; }
  renderSources(); renderRemoteCard(); updateHero(); toast('원격 연결을 종료했습니다');
}

/* ---------- 메인 화면 「자료원 연결」 카드 ---------- */
function renderRemoteCard() {
  const box = $('#remoteBox'); if (!box) return; const r = S.remote;
  if (r.role === 'host') {
    box.innerHTML = `<div class="remstat host"><div><b>📡 내 PC 원격 제공 중</b><div class="hint" style="margin:2px 0 0">연결 코드 <b style="color:var(--nv2);letter-spacing:2px">${r.code}</b> · 파일 ${(r.items ? r.items.size : 0).toLocaleString()}개 · ${esc(r.status || '대기 중')}</div></div>
      <div class="row"><button class="btn sm" id="rCode2">코드 보기</button><button class="btn sm warn" id="rStop">연결 종료</button></div></div>`;
    $('#rCode2').onclick = () => dialog('연결 코드', `<div style="text-align:center;font-size:40px;font-weight:900;letter-spacing:8px;color:var(--nv2)">${r.code}</div>`, [['닫기', false, 'pri']]);
  } else if (r.role === 'client') {
    const s = srcById(r.srcId);
    box.innerHTML = `<div class="remstat ${s && s.status === 'ok' ? 'on' : ''}"><div><b>🌐 ${esc(r.host || '타인 PC')}에 원격 연결${s && s.status === 'ok' ? ' 됨' : '…'}</b><div class="hint" style="margin:2px 0 0">${s ? `파일 ${Number(s.count || 0).toLocaleString()}개 · 검색·추출 가능` : esc(r.status || '연결 중…')}</div></div>
      <div class="row">${s && s.status === 'ok' ? `<button class="btn sm" id="rGo">원격 자료 보기</button>` : ''}<button class="btn sm warn" id="rStop">연결 종료</button></div></div>`;
    if ($('#rGo')) $('#rGo').onclick = () => { $('#fSrc').value = r.srcId; switchTab('find'); applyFilter(); };
  } else {
    box.innerHTML = `<div class="remgrid">
      <button class="addc" id="btnRClient"><div class="ic">🌐</div><b>타인 PC에 원격 연결</b><small>상대가 공유한 PC의 자료를 검색·추출 — 상대의 「연결 코드」가 필요합니다</small></button>
      <button class="addc" id="btnRHost"><div class="ic">📡</div><b>내 PC를 원격 제공</b><small>내 폴더를 상대가 보도록 허용 — 연결 코드를 만들어 상대에게 알려 줍니다</small></button></div>
      <p class="hint" style="margin:8px 2px 0">※ 상대방이 자기 PC에서 이 프로그램을 열고 <b>직접 허용</b>해야 연결됩니다(동의 없는 접속은 정보통신망법 위반). 파일은 두 PC 사이에서 직접 오가며 서버에 올라가지 않습니다. 서로 다른 회사망·방화벽 환경에서는 연결이 안 될 수 있으며, 그때는 「카탈로그 내보내기/가져오기」를 쓰세요.</p>`;
    $('#btnRClient').onclick = clientConnect; $('#btnRHost').onclick = hostStart;
  }
  if ($('#rStop')) $('#rStop').onclick = remoteStop;
}
