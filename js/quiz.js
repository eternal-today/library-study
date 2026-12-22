// 연습문제 칸과 오답노트. 공부·오답노트·시험 범위 풀기 화면이 같이 씁니다.
// 문제 번호(qid)는 '<강id>:<순서>'입니다. 문제 순서를 바꾸면 보내 둔 오답이 다른 문제를 가리키게 됩니다.
import { st, mark } from './store.js';
import { esc } from './ui.js';

export const answerBox = q => `<div class="ans"><strong>정답: ${esc(q[1])}</strong><small>교안 근거: “${esc(q[2])}”</small></div>`;
const noteText = on => on ? '오답노트에서 빼기' : '오답노트로 보내기';
export const noteBtn = qid => `<button type="button" class="nb" data-do="note" data-q="${qid}">${noteText(st.note[qid])}</button>`;
/** 정답을 펼치고 가리는 문제 칸 */
export function quizCard(qid, q, { label = '', src = '' } = {}) {
  const a = 'a-' + qid.replace(':', '-');
  return `<div class="q${st.note[qid] ? ' noted' : ''}">${src ? `<p class="src">${esc(src)}</p>` : ''}<p>${label ? `<b>${label}</b> ` : ''}${esc(q[0])}</p><div class="more" id="${a}">${answerBox(q)}${noteBtn(qid)}</div><button type="button" class="ab" data-do="answer" aria-expanded="false" aria-controls="${a}">정답 보기</button><p class="st">오답노트에 있어요</p></div>`;
}
export function answer(b) { const o = b.closest('.q').classList.toggle('open'); b.textContent = o ? '정답 가리기' : '정답 보기'; b.setAttribute('aria-expanded', o) }
export function note(b) {
  const id = b.dataset.q, on = !st.note[id];
  if (on) st.note[id] = true; else delete st.note[id];
  mark('note:' + id); b.textContent = noteText(on); b.closest('.q')?.classList.toggle('noted', on);
}
/** 한 과목의 오답: [[강, 순서], ...] 강 순서대로 */
export const notesOf = s => s.lessons.flatMap(l => Object.keys(st.note).filter(k => k.startsWith(l.id + ':')).map(k => [l, +k.slice(l.id.length + 1)]).sort((a, b) => a[1] - b[1]));
export const place = (l, u) => `${l.w}주차 ${l.n}${u} · ${l.t}`;
