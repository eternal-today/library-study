// 과목 화면: 시험·성적 안내와 주차별 강 목록
import { st } from '../store.js';
import { D, subjectOf, has, unitOf } from '../content.js';
import { esc, chev, tabs } from '../ui.js';

const note = n => n ? `<div class="note"><b>${esc(n.t)}</b><br>${esc(n.d)}${n.s ? `<br><span style="font-size:15px;color:var(--sub)">${esc(n.s)}</span>` : ''}</div>` : '';
function row(l, u) {
  if (!has(l.id)) return `<div class="ls off" aria-disabled="true"><span class="num">${l.n}</span><span class="tt">${esc(l.t)}<small>준비 중</small></span></div>`;
  const dn = st.done[l.id];
  return `<a class="ls${dn ? ' done' : ''}" href="#l-${l.id}"><span class="num">${dn ? '✓' : l.n}</span><span class="tt">${esc(l.t)}${st.last === l.id ? `<small>마지막으로 본 ${u}</small>` : ''}</span></a>`;
}
export default {
  school: id => subjectOf(id)?.school,
  render(id) {
    const s = subjectOf(id); if (!s) return null;
    const u = unitOf(s), done = s.lessons.filter(l => st.done[l.id]).length, weeks = [...new Set(s.lessons.map(l => l.w))];
    return `<div class="pagehead" style="padding-top:12px"><a class="back" href="#home">${chev}홈</a>
  <p style="font-weight:700;color:var(--ac);font-size:16px">${esc(D.schools[s.school].name)} · ${s.kind}</p><h1>${esc(s.name)}</h1><p>${s.lessons.length}${u} 중 ${done}${u} 완료 · 다 본 ${u}${u === '강' ? '은' : '는'} 초록색이에요</p></div><main>
  ${note(s.grade)}
  ${weeks.map(w => `${w === s.midBefore ? note(s.mid) : ''}<section style="display:flex;flex-direction:column;gap:8px"><h2 class="wk">${w}주차</h2>${s.lessons.filter(l => l.w === w).map(l => row(l, u)).join('')}</section>`).join('')}
  ${note(s.fin)}</main>${tabs('')}`;
  },
};
