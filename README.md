# S-Tec Remote Data Extraction Program (에스텍 데이터 추출 프로그램)

<img src="icons/icon-192.png" width="96" alt="S-Tec 원격 데이터 추출 앱 아이콘">

**이 PC · 외장하드 폴더 속 업무 자료를 찾아 고객사 요청 순번대로 정리하고, 요청 연도 자료가 부족하면 알려 주는 프로그램** · v2.2.0 · 통합관리 시스템 메인 화면 「성과 관리 시스템」 다음 카드 (`rdx`)

> 폴더를 하나하나 열지 않아도 됩니다. 자료원을 연결하면 파일을 색인하고, 고객사 요청 양식의 항목별로 자료를 찾아 **순번 폴더 + 표지·목차(Word) + 점검표(엑셀)** 로 묶습니다.
> 「2026년 자료」를 요청했는데 2024·2025년 자료만 있으면 **「2026년 자료 없음 — 2025년 자료까지만 있음」** 으로 알립니다.

## 내려받기

| 구분 | 주소 |
|---|---|
| 💻 PC 프로그램 (윈도우 설치 파일) | https://github.com/sadness500-boop/Remote-data-extraction-program/releases/download/pc-latest/S-Tec-Remote-Data-Extraction-PC-Setup.exe (회사 보안이 .exe를 막으면 같은 곳의 `.zip`) |
| 🌐 웹 버전 | https://sadness500-boop.github.io/Remote-data-extraction-program/ |
| 📄 파일 하나로 여는 배포본 | `releases/S-Tec-Remote-Data-Extraction-Program_v2.2.0.html` |
| 📱 안드로이드 앱 (최신) | https://github.com/sadness500-boop/Remote-data-extraction-program/releases/download/app-latest/rdx-latest.apk |

- **PC 프로그램·APK는 GitHub Actions가 만듭니다.** `version.json`을 올리면 「Windows PC」(약 5분) · 「Android APK」(약 5분)가 릴리스에 올립니다.
- PC 프로그램: 「Windows의 PC 보호」 창이 나오면 「추가 정보 → 실행」(사내 프로그램이라 서명 인증서가 없어 나오는 안내). 바탕화면 「에스텍 데이터 추출」 아이콘 · 화면은 늘 최신 웹을 불러옴 · 폴더·외장하드 연결 허용.
- 안드로이드 앱: 휴대폰은 PC 폴더·외장하드 연결을 지원하지 않으므로 **요청 공문 사진·파일 읽기(글자 인식) · 파일 여러 개 1회 불러오기 · 통합 검색 · 결과 저장(휴대폰 「문서 › S-Tec 데이터 추출」)** 용도로 씁니다.

## 실행 · 설치

| 구분 | 방법 |
|---|---|
| 웹 버전 (설치형) | https://sadness500-boop.github.io/Remote-data-extraction-program/ — GitHub Pages 주소를 Chrome·Edge로 열고 주소창 「앱 설치」 → 바탕화면·시작 메뉴에 **S-Tec 원격 데이터 추출 아이콘**으로 설치 |
| 파일 하나 배포본 | `releases/S-Tec-Remote-Data-Extraction-Program_v2.1.0.html` 더블클릭 (설치 없이 실행) |

- 웹 주소를 쓰려면 저장소 Settings › Pages › Branch를 `main` / `/(root)`로 한 번 켭니다.
- 모든 파일 처리는 **이 PC 브라우저 안에서만** 이루어지며 서버로 전송되지 않습니다.

## 기능

