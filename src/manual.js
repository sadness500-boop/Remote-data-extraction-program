/* =====================================================================
   S-Tec Remote Data Extraction Program — 사용자 매뉴얼 · 제작자 관리매뉴얼
   Designed & Developed by Rat Rae Choi
   블록: ['p',문단] ['ol',[항목]] ['ul',[항목]] ['steps',[[제목,설명]]] ['note',문단] ['tbl',[[행]]]
   ===================================================================== */
const USER_MAN = [
  { h: '1. 이 프로그램은 무엇인가요', blocks: [
    ['p', '에스텍 데이터 추출 프로그램(S-Tec Remote Data Extraction Program)은 이 PC와 외장하드에 흩어진 업무 파일을 색인해, ① 이름·폴더·본문으로 한 번에 찾고, ② 고객사 요청(유니드·롯데이네오스화학 등) 순번대로 자료를 모아 제출 패키지를 만들고, ③ 요청 연도의 자료가 없으면 알려 주는 프로그램입니다.'],
    ['p', '모든 파일 처리는 이 PC의 브라우저 안에서만 이루어지며 외부 서버로 전송되지 않습니다. 문서 본문을 읽는 라이브러리와 로그인 신호만 인터넷을 씁니다.'] ] },
  { h: '2. 설치 · 실행', blocks: [
    ['tbl', [['방법', '설명'],
      ['웹 버전', 'Chrome·Edge로 주소(…github.io/Remote-data-extraction-program/)를 엽니다. 주소창의 「앱 설치」를 누르면 바탕화면·시작 메뉴에 「에스텍 데이터 추출」 아이콘으로 설치됩니다.'],
      ['PC 프로그램', '설치 파일(S-Tec-Remote-Data-Extraction-PC-Setup.exe)로 설치. 「Windows의 PC 보호」가 뜨면 추가 정보 → 실행. 폴더·외장하드 연결이 바로 됩니다.'],
      ['안드로이드 앱', 'rdx-latest.apk 설치. 휴대폰은 PC 폴더 연결이 안 되어, 요청 공문 사진 읽기·통합 검색·결과 저장 용도로 씁니다.'],
      ['파일 하나', 'S-Tec-Remote-Data-Extraction-Program_v….html 더블클릭(설치 없이 실행, 로그인 없음).'] ]],
    ['note', '화면만 바뀌는 업데이트는 PC 프로그램을 다시 설치하지 않아도 됩니다. 반영이 안 보이면 새로고침(Ctrl+F5) 하세요.'] ] },
  { h: '3. 로그인과 내 정보', blocks: [
    ['p', '통합관리 시스템과 같은 아이디로 로그인합니다. 관리 콘솔 「프로그램별 권한」에서 허용된 사람만 쓸 수 있습니다.'],
    ['steps', [
      ['내 계정 (오른쪽 위 이름)', '비밀번호 변경 · 로그아웃 · 지금 동기화 · 내 정보 수정을 합니다. 여러 기기에서 같은 계정으로 쓰면 화면 설정이 동기화됩니다.'],
      ['내 정보 (사람 아이콘)', '이름·연락처·소속 조직·관리범위·사용기한을 봅니다. 「이 프로그램의 담당자 표기」로 제출 담당자를 지정하면 표지·점검표에 들어갑니다.'] ]] ] },
  { h: '4. 자료원 연결', blocks: [
    ['p', '「자료원 연결」 탭에서 자료가 있는 곳을 연결합니다. 폴더를 화면에 끌어다 놓아도 됩니다.'],
    ['ul', [
      '이 PC 폴더(상시): 예) D:\\에스텍업무. 다음부터는 「재연결」 한 번이면 됩니다.',
      '외장하드·USB: 분리해도 목록과 읽은 본문은 남아 검색됩니다. 파일을 꺼낼 때만 다시 꽂고 「재연결」하세요.',
      '1회 불러오기: PC방·공용 PC(모든 브라우저). 창을 닫으면 접근이 끝나고 목록만 남습니다.',
      '카탈로그 가져오기: 다른 PC에서 내보낸 목록으로 「어디에 무엇이 있는지」만 검색합니다(파일 원본 제외).' ]],
    ['note', '「시스템·프로그램 폴더 제외」는 켜 두세요(Windows·AppData 같은 불필요한 수십만 개를 걸러 줍니다). C: 통째보다 업무 폴더 단위로 연결하는 것이 빠릅니다. Windows 폴더나 사용자 폴더 최상위는 브라우저 보안상 선택이 막힙니다.'] ] },
  { h: '5. 고객사 제출자료 만들기 (핵심 기능)', blocks: [
    ['p', '「고객사 제출자료」 탭에서, 고객사 요청 순번대로 자료를 찾아 묶습니다.'],
    ['steps', [
      ['① 요청 양식 고르기', '왼쪽에서 유니드·롯데이네오스화학 등 양식을 고릅니다. 새 고객사는 「요청 파일로 불러오기」(Word·PDF·PPT·한글·엑셀·사진 글자 인식)나 「메일·공문 붙여넣기」로 양식을 만듭니다. 「요청 원문 보기」로 원본을 다시 확인할 수 있습니다.'],
      ['② 기준연도 확인', '요청 자료의 연도(예: 2026)를 맞춥니다. 항목마다 「2026년 자료 필요」·「최근 3년」·「최신본」·「연도 무관」 기준이 붙습니다.'],
      ['③ 자료 자동 찾기', '파일명·폴더명의 단어로 항목별 자료를 찾아 1번부터 순서대로 놓고, 가장 알맞은 파일을 추천합니다.'],
      ['④ 본문까지 정밀 분석', 'HWP·Word·Excel·PDF 본문을 읽어 파일명에 없는 단어와 문서 안의 연도까지 확인해 더 정확히 찾습니다.'],
      ['⑤ 자료 부족 알림', '요청 연도 자료가 없고 지난해 자료만 있으면 「2026년 자료 없음 — 2025년까지만 있음」으로 표시합니다. 못 찾은 항목은 「자료 없음」, 연도 근거가 수정일뿐이면 「확인 필요」입니다.'],
      ['⑥ 후보 고르기 · 해당없음', '틀린 파일은 ✕로 빼고, 「다른 후보」·「직접 찾아 추가」로 바꿉니다. 당사에 없는 항목은 「해당없음」(사유)으로 표시합니다.'],
      ['⑦ 제출 패키지 만들기(ZIP)', '항목별 순번 폴더(롯데 적격평가는 순번별 .zip)에 추천 1개와 유사 후보를 함께 담고, 「_후보목록」으로 설명합니다. 빈 서식으로 보이는 파일은 [양식]으로 표시됩니다. 표지·목차(Word)와 점검표(엑셀)도 함께 들어갑니다.'] ]],
    ['note', '한 항목에 한 파일만 넣지 않고 비슷한 자료를 모두 담으므로, 폴더에서 맞는 것을 골라 제출하면 됩니다. 연도 판단 순서: 파일명(2026·26년·260301) → 폴더명 → 본문에 많이 나온 연도 → 파일 수정일(참고·확인 필요).'] ] },
  { h: '6. 전체 분석 · 통합 검색', blocks: [
    ['ul', [
      '전체 분석: 고객사 요청과 관계없이 연결된 모든 문서의 본문을 읽어 둡니다(중단 후 이어서 가능, 사진·스캔 PDF 글자 인식 선택). 대용량은 자료원·폴더별로 나눠 돌리세요.',
      '통합 검색: 문장으로 적어도 됩니다. 예) 「2025년 한국제지 화재 경위서」 → 파일명·폴더·본문 전체에서 찾고, 비슷한 말(사고↔재해·경위서)과 연도까지 반영해 순위대로 보여 줍니다.',
      '주제별 자동 분류: 안전보건·근태·인사·계약·교육·공문·재무·보고서·사고·사진 주제로 전체 자료를 나눠 봅니다.' ]] ] },
  { h: '7. 파일 검색 · 추출', blocks: [
    ['ul', [
      '검색: 띄어쓰기는 AND(모두 포함), 초성 가능(ㅇㅎㅅㅍㄱ=위험성평가), 제외는 -단어(계약서 -백업). 분류·확장자·자료 연도·수정일로 거릅니다.',
      '추출: ZIP(2GB 이하) · 폴더·외장하드로 복사(용량 제한 없음, 같은 이름은 (1)) · 목록 엑셀/CSV · 본문 텍스트(TXT) · 연동용 JSON.' ]] ] },
  { h: '8. 본문 검색 · 현황 · 중복', blocks: [
    ['ul', [
      '본문 검색: HWP·HWPX·DOCX·XLSX·XLS·PPTX·PDF·TXT 안의 단어를 찾습니다(현재 검색 결과 대상).',
      '현황·중복: 분류별·자료 연도별 통계, 용량 큰 파일, 같은 이름+같은 크기의 중복 의심 파일을 보여 줍니다.' ]] ] },
  { h: '9. 원격으로 타인 PC 연결 (동의 기반)', blocks: [
    ['p', '상대방이 자기 PC에서 이 프로그램을 열고 폴더를 공유하며 「허용」해야만 연결됩니다. 몰래 접속하는 기능이 아니며, 동의 없는 접속은 정보통신망법 제48조 위반입니다.'],
    ['steps', [
      ['내 PC를 원격 제공', '공유할 폴더를 고르고 허용하면 연결 코드가 생깁니다. 상대에게 코드를 알려 주고 창을 열어 둡니다. 상대가 요청하면 「허용」을 눌러야 열립니다.'],
      ['타인 PC에 원격 연결', '상대가 준 코드를 넣고 연결하면 상대 PC의 공유 폴더가 「원격 · ○○ PC」 자료원으로 나타납니다. 검색·본문분석·제출자료 정리·추출을 그대로 씁니다.'] ]],
    ['note', '파일은 두 PC 사이에서 직접(P2P) 오가며 서버에 저장되지 않습니다. 서로 다른 회사망·방화벽이면 연결이 안 될 수 있고, 그때는 「카탈로그 내보내기(목록+본문)」를 보내 「카탈로그 가져오기」로 대체합니다.'] ] },
  { h: '10. 자주 묻는 문제', blocks: [
    ['ul', [
      '용량이 커도 연결·색인은 목록만 읽어 가볍습니다. 무거운 것은 「전체 분석(본문 읽기)」뿐이니 폴더별로 나눠 돌리세요.',
      '구형 DOC·PPT·XLS(97-2003)는 본문을 못 읽습니다 — DOCX·PPTX·XLSX로 저장해 쓰세요.',
      '암호·배포용 HWP는 미리보기 글자만, 스캔 이미지 PDF·사진은 「글자 인식」을 켜야 읽습니다.',
      'PC방·공용 PC 사용 후에는 자료원을 「삭제」하고 브라우저를 닫으세요. 타인 PC·매체 자료는 소유자 동의 범위에서만 사용합니다.' ]] ] },
];

