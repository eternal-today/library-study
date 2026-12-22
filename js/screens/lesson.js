// 공부 화면. 순서를 바꾸거나 빼려면 SECTIONS만 고칩니다(번호와 바로가기 단추는 저절로 맞춰짐).
import { st, mark, applyBig } from '../store.js';
import { D, lessonOf, has, loadLesson, unitOf } from '../content.js';
import { esc, chev } from '../ui.js';

const SECTIONS = [
  { id: 'x-goal', jump: '목표', title: () => '학습목표', html: c => `<ol>${c.goal.map(g => `<li>${esc(g)}</li>`).join('')}</ol>` },
  { id: 'x-sum', jump: '정리', title: () => '학습정리', html: c => c.summary },
  { id: 'x-quiz', jump: '문제', show: c => c.quiz.length, title: c => `연습문제 ${c.quiz.length}개`, html: c => `<p class="hint">먼저 떠올려 보고, 버튼을 눌러 정답을 확인해요.</p>
   ${c.quiz.map((q, k) => `<div class="q"><p><b>Q${k + 1}.</b> ${esc(q[0])}</p><div class="ans" id="a${k}"><strong>정답: ${esc(q[1])}</strong><small>교안 근거: “${esc(q[2])}”</small></div><button type="button" data-do="answer" aria-expanded="false" aria-controls="a${k}">정답 보기</button></div>`).join('')}` },
  { id: 'x-text', jump: '교안', title: () => '교안 전체', html: c => `<button id="tog" type="button" data-do="text" aria-expanded="false" aria-controls="lbody">교안 펼치기</button><div id="lbody">${c.body}</div>` },
];
function head(s, l, u, list) {
  return `<header class="lhead"><div class="top"><a class="back" href="#s-${s.id}">${chev}${u} 목록</a><button id="big" type="button" data-do="big" aria-pressed="${!!st.big}">${st.big ? '글씨 보통' : '글씨 크게'}</button></div>
  <p>${esc(s.name)} · ${l.w}주차 ${l.n}${u}</p><h1>${esc(l.t)}</h1>
  ${list.length ? `<div class="jump">${list.map(x => `<button type="button" data-do="jump" data-j="${x.id}">${x.jump}</button>`).join('')}</div>` : ''}</header>`;
}
function foot(s, l, u) {
  const nx = s.lessons.slice(s.lessons.indexOf(l) + 1).find(x => has(x.id)), on = !!st.done[l.id];
  return `<div class="end"><button id="done" type="button" data-do="done" data-id="${l.id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? '다 봤어요 ✓' : '다 봤어요'}</button>${nx ? `<a href="#l-${nx.id}">다음 ${u}</a>` : `<a href="#s-${s.id}">${u} 목록</a>`}</div>`;
}
export default {
  school: id => lessonOf(id)[0]?.school,
  /** 내용을 받는 동안 먼저 보여 줄 화면 */
  waiting(id) { const [s, l] = lessonOf(id); return s && has(id) ? head(s, l, unitOf(s), []) + '<main><section class="card"><p role="status" style="margin:0">불러오는 중이에요…</p></section></main>' : '' },
  failed(id) { const [s, l] = lessonOf(id); return head(s, l, unitOf(s), []) + '<main><section class="card"><p role="status" style="margin:0">교안을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p><button type="button" data-do="retry" class="big-btn" style="width:100%;border:0">다시 불러오기</button></section></main>' },
  async render(id) {
    const [s, l] = lessonOf(id); if (!s || !has(id)) return null;
    const c = await loadLesson(id), u = unitOf(s), list = SECTIONS.filter(x => !x.show || x.show(c));
    return `${head(s, l, u, list)}
  <main>
  ${list.map((x, k) => `<section class="card sec" id="${x.id}"><h2><b>${k + 1}</b> ${x.title(c)}</h2>${x.html(c)}</section>`).join('\n  ')}
  ${foot(s, l, u)}
  </main>`;
  },
  shown(id) { if (st.last !== id) { st.last = id; mark('last') } },
  actions: {
    jump: b => document.getElementById(b.dataset.j).scrollIntoView(),
    big(b) { st.big = !st.big; mark('big'); applyBig(); b.textContent = st.big ? '글씨 보통' : '글씨 크게'; b.setAttribute('aria-pressed', st.big) },
    done(b) { const id = b.dataset.id, on = !st.done[id]; if (on) st.done[id] = true; else delete st.done[id]; mark('done:' + id); b.classList.toggle('on', on); b.textContent = on ? '다 봤어요 ✓' : '다 봤어요'; b.setAttribute('aria-pressed', on) },
    text(b) { const o = document.getElementById('lbody').classList.toggle('open'); b.textContent = o ? '교안 접기' : '교안 펼치기'; b.setAttribute('aria-expanded', o) },
    answer(b) { const o = b.closest('.q').classList.toggle('open'); b.textContent = o ? '정답 가리기' : '정답 보기'; b.setAttribute('aria-expanded', o) },
  },
};
