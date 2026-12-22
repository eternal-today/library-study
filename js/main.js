// 시작점: 비밀번호 → 화면 고르기. 화면을 더하려면 screens/에 파일을 만들고 SCREENS에 한 줄 넣습니다.
import { st, save, applyBig } from './store.js';
import { D, unlock, keyFromPassword, WrongKey } from './content.js';
import { startSync, showSync } from './sync.js';
import home from './screens/home.js';
import subject from './screens/subject.js';
import lesson from './screens/lesson.js';
import calendar from './screens/calendar.js';
import note from './screens/note.js';
import range from './screens/range.js';

// 주소: #home, #s-<과목>, #l-<강>, #cal, #n-<과목>(오답노트), #r-<과목>-<시험>(시험 범위 풀기)
const SCREENS = { home, s: subject, l: lesson, cal: calendar, n: note, r: range };
const $ = id => document.getElementById(id);
let cur = home, turn = 0;

function pick() {
  const h = location.hash.slice(1) || 'home', i = h.indexOf('-'), k = i < 0 ? h : h.slice(0, i);
  return Object.hasOwn(SCREENS, k) ? [SCREENS[k], i < 0 ? '' : h.slice(i + 1)] : [home, ''];
}
function draw(html, school) { $('app').className = 'wrap s-' + (school || '여기'); $('app').innerHTML = html; showSync() }
async function route(keepScroll) {
  if (!D) return;
  const me = ++turn; let [scr, arg] = pick(), html;
  const top = () => { if (keepScroll !== true) window.scrollTo({ top: 0, behavior: 'instant' }) };
  if (scr.waiting && keepScroll !== true) { draw(scr.waiting(arg), scr.school?.(arg)); top() }
  try { html = await scr.render(arg) } catch (e) { html = scr.failed ? scr.failed(arg) : null; if (me === turn && html) { cur = scr; draw(html, scr.school?.(arg)) } return }
  if (me !== turn) return;                       // 그사이 다른 화면으로 옮겼으면 그리지 않음
  if (html == null) { scr = home; arg = ''; html = home.render() }
  cur = scr; draw(html, scr.school?.(arg)); top(); scr.shown?.(arg);
}
addEventListener('hashchange', route);
$('app').addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  if (b.dataset.do === 'retry') route(); else cur.actions?.[b.dataset.do]?.(b, () => route(true));
});

function start() {
  $('gate').hidden = true; $('app').hidden = false; route();
  startSync(D.sync, () => { if (!cur.still) route(true) });   // still: 보는 도중에 다시 그리지 않는 화면
}
$('gf').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = $('pw').value.trim().toLowerCase(); if (!pw) return;
  $('go').disabled = true; $('msg').textContent = '확인하는 중이에요…';
  try { const k = await keyFromPassword(pw); await unlock(k); st.k = k; save(); $('pw').value = ''; $('msg').textContent = ''; start() }
  catch (err) { $('msg').textContent = err instanceof WrongKey ? '비밀번호가 달라요. 다시 넣어 주세요.' : '연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.' }
  $('go').disabled = false;
});

function askPassword(msg) { $('gate').hidden = false; $('msg').textContent = msg; $('pw').focus() }

applyBig();
if (!st.k) askPassword('');
else try { await unlock(st.k); start() }
catch (err) {
  if (err instanceof WrongKey) { delete st.k; save(); askPassword('') }
  else askPassword('연결하지 못했어요. 인터넷을 확인하고 새로고침해 주세요.');
}
