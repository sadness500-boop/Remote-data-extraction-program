/* S-Tec Remote Data Extraction Program(에스텍 데이터 추출 프로그램) — 윈도우 PC 프로그램 (Electron)
 * 화면은 GitHub Pages 의 최신 웹을 불러오므로, 화면만 바뀔 때는 다시 설치할 필요가 없습니다.
 * PC 폴더 · 외장하드 연결(File System Access)과 파일 저장을 프로그램 안에서 허용합니다.
 * Designed & Developed by Rat Rae Choi */
const { app, BrowserWindow, Menu, shell, dialog, session, net } = require('electron');
const path = require('path');

const HOME = 'https://sadness500-boop.github.io/Remote-data-extraction-program/';
const MAIN = 'https://sadness500-boop.github.io/S-Tec-Operations-and-Sales-Integrated-Management-System/';
const REPO = 'sadness500-boop/Remote-data-extraction-program';
const SETUP_URL = `https://github.com/${REPO}/releases/download/pc-latest/S-Tec-Remote-Data-Extraction-PC-Setup.exe`;
// 프로그램 안에서 열어도 되는 주소(에스텍 프로그램 · 로그인 서버 · 미리보기 blob) — 나머지는 기본 브라우저로
const INSIDE = [/^https:\/\/sadness500-boop\.github\.io\//i, /^https:\/\/[a-z0-9-]+\.supabase\.co\//i, /^blob:/i];
const inside = u => INSIDE.some(r => r.test(u));
// 폴더 · 외장하드 연결, 클립보드(경로·본문 복사), 알림만 허용
const ALLOW = new Set(['fileSystem', 'clipboard-sanitized-write', 'clipboard-read', 'notifications', 'persistent-storage']);

app.setAppUserModelId('kr.stecbest.rdx.pc');
if (!app.requestSingleInstanceLock()) { app.quit(); }
let win = null;

function newer(a, b) { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; }
async function checkUpdate() {
  try {
    const r = await net.fetch(HOME + 'version.json?ts=' + Date.now(), { cache: 'no-store' }); const v = await r.json();
    if (v && v.pc_min && newer(v.pc_min, app.getVersion())) {
      const { response } = await dialog.showMessageBox(win, { type: 'info', buttons: ['새 설치 파일 받기', '나중에'], defaultId: 0, cancelId: 1,
        title: '새 PC 프로그램', message: `PC 프로그램 새 버전(v${v.version})이 있습니다.`, detail: '설치 파일을 받아 실행하면 지금 프로그램 위에 그대로 덮어 설치됩니다.' });
      if (response === 0) shell.openExternal(SETUP_URL);
    }
  } catch (e) { /* 인터넷이 없으면 넘어감 */ }
}
function buildMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: '프로그램', submenu: [
      { label: '처음 화면', accelerator: 'Alt+Home', click: () => win && win.loadURL(HOME) },
      { label: '에스텍 통합관리 시스템(메인)', click: () => shell.openExternal(MAIN) },
      { label: '새로고침', accelerator: 'F5', click: () => win && win.webContents.reload() },
      { label: '새로고침(저장된 화면 무시)', accelerator: 'Ctrl+F5', click: () => win && win.webContents.reloadIgnoringCache() },
      { type: 'separator' }, { label: '인쇄', accelerator: 'Ctrl+P', click: () => win && win.webContents.print() },
      { type: 'separator' }, { label: '끝내기', role: 'quit' } ] },
    { label: '보기', submenu: [
      { label: '크게', accelerator: 'Ctrl+=', role: 'zoomIn' }, { label: '작게', accelerator: 'Ctrl+-', role: 'zoomOut' },
      { label: '원래 크기', accelerator: 'Ctrl+0', role: 'resetZoom' }, { type: 'separator' }, { label: '전체 화면', accelerator: 'F11', role: 'togglefullscreen' } ] },
    { label: '도움말', submenu: [
      { label: '새 설치 파일 받기', click: () => shell.openExternal(SETUP_URL) },
      { label: `버전 정보 (v${app.getVersion()})`, click: () => dialog.showMessageBox(win, { type: 'info', title: '버전 정보',
          message: '에스텍 데이터 추출 프로그램 — PC 프로그램', detail: `S-Tec Remote Data Extraction Program v${app.getVersion()}\n화면은 인터넷의 최신 버전을 불러옵니다.\nPC 파일과 본문은 이 PC 안에만 저장됩니다.\n\nDesigned & Developed by Rat Rae Choi` }) } ] }
  ]));
}
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600, show: false,
    title: '에스텍 데이터 추출 프로그램', icon: path.join(__dirname, 'build', 'icon.png'), backgroundColor: '#0d1b3e', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (inside(url)) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: path.join(__dirname, 'build', 'icon.png') } };
    if (/^(https?:|mailto:|tel:)/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!inside(url) && /^https?:/i.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'), { query: { u: url || HOME } });
  });
  win.on('page-title-updated', e => e.preventDefault());
  win.loadURL(HOME);
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((wc, permission, cb, details) => cb(ALLOW.has(permission) && inside(details.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, permission, origin) => ALLOW.has(permission) && /^https:\/\/sadness500-boop\.github\.io/i.test(origin || ''));
  ses.on('will-download', (e, item) => { item.setSaveDialogOptions({ title: '파일 저장' }); });
  buildMenu(); createWindow(); setTimeout(checkUpdate, 4000);
});
app.on('window-all-closed', () => app.quit());
