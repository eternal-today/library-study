// 오답노트 화면: 한 과목에서 보내 둔 문제 목록
import { subjectOf, loadQuiz, unitOf } from '../content.js';
import { esc, head, big, waitCard, failCard } from '../ui.js';
import { quizCard, quiz, notesOf, place } from '../quiz.js';

const top = s => head(`#s-${s.id}`, '과목으로', esc(s.name), '오답노트');
/** 뺀 문제는 이 화면에 있는 동안 '되돌리기' 줄로 남깁니다. */
function play(b) {
  const w = b.closest('.nitem'), act = b.dataset.act;
  if (act === 'undo') w.querySelector('.nb').click(); else quiz(b);
  if (act !== 'note') return;
  const gone = w.classList.toggle('gone'); w.querySelector(gone ? '.undo button' : '.nb').focus({ preventScroll: true });
}
export default {
  still: true,
  school: id => subjectOf(id)?.school,
  waiting(id) { const s = subjectOf(id); return s ? top(s) + waitCard : '' },
  failed: id => top(subjectOf(id)) + failCard('문제를'),
  async render(id) {
    const s = subjectOf(id); if (!s) return null;
    const all = await loadQuiz(id), u = unitOf(s), list = notesOf(s).filter(([l, k]) => all[l.id]?.[k]);
    return `${top(s)}<main><section class="card sec">${list.length ? list.map(([l, k]) =>
      `<div class="nitem">${quizCard(`${l.id}:${k}`, all[l.id][k], { src: place(l, u), veil: true })}<div class="undo"><span>오답노트에서 뺐어요</span><button type="button" data-do="quiz" data-act="undo">되돌리기</button></div></div>`).join('')
      : '<p style="margin:0">오답노트가 비어 있어요. 틀린 문제가 여기에 모여요.</p>'}</section></main>`;
  },
  actions: { big, quiz: play },
};