const ADMIN_MAN = [
  { h: '1. 전체 구조', blocks: [
    ['p', '이 프로그램은 「에스텍 운영 및 영업 통합관리 시스템」의 프로그램 중 하나(코드 rdx)로, 메인 화면 「성과 관리 시스템」과 「통합 출입관리 시스템」 사이(sort 105)에 배치됩니다. 통합 로그인·권한·관리 콘솔을 다른 프로그램과 공유합니다.'],
    ['tbl', [['구성', '위치'],
      ['저장소', 'GitHub: sadness500-boop/Remote-data-extraction-program'],
      ['웹 주소', 'https://sadness500-boop.github.io/Remote-data-extraction-program/'],
      ['로그인 서버', '통합관리 시스템과 같은 Supabase 프로젝트'],
      ['화면·기능 원본', 'src/app.html · src/templates.js(요청 양식) · src/analysis.js · src/remote.js · src/manual.js'],
      ['빌드', 'python3 build.py → index.html + 배포본, --noauth는 시험용'] ]] ] },
  { h: '2. 배포 (GitHub)', blocks: [
    ['steps', [
      ['화면·기능 수정', 'src/를 고치고 python3 build.py로 index.html을 만든 뒤 GitHub main에 올리면 GitHub Pages가 자동 반영합니다(약 30초).'],
      ['PC·APK 새로 만들기', 'version.json의 version을 올려 올리면 Actions의 「Windows PC」·「Android APK」가 설치 파일·APK를 만들어 릴리스(pc-latest·app-latest)에 올립니다(약 5분).'],
      ['최신판 고정 주소', 'PC: …/releases/download/pc-latest/S-Tec-Remote-Data-Extraction-PC-Setup.exe · 안드로이드: …/releases/download/app-latest/rdx-latest.apk'] ]],
    ['note', 'GitHub Pages가 꺼져 있으면 저장소 Settings → Pages → Branch main /(root)로 한 번 켭니다.'] ] },
  { h: '3. 로그인 서버 (Supabase)', blocks: [
    ['ul', [
      'auth-config.json이 통합관리 시스템과 같은 Supabase 주소·공개키(publishable)를 가리킵니다. secret/service_role 키는 절대 넣지 마세요.',
      '처음 한 번: Supabase → SQL Editor에서 server/supabase_rdx.sql 실행 — 프로그램 등록부(program_registry)에 rdx를 sort 105로 등록하고, 권한 표(app_access)의 앱 코드 제한을 풉니다(다시 실행해도 안전).',
      '파일·본문 자료는 서버에 올리지 않습니다(각 PC의 브라우저 IndexedDB). 계정 동기화 대상은 화면 설정·담당자 정보뿐입니다.' ]] ] },
  { h: '4. 제작자 관리 콘솔', blocks: [
    ['p', '오른쪽 위 「제작자 관리 콘솔」에서 사람·권한을 관리합니다(제작자·조직 관리자만 보임).'],
    ['ul', [
      '사용자: 가입 승인, 역할(제작자·관리자·사용자), 소속 조직·관리범위, 사용기한 지정.',
      '보안: 임시 비밀번호 발급, 강제 로그아웃, 접속 차단/해제, 기기 차단.',
      '기록: 로그인·로그아웃·실패·차단 등 접속 기록과 기기 목록.',
      '프로그램별 권한: 「🔐 프로그램별 권한」에서 사람마다 rdx 사용을 켜고 끕니다.' ]] ] },
  { h: '5. 원격 연결 운영', blocks: [
    ['ul', [
      '원격 연결은 상대방의 「허용」이 있어야만 열리는 동의 기반입니다. 동의 없는 접속은 법 위반임을 사내에 공지하세요.',
      '처음 코드 교환만 Supabase Realtime을 신호 통로로 쓰고, 파일은 두 PC 사이 직접(WebRTC P2P) 오갑니다.',
      '서로 다른 회사망·방화벽에서는 직접 연결이 실패할 수 있습니다(중계 서버 TURN 미사용). 그때는 카탈로그 방식으로 대체합니다.' ]] ] },
  { h: '6. 데이터 · 보안 · 유지보수', blocks: [
    ['ul', [
      '파일 목록·본문은 각 PC의 브라우저에만 저장됩니다. 카탈로그 파일에는 목록·본문이 들어 있으니 사외 유출에 주의하고, 공용 PC 사용 후 자료원을 삭제하도록 안내하세요.',
      '공개 저장소에는 실제 고객사 담당자 이메일 등 민감정보를 넣지 않는 것을 권합니다(요청 양식의 예시 값 확인).',
      '문제 대응: 화면 반영이 안 되면 Ctrl+F5. PC 프로그램은 화면을 최신 웹에서 불러오므로 화면 수정은 재설치가 필요 없습니다.' ]] ] },
];

