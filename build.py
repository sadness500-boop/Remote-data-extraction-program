# S-Tec Remote Data Extraction Program 빌드 — 이미지·양식·통합 로그인 모듈을 한 파일에 넣어 index.html · 배포본 생성
#   python3 build.py            → index.html + releases/…_v<버전>.html
#   python3 build.py --noauth   → (개발 시험용) 로그인 없는 사본을 build-test.html 로만 만듭니다 — 배포 금지
# Designed & Developed by Rat Rae Choi
import base64, io, json, os, sys, datetime
from PIL import Image
VER = '2.3.0'
D = os.path.dirname(os.path.abspath(__file__))
def rd(p): return open(p, encoding='utf-8').read()
def scr(s): return s.replace('</script', '<\\/script')
def uri(path, mime): return f'data:{mime};base64,' + base64.b64encode(open(path,'rb').read()).decode()
def img_uri(path, size=None, fmt='WEBP', q=85):
    im = Image.open(path)
    if size: im = im.resize(size, Image.LANCZOS)
    b = io.BytesIO(); im.save(b, fmt, quality=q, method=6) if fmt=='WEBP' else im.save(b, fmt, optimize=True)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
noauth = '--noauth' in sys.argv
h = rd(f'{D}/src/app.html')
for ph, val in [('%%TEMPLATES%%', rd(f'{D}/src/templates.js')), ('%%MANUAL%%', rd(f'{D}/src/manual.js')), ('%%ANALYSIS%%', rd(f'{D}/src/analysis.js')), ('%%REMOTE%%', rd(f'{D}/src/remote.js')),
                ('%%ICON%%', img_uri(f'{D}/icons/app-icon-1024.png', (192,192))), ('%%FAVICON%%', img_uri(f'{D}/icons/favicon-48.png', None, 'PNG')),
                ('%%DIORAMA%%', uri(f'{D}/assets/diorama.webp', 'image/webp')), ('%%VER%%', VER)]:
    assert ph in h, ph
    h = h.replace(ph, val)
if noauth:
    a, b = h.index('<!--AUTH-START-->'), h.index('<!--AUTH-END-->')
    h = h[:a] + h[b:]
else:
    for ph, val in [('<!--AUTHCSS-->', rd(f'{D}/vendor/auth-css.html')), ('/*SUPABASE*/', rd(f'{D}/vendor/supabase.js')), ('/*AUTH*/', rd(f'{D}/vendor/auth.js')),
                    ('/*APPACCESS*/', scr(rd(f'{D}/vendor/app-access.js'))), ('<!--STECBAR-->', rd(f'{D}/vendor/stec-bar-block.html'))]:
        assert h.count(ph) == 1, ph
        h = h.replace(ph, val)
if noauth:
    open(f'{D}/build-test.html','w',encoding='utf-8').write(h); print('test build', len(h)//1024, 'KB'); sys.exit()
os.makedirs(f'{D}/releases', exist_ok=True)
open(f'{D}/index.html','w',encoding='utf-8').write(h)
open(f'{D}/releases/S-Tec-Remote-Data-Extraction-Program_v{VER}.html','w',encoding='utf-8').write(h)
json.dump({'version':VER,'date':datetime.date.today().isoformat(),'note':'상단 「최민영」 계정 칩 → 사용자 정보(내 정보·비밀번호·동기화·로그아웃) 연결(기존 12개 프로그램과 동일) · 제출 패키지 개선 — 항목마다 추천 1개뿐 아니라 비슷·유사 후보를 폴더에 함께 담아 골라 제출, 빈 서식[양식] 표시, 「_후보목록」 설명 파일 · 사용자 매뉴얼 전면 보강 + 제작자 관리매뉴얼 신설(화면·Word·인쇄) · 원격으로 타인 PC 연결(동의 기반 P2P·WebRTC) · PC 설치 파일 · 안드로이드 앱(APK) · 통합 로그인(프로그램 코드 rdx)','html':f'releases/S-Tec-Remote-Data-Extraction-Program_v{VER}.html'}, open(f'{D}/version.json','w',encoding='utf-8'), ensure_ascii=False, indent=2)
print('built', len(h)//1024, 'KB')
