# S-Tec Remote Data Extraction Program 빌드 — 이미지·양식·통합 로그인 모듈을 한 파일에 넣어 index.html · 배포본 생성
#   python3 build.py            → index.html + releases/…_v<버전>.html
#   python3 build.py --noauth   → (개발 시험용) 로그인 없는 사본을 build-test.html 로만 만듭니다 — 배포 금지
# Designed & Developed by Rat Rae Choi
import base64, io, json, os, sys, datetime
from PIL import Image
VER = '2.2.0'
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
for ph, val in [('%%TEMPLATES%%', rd(f'{D}/src/templates.js')), ('%%ANALYSIS%%', rd(f'{D}/src/analysis.js')), ('%%REMOTE%%', rd(f'{D}/src/remote.js')),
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
json.dump({'version':VER,'date':datetime.date.today().isoformat(),'note':'원격으로 타인 PC 연결(동의 기반 P2P·WebRTC, 파일은 PC↔PC 직접 전송) — 자료원 연결에 「타인 PC 원격 연결 / 내 PC 원격 제공」 추가 · PC 프로그램(윈도우 설치 파일) · 안드로이드 앱(APK) 추가 — 앱에서는 휴대폰 문서 폴더에 저장 · 요청 공문 파일(Word·PDF·PPT·한글·엑셀·사진 글자 인식)로 양식 만들기 · 요청 원문 보기 · 전체 파일 본문 분석 · 통합 검색(비슷한 말·연도) · 주제별 자동 분류 · 통합 로그인(프로그램 코드 rdx)','html':f'releases/S-Tec-Remote-Data-Extraction-Program_v{VER}.html'}, open(f'{D}/version.json','w',encoding='utf-8'), ensure_ascii=False, indent=2)
print('built', len(h)//1024, 'KB')