/* ---------- 렌더 ---------- */
function manSecHtml(sec) {
  let h = `<h3>${esc(sec.h)}</h3>`;
  for (const [t, v] of sec.blocks) {
    if (t === 'p') h += `<p>${esc(v)}</p>`;
    else if (t === 'note') h += `<p class="hint" style="background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:8px 10px">💡 ${esc(v)}</p>`;
    else if (t === 'ul') h += `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    else if (t === 'ol') h += `<ol>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    else if (t === 'steps') h += v.map(([a, b], i) => `<div class="manstep"><div class="num">${i + 1}</div><div class="tx"><b>${esc(a)}</b><span>${esc(b)}</span></div></div>`).join('');
    else if (t === 'tbl') h += `<table class="mantbl">${v.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  }
  return h;
}
function renderManual(which) {
  const secs = which === 'admin' ? ADMIN_MAN : USER_MAN;
  const box = $('#guideBody'); if (!box) return;
  box.innerHTML = `<div class="mantabs">
      <button class="mantab ${which !== 'admin' ? 'on' : ''}" data-man="user">📘 사용자 매뉴얼</button>
      <button class="mantab ${which === 'admin' ? 'on' : ''}" data-man="admin">🛠 제작자 관리매뉴얼</button>
      <button class="btn sm" id="manDocx" style="margin-left:auto">📝 이 매뉴얼 Word로 저장</button>
      <button class="btn sm" id="manPrint">🖨 인쇄 · PDF</button>
    </div>
    <div class="manbody">${secs.map(manSecHtml).join('')}
      <p style="margin-top:22px" class="hint">${which === 'admin' ? 'S-Tec Remote Data Extraction Program 제작자 관리매뉴얼' : 'S-Tec Remote Data Extraction Program 사용자 매뉴얼'} v${VERSION} · 에스텍베스트 동부지사 · Designed &amp; Developed by <span class="sig">Rat Rae Choi</span></p></div>`;
  box.querySelectorAll('[data-man]').forEach(b => b.onclick = () => renderManual(b.dataset.man));
  $('#manDocx').onclick = () => manualDocx(which).catch(e => toast('Word 저장 실패: ' + (e.message || e), 4000, true));
  $('#manPrint').onclick = () => window.print();
  box.dataset.which = which;
}
window.renderManual = renderManual;

/* ---------- Word(.docx) ---------- */
async function manualDocx(which) {
  if (!window.JSZip) return toast('압축 모듈을 불러오지 못했습니다(인터넷 연결 확인)', 3500, true);
  const secs = which === 'admin' ? ADMIN_MAN : USER_MAN;
  const title = which === 'admin' ? '제작자 관리매뉴얼' : '사용자 매뉴얼';
  let body = wp(title, { center: true, b: true, sz: 46, color: '0B1F8A', after: 60 })
    + wp('S-Tec Remote Data Extraction Program · 에스텍 데이터 추출 프로그램', { center: true, sz: 20, color: '667089', after: 40 })
    + wp(`v${VERSION} · 에스텍베스트 동부지사 · ${fmtDate(Date.now(), true)}`, { center: true, sz: 16, color: '9AA3B2', after: 240 });
  for (const sec of secs) {
    body += wp(sec.h, { b: true, sz: 26, color: '1B4D3E', before: 160, after: 60 });
    for (const [t, v] of sec.blocks) {
      if (t === 'p') body += wp(v, { sz: 19, after: 80 });
      else if (t === 'note') body += wp('💡 ' + v, { sz: 18, color: '2C3554', after: 80 });
      else if (t === 'ul' || t === 'ol') v.forEach((x, i) => body += wp((t === 'ol' ? (i + 1) + '. ' : '· ') + x, { sz: 19, after: 30 }));
      else if (t === 'steps') v.forEach(([a, b]) => body += wp(a, { b: true, sz: 19, after: 0 }) + wp(b, { sz: 18, color: '2C3554', after: 70 }));
      else if (t === 'tbl') body += wtable([2600, 6200], v.map((r, i) => ({ cells: r.map(c => ({ t: c })), fill: i === 0 ? '0B1F8A' : '', color: i === 0 ? 'FFFFFF' : '', b: i === 0, sz: 17 })));
    }
  }
  body += wp(`S-Tec Remote Data Extraction Program ${title} · Designed & Developed by Rat Rae Choi`, { right: true, sz: 15, color: '9AA3B2', before: 240 });
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1150" w:bottom="1200" w:left="1150" w:header="700" w:footer="700"/></w:sectPr></w:body></w:document>`;
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', doc);
  download(new Blob([await z.generateAsync({ type: 'uint8array' })], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), `S-Tec_데이터추출_${title}_v${VERSION}.docx`);
  toast(`${title}을 Word로 저장했습니다`);
}
