// 첫 화면: 이어서 볼 강, 이번 주 강의, 다가오는 시험·과제, 내 과목
import { st } from '../store.js';
import { D, lessonOf, has, firstLesson, unitOf } from '../content.js';
import { W, pd, today, when, dday } from '../dates.js';
import { esc, tabs } from '../ui.js';

function nextCard() {
  const cur = (st.last && has(st.last)) ? st.last : firstLesson(), [s, l] = lessonOf(cur), u = unitOf(s);
  return `<section class="card s-${s.school}"><p style="margin:0;font-size:16px;font-weight:700;color:var(--ac)">${st.last ? `이어서 볼 ${u}` : '여기서 시작해요'}</p>
   <p style="margin:6px 0 0;font-size:17px;color:var(--sub)">${esc(s.name)} · ${l.w}주차 ${l.n}${u}</p>
   <p style="margin:0;font-size:23px;font-weight:700;line-height:1.4">${esc(l.t)}</p>
   <a class="big-btn" href="#l-${l.id}">${st.last ? '이어 보기' : '공부 시작'}</a></section>`;
}
const wkOpen = new Map();   // 펼친 주차(다시 그려도 그대로)
/** 지금 출석 인정 기간인 주차 가운데 남은 강. 먼저 끝나는 주차부터 */
function thisWeek() {
  const t = today(), open = Object.entries(D.schools).flatMap(([k, s]) => Object.entries(s.weeks).map(([w, [a, b]]) => ({ k, w: +w, a, b })))
    .filter(x => t >= pd(x.a) && t <= pd(x.b)).sort((x, y) => x.b < y.b ? -1 : 1);
  if (!open.length) return '';
  const rows = open.map(x => ({ ...x, left: D.subjects.filter(s => s.school === x.k).flatMap(s => s.lessons.filter(l => l.w === x.w && has(l.id) && !st.done[l.id]).map(l => [s, l])) })).filter(x => x.left.length);
  return `<section class="card"><h2>이번 주 강의</h2>${rows.map((x, i) => {
    const id = `${x.k}-${x.w}`, on = wkOpen.get(id) ?? i === 0;
    return `<div class="wk1 s-${x.k}"><button type="button" class="wkr" data-do="week" data-w="${id}" aria-expanded="${on}"><span class="tag t-${x.k}">${x.k}</span><span class="x">${x.w}주차 · ${x.left.length}개 남음<small>${when({ a: x.b })}까지 출석 인정</small></span><span class="dd">${dday({ a: x.b })}</span></button>
   <div class="wkl"${on ? '' : ' hidden'}>${x.left.map(([s, l]) => `<a href="#l-${l.id}"><span>${esc(l.t)}<small>${esc(s.name)} · ${l.n}${unitOf(s)}</small></span><b>보기</b></a>`).join('')}</div></div>`;
  }).join('') || '<p style="margin:0">지금 들을 강의를 다 봤어요.</p>'}</section>`;
}
function upcoming() {
  return `<section class="card"><h2>다가오는 시험·과제</h2>${D.events.filter(e => dday(e)).slice(0, 4).map(e =>
    `<div class="ev s-${e.s}"><div><b>${esc(e.t)}</b><small>${when(e)}</small></div><span class="dd" style="color:var(--ac)">${dday(e)}</span></div>`).join('')}</section>`;
}
function subjects() {
  return `<section style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:4px 4px 0">내 과목</h2>
   ${D.subjects.map(s => {
    const done = s.lessons.filter(l => st.done[l.id]).length, ready = s.lessons.some(l => has(l.id));
    return `<a class="subj" href="#s-${s.id}"><span class="tag t-${s.school}">${s.school}</span><span class="n">${esc(s.name)}</span><small>${ready ? `${done}/${s.lessons.length}` : '준비 중'}</small></a>`;
  }).join('')}</section>`;
}
export default {
  render() {
    const t = today();
    return `<div class="pagehead"><p>${t.getMonth() + 1}월 ${t.getDate()}일 ${W[t.getDay()]}요일</p><h1>오늘 공부</h1></div><main>
  ${nextCard()}${thisWeek()}${upcoming()}${subjects()}
  <p id="syncline" role="status" style="margin:0 4px;font-size:15px;color:var(--sub)"></p></main>${tabs('home')}`;
  },
  actions: {
    week(b) { const on = b.getAttribute('aria-expanded') !== 'true'; wkOpen.set(b.dataset.w, on); b.setAttribute('aria-expanded', on); b.nextElementSibling.hidden = !on },
  },
};
