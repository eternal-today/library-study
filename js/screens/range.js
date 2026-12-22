// 시험 범위 풀기 화면: 여러 주차 문제를 섞어 한 문제씩. 푼 자리는 기기끼리 맞춥니다.
import { st, mark } from '../store.js';
import { subjectOf, loadQuiz, unitOf, examsOf, lessonsIn } from '../content.js';
import { esc, head, big, waitCard, failCard } from '../ui.js';
import { answerBox, noteBtn, note, place } from '../quiz.js';

const parse = id => { const i = id.lastIndexOf('-'), s = subjectOf(id.slice(0, i)); return [s, s && examsOf(s).find(x => x.id === id.slice(i + 1))] };
/** 같은 이름이면 어느 기기에서나 같은 순서로 섞습니다. */
function shuffle(list, name) {
  let h = 2166136261; for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] }
  const out = [];                                 // 같은 강 문제가 잇달아 나오지 않게 벌려 놓음
  while (list.length) out.push(...list.splice(Math.max(0, list.findIndex(x => x[0] !== out.at(-1)?.[0])), 1));
  return out;
}
const top = (s, x, n, all) => head(`#s-${s.id}`, '과목으로', esc(s.name), `${x.t} 범위 · ${x.from}~${x.to}주차`,
  all ? `<div class="bar"><i style="width:${n / all * 100}%"></i></div><p>${n} / ${all}</p>` : '');
let now = '', shown = false;                       // 지금 문제와, 정답을 펼쳤는지
const posOf = id => st.pos[id] || [0, 0];         // [몇 번째 바퀴, 다 푼 문제 수]
function go(pos, redraw) { st.pos[now] = pos; mark('pos:' + now); shown = false; redraw(); window.scrollTo({ top: 0, behavior: 'instant' }) }

export default {
  still: true,
  school: id => parse(id)[0]?.school,
  waiting(id) { now = id; shown = false; const [s, x] = parse(id); return x ? top(s, x) + waitCard : '' },
  failed(id) { const [s, x] = parse(id); return top(s, x) + failCard('문제를') },
  async render(id) {
    const [s, x] = parse(id); if (!x) return null;
    const quiz = await loadQuiz(s.id), [round, n] = posOf(id);
    const all = shuffle(lessonsIn(s, x).flatMap(l => (quiz[l.id] || []).map((q, k) => [l, k, q])), `${id}-${round}`);
    if (n >= all.length) return `${top(s, x, all.length, all.length)}<main><section class="card" style="text-align:center"><p style="margin:0;font-size:23px;font-weight:700">${all.length}문제를 모두 풀었어요</p><a class="big-btn" href="#n-${s.id}">오답노트 보기</a><button type="button" class="big-btn plain" data-do="again">처음부터 다시 풀기</button></section></main>`;
    const [l, k, q] = all[n];
    return `${top(s, x, n + 1, all.length)}<main><section class="card one"><p class="src">${esc(place(l, unitOf(s)))}</p><p class="qt">${esc(q[0])}</p>${shown
      ? answerBox(q) + noteBtn(`${l.id}:${k}`) + `<button type="button" class="big-btn dark" data-do="next">${n + 1 < all.length ? '다음 문제' : '마치기'}</button>`
      : '<button type="button" class="big-btn dark" data-do="show">정답 보기</button>'}</section></main>`;
  },
  actions: {
    big, note,
    show(b, redraw) { shown = true; redraw() },
    next(b, redraw) { const [r, n] = posOf(now); go([r, n + 1], redraw) },
    again(b, redraw) { go([posOf(now)[0] + 1, 0], redraw) },
  },
};