| 메뉴 | 내용 |
|---|---|
| 📦 고객사 제출자료 | **요청 공문 파일로 양식 만들기(Word·PDF·PPT·한글·엑셀·사진 글자 인식)** · 📄 요청 원문 보기·원본 파일 보관 · 요청 양식(유니드 2027 적격수급업체 평가 14항목 · 롯데이네오스화학 입찰·계약갱신 근거자료 11항목 · 협력업체 적격 평가서 25항목) · 자동 찾기 · 본문 정밀 분석 · **기준연도 자료 부족 알림** · 해당없음 · 순번별 폴더/압축 패키지 · 표지·목차 Word · 점검표 엑셀(보완 필요 시트) · 요청 메일 붙여넣기로 새 양식 추가 |
| 🧠 전체 분석·통합 검색 | 연결된 **모든 문서의 본문** 분석(이어서 분석 · 사진·스캔 PDF 글자 인식 선택) · 문장으로 찾는 통합 검색(파일명·폴더·본문 · 비슷한 말 · 연도 우선) · 많이 나온 폴더 · 주제별 자동 분류(안전보건·근태·인사·계약·교육·공문·재무·보고서·사고·사진) · 결과 엑셀 |
| 🔎 파일 검색·추출 | 초성 · AND · 제외 검색 · 자료 연도 필터 · ZIP · 폴더/외장하드 복사 · 목록 엑셀·CSV · 본문 TXT · 연동 JSON |
| 📄 본문 검색 | HWP · HWPX · DOCX · XLSX · XLS · PPTX · PDF · TXT 본문 단어 검색 |
| 🌐 원격 타인 PC 연결 | **상대 동의 기반 P2P** — 상대가 자기 PC에서 「내 PC 원격 제공」으로 폴더를 공유하고 허용하면, 연결 코드로 접속해 상대 PC 자료를 검색·본문분석·추출. 파일은 두 PC 사이 직접 전송(서버 미경유). 다른 회사망·방화벽이면 카탈로그 방식으로 대체 |
| 📁 자료원 연결 | 이 PC 폴더(상시) · 외장하드·USB(분리 후에도 목록·본문 유지) · 1회 불러오기(PC방) · 카탈로그 내보내기/가져오기 |
| 📊 현황·중복 | 분류별 · 자료 연도별 · 큰 파일 · 중복 의심 |

**자료 연도 판단 순서**: 파일명(2026 · 26년 · 260301) → 폴더명(2026년 폴더) → 본문에 가장 많이 나온 연도 → 파일 수정일(참고 · 「확인 필요」)

## 통합 로그인 · Supabase

- `auth-config.json`이 통합관리 시스템과 **같은 Supabase 서버**를 가리킵니다 — 하나의 아이디, 「🔐 프로그램별 권한」의 `rdx`로 사용자마다 허용.
- **처음 한 번:** Supabase → SQL Editor → [`server/supabase_rdx.sql`](server/supabase_rdx.sql) 실행 (다시 실행해도 안전)
  - 프로그램 등록부에 `rdx`를 **sort 105** — 「성과 관리 시스템」(100)과 「통합 출입관리 시스템」(110) 사이 — 로 등록 → 메인 카드 · 권한 칸
- 파일·본문 자료는 **서버에 올리지 않습니다**(각 PC 브라우저 IndexedDB). 계정 동기화 대상도 없습니다.

## 파일 구성

```
index.html            프로그램 전체 (이미지·양식 내장)
releases/             파일 하나로 여는 배포본
src/app.html          화면·기능 원본   src/templates.js  고객사 요청 양식(항목·검색어·연도 기준)
src/analysis.js       전체 분석 · 통합 검색 · 요청 파일 읽기(글자 인식)
src/remote.js         원격으로 타인 PC 연결(동의 기반 P2P·WebRTC, 신호 통로 Supabase)
vendor/               통합 로그인(auth.js · supabase.js) · 프로그램별 권한(app-access.js) · 공통 상단 바(stec-bar)
server/               Supabase SQL (프로그램 등록)
auth-config.json      통합 로그인 서버 주소(공개 키)
icons/ · assets/      앱 아이콘(설치용 192·512·maskable·ico) · 디오라마
manifest.webmanifest · sw.js   설치형(PWA) 앱 설정 · 오프라인 캐시
desktop/              윈도우 PC 프로그램(Electron) · .github/workflows/windows-pc.yml
package.json · capacitor.config.json · android-keystore/   안드로이드 앱(Capacitor) · .github/workflows/android-apk.yml
```
빌드: `python3 build.py` (Pillow 필요) · 개발 시험용 로그인 없는 사본: `python3 build.py --noauth` → `build-test.html`(배포 금지, .gitignore)

Designed & Developed by Rat Rae Choi

#### v2.4.1 — 👥 인원명부 연동
- 안정화 — 엑셀 · ZIP 모듈을 프로그램 안에 넣어 인터넷이 느리거나 막힌 곳에서도 점검표 엑셀 · 제출 패키지가 만들어짐(안 되면 인터넷에서 받기)

#### v2.4.0 — 👥 인원명부 연동
- 여러 기기(PC·휴대폰·태블릿) 실시간 연동 — 통합 로그인 공유, 화면 복귀·1분마다 다른 기기 기록 불러오기, 저장 실패 시 자동 재시도

#### v2.3.1 (2026-12-25)
- 안정화 — 15개 프로그램 공통 오류 방어(예기치 않은 오류에도 화면이 멈추지 않고 기록 · 저장공간 가득 참 알림), 공통 상단 버튼 최신화, 통합 로그인 · 인원명부 · 기준정보 연결 보강 · 미리보기 창 버튼(경로 복사 · 선택에 추가 등) 오류 방어
