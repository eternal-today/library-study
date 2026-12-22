// 문제 칸과 오답노트. 공부·오답노트·시험 범위 풀기 화면이 같은 칸을 씁니다.
// 문제: [질문, 정답, 교안 근거] 또는 [질문, 정답, 교안 근거, [보기...], 답 번호]. 보기가 없으면 주관식, 보기가 O·X면 O/X 문제
// 문제 번호(qid)는 '<강id>:<순서>'입니다. 문제 순서를 바꾸면 보내 둔 오답이 다른 문제를 가리키게 됩니다.
import { st, mark } from './store.js';
import { esc } from './ui.js';

const cards = new Map();   // qid → {q, o: 화면별 설정, pick: 고른 보기, open: 정답을 펼쳤는지, opts: 가린 보기를 열었는지}
const btn = (act, cls, text, more = '') => `<button type="button" class="${cls}" data-do="quiz" data-act="${act}"${more}>${text}</button>`;
const isOX = q => q[3]?.[0] === 'O';

function options({ q, pick }) {
  const done = pick != null;
  return `<div class="op${isOX(q) ? ' ox' : ''}">${q[3].map((t, i) => {
    const yes = done && i === q[4], no = done && i === pick && !yes;
    return btn('pick', yes ? 'yes' : no ? 'no' : '', `${isOX(q) ? '' : `<i>${i + 1}</i>`}<span>${esc(t)}</span>${yes ? '<small>정답</small>' : no ? '<small>내 답</small>' : ''}`, ` data-i="${i}"${done ? ' disabled' : ''}`);
  }).join('')}</div>`;
}
function inside(qid) {
  const c = cards.get(qid), { q, o, pick, open } = c, done = pick != null, noted = st.note[qid];
  const veiled = o.veil && q[3] && !isOX(q) && !c.opts;
  const head = `${o.src ? `<p class="src">${esc(o.src)}</p>` : ''}<p>${o.label ? `<b>${o.label}</b> ` : ''}${esc(q[0])}</p>`;
  if (!done && !open) return head + (veiled ? btn('opts', 'ab', '보기 열기') + btn('open', 'pb', '정답 보기') : q[3] ? options(c) : btn('open', 'ab', '정답 보기')) + (noted && !o.src ? '<p class="st">오답노트에 있어요</p>' : '');
  return head + (done ? options(c) + `<p class="say" tabindex="-1">${pick === q[4] ? '맞았어요' : `틀렸어요${c.sent ? '<span>오답노트에 넣었어요</span>' : ''}`}</p>` : '')
    + `<div class="ans"><strong>정답: ${esc(q[1])}</strong><small>교안 근거: “${esc(q[2])}”</small></div>`
    + btn('note', 'nb', noted ? '오답노트에서 빼기' : '오답노트로 보내기')
    + (o.next || (done ? btn('again', 'pb', '다시 풀기') : btn('open', 'pb', '정답 가리기')));
}
/** 문제 칸. label: 번호, src: 어느 강인지, veil: 보기를 가려 둠, next: 답을 본 뒤 맨 아래에 둘 단추 */
export function quizCard(qid, q, o = {}) { cards.set(qid, { q, o }); return `<div class="q" data-q="${qid}">${inside(qid)}</div>` }

function setNote(qid, on) { if (on) st.note[qid] = true; else delete st.note[qid]; mark('note:' + qid) }
const acts = {
  pick(c, id, b) { c.pick = +b.dataset.i; if (c.pick !== c.q[4] && !st.note[id]) { setNote(id, true); c.sent = true } },
  again(c) { c.pick = null; c.sent = false },
  opts(c) { c.opts = true },
  open(c) { c.open = !c.open },
  note(c, id) { setNote(id, !st.note[id]); c.sent = false },
};
/** 문제 칸 안의 단추 */
export function quiz(b) {
  const box = b.closest('.q'), id = box.dataset.q, act = b.dataset.act;
  acts[act](cards.get(id), id, b); box.innerHTML = inside(id);
  (box.querySelector(act === 'pick' ? '.say' : act === 'note' ? '.nb' : act === 'open' ? '[data-act=open]' : '.op button') || box.querySelector('button')).focus({ preventScroll: true });
}
/** 한 과목의 오답: [[강, 순서], ...] 강 순서대로 */
export const notesOf = s => s.lessons.flatMap(l => Object.keys(st.note).filter(k => k.startsWith(l.id + ':')).map(k => [l, +k.slice(l.id.length + 1)]).sort((a, b) => a[1] - b[1]));
export const place = (l, u) => `${l.w}주차 ${l.n}${u} · ${l.t}`;
