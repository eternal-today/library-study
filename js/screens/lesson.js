// 공부 화면. 순서를 바꾸거나 빼려면 SECTIONS만 고칩니다(번호와 바로가기 단추는 저절로 맞춰짐).
import { st, mark } from '../store.js';
import { lessonOf, has, loadLesson, unitOf } from '../content.js';
import { esc, head, big, waitCard, failCard } from '../ui.js';
import { quizCard, answer, note } from '../quiz.js';

// fold: 제목 줄을 눌러 접고 펼치는 칸
const SECTIONS = [
  { id: 'x-goal', jump: '목표', fold: true, title: () => '학습목표', html: c => `<ol>${c.goal.map(g => `<li>${esc(g)}</li>`).join('')}</ol>` },
  { id: 'x-sum', jump: '정리', fold: true, title: () => '학습정리', html: c => c.summary },
  { id: 'x-quiz', jump: '문제', fold: true, show: c => c.quiz.length, title: c => `연습문제 ${c.quiz.length}개`, html: (c, id) => `<p class="hint">먼저 떠올려 보고, 버튼을 눌러 정답을 확인하세요. 틀린 문제를 오답노트로 보내면 나중에 다시 풀어볼 수 있어요.</p>
   ${c.quiz.map((q, k) => quizCard(`${id}:${k}`, q, { label: `Q${k + 1}.` })).join('')}` },
  { id: 'x-text', jump: '교안', title: () => '교안 전체', html: c => `<button id="tog" type="button" data-do="text" aria-expanded="false" aria-controls="lbody">교안 펼치기</button><div id="lbody">${c.body}</div>` },
];
const section = (x, k, c, id) => { const t = `<b>${k + 1}</b> ${x.title(c)}`; return `<section class="card sec" id="${x.id}">${x.fold
  ? `<h2 class="fh"><button type="button" data-do="fold" aria-expanded="true" aria-controls="${x.id}-b"><span>${t}</span><i>접기</i></button></h2><div id="${x.id}-b">${x.html(c, id)}</div>`
  : `<h2>${t}</h2>${x.html(c, id)}`}</section>` };
function setFold(b, open) { document.getElementById(b.getAttribute('aria-controls')).hidden = !open; b.setAttribute('aria-expanded', open); b.querySelector('i').textContent = open ? '접기' : '펼치기' }
const top = (s, l, u, list) => head(`#s-${s.id}`, `${u} 목록`, `${esc(s.name)} · ${l.w}주차 ${l.n}${u}`, esc(l.t),
  list.length ? `<div class="jump">${list.map(x => `<button type="button" data-do="jump" data-j="${x.id}">${x.jump}</button>`).join('')}</div>` : '');
function foot(s, l, u) {
  const nx = s.lessons.slice(s.lessons.indexOf(l) + 1).find(x => has(x.id)), on = !!st.done[l.id];
  return `<div class="end"><button id="done" type="button" data-do="done" data-id="${l.id}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? '다 봤어요 ✓' : '다 봤어요'}</button>${nx ? `<a href="#l-${nx.id}">다음 ${u}</a>` : `<a href="#s-${s.id}">${u} 목록</a>`}</div>`;
}
export default {
  still: true,
  school: id => lessonOf(id)[0]?.school,
  /** 내용을 받는 동안 먼저 보여 줄 화면 */
  waiting(id) { const [s, l] = lessonOf(id); return s && has(id) ? top(s, l, unitOf(s), []) + waitCard : '' },
  failed(id) { const [s, l] = lessonOf(id); return top(s, l, unitOf(s), []) + failCard('교안을') },
  async render(id) {
    const [s, l] = lessonOf(id); if (!s || !has(id)) return null;
    const c = await loadLesson(id), u = unitOf(s), list = SECTIONS.filter(x => !x.show || x.show(c));
    return `${top(s, l, u, list)}
  <main>
  ${list.map((x, k) => section(x, k, c, id)).join('\n  ')}
  ${foot(s, l, u)}
  </main>`;
  },
  shown(id) { if (st.last !== id) { st.last = id; mark('last') } },
  actions: {
    big, answer, note,
    jump(b) { const x = document.getElementById(b.dataset.j), f = x.querySelector('[data-do=fold]'); if (f) setFold(f, true); x.scrollIntoView() },
    fold: b => setFold(b, b.getAttribute('aria-expanded') !== 'true'),
    done(b) { const id = b.dataset.id, on = !st.done[id]; if (on) st.done[id] = true; else delete st.done[id]; mark('done:' + id); b.classList.toggle('on', on); b.textContent = on ? '다 봤어요 ✓' : '다 봤어요'; b.setAttribute('aria-pressed', on) },
    text(b) { const o = document.getElementById('lbody').classList.toggle('open'); b.textContent = o ? '교안 접기' : '교안 펼치기'; b.setAttribute('aria-expanded', o) },
  },
};
