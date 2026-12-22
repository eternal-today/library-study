// 오답노트 화면: 한 과목에서 보내 둔 문제 목록
import { subjectOf, loadQuiz, unitOf } from '../content.js';
import { esc, head, big, waitCard, failCard } from '../ui.js';
import { quizCard, answer, note, notesOf, place } from '../quiz.js';

const top = s => head(`#s-${s.id}`, '과목으로', esc(s.name), '오답노트');
/** 뺀 문제는 이 화면에 있는 동안 '되돌리기' 줄로 남깁니다. */
function toggle(b) {
  const w = b.closest('.nitem'), nb = w.querySelector('.nb'); note(nb);
  const gone = !w.querySelector('.q').classList.contains('noted');
  w.classList.toggle('gone', gone); w.querySelector(gone ? '.undo button' : '.nb, .ab').focus({ preventScroll: true });
}
export default {
  still: true,
  school: id => subjectOf(id)?.school,
  waiting(id) { const s = subjectOf(id); return s ? top(s) + waitCard : '' },
  failed: id => top(subjectOf(id)) + failCard('문제를'),
  async render(id) {
    const s = subjectOf(id); if (!s) return null;
    const quiz = await loadQuiz(id), u = unitOf(s), list = notesOf(s).filter(([l, k]) => quiz[l.id]?.[k]);
    return `${top(s)}<main><section class="card sec">${list.length ? list.map(([l, k]) =>
      `<div class="nitem">${quizCard(`${l.id}:${k}`, quiz[l.id][k], { src: place(l, u) })}<div class="undo"><span>오답노트에서 뺐어요</span><button type="button" data-do="note">되돌리기</button></div></div>`).join('')
      : '<p style="margin:0">오답노트가 비어 있어요. 틀린 문제를 보내면 여기에 모여요.</p>'}</section></main>`;
  },
  actions: { big, answer, note: toggle },
};
